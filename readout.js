import {fetchSpeech} from './llm/host.js?v=voice2';

const pace=.85;
// Web Audio changes pitch if the buffer's playbackRate changes. Instead, overlap
// short, phase-matched sections of speech at their original sample rate (WSOLA).
export function slowSpeech(context,buffer){
  const {sampleRate:hz,length,numberOfChannels:channels}=buffer;
  const hop=Math.round(.020*hz), search=Math.round(.008*hz);
  if(length<4*hop)return buffer;
  const out=context.createBuffer(channels,Math.round(length/pace),hz);
  const stride=Math.max(1,Math.floor(hz/6000));
  const input=buffer.getChannelData(0), result=out.getChannelData(0);
  for(let c=0;c<channels;c++)out.getChannelData(c).set(buffer.getChannelData(c).subarray(0,2*hop));
  for(let pos=hop;pos<out.length-hop;pos+=hop){
    const count=Math.min(2*hop,out.length-pos);
    const center=Math.min(length-count,Math.round(pos*pace));
    let start=center, best=-Infinity;
    for(let k=Math.max(0,center-search);k<=Math.min(length-count,center+search);k+=stride){
      let power=0, dot=0;
      for(let i=0;i<hop;i+=stride){
        const x=input[k+i];
        dot+=x*result[pos+i];power+=x*x;
      }
      const score=dot/Math.sqrt(power+1e-8);
      if(score>best){best=score;start=k}
    }
    // Preserve the full tail, including the last consonant.
    if(count<2*hop||pos+count===out.length)start=length-count;
    for(let c=0;c<channels;c++){
      const src=buffer.getChannelData(c), dst=out.getChannelData(c);
      for(let i=0;i<hop;i++)dst[pos+i]+=(src[start+i]-dst[pos+i])*i/hop;
      dst.set(src.subarray(start+hop,start+count),pos+hop);
    }
  }
  return out;
}

// One reply at a time. Keep its decoded sound in this tab for instant replay.
export function createReader({media,update,getSpeech=fetchSpeech}){
  let context, active, current;
  function prepare(){
    // Resume during the actual tap or keypress, before the network round trip.
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio && (!context||context.state==='closed'))context=new Audio();
      if(context && context.state!=='running')context.resume().catch(()=>{});
    }catch{}
  }
  function stop(message=''){
    const job=active;
    active=null;
    if(job){
      clearTimeout(job.timeout);
      job.controller.abort();
      if(job.source){
        job.source.onended=null;
        try{job.source.stop()}catch{}
        job.source.disconnect();
        job.meter.disconnect();
      }
      if(job.line){
        job.line.onstart=job.line.onend=job.line.onerror=null;
        window.speechSynthesis.cancel();
      }
      if(job.url){
        media.onplaying=media.onended=media.onerror=null;
        media.pause();
        media.removeAttribute('src');
        media.load();
        URL.revokeObjectURL(job.url);
      }
    }
    update('idle',message);
  }
  function set(reply){
    stop();
    current=reply;
  }
  function sample(){
    const job=active;
    if(!job)return {};
    if(job.meter){
      job.meter.getFloatTimeDomainData(job.samples);
      let power=0;
      for(const x of job.samples)power+=x*x;
      return {level:Math.min(1,Math.sqrt(power/job.samples.length)*5),
        time:context.currentTime-job.start,duration:job.source.buffer.duration};
    }
    if(job.url)return {time:media.currentTime/pace,duration:media.duration/pace};
    return {};
  }
  function device(job){
    if(job!==active)return;
    // A device voice reads the exact text when the network or recording is unavailable.
    const synth=window.speechSynthesis;
    function failed(){
      if(job!==active)return;
      clearTimeout(job.timeout);
      if(job.line){job.line.onerror=job.line.onend=job.line.onstart=null;job.line=null;synth.cancel()}
      if(current.overview&&!job.summary){
        job.summary=true;
        play(job,current.overview);
      }else stop('Voice unavailable. Tap to retry.');
    }
    if(!synth||!window.SpeechSynthesisUtterance)return failed();
    try{
      const voices=synth.getVoices().filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang));
      const best=voices.find(v=>/natural|neural|enhanced|premium/i.test(v.name))||
        voices.find(v=>/samantha|serena|susan|zira|aria/i.test(v.name))||voices[0];
      if(!best && !job.waited){
        job.waited=true;
        job.timeout=setTimeout(()=>device(job),550);
        return;
      }
      if(!best)return failed();
      const line=job.line=new window.SpeechSynthesisUtterance(current.text);
      line.voice=best;line.lang=best.lang;line.rate=.80;line.pitch=1;
      line.onstart=()=>{
        if(job!==active)return;
        clearTimeout(job.timeout);
        update('speaking','Device voice');
      };
      line.onend=()=>{if(job===active){job.line=null;stop()}};
      line.onerror=failed;
      job.timeout=setTimeout(failed,2500);
      if(synth.paused)synth.resume();
      synth.speak(line);
    }catch{failed()}
  }
  async function play(job,clip){
    const line=current;
    const controller=job.controller=new AbortController();
    const label=job.summary?'Recorded overview':'Reading aloud';
    job.timeout=setTimeout(()=>controller.abort(),12000);
    try{
      if(!line.blob){
        let blob;
        if(clip){
          const res=await fetch('./assets/voice/'+clip+'.mp3?v=soft2',{signal:controller.signal});
          if(!res.ok)throw Error('Recording unavailable');
          blob=await res.blob();
        }else if(line.ticket){
          blob=await getSpeech(line.text,line.ticket,controller.signal);
        }else throw Error('No audio');
        if(active!==job)return;
        if(!job.summary)line.blob=blob;
        job.blob=blob;
      }else job.blob=line.blob;
      clearTimeout(job.timeout);
      if(context?.state==='running'){
        const decoded=line.buffer||await context.decodeAudioData(await job.blob.arrayBuffer());
        if(active!==job)return;
        const buffer=line.buffer||slowSpeech(context,decoded);
        if(!job.summary)line.buffer=buffer;
        job.source=context.createBufferSource();
        job.source.buffer=buffer;
        job.meter=context.createAnalyser();
        job.meter.fftSize=1024;
        job.samples=new Float32Array(job.meter.fftSize);
        job.source.connect(job.meter);
        job.meter.connect(context.destination);
        job.source.onended=()=>{if(job===active)stop()};
        job.start=context.currentTime;
        job.source.start();
        update('speaking',label);
      }else{
        // Some browsers only allow the media element after another direct tap.
        media.src=job.url=URL.createObjectURL(job.blob);
        media.preservesPitch=true;
        media.playbackRate=pace;
        media.onplaying=()=>{if(job===active)update('speaking',label)};
        media.onended=()=>{if(job===active)stop()};
        media.onerror=()=>{if(job===active)stop('Audio unavailable. Tap to retry.')};
        await media.play();
      }
    }catch(error){
      if(active!==job)return;
      clearTimeout(job.timeout);
      if(error.name==='NotAllowedError')return stop('Tap play to hear the answer.');
      if(job.summary||job.url||job.source)return stop('Tap play to retry.');
      line.blob=null;
      device(job);
    }
  }
  function speak(){
    if(!current?.text)return;
    stop();
    prepare();
    active={controller:new AbortController()};
    update('loading','Preparing voice…');
    play(active,current.clip);
  }
  return {prepare,set,speak,stop,sample,get busy(){return !!active}};
}

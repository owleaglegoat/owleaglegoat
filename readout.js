import {fetchSpeech} from './llm/host.js?v=voice2';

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
    if(job.url)return {time:media.currentTime,duration:media.duration};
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
      line.voice=best;line.lang=best.lang;line.rate=.93;line.pitch=1;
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
        const buffer=line.buffer||await context.decodeAudioData(await job.blob.arrayBuffer());
        if(active!==job)return;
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

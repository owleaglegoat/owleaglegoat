import {ground,checked,notice,loadIndex} from './llm/ground.js?v=llm1';
import motion from './timing.js?v=goat1';

const el=id=>document.getElementById(id);
const root=document.documentElement, panel=el('guide'), voice=el('narration'), music=el('soundtrack');
const questionBox=el('question'), reply=el('reply'), state=el('model-state'), progress=el('model-progress');
const listen=el('listen'), link=el('reply-link'), speech=window.speechSynthesis;
const intro=reply.textContent, initialState=state.textContent;
const sections={home:'Meet Haari',experience:'See experience',projects:'View projects',achievements:'Education & honors',expertise:'Explore skills',contact:'Open contact'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current='welcome', audible=true, frame=0, playing=false, request=0;
let utterance, lastWord=0, priorLevel=0, previous, running, index, runtime, ready=false, saved=false;
const levels=atob(motion.welcome);

function loadSearch(){
  if(index)return;
  index=fetch('./assets/potion.dat').then(response=>{
    if(!response.ok)throw Error('Unavailable');
    return response.arrayBuffer();
  }).then(buffer=>{
    loadIndex(buffer);
    panel.dataset.search='semantic';
  }).catch(()=>{panel.dataset.search='keywords'});
  // Checking for a saved model only loads the JS module. Weights wait for a question.
  import('./llm/engine.js?v=llm1').then(async api=>{
    runtime=api;
    saved=await api.cached();
    if(!running&&!previous)showIdle();
  }).catch(()=>{ /* Retried on first question. */ });
}
const prompts={
  welcome:['Who is Haari?', 'Top projects', 'His skills'],
  intro:['His career','Top projects','His PhD'],
  projects:['Compare both', 'Explain DICE','What else?'],
  more:['World Cup','VR research','Crop grading'],
  career:['Lenovo','UTP','Dell'],
  work:['His leadership','Top projects','His skills'],
  skills:['Data tools','Certifications','Languages'],
  research:['His papers','Education','UTP research'],
  cost:['Explain DICE','His skills','More projects'],
  dice:['What’s LeJoT?','His leadership','More projects'],
  unknown:['His career','Top projects','How to contact him?'],
  contact:['Is he available?','His skills','Who is Haari?']
};
function suggest(){
  const choices=prompts[current]||['His career','Top projects','Contact Haari'];
  el('suggestions').replaceChildren(...choices.map(label=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;b.onclick=()=>ask(label);
    return b;
  }));
}

function mix(){
  music.volume = playing ? .065 : .24;
  document.querySelectorAll('[data-music]').forEach(b=>{
    const on=!music.paused;
    b.setAttribute('aria-pressed',String(on));
    b.title=on?'Pause music · Windward':'Play music · Windward';
    b.setAttribute('aria-label',b.title);
    if(b.querySelector('span')) b.querySelector('span').textContent=on?'Music on':'Music off';
  });
}
music.addEventListener('play',mix);
music.addEventListener('pause',mix);
document.querySelectorAll('[data-music]').forEach(b=>b.addEventListener('click',()=>{
  if(!music.paused)return music.pause();
  music.play().catch(()=>{mix();b.title='Music unavailable. Tap to retry.'});
}));
mix();


function localVoice(){
  const voices=speech?.getVoices().filter(v=>v.localService&&/^en\b/i.test(v.lang))||[];
  return voices.find(v=>/en-GB/i.test(v.lang))||voices[0];
}
function animateVoice(){
  if(!playing)return;
  const now=performance.now();
  const level=utterance
    ? (.42+.26*Math.sin(now/42)+.16*Math.sin(now/25))*(now-lastWord<320?1:.7)
    : (levels.charCodeAt(Math.floor(voice.currentTime*25))||0)/255;
  priorLevel=priorLevel*.45+level*.55;
  const d=priorLevel*13;
  el('speaking-jaw').setAttribute('opacity',String(Math.min(1,d*.6)));
  el('lower-lip').setAttribute('transform','translate(0 '+d+')');
  el('mouth').setAttribute('d','M493 278Q503 284 516 280Q523 284 530 278Q517 '+(287+d*2)+' 493 278');
  el('tongue').setAttribute('opacity',String(Math.max(0,d/9-.25)));
  el('tongue').setAttribute('transform','translate(0 '+(d-4)+')');
  panel.querySelector('.pendant').style.opacity=String(.3+priorLevel*.7);
  frame=requestAnimationFrame(animateVoice);
}
function indicator(on){
  cancelAnimationFrame(frame);
  playing=on;
  panel.classList.toggle('speaking',on);
  const greeting=el('last-question').hidden;
  listen.disabled=!!running||(!greeting&&!localVoice());
  listen.lastElementChild.textContent=on?'Stop speaking':greeting?'Hear me speak':running?'Play answer':listen.disabled?'Text only':'Play answer';
  if(on&&!reduced.matches&&root.dataset.motion!=='paused')animateVoice();
  else{
    el('speaking-jaw').setAttribute('opacity','0');
    panel.querySelector('.pendant').style.opacity='';
  }
  mix();
}
function stop(){
  request++;
  voice.pause();
  if(utterance){utterance=null;speech.cancel()}
  indicator(false);
}
function speak(){
  stop();
  if(running||document.hidden||!root.classList.contains('guide-open'))return;
  const id=request;
  const failed=()=>{
    if(request!==id)return;
    utterance=null;
    indicator(false);
    listen.lastElementChild.textContent='Retry voice';
  };
  if(el('last-question').hidden){
    voice.src='./assets/voice/welcome.mp3';
    voice.play().catch(failed);
    return;
  }
  const selected=localVoice();
  if(!selected)return;
  try{
    const line=new SpeechSynthesisUtterance(reply.textContent);
    line.voice=selected;line.lang=selected.lang;line.rate=.97;
    line.onstart=()=>{if(id===request)indicator(true)};
    line.onboundary=()=>{lastWord=performance.now()};
    line.onend=()=>{if(id===request){utterance=null;indicator(false)}};
    line.onerror=failed;
    utterance=line;speech.speak(line);
  }catch{failed()}
}
speech?.addEventListener('voiceschanged',()=>{if(!playing)indicator(false)});
speech?.getVoices();
voice.addEventListener('playing',()=>{if(!utterance&&!voice.paused)indicator(true)});
for(const event of ['pause','ended','waiting','error'])voice.addEventListener(event,()=>{if(!utterance)indicator(false)});
function setVoice(enabled){
  audible=enabled;
  el('voice-toggle').setAttribute('aria-pressed',String(enabled));
  el('voice-toggle').querySelector('span').textContent=enabled?'Voice on':'Voice off';
  if(!enabled)stop();
}
el('voice-toggle').onclick=()=>setVoice(!audible);
el('listen').onclick=()=>{if(playing||utterance||!voice.paused)return stop();setVoice(true);speak()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.pause()}});
window.addEventListener('pagehide',()=>{cancel();stop();music.pause()});

function showIdle(){
  state.textContent=ready?'Ready on this device':saved?'Model saved on this device':initialState;
}
function setBusy(busy){
  panel.toggleAttribute('data-ready',ready);
  el('ask').setAttribute('aria-busy',String(busy));
  el('ask').querySelector('button').disabled=busy;
  el('cancel-model').hidden=!busy;
  el('reset-chat').hidden=busy||el('last-question').hidden;
  for(const b of el('suggestions').children)b.disabled=busy;
  progress.hidden=!busy;
  progress.removeAttribute('value');
  indicator(false);
}
function showAnswer(topic,text,section){
  current=topic;
  reply.textContent=text;
  link.hidden=!section;
  if(section){
    link.href='#'+section;
    link.textContent=sections[section]+' →';
  }
  suggest();
}
function cancel(){
  if(!running)return;
  const {controller,question}=running;
  running=null;
  controller.abort();
  if(!questionBox.value)questionBox.value=question;
  showAnswer('unknown','Stopped. You can send the question again or explore the portfolio.');
  setBusy(false);
  showIdle();
}
el('cancel-model').onclick=cancel;
el('reset-chat').onclick=()=>{
  stop();
  previous=undefined;
  questionBox.value='';
  el('last-question').textContent='';
  el('last-question').hidden=true;
  showAnswer('welcome',intro);
  setBusy(false);
  showIdle();
  questionBox.focus();
};
async function ask(input){
  const question=input.trim().slice(0,240);
  if(!question)return questionBox.focus();
  if(running)return;
  stop();
  questionBox.value='';
  questionBox.blur();
  el('last-question').hidden=false;
  el('last-question').textContent=question.replace(/(?:\d[ -]?){7,}/g,'••••••••');
  link.hidden=true;
  if(panel.querySelector('.conversation').getBoundingClientRect().top<0)el('guide-heading').scrollIntoView({block:'start'});
  const context=ground(question,previous);
  if(context.notice){
    showAnswer('unknown',notice(context.notice),context.notice==='privacy'?'contact':undefined);
    setBusy(false);
    showIdle();
    if(audible)speak();
    return;
  }
  const controller=new AbortController(), {signal}=controller;
  running={controller,question};
  setBusy(true);
  reply.textContent=ready?'Reading Haari’s portfolio…':'Getting the local AI ready. You can still explore the portfolio.';
  const status=(message,percent)=>{
    if(signal.aborted)return;
    state.textContent=message;
    if(percent==null)progress.removeAttribute('value');
    else progress.value=percent;
  };
  status('Preparing the guide…');
  try{
    runtime??=await import('./llm/engine.js?v=llm1');
    signal.throwIfAborted();
    await runtime.prepare(signal,status);
    signal.throwIfAborted();
    ready=true;
    panel.setAttribute('data-ready','');
    status('Generating on this device…');
    reply.textContent='Reading Haari’s portfolio…';
    const output=await runtime.generate(context.messages,signal,partial=>{
      if(!signal.aborted&&partial.trim()&&reply.textContent!=='Writing my answer…')reply.textContent='Writing my answer…';
    });
    signal.throwIfAborted();
    let answer=checked(output,context);
    if(!answer){
      // Retry a rejected completion once without earlier generated text.
      reply.textContent='Checking the details against Haari’s portfolio…';
      const retry=[context.messages[0],{
        role:'user',content:context.messages.at(-1).content+' Use exact facts and figures from the notes. Skip anything missing.'
      }];
      answer=checked(await runtime.generate(retry,signal,()=>{}),context);
      signal.throwIfAborted();
    }
    if(answer){
      previous={question:context.question,answer,ids:context.ids,topic:context.topic};
      showAnswer(context.topic,answer,context.topic==='welcome'?undefined:context.section);
      state.textContent='Generated here · AI can make mistakes';
    }else{
      showAnswer('unknown','I couldn’t verify that from Haari’s public portfolio. Try asking about a specific project or role.',context.section);
      state.textContent='Answer withheld · Check the portfolio';
    }
  }catch{
    if(signal.aborted)return;
    const message=ready?'The local model couldn’t finish that answer.':'The model couldn’t load. Check your connection and try again in a recent browser.';
    ready=false;
    runtime?.unload().catch(()=>{});
    if(!questionBox.value)questionBox.value=question;
    showAnswer('unknown',message+' You can still read the portfolio.',context.section);
    state.textContent='AI unavailable · Send again to retry';
  }finally{
    if(running?.controller===controller){
      running=null;
      setBusy(false);
    }
  }
  if(audible&&ready&&!signal.aborted)speak();
}
el('ask').addEventListener('submit',e=>{e.preventDefault();ask(el('question').value)});
suggest();
function navigate(initial){
  const hash=location.hash.slice(1);
  const front=!hash||hash==='guide';
  const wasGuide=root.classList.contains('guide-open');
  root.classList.toggle('guide-open',front);
  if(front){
    loadSearch();
    if(!initial){window.scrollTo({top:0,behavior:'instant'});el('guide-heading').tabIndex=-1;el('guide-heading').focus({preventScroll:true})}
    return;
  }
  cancel();
  stop();
  if(wasGuide||initial){
    const target=el(hash)||el('home');
    window.dispatchEvent(new Event('resize'));
    target.scrollIntoView({block:'start',behavior:'instant'});
    if(wasGuide)document.dispatchEvent(new Event('portfolio-enter'));
    if(!initial){target.tabIndex=-1;target.focus({preventScroll:true})}
  }
}
window.addEventListener('hashchange',()=>navigate(false));
navigate(true);
// Keep résumé fragments aligned after first load, including font and image layout.
const firstHash=location.hash;
if(firstHash && firstHash!=='#guide'){
  window.addEventListener('load',()=>{
    if(location.hash===firstHash)el(firstHash.slice(1))?.scrollIntoView({behavior:'instant',block:'start'});
  },{once:true});
}

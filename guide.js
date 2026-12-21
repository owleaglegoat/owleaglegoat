import {ground,notice,topicState} from './llm/ground.js?v=cloud1';
import {askGuide} from './llm/host.js?v=voice2';
import {createReader} from './readout.js?v=voice2';
import topics from './topics.js?v=goat1';
import {pressAnswer} from './stories.js?v=n1';

const el=id=>document.getElementById(id);
const root=document.documentElement, panel=el('guide'), voice=el('narration'), music=el('soundtrack');
const questionBox=el('question'), reply=el('reply'), state=el('model-state'), progress=el('model-progress');
const listen=el('listen'), link=el('reply-link');
const intro=reply.textContent, initialState=state.textContent;
const sections={home:'Meet Haari',experience:'See experience',projects:'View projects',achievements:'Education & honors',expertise:'Explore skills',contact:'Open contact'};
let current='welcome', audible=true, frame=0, playing=false;
let priorLevel=0, previous, running;
const recordings=new Map(topics.map(([id,,,text])=>[id,text]));

// Retire only the outdated, portfolio-specific model cache on this origin.
if('caches' in window)window.caches.delete('haari-llm-v1').catch(()=>{});
const prompts={
  news:['Gold award','PETRONAS profile','Graduation speech'],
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


const status=el('voice-status'), timer=el('voice-time'), player=el('answer-player');
const reader=createReader({media:voice,update:indicator});
reader.set({text:intro,clip:'welcome'});
function stamp(seconds){
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
}
function animateVoice(){
  if(!playing)return;
  const sample=reader.sample();
  if(sample.duration){
    const elapsed=Math.max(0,Math.min(sample.time,sample.duration));
    const value=stamp(elapsed)+' / '+stamp(sample.duration);
    if(timer.textContent!==value)timer.textContent=value;
    player.style.setProperty('--read',Math.floor(100*elapsed/sample.duration)+'%');
  }
  if(root.dataset.motion==='running'){
    const now=performance.now();
    const level=sample.level??(.38+.22*Math.sin(now/42)+.16*Math.sin(now/25));
    priorLevel=priorLevel*.45+level*.55;
    const d=priorLevel*13;
    el('speaking-jaw').setAttribute('opacity',String(Math.min(1,d*.6)));
    el('lower-lip').setAttribute('transform','translate(0 '+d+')');
    el('mouth').setAttribute('d','M493 278Q503 284 516 280Q523 284 530 278Q517 '+(287+d*2)+' 493 278');
    el('tongue').setAttribute('opacity',String(Math.max(0,d/9-.25)));
    el('tongue').setAttribute('transform','translate(0 '+(d-4)+')');
    panel.querySelector('.pendant').style.opacity=String(.3+priorLevel*.7);
  }
  frame=requestAnimationFrame(animateVoice);
}
function indicator(phase='idle',message=''){
  cancelAnimationFrame(frame);
  const greeting=el('last-question').hidden;
  const active=phase==='speaking'||phase==='loading';
  const inline=!greeting||!!message;
  const host=inline?player:panel.querySelector('.guide-actions');
  if(listen.parentElement!==host){
    if(inline)host.prepend(listen);
    else host.append(listen);
  }
  player.hidden=!!running||!inline;
  playing=phase==='speaking';
  panel.classList.toggle('speaking',playing);
  listen.disabled=!!running;
  listen.lastElementChild.textContent=playing?'Stop speaking':active?'Cancel voice':greeting?'Hear me speak':'Play answer';
  status.textContent=message;
  timer.textContent='';
  player.style.setProperty('--read','0%');
  if(playing)animateVoice();
  else{
    priorLevel=0;
    el('speaking-jaw').setAttribute('opacity','0');
    panel.querySelector('.pendant').style.opacity='';
  }
  mix();
}
function stop(){
  reader.stop();
}
function speak(){
  if(running||document.hidden||!root.classList.contains('guide-open')||document.querySelector('dialog[open]'))return;
  reader.speak();
}
function setVoice(enabled){
  audible=enabled;
  el('voice-toggle').setAttribute('aria-pressed',String(enabled));
  el('voice-toggle').querySelector('span').textContent=enabled?'Voice on':'Voice off';
  if(!enabled)stop();
  else{
    reader.prepare();
    if(!running&&!el('last-question').hidden)speak();
  }
}
el('voice-toggle').onclick=()=>setVoice(!audible);
el('listen').onclick=()=>{
  if(reader.busy)return stop();
  if(!audible){setVoice(true);if(!el('last-question').hidden)return}
  speak();
};
document.addEventListener('reading-news',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.pause()}});
window.addEventListener('pagehide',()=>{cancel();stop();music.pause()});

function showIdle(){
  state.textContent=initialState;
}
function setBusy(busy){
  panel.toggleAttribute('data-ready',!busy);
  el('ask').setAttribute('aria-busy',String(busy));
  el('ask').querySelector('button').disabled=busy;
  el('cancel-model').hidden=!busy;
  el('reset-chat').hidden=busy||el('last-question').hidden;
  for(const b of el('suggestions').children)b.disabled=busy;
  progress.hidden=!busy;
  progress.removeAttribute('value');
  indicator();
}
function showAnswer(topic,text,section,{clip,ticket}={}){
  current=topic;
  const exact=recordings.get(topic)===text;
  reader.set({text,ticket,clip:clip||(exact?topic:undefined),overview:!clip&&!exact&&recordings.has(topic)?topic:undefined});
  delete link.dataset.story;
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
  showAnswer('unknown','Stopped. You can send the question again or explore the portfolio.',undefined,{clip:'stopped'});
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
  if(audible)reader.prepare();
  questionBox.value='';
  questionBox.blur();
  el('last-question').hidden=false;
  el('last-question').textContent=question.replace(/(?:\d[ -]?){7,}/g,'••••••••');
  link.hidden=true;
  if(panel.querySelector('.conversation').getBoundingClientRect().top<0)el('guide-heading').scrollIntoView({block:'start'});
  const context=ground(question,previous);
  const story=context.notice!=='privacy' && pressAnswer(question);
  if(story){
    previous=undefined;
    showAnswer('news',story.summary,undefined,{clip:story.source==='the press archive'?'press':'story-'+story.id});
    link.hidden=false;
    link.dataset.story=story.id;
    link.href='#news';
    link.textContent='Read story & sources →';
    state.textContent='Story from '+story.source;
    setBusy(false);
    if(audible)speak();
    return;
  }
  if(context.notice){
    showAnswer('unknown',notice(context.notice,true),context.notice==='privacy'?'contact':undefined,{clip:context.notice});
    setBusy(false);
    state.textContent='Guide note · Handled on this device';
    if(audible)speak();
    return;
  }
  const controller=new AbortController(), {signal}=controller;
  running={controller,question};
  setBusy(true);
  reply.textContent='Reading Haari’s portfolio…';
  state.textContent='Writing an answer…';
  try{
    const result=await askGuide(context,previous,signal);
    if(signal.aborted)return;
    previous=topicState(context);
    const text=result.answer||(context.topic==='welcome'?intro:context.facts);
    showAnswer(context.topic,text,context.topic==='welcome'?undefined:context.section,{ticket:result.ticket});
    state.textContent=result.answer?'AI answer · May contain errors':result.reason+' · Portfolio excerpt';
  }catch{
    if(signal.aborted)return;
    showAnswer('unknown','Please try that question again. You can also explore the portfolio.',context.section,{clip:'offline'});
    state.textContent='Guide unavailable';
  }finally{
    if(running?.controller===controller){
      running=null;
      setBusy(false);
    }
  }
  if(audible&&!signal.aborted)speak();
}
el('ask').addEventListener('submit',e=>{e.preventDefault();ask(el('question').value)});
suggest();
function navigate(initial){
  const hash=location.hash.slice(1);
  const front=!hash||hash==='guide';
  const wasGuide=root.classList.contains('guide-open');
  root.classList.toggle('guide-open',front);
  if(front){
    panel.toggleAttribute('data-ready',!running);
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

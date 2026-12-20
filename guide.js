import {createGuide} from './search.js?v=goat1';
import topics from './topics.js?v=goat1';
import motion from './timing.js?v=goat1';

const el=id=>document.getElementById(id);
const root=document.documentElement, panel=el('guide'), voice=el('narration'), music=el('soundtrack');
const engine=createGuide(topics);
const lookup=new Map(topics.map(row=>[row[0],row]));
const sections={home:'Meet Haari',experience:'See experience',projects:'View projects',achievements:'Education & honors',expertise:'Explore skills',contact:'Open contact'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current='welcome', audible=true, frame=0, playing=false, request=0, model;
let levels='', priorLevel=0;

function loadModel(){
  if(!model) model=fetch('./assets/potion.dat').then(response=>{
    if(!response.ok)throw Error('Unavailable');
    return response.arrayBuffer();
  }).then(buffer=>{
    engine.model(buffer);
    panel.dataset.search='semantic';
  }).catch(()=>{panel.dataset.search='keywords';model=null});
}
const prompts={
  welcome:['Who is Haari?', 'Top projects', 'His skills'],
  intro:['His career','Top projects','His PhD'],
  projects:['What’s LeJoT?', 'Explain DICE','What else?'],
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

function animateVoice(){
  if(!playing||voice.paused)return;
  const level=(levels.charCodeAt(Math.floor(voice.currentTime*25))||0)/255;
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
  el('listen').lastElementChild.textContent=on?'Stop speaking':current==='welcome'?'Hear me speak':'Play answer';
  if(on&&!reduced.matches&&root.dataset.motion!=='paused')animateVoice();
  else{
    el('speaking-jaw').setAttribute('opacity','0');
    panel.querySelector('.pendant').style.opacity='';
  }
  mix();
}
function stop(){
  request++; voice.pause();indicator(false);
}
function speak(){
  stop();
  const id=request;
  levels=atob(motion[current]);
  voice.src='./assets/voice/'+current+'.mp3';
  voice.play().catch(()=>{
    if(request!==id)return;
    indicator(false);
    el('listen').lastElementChild.textContent='Retry voice';
  });
}
voice.addEventListener('playing',()=>indicator(true));
for(const event of ['pause','ended','waiting','error'])voice.addEventListener(event,()=>indicator(false));
function setVoice(enabled){
  audible=enabled;
  el('voice-toggle').setAttribute('aria-pressed',String(enabled));
  el('voice-toggle').querySelector('span').textContent=enabled?'Voice on':'Voice off';
  if(!enabled)stop();
}
el('voice-toggle').onclick=()=>setVoice(!audible);
el('listen').onclick=()=>{if(playing||!voice.paused)return stop();setVoice(true);speak()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();music.pause()}});
window.addEventListener('pagehide',()=>{stop();music.pause()});
function ask(input){
  const question=input.trim();
  if(!question)return el('question').focus();
  current=engine.match(question,current);
  const [,section,,answer]=lookup.get(current);
  el('question').value='';
  el('question').blur();
  el('last-question').hidden=false;
  el('last-question').textContent=question.replace(/(?:\d[ -]?){7,}/g,'••••••••');
  el('reply').textContent=answer;
  const link=el('reply-link');
  link.hidden=['unknown','welcome'].includes(current);
  link.href='#'+section;
  link.textContent=sections[section]+' →';
  if(audible)speak();
  suggest();
  if(panel.querySelector('.conversation').getBoundingClientRect().top<0) el('guide-heading').scrollIntoView({block:'start'});
}
el('ask').addEventListener('submit',e=>{e.preventDefault();ask(el('question').value)});
suggest();
function navigate(initial){
  const hash=location.hash.slice(1);
  const front=!hash||hash==='guide';
  const wasGuide=root.classList.contains('guide-open');
  root.classList.toggle('guide-open',front);
  if(front){
    loadModel();
    if(!initial){window.scrollTo({top:0,behavior:'instant'});el('guide-heading').tabIndex=-1;el('guide-heading').focus({preventScroll:true})}
    return;
  }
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

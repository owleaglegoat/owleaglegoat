// Keep the actual controls clickable throughout the first-visit tour.
const byId=id=>document.getElementById(id);
const root=document.documentElement;
const tour=byId('tour');
const card=tour.querySelector('.tour-card');
const ring=tour.querySelector('.tour-ring');
const back=byId('tour-back'), next=byId('tour-next');
const launchers=document.querySelectorAll('[data-tour]');
const key='haari-portfolio-tour-v1';
const guideOpen=()=>root.classList.contains('guide-open');
const onHome=()=>location.hash==='#home'||location.hash==='#top';
const launcher=()=>document.querySelector(guideOpen()?'#guide [data-tour]':'#portfolio [data-tour]');
const steps=[
  {selector:'#ask',title:'Ask the AI goat',copy:'Type a question or pick a suggestion. Use Voice to mute or hear my replies.'},
  {selector:'.guide-back',title:'Ask me anytime',copy:'Tap the sparkles to ask the AI goat about Haari’s work.'},
  {selector:'.nav-actions [data-music]',title:'Play the soundtrack',copy:'Tap the music note to play or pause the soundtrack, Windward.'},
  {selector:'#about-orb',title:'Meet Haari',copy:'Tap the glowing orb in the bird’s beak to read Haari’s story.'},
  {selector:'#perch'}
];
const last=steps.length-1;
let seen='', step=-1, target, frame=0, pending=false, resume=false;
try{seen=localStorage.getItem(key)||''}catch{}
function remember(value){
  seen=value;
  try{localStorage.setItem(key,value)}catch{}
}
function close(finished=false,restore=false){
  if(finished)remember('done');
  else if(step===0&&!seen)remember('intro');
  const hadFocus=tour.contains(document.activeElement);
  cancelAnimationFrame(frame);
  frame=0;
  tour.hidden=true;
  step=-1;
  target=null;
  for(const button of launchers)button.setAttribute('aria-expanded','false');
  if(restore&&hadFocus)launcher()?.focus({preventScroll:true});
}
function render(){
  const light=root.dataset.theme==='light';
  const {title,copy}=steps[step];
  byId('tour-title').textContent=title||(light?'Wake the owl':'Wake the eagle');
  byId('tour-copy').textContent=copy||(light
    ? 'Tap the sleeping owl on the branch to switch to dark mode. Wake the eagle to bring back daylight.'
    : 'Tap the sleeping eagle on the branch for daylight. Wake the owl to switch back to dark mode.');
  byId('tour-count').textContent=step?'Quick tour · '+step+' of '+last:'Quick tour';
  tour.querySelector('.tour-dots').hidden=step===0;
  tour.querySelectorAll('.tour-dots i').forEach((dot,i)=>dot.classList.toggle('current',step===i+1));
  back.hidden=step<2;
  next.querySelector('span').textContent=step===0?'Tour portfolio':step===last?'Done':'Next';
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const px=n=>Math.round(n)+'px';
function position(){
  frame=0;
  if(tour.hidden||!target)return;
  const box=target.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const w=root.clientWidth,h=window.innerHeight, margin=14;
  const flying=step===3&&byId('flight-stage').matches('.in-flight,.awaiting-flight');
  if(step===0&&getComputedStyle(card).position==='relative'){
    ring.hidden=true;
    card.dataset.edge='bottom';
    card.style.setProperty('--tip','50%');
    return;
  }
  const rect=flying?byId('flight-stage').getBoundingClientRect():box;
  const cx=rect.left+rect.width/2;
  const cy=rect.top+rect.height*(flying ? .46 : .5);
  const halfWidth=(flying?target.offsetWidth:rect.width)/2+5;
  const halfHeight=(flying?target.offsetHeight:rect.height)/2+5;
  const left=Math.max(5,cx-halfWidth),right=Math.min(w-5,cx+halfWidth);
  const top=cy-halfHeight,bottom=cy+halfHeight;
  Object.assign(ring.style,{left:px(left),top:px(top),width:px(right-left),height:px(bottom-top)});
  ring.hidden=flying;
  const width=card.offsetWidth,height=card.offsetHeight;
  const gap=17;
  let x=clamp(cx-width/2,margin,w-width-margin),y,edge;
  if(step===0&&left>width+gap+margin){
    x=left-width-gap;edge='right';
  }else if(step===3&&bottom+gap+height+margin<=h){
    y=bottom+gap;edge='top';
  }else if((step===3||step===4)&&right+width+gap+margin<w){
    x=right+gap;edge='left';
  }else if(step===3&&left>width+gap+margin){
    x=left-width-gap;edge='right';
  }else if(top>height+gap+margin&&(step===0||step===last||h-bottom<height+gap+margin)){
    y=top-gap-height;edge='bottom';
  }else if(h-bottom>=height+gap+margin){
    y=bottom+gap;edge='top';
  }else if(left>=width+gap+margin){
    x=left-width-gap;edge='right';
  }else{
    y=top>h-bottom?top-height-gap:bottom+gap;
    edge=top>h-bottom?'bottom':'top';
  }
  if((step===1||step===2)&&w>940&&edge==='top'){
    x=clamp(cx-width+36,margin,w-width-margin);
  }
  y=clamp(y??cy-height*.5,margin,h-height-margin);
  card.style.left=px(x);
  card.style.top=px(y);
  card.dataset.edge=edge;
  card.style.setProperty('--tip',px(edge==='top'||edge==='bottom'
    ?clamp(cx-x,26,width-26):clamp(cy-y,25,height-25)));
}
function queuePosition(){
  if(!tour.hidden&&!frame)frame=requestAnimationFrame(position);
}
function show(index,focus=true){
  if(index<0||index>last||guideOpen()!==(index===0))return;
  target=document.querySelector(steps[index].selector);
  if(!target)return;
  step=index;
  if(step===0)target.before(tour);
  else if(tour.parentElement!==document.body)document.body.append(tour);
  tour.dataset.step=String(step);
  tour.hidden=false;
  launcher().setAttribute('aria-expanded','true');
  render();
  const anchor=step===3?byId('flight-stage'):target;
  const box=anchor.getBoundingClientRect();
  const minTop=guideOpen()?12:byId('site-header').offsetHeight+12;
  if(step!==1&&step!==2&&(box.bottom>innerHeight-12||box.top<minTop)){
    // Don't move the visitor down the welcome screen before they've seen it.
    if(focus||step!==0)anchor.scrollIntoView({behavior:'instant',block:'center'});
  }
  position();
  if(focus)next.focus({preventScroll:true});
}
function start(){
  if(!tour.hidden){close(true,true);return}
  if(guideOpen())show(0);
  else if(onHome()&&scrollY<100)show(1);
  else enterTour();
}
function enterTour(){
  close();
  pending=true;
  if(location.hash==='#home'){
    pending=false;
    byId('home').scrollIntoView({behavior:'instant',block:'start'});
    show(1);
  }else location.hash='home';
}
function visit(){
  const requested=pending;
  pending=false;
  resume=false;
  if(!tour.hidden)close(step>0);
  if(guideOpen()){
    if(!seen)show(0,false);
  }else if(onHome()&&(requested||seen!=='done')){
    show(1,requested);
  }
}
for(const button of launchers)button.addEventListener('click',start);
byId('tour-skip').addEventListener('click',()=>close(true,true));
next.addEventListener('click',()=>{
  if(step===0)enterTour();
  else if(step===last)close(true,true);
  else show(step+1);
});
back.addEventListener('click',()=>show(step-1));
// The dialog manages its own focus. Continue the tour only when it closes.
byId('about-orb').addEventListener('click',()=>{
  if(step===3){resume=true;close()}
});
byId('about-modal').addEventListener('close',()=>{
  if(resume&&!guideOpen()&&onHome())show(last);
  resume=false;
});
document.addEventListener('themechange',()=>{
  if(step===last){render();queuePosition()}
});
document.addEventListener('click',event=>{
  if(tour.hidden||tour.contains(event.target)||event.target.closest('[data-tour]'))return;
  if(step===0&&target.contains(event.target)){close();return}
  if(target.contains(event.target)&&step!==1)return;
  // A normal visit to the portfolio is still welcome to start its own four tips.
  close(step>0);
},true);
document.addEventListener('focusin',event=>{
  if(!tour.hidden&&event.target===byId('question'))close();
});
document.addEventListener('keydown',event=>{
  if(tour.hidden)return;
  if(event.key==='Escape'){
    event.preventDefault();
    close(true,true);
  }else if(event.key==='Tab'&&tour.contains(event.target)){
    const first=step===last?back:byId('tour-skip');
    if((event.shiftKey&&event.target===first)||(!event.shiftKey&&event.target===next)){
      event.preventDefault();
      (step===0?byId('question'):target).focus({preventScroll:true});
    }
  }else if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k')close(step>0);
});
function scroll(){
  if(tour.hidden)return;
  if(step===0&&getComputedStyle(card).position==='relative')return;
  const r=target.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight||(!guideOpen()&&byId('home').getBoundingClientRect().bottom<100)){
    close(step>0);
  }else queuePosition();
}
window.addEventListener('scroll',scroll,{passive:true});
window.addEventListener('resize',queuePosition,{passive:true});
window.addEventListener('hashchange',()=>requestAnimationFrame(visit));
if('ResizeObserver' in window){
  const observer=new ResizeObserver(queuePosition);
  for(const node of [card,byId('guide'),byId('home'),byId('site-header')])observer.observe(node);
}
new MutationObserver(()=>{if(step===3)queuePosition()}).observe(byId('flight-stage'),{attributes:true,attributeFilter:['class']});
document.fonts?.ready.then(queuePosition);
requestAnimationFrame(visit);

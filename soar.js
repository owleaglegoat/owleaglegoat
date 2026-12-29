const dialog = document.getElementById('career-flight');
const canvas = dialog.querySelector('canvas');
const root = document.documentElement;
const controls = dialog.querySelector('.soar-chapters');
const instructions = dialog.querySelector('.soar-instructions span');
const clock = dialog.querySelector('time');
const caption = dialog.querySelector('.soar-copy');
const play = document.getElementById('soar-play');
const theme = document.getElementById('soar-theme');
const projects = document.getElementById('soar-projects');
const experience = document.getElementById('experience');
const chapters = [
  {key:'beyond',name:'Beyond IT',title:'A business in',accent:'virtual reality.',
   fact:'I founded Beyond IT Technologies and delivered seven VR and AR projects, earning US$10,000.'},
  {key:'utp',name:'UTP',title:'AI in the',accent:'research lab.',
   fact:'I led 6+ applied AI projects across UTP research centres and the PETRONAS Leadership Centre.'},
  {key:'dell',name:'Dell',title:'A faster way',accent:'to troubleshoot.',
   fact:'I built a web tool that cut network diagnostic time by 60% for 50+ engineers at Dell.'},
  {key:'lenovo',name:'Lenovo',title:'Leading a team',accent:'at Lenovo.',
   fact:'I lead a six-person AI Workbench team. We cut data onboarding from seven days to half a day.'}
];
const seconds = 8;
const duration = seconds * chapters.length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene, elapsed = 0, index = -1, previousTime, frame = 0, day, playing, loading;
const buttons = chapters.map(({name},i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.onclick = () => seek(i);
  controls.append(b);
  return b;
});
function setChapter(i) {
  index = i;
  const {key,name,title,accent,fact} = chapters[i];
  const start = experience.querySelector('[data-employer="'+key+'"] time');
  caption.querySelector('.soar-date').textContent = start.textContent + '  ·  ' + name;
  const emphasis = document.createElement('em');
  emphasis.textContent = accent;
  caption.querySelector('h2').replaceChildren(title,emphasis);
  caption.querySelector('.soar-fact').textContent = fact;
  buttons.forEach((b,n) => b.setAttribute('aria-current',String(i===n)));
  projects.hidden = i !== chapters.length - 1;
  if(playing && !reduced.matches && caption.animate){
    caption.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
      {duration:580,easing:'cubic-bezier(.18,.83,.25,1)'});
  }
}
function syncControls() {
  const ended = elapsed >= duration;
  dialog.classList.toggle('is-still',!playing);
  instructions.textContent = theme.hidden ? 'Choose a chapter' : ended ? 'Replay or pick a chapter' :
    playing ? 'Move or drag to steer' : 'Press play or pick a chapter';
  const label = ended ? 'Replay flight' : playing ? 'Pause flight' : 'Play flight';
  play.setAttribute('aria-label',label);
  play.title = label;
  play.querySelector('path').setAttribute('d',ended ? 'M4 10a8 8 0 1 1 1 6M4 4v6h6' :
    playing ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8Z');
  theme.title = day ? 'Fly with the owl at night' : 'Fly with the eagle by day';
  theme.setAttribute('aria-label',theme.title);
}
function draw() {
  const i = Math.min(chapters.length-1, Math.floor(elapsed / seconds));
  if(i !== index)setChapter(i);
  const time = '0:' + String(Math.floor(elapsed)).padStart(2,'0') + ' / 0:32';
  if(clock.textContent !== time)clock.textContent = time;
  buttons.forEach((b,n) => b.style.setProperty('--progress', Math.max(0,Math.min(1,elapsed/seconds-n)).toFixed(4)));
  scene?.draw(elapsed,day);
}
function tick(now) {
  frame = 0;
  if(!playing || !dialog.open || document.hidden)return;
  if(previousTime === undefined)previousTime = now;
  const delta = now - previousTime;
  if(delta >= 1000/40){
    previousTime = now;
    elapsed = Math.min(duration, elapsed + delta/1000);
    draw();
    if(elapsed === duration){setPlaying(false);return}
  }
  frame = requestAnimationFrame(tick);
}
function setPlaying(value) {
  playing = value;
  previousTime = undefined;
  cancelAnimationFrame(frame);
  frame = playing && dialog.open && !document.hidden ? requestAnimationFrame(tick) : 0;
  syncControls();
}
function seek(i) {
  elapsed = ((i + chapters.length) % chapters.length) * seconds;
  previousTime = undefined;
  scene?.reset();
  draw();
  syncControls();
}
async function openFlight() {
  if(dialog.open)return;
  day = root.dataset.theme === 'light';
  index = -1;
  elapsed = 0;
  dialog.showModal();
  const flight = {};
  loading = flight;
  dialog.classList.remove('static-scene');
  theme.hidden = false;
  play.disabled = true;
  document.dispatchEvent(new Event('reading-news'));
  document.dispatchEvent(new CustomEvent('career-flight',{detail:true}));
  setPlaying(false);
  draw();
  // No scenery assets or drawing buffers until the visitor requests a flight.
  try {
    const {createValley} = await import('./valley.js?v=1');
    if(!dialog.open || loading !== flight)return;
    scene = createValley(canvas);
    scene.resize();
    draw();
  } catch {
    if(!dialog.open || loading !== flight)return;
    scene?.release();
    scene = undefined;
    dialog.classList.add('static-scene');
    theme.hidden = true;
  }
  play.disabled = false;
  setPlaying(!reduced.matches && root.dataset.motion==='running');
}
play.onclick = () => {
  if(elapsed >= duration)seek(0);
  setPlaying(!playing);
};
theme.onclick = () => {
  day = !day;
  scene?.reset();
  draw();
  syncControls();
};
document.getElementById('soar-close').onclick = () => dialog.close();
document.getElementById('soar-role').onclick = () => {
  dialog.close();
  experience.dispatchEvent(new CustomEvent('show-career',{detail:chapters[index].key}));
  if(location.hash!=='#experience')location.hash='experience';
  experience.scrollIntoView({block:'start',behavior:'instant'});
  experience.querySelector('.trail-stop[aria-pressed=true]')?.focus({preventScroll:true});
};
projects.onclick = () => dialog.close();
dialog.addEventListener('keydown', event => {
  if(event.altKey || event.ctrlKey || event.metaKey)return;
  if(event.key==='ArrowLeft' || event.key==='ArrowRight'){
    event.preventDefault();
    seek(index + (event.key==='ArrowLeft' ? -1 : 1));
  }
});
dialog.addEventListener('close', () => {
  if(dialog.open)return;
  loading = undefined;
  setPlaying(false);
  document.dispatchEvent(new CustomEvent('career-flight',{detail:false}));
  scene?.release();
  scene = undefined;
});
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()});
window.addEventListener('resize',()=>{if(dialog.open && scene){scene.resize();draw()}});
document.addEventListener('visibilitychange',()=>{if(dialog.open)setPlaying(playing)});
reduced.addEventListener('change',()=>{if(dialog.open && reduced.matches)setPlaying(false)});
for(const button of document.querySelectorAll('.story-launch')){
  button.onclick = openFlight;
  button.hidden = false;
}

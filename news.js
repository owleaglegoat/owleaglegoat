import {stories,searchStories,googleSearch,indexes,lookup} from './stories.js?v=p3';
import {node,link,thumb,sourcePreview,installPreviews} from './previews.js?v=p3';

const $=id=>document.getElementById(id);
const panel=$('news-browser'), modal=$('news-dialog'), input=$('news-query');
const results=$('news-list'), article=$('news-story'), status=$('news-status');
const filters=[...$('news-types').children], live=$('news-live');
const compact=matchMedia('(max-width:760px)');
let type='All', selection=stories[0], extra=[], opener;
function byline(s){
  return [s.source,s.platform,s.date].filter(Boolean).join(' · ');
}
function back(){
  if(article.querySelector('iframe'))read(selection);
  panel.classList.remove('reading');
  if(compact.matches){
    results.querySelector('[aria-current="true"]')?.focus({preventScroll:true});
    if(!modal.open)panel.scrollIntoView({block:'start',behavior:'instant'});
  }
}
function read(item,focus=false){
  selection=item;
  article.hidden=!item;
  article.replaceChildren();
  if(!item)return;
  const backBtn=node('button','news-back','← All results');
  backBtn.type='button';
  backBtn.onclick=back;
  const h=node('h3','',item.title);
  const info=node('p','news-source',byline(item));
  const mainLink=link('Open '+item.source+(item.language?' · '+item.language:''),item.url,'news-original');
  article.append(backBtn,sourcePreview(item),info,h);
  if(item.summary)article.append(node('p','news-lead',item.summary));
  if(item.detail)article.append(node('p','news-detail',item.detail));
  article.append(mainLink);
  if(item.more)article.append(link(item.more.label,item.more.url,'news-more'));
  for(const btn of results.querySelectorAll('[data-id]'))btn.setAttribute('aria-current',String(btn.dataset.id===item.id));
  if(focus){
    panel.classList.add('reading');
    article.focus({preventScroll:true});
    if(!modal.open && compact.matches)panel.scrollIntoView({block:'start',behavior:'instant'});
  }
  article.scrollTop=0;
}
function render(reset=true){
  $('news-google').href=googleSearch(input.value,type);
  for(const f of filters)f.setAttribute('aria-pressed',String(f.textContent===type));
  const found=searchStories(input.value,type);
  const web=searchStories(input.value,type,extra);
  const n=found.length+web.length;
  $('news-count').textContent=n+' result'+(n===1?'':'s')+' for Haari';
  results.replaceChildren();
  if(reset){
    panel.classList.remove('reading');
    results.scrollTop=0;
  }
  const all=[...found,...web];
  for(const item of all){
    if(item===web[0])results.append(node('p','news-live-label','Live matches · unreviewed'));
    const btn=node('button','news-item');
    btn.type='button';
    btn.dataset.id=item.id;
    btn.append(thumb(item),node('span','',byline(item)),node('strong','',item.title));
    btn.onclick=()=>read(item,true);
    results.append(btn);
  }
  if(!n){
    const box=node('div','news-empty');
    box.append(node('strong','','No stories found'),node('p','','Try “gold”, “PETRONAS” or “VR”, or search Google for more results.'));
    const clear=node('button','','Show all stories');
    clear.type='button';
    clear.onclick=()=>{type='All';input.value='';render();input.focus()};
    box.append(clear);
    results.append(box);
  }
  panel.classList.toggle('no-story',!all.length);
  if(reset||!all.includes(selection))read(all.includes(selection)?selection:all[0]);
  else if(selection)results.querySelector('[data-id="'+selection.id+'"]')?.setAttribute('aria-current','true');
}
input.addEventListener('input',()=>render());
$('news-search').onsubmit=e=>{e.preventDefault();render();results.querySelector('.news-item')?.focus()};
for(const f of filters)f.onclick=()=>{type=f.textContent;render()};
function open(reader,item){
  opener=reader;
  if(item){
    type='All';
    input.value='';
    selection=item;
    render();
  }
  if(!modal.open){
    modal.append(panel);
    modal.showModal();
    document.dispatchEvent(new Event('reading-news'));
  }
  if(item)read(item,true);
  else if(panel.classList.contains('reading')&&selection)read(selection,true);
  else {
    panel.classList.remove('reading');
    (compact.matches?$('news-close'):input).focus({preventScroll:true});
  }
}
document.querySelectorAll('[data-news-open]').forEach(b=>b.addEventListener('click',()=>open(b)));
$('reply-link').addEventListener('click',e=>{
  const story=stories.find(s=>s.id===e.currentTarget.dataset.story);
  if(story){e.preventDefault();open(e.currentTarget,story)}
});
$('news-close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{
  $('news-home').append(panel);
  if(article.querySelector('iframe'))read(selection);
  panel.classList.remove('reading');
  opener?.focus({preventScroll:true});
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
window.addEventListener('hashchange',()=>{if(modal.open)modal.close()});
live.onclick=async()=>{
  live.disabled=true;
  status.hidden=false;
  status.textContent='Checking news on GDELT and papers on Crossref for Haarinesh Selvaraju…';
  const checks=await Promise.allSettled(indexes.map(index=>lookup(index)));
  const unique=new Map(), notes=[];
  checks.forEach((check,i)=>{
    const label=indexes[i].label;
    if(check.status!=='fulfilled'){notes.push((label==='GDELT'?'Live news':'Paper lookup')+' unavailable.');return}
    const matches=check.value.filter(item=>!item.verified);
    for(const item of matches)unique.set(item.url,item);
    const existing=check.value.length-matches.length;
    const single=matches.length===1;
    const kind=label==='GDELT'?(single?'news story':'news stories'):(single?'paper':'papers');
    notes.push((matches.length||'No')+' new '+kind+' on '+label+'.'+(existing?' '+existing+' already listed.':''));
  });
  extra=[...unique.values()].map((item,i)=>({...item,id:'live-'+i}));
  status.textContent=notes.join(' ')+(extra.length?' See live matches below.':'');
  if(checks[0].status==='rejected'){
    status.append(link('Try Google News','https://news.google.com/search?q=%22Haarinesh%20Selvaraju%22&hl=en-MY&gl=MY&ceid=MY%3Aen'));
  }
  if(extra.length){type='All';input.value='';}
  render(extra.length>0);
  setTimeout(()=>{live.disabled=false},6000);
};
render();
installPreviews();

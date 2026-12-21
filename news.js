import {stories,searchStories,googleSearch,indexes,lookup} from './stories.js?v=n1';

const $=id=>document.getElementById(id);
const panel=$('news-browser'), modal=$('news-dialog'), input=$('news-query');
const results=$('news-list'), article=$('news-story'), status=$('news-status');
const filters=[...$('news-types').children], live=$('news-live');
const compact=matchMedia('(max-width:760px)');
let type='All', selection=stories[0], extra=[], opener;
const icons={
  medal:'M7 2h10l-2 6H9z M6 14a6 6 0 1 0 12 0 6 6 0 0 0-12 0 M12 11.5v5m-2.5-2.5h5',
  stage:'M2 9l10-5 10 5-10 5z M6 11v5q6 5 12 0v-5M22 9v8',
  speech:'M4 4h16v12H9l-5 4z M8 8h8M8 12h5',
  vr:'M2 8q0-2 3-2h14q3 0 3 2v8q0 2-3 2h-3l-4-4-4 4H5q-3 0-3-2zM6 11h2m8 0h2',
  light:'M3 13q9 15 18 0z M12 2q-6 7 0 9 6-2 0-9M3 5l2 2m16-2-2 2',
  fruit:'M4 14a8 7 0 1 0 16 0 8 7 0 0 0-16 0 M12 7C4 13 12 28 15 17Q17 11 12 7Q11 2 6 3Q7 7 12 7L16 3',
  data:'M3 3v17h18M7 16v-4m5 4V8m5 8V5'
};
function node(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
function link(label,href,cls){
  const a=node('a',cls,label+' ↗');
  a.href=href;
  a.target='_blank';
  a.rel='noopener noreferrer';
  return a;
}
function byline(s){
  return [s.source,s.platform,s.date].filter(Boolean).join(' · ');
}
function back(){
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
  const banner=node('div','news-mast');
  banner.dataset.art=item.art;
  // Only the paths defined above are used as markup.
  banner.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[item.art]+'"/></svg>';
  banner.append(node('span','',item.type+'  /  '+item.date));
  const h=node('h3','',item.title);
  const info=node('p','news-source',byline(item));
  const mainLink=link('Open '+item.source+(item.language?' · '+item.language:''),item.url,'news-original');
  article.append(backBtn,banner,info,h,node('p','news-lead',item.summary),node('p','news-detail',item.detail),mainLink);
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
  for(const item of found){
    const btn=node('button','news-item');
    btn.type='button';
    btn.dataset.id=item.id;
    btn.append(node('span','',byline(item)),node('strong','',item.title));
    btn.onclick=()=>read(item,true);
    results.append(btn);
  }
  if(web.length){
    results.append(node('p','news-live-label','Live matches · unreviewed'));
    for(const item of web){
      const a=link('',item.url,'news-item');
      a.replaceChildren(node('span','',byline(item)),node('strong','',item.title+' ↗'));
      results.append(a);
    }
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
  panel.classList.toggle('no-story',!found.length);
  if(reset||!found.includes(selection))read(found.includes(selection)?selection:found[0]);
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
  extra=[...unique.values()];
  status.textContent=notes.join(' ')+(extra.length?' See live matches below.':'');
  if(checks[0].status==='rejected'){
    status.append(link('Try Google News','https://news.google.com/search?q=%22Haarinesh%20Selvaraju%22&hl=en-MY&gl=MY&ceid=MY%3Aen'));
  }
  if(extra.length){type='All';input.value='';}
  render(extra.length>0);
  setTimeout(()=>{live.disabled=false},6000);
};
render();

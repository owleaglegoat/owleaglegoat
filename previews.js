// Only reviewed public URLs can create a frame. Never embed URLs from search results.
import {stories} from './stories.js?v=p3';
const catalog=Object.fromEntries(stories.map(s=>[s.id,s]));
const linkedin='https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:';
const pages={
  gold:{brand:'Astro AWANI',headline:'UTP terus unggul, 1,441 graduan dirai gemilang',
    photo:'https://media.astroawani.com/awani/media/article/2025/Nov/24/71763959365_freesize.jpg',alt:'Chancellor’s Award recipients at UTP’s 25th convocation',
    quote:'Anugerah Canselor Emas – Haarinesh Selvaraju (Sains Komputer)',credit:'Photo by UTP via Astro Awani'},
  stage:{brand:'BERNAMA',headline:'UTP Rai Konvokesyen Ke-25, Catat Separuh Abad Keunggulan Dan Inovasi',
    url:catalog.stage.more.url,photo:'https://web14.bernama.com/storage/photos/0705886d63a2fa176aa5838ecb45786c69004b3838e64',
    alt:'Haarinesh receiving the Chancellor’s Gold Award from Tan Sri Zaharah Ibrahim',credit:'Photo by Bernama'},
  speech:{brand:'Zamri Abdullah',frame:linkedin+'7388439824128585728',
    quote:'As the recipient spoke, I suddenly heard my name mentioned. Just briefly. Unexpectedly. But it meant so much.'},
  scholar:{brand:'PETRONAS',frame:linkedin+'7261245197861150720',
    quote:'We sit, eat and share stories as a family, and I especially love making traditional sweets.'},
  vr:{brand:'UTP Press',frame:catalog.vr.url,pdf:'https://pressjournal.utp.edu.my/index.php/PJST/article/download/112/90',
    paper:'Empowering Human-Like Non-Player Character Interactions in Virtual Reality Through Large Language Models',
    page:'PLATFORM  ·  Vol. 7, No. 2',photo:'./assets/previews/vr-scene.png',alt:'A job interview in the VR training environment',
    credit:'Figure 6 · Selvaraju et al. · CC BY 4.0'},
  harvest:{brand:'UiTM',pdf:'https://ir.uitm.edu.my/id/eprint/105328/1/105328.pdf#page=5',
    paper:'Automated Rockmelon Grading Technology',page:'i-IDeA 2024  ·  pp. 199–202'},
  data:{brand:'ResearchGate',paper:'Analysis of the Salary for Cyber Security and AI/ML Professionals Worldwide',
    page:'Technical report  ·  March 2023'},
  fifa:{brand:'Lenovo StoryHub',headline:'All 48 Teams Use FIFA AI Pro at FIFA World Cup 2026',
    photo:'https://media.lenovonews.fiestic.com/cdn-cgi/image/format=auto,onerror=redirect/2026/07/FIFA-AI-Pro-pitch-interface-1024x576.png',alt:'FIFA AI Pro interface from Lenovo StoryHub',credit:'Lenovo StoryHub',
    frame:'https://news.lenovo.com/pressroom/press-releases/all-48-teams-use-fifa-ai-pro-world-cup-2026/'}
};
catalog.fifa={id:'fifa',source:'Lenovo StoryHub',url:pages.fifa.frame,title:'FIFA AI Pro',date:'16 Jul 2026',
  summary:'Lenovo’s coverage shows how analysts use FIFA AI Pro to explore match data. Haari’s work on the project included interface design, prompt optimization and load testing.'};

export function node(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
export function link(label,href,cls){
  const a=node('a',cls,label+' ↗');
  a.href=href;a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function button(label,cls,click){
  const b=node('button',cls,label);
  b.type='button';b.onclick=click;
  return b;
}
function picture(src,alt,cls){
  const image=node('img',cls);
  image.alt=alt;image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
  image.onerror=()=>image.hidden=true;
  image.src=src;
  return image;
}
function titlePage(id){
  const p=pages[id];
  if(id==='data'){
    const cover=node('div','report-cover');
    cover.append(node('small','',p.page),node('strong','',p.paper),node('span','','Haarinesh Selvaraju et al. · UTP'));
    return cover;
  }
  return picture('./assets/previews/'+id+'.png',p.paper,'paper-heading');
}
export function thumb(item){
  const p=pages[item.id];
  const t=node('span','source-thumb '+item.id);
  t.setAttribute('aria-hidden','true');
  t.append(node('b','',item.platform?'in':item.id==='vr'?'VR':p?.brand||item.type));
  if(p?.photo)t.append(picture(p.photo,'',''));
  return t;
}
function sourceBody(item){
  const p=pages[item.id]||{};
  const body=node('div','source-page '+item.id);
  if(p.paper){
    body.append(titlePage(item.id));
    if(item.id==='harvest'){
      body.append(node('small','',p.page),node('h4','','Research summary'));
      body.append(node('p','paper-text','The grading system pairs a camera with a weighing scale. It uses the fruit’s appearance and mass to assign a grade consistently.'),
        node('small','','Summary · Chua et al. · UiTM'));
    }
    if(item.id==='data'){
      body.append(node('h4','','3.1   Data explanation'));
      for(const [field,count] of [['Cybersecurity','1,248'],['AI and machine learning','2,054']]){
        const row=node('div','report-row',field);
        row.append(node('strong','',count+' records'));body.append(row);
      }
    }
  }else if(item.platform){
    const by=node('div','post-by');
    by.append(node('b','','in'),node('strong','',p.brand),node('small','',item.date));
    body.append(by,node('blockquote','','“'+p.quote+'”'));
  }else{
    const head=node('div','press-head');
    head.append(node('b','',p.brand||item.source),node('small','',item.date||item.type));
    body.append(head,node('h4','',p.headline||item.title));
  }
  if(p.photo){
    const figure=node('figure','source-photo');
    const img=picture(p.photo,p.alt,'');
    img.onerror=()=>figure.hidden=true;
    figure.append(img,node('figcaption','',p.credit));body.append(figure);
  }
  if(!item.platform&&p.quote)body.append(node('blockquote','',p.quote));
  if(item.live)body.append(node('small','','Live result · Unreviewed'));
  return body;
}
export function sourcePreview(item,large=false){
  const p=pages[item.id]||{};
  const url=p.url||item.url;
  const view=node('div','source-view');
  const bar=node('div','source-bar');
  bar.append(link(new URL(url).hostname.replace(/^www\./,''),url,'source-url'));
  if(!large){
    const expand=button('Expand','expand-source',()=>{
      // Move the source to the expanded reader, stopping any active video.
      const frame=view.querySelector('iframe');
      if(frame)frame.remove();
      openSource(item);
      if(frame)dialog.addEventListener('close',()=>{
        if(!view.isConnected)return;
        if(item.platform)view.querySelector('.source-page').prepend(frame);
        else view.append(frame);
      },{once:true});
    });
    expand.setAttribute('aria-haspopup','dialog');
    expand.setAttribute('aria-label','Expand preview');
    bar.append(expand);
  }
  if(p.pdf)bar.append(link('PDF',p.pdf,'open-pdf'));
  const page=sourceBody(item);
  view.append(bar,page);
  if(p.frame){
    const frame=node('iframe','web-preview');
    frame.title='Original · '+p.brand;
    frame.loading='lazy';
    frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.src=p.frame;
    if(item.platform){
      // Keep a readable excerpt below the post even if a network blocks LinkedIn.
      page.prepend(frame);
    }else{
      const toggle=button('View website','visit-site',()=>{
        const showSite=!page.hidden;
        toggle.textContent=showSite?'Show preview':'View website';
        page.hidden=showSite;
        if(showSite)view.append(frame);
        else frame.remove();
      });
      bar.insertBefore(toggle,bar.children[1]||null);
    }
  }
  return view;
}
const dialog=document.getElementById('source-preview');
function present(title,content,caption){
  const head=node('div','preview-head');
  const heading=node('h2','',title);
  heading.id='preview-title';
  const close=button('×','close-preview',()=>dialog.close());
  close.setAttribute('aria-label','Close preview');
  head.append(heading,close);
  const scroll=node('div','preview-scroll');
  scroll.tabIndex=0;
  scroll.append(content);
  if(caption)scroll.append(caption);
  dialog.replaceChildren(head,scroll);
  dialog.showModal();
  document.dispatchEvent(new Event('reading-news'));
}
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>dialog.replaceChildren());
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()});
function openSource(item){
  const notes=node('div','preview-notes');
  for(const text of [item.summary,item.detail])if(text)notes.append(node('p','',text));
  notes.append(link('Open '+item.source,item.url,''));
  present(item.title,sourcePreview(item,true),notes);
}

// Interactive illustrations use only made-up inputs. They do not request the case files.
const demos={
  'lejot-databricks':{title:'Choose a cluster',topic:'LeJoT',sub:'Select a deadline to see the lowest-cost option that finishes in time.',
    options:['15 min','30 min','45 min'],
    rows:[['Small','42 min','$3.20',41],['Medium','24 min','$5.60',72],['Large','12 min','$7.80',100]]},
  'ludp-dice':{title:'Import a dataset',topic:'DICE',sub:'Choose a table to see which checks pass before the import runs.',
    options:['Orders','Customers','Products'],
    results:[
      [['Schema','4 columns','Ready'],['Order ID','240 unique','Passed'],['Destination','Lakehouse','240 rows']],
      [['Schema','5 columns','Ready'],['Customer ID','2 missing','Review'],['Destination','Lakehouse','Paused']],
      [['Schema','3 columns','Ready'],['Product ID','80 unique','Passed'],['Destination','Lakehouse','80 rows']]
    ]},
  'gtm-na-migration':{title:'Validate a migration',topic:'GTM',sub:'Compare the source and destination tables. A mismatch flags the table for review.',
    options:['Row count','Unique IDs','Order totals'],
    results:[
      [['Source','Orders','12,480'],['Destination','Orders','12,464'],['Difference','Review','16 rows']],
      [['Source','Customers','3,120'],['Destination','Customers','3,120'],['Difference','Matched','0 IDs']],
      [['Source','Orders','$47,320'],['Destination','Orders','$47,320'],['Difference','Matched','$0']]
    ]}
};
const sources={'fifa-ai-pro':'fifa','vr-llm-npcs':'vr','rockmelon-grading':'harvest'};
function dashboard(id,mini=false){
  const d=demos[id];
  const box=node('div','sample-board '+id+(mini?' mini':''));
  const cap=node('div','sample-caption');
  cap.append(node('b','',d.topic),node('span','','Sample data'));
  box.append(cap,node('strong','sample-title',d.title));
  const table=node('div','sample-table'), choices=node('div','sample-choices');
  if(!mini){
    table.setAttribute('aria-live','polite');
    box.append(node('p','',d.sub),choices);
    d.options.forEach((label,index)=>choices.append(button(label,'',()=>draw(index))));
  }
  function draw(index){
    [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    table.replaceChildren();
    const rows=d.rows||d.results[index];
    for(const [i,[name,value,stat,size]] of rows.entries()){
      const row=node('div','sample-entry');
      if(d.rows&&i===2-index)row.classList.add('chosen');
      row.append(node('span','',name),node('span','',value),node('b','',stat));
      if(size)row.style.setProperty('--bar',size+'%');
      table.append(row);
    }
    if(!mini){
      const best=d.rows?.[2-index];
      const note=best?best[0]+' meets the deadline for '+best[2]+' per run.':
        id==='ludp-dice'?(index===1?'Add the two missing IDs before importing.':'All checks passed. The table is ready to import.'):
        index===0?'Reconcile the 16 missing orders before switching over.':'The values match for this check.';
      table.append(node('p','sample-result',note));
    }
  }
  draw(d.rows?1:0);box.append(table);
  return box;
}
export function installPreviews(){
  for(const trigger of document.querySelectorAll('[data-preview]')){
    const id=trigger.dataset.preview;
    const story=catalog[sources[id]],demo=demos[id];
    const title=trigger.closest('article').querySelector('h3').textContent;
    trigger.setAttribute('aria-label','Preview '+title);
    if(demo){
      trigger.append(dashboard(id,true));
      trigger.onclick=()=>present(title,dashboard(id));
    }else if(story){
      const p=pages[story.id];
      const artwork=node('div','project-art '+story.id);
      if(story.id==='harvest')artwork.append(titlePage(story.id));
      else{
        const text=node('strong','art-backup',story.id==='fifa'?'FIFA AI Pro':story.title);
        artwork.append(text,picture(p.photo,p.alt,''));
      }
      trigger.append(artwork);
      trigger.onclick=()=>openSource(story);
    }else continue;
    trigger.append(node('span','preview-action',demo?'Try example ↗':story.id==='fifa'?'Preview coverage ↗':'Preview paper ↗'));
    trigger.hidden=false;
  }
  for(const story of stories.filter(s=>pages[s.id]?.paper)){
    const card=button('','paper-item',()=>openSource(story));
    card.setAttribute('aria-haspopup','dialog');
    card.setAttribute('aria-label','Preview paper · '+pages[story.id].paper);
    const cover=node('div','paper-cover');
    cover.append(titlePage(story.id));
    card.append(cover,node('span','paper-source',story.source+'  /  '+story.date),
      node('strong','',story.title),node('span','paper-link','Preview paper ↗'));
    document.getElementById('paper-list').append(card);
  }
  document.getElementById('papers').hidden=false;
}

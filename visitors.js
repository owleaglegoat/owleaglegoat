const endpoint='https://haari-goat-guide.owleaglegoat.workers.dev/visitors';
const key='owleaglegoat:visitor:v1';
const counted='counted';
const isPreview=browser=>new URLSearchParams(browser.location?.search).get('preview')==='1';

// The first attempt gets an anonymous, one-use receipt. A retry sends the
// same receipt. After success, only a local "counted" flag remains.
export async function visit(browser,request=fetch){
  const nav=browser.navigator;
  const register=async()=>{
    let receipt,mode=isPreview(browser)?'preview':'excluded';
    if(mode!=='preview'&&!nav.webdriver&&!nav.globalPrivacyControl&&nav.doNotTrack!=='1'){
      try{
        const storage=browser.localStorage;
        const saved=storage.getItem(key);
        if(saved!==counted){
          const token=saved||browser.crypto.randomUUID();
          if(!saved)storage.setItem(key,token);
          receipt=token;
        }
        mode=counted;
      }catch{} // Read only when storage is blocked.
    }
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7000);
    try{
      const options={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
        redirect:'error',signal:controller.signal,method:receipt?'POST':'GET'};
      if(receipt){
        options.headers={'Content-Type':'application/json'};
        options.body=JSON.stringify({receipt});
      }
      const response=await request(endpoint,options);
      if(!response.ok)throw Error('Counter unavailable');
      const {total,since}=await response.json();
      if(!Number.isSafeInteger(total)||total<0||(total>0&&!Number.isFinite(Date.parse(since)))||
          (receipt&&total===0))throw Error('Invalid visitor count');
      if(receipt){
        try{browser.localStorage.setItem(key,counted)}catch{}
      }
      return {total,since,mode};
    }finally{clearTimeout(timer)}
  };
  return nav.locks?nav.locks.request(key,register):register();
}

// Check again on return, including a restore from the back/forward cache.
// Hidden tabs don't poll. An explicit refresh always bypasses the timer.
export function watchVisitors(browser,update){
  let timer,busy=false,pending=false;
  const visible=()=>browser.document.visibilityState==='visible';
  async function refresh(){
    browser.clearTimeout(timer);
    if(!visible()||busy)return;
    busy=true;
    try{await update()}
    finally{
      busy=false;
      if(visible())timer=browser.setTimeout(refresh,pending?0:60000);
      pending=false;
    }
  }
  browser.document.addEventListener('visibilitychange',refresh);
  browser.addEventListener('online',refresh);
  browser.addEventListener('focus',refresh);
  browser.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
  browser.addEventListener('storage',event=>{
    // Another tab registered this browser while a preview was open.
    if(event.key!==key||event.newValue!==counted)return;
    if(busy)pending=true;
    else refresh();
  });
  refresh();
  return refresh;
}

function install(){
  const dialog=document.getElementById('visitor-info');
  const controls=document.querySelectorAll('.site-visitors');
  const icon=document.getElementById('visitor-icon');
  const totalText=document.getElementById('visitor-total');
  const status=document.getElementById('visitor-status');
  const modeText=document.getElementById('visitor-mode');
  const regular=document.getElementById('visitor-regular');
  const reload=document.getElementById('visitor-refresh');
  const preview=isPreview(window);
  const formatter=new Intl.NumberFormat('en');
  const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'});
  const refresh=watchVisitors(window,update);
  reload.onclick=refresh;
  for(const button of controls){
    button.onclick=()=>{
      if(preview){
        const url=new URL(location.href);
        url.searchParams.delete('preview');
        regular.href=url.href;
        regular.hidden=false;
      }
      dialog.showModal();
      refresh();
    };
    button.title='Check the latest visitor count';
  }
  dialog.addEventListener('click',event=>{
    const box=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||
       event.clientY<box.top||event.clientY>box.bottom))dialog.close();
  });
  window.addEventListener('hashchange',()=>dialog.close());
  function showButtons(label){
    const text=preview?label+' · Preview':label;
    for(const button of controls){
      if(button.textContent===text)continue;
      button.replaceChildren(icon.content.cloneNode(true),document.createTextNode(text));
      button.hidden=false;
    }
  }
  async function update(){
    reload.disabled=true;
    status.textContent='Checking…';
    try{
      const {total,since,mode}=await visit(window);
      const label=formatter.format(total)+(total===1?' visitor':' visitors');
      showButtons(label);
      totalText.textContent=label+(since?' since '+date.format(new Date(since)):'');
      modeText.textContent=mode==='preview'?'Preview mode excludes your visit.':
        mode===counted?'This browser is already counted.':'This visit is excluded by your browser settings.';
      status.textContent='Checked '+new Date().toLocaleTimeString();
    }catch{
      if(!totalText.textContent)showButtons('Visitor count');
      status.textContent=totalText.textContent?'Couldn’t refresh. Showing the last count.':'Count unavailable. Try again.';
    }finally{reload.disabled=false}
  }
}

// Local development, staging and other repositories on this origin do not count.
if(typeof window!=='undefined'&&location.origin==='https://owleaglegoat.github.io'&&
   /^\/owleaglegoat\/(?:index\.html)?$/.test(location.pathname))install();

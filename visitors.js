const endpoint='https://haari-goat-guide.owleaglegoat.workers.dev/visitors';
const key='owleaglegoat:visitor:v1';
const counted='counted';

// The first attempt gets an anonymous, one-use receipt. A retry sends the
// same receipt. After success, only a local "counted" flag remains.
export async function visit(browser,request=fetch){
  const nav=browser.navigator;
  const register=async()=>{
    let receipt;
    if(!nav.webdriver&&!nav.globalPrivacyControl&&nav.doNotTrack!=='1'&&
       new URLSearchParams(browser.location?.search).get('preview')!=='1'){
      try{
        const storage=browser.localStorage;
        const saved=storage.getItem(key);
        if(saved!==counted){
          const token=saved||browser.crypto.randomUUID();
          if(!saved)storage.setItem(key,token);
          receipt=token;
        }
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
      return {total,since};
    }finally{clearTimeout(timer)}
  };
  return nav.locks?nav.locks.request(key,register):register();
}

function install(){
  const dialog=document.getElementById('visitor-info');
  const controls=document.querySelectorAll('.site-visitors');
  const icon=document.getElementById('visitor-icon');
  const formatter=new Intl.NumberFormat('en');
  const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'});
  for(const button of controls){
    button.onclick=()=>dialog.showModal();
    button.title='How visitors are counted';
  }
  dialog.addEventListener('click',event=>{
    const box=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||
       event.clientY<box.top||event.clientY>box.bottom))dialog.close();
  });
  window.addEventListener('hashchange',()=>dialog.close());
  let busy=false,last=0;
  async function update(){
    if(document.visibilityState!=='visible'||busy||Date.now()-last<60000)return;
    busy=true;
    try{
      const {total,since}=await visit(window);
      const label=formatter.format(total)+(total===1?' visitor':' visitors');
      for(const button of controls){
        button.replaceChildren(icon.content.cloneNode(true),document.createTextNode(label));
        button.hidden=false;
      }
      document.getElementById('visitor-total').textContent=label+(since?' since '+date.format(new Date(since)):'');
      last=Date.now();
    }catch{} // Never replace a real total with a fabricated number on failure.
    finally{busy=false}
  }
  document.addEventListener('visibilitychange',update);
  window.addEventListener('online',update);
  window.addEventListener('pageshow',update);
  update();
}

// Local development, staging and other repositories on this origin do not count.
if(typeof window!=='undefined'&&location.origin==='https://owleaglegoat.github.io'&&
   /^\/owleaglegoat\/(?:index\.html)?$/.test(location.pathname))install();

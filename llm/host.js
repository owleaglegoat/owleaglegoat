import {checked,topicState} from './ground.js?v=cloud1';

const endpoint='https://haari-goat-guide.owleaglegoat.workers.dev/ask';

// Only send the public topic identifiers with the visitor's current question.
// A response must pass the same checks in the browser and on the Worker.
export async function askGuide(context,previous,signal,request=fetch){
  const controller=new AbortController();
  const stop=()=>controller.abort();
  signal.throwIfAborted();
  signal.addEventListener('abort',stop,{once:true});
  const timeout=setTimeout(stop,14000);
  try{
    const result=await request(endpoint,{
      method:'POST',mode:'cors',cache:'no-store',redirect:'error',
      credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({question:context.question,previous:topicState(previous)}),
      signal:controller.signal
    });
    if(!result.ok)return {reason:result.status===429?'Busy':result.status===422?'Source check':'AI offline'};
    const data=await result.json();
    const answer=typeof data?.answer==='string'&&data.answer.length<=900&&checked(data.answer,context);
    return answer?{answer,ticket:typeof data.ticket==='string'?data.ticket:undefined}:{reason:'Source check'};
  }catch{
    signal.throwIfAborted();
    return {reason:'AI offline'};
  }finally{
    clearTimeout(timeout);
    signal.removeEventListener('abort',stop);
  }
}

export async function fetchSpeech(answer,ticket,signal,request=fetch){
  const response=await request(new URL('/speak',endpoint),{
    method:'POST',mode:'cors',cache:'no-store',redirect:'error',
    credentials:'omit',referrerPolicy:'no-referrer',signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({answer,ticket})
  });
  if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/mpeg'))throw Error('Voice unavailable');
  const audio=await response.blob();
  if(audio.size<256||audio.size>3000000)throw Error('Invalid voice clip');
  return audio;
}

// Run LiquidAI's instruction model entirely in this tab. No remote completions.
import {Wllama} from './wllama.js';
const weights = 'https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/resolve/657e078c94084481950a2d555a941481f715536b/LFM2.5-350M-Q4_K_M.gguf';
const bytes = 229312224;
const digest = '7e6f72643caafc9a68256686638c4d7916f2cec76d1df478d4c3ddcd95a6aed4';
const storeName = 'haari-llm-v1';
const asset = file => new URL(file, import.meta.url).href;
const key = asset('model-' + digest);
let model;

export async function cached() {
  try {return !!(await (await caches.open(storeName)).match(key))} catch {return false}
}
async function readModel(signal, status) {
  let cache;
  try { cache = await caches.open(storeName) } catch { /* A private tab may not have storage. */ }
  let saved;
  try { saved = await cache?.match(key) } catch {}
  if (saved) {
    status('Reading saved model…');
    const blob = await saved.blob();
    if (blob.size === bytes) return blob;
    await cache.delete(key);
  }
  status('Connecting to Hugging Face…', 0);
  const response = await fetch(weights, {signal, credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'});
  if(!response.ok || !response.body) throw Error('Model download failed');
  const reader=response.body.getReader();
  const data=new Uint8Array(bytes);
  let received=0, last=-1;
  try {
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      if(received+value.byteLength>bytes) throw Error('Unexpected model size');
      data.set(value,received);
      received+=value.byteLength;
      const percent=Math.floor(100*received/bytes);
      if(percent!==last){
        status('Downloading model · '+Math.round(received/1e6)+' of 229 MB',percent);
        last=percent;
      }
    }
  } finally {reader.releaseLock()}
  if(received!==bytes) throw Error('Incomplete download');
  status('Verifying model…');
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==digest) throw Error('Model verification failed');
  signal.throwIfAborted();
  const blob=new Blob([data],{type:'application/octet-stream'});
  try{await cache?.put(key,new Response(blob))}catch{ /* Loading still works for this visit. */ }
  return blob;
}

export async function prepare(signal,status) {
  if(model)return;
  const file=await readModel(signal,status);
  signal.throwIfAborted();
  status('Starting LFM2.5 on this device…');
  const runtime=new Wllama({default:asset('wllama.wasm')},{suppressNativeLog:true,logger:{log(){},warn(){},error(){},debug(){}}});
  runtime.setCompat({wasm:asset('compat.wasm')});
  const cancel=()=>{runtime.exit().catch(()=>{})};
  signal.addEventListener('abort',cancel,{once:true});
  try {
    await runtime.loadModel([file],{
      n_ctx:2048,n_batch:256,n_ubatch:128,n_parallel:1,
      n_threads:1,n_gpu_layers:0,warmup:false,reasoning:false
    });
    signal.throwIfAborted();
    model=runtime;
  } catch (e) {
    await runtime.exit().catch(()=>{});
    throw e;
  } finally {signal.removeEventListener('abort',cancel)}
}
export async function generate(messages,signal,onText) {
  if(!model)throw Error('Model not initialized');
  let output='';
  await model.createChatCompletion({
    messages,stream:true,cache_prompt:true,abortSignal:signal,max_tokens:112,
    temperature:0,top_k:1,top_p:1,penalty_repeat:1.08,
    onData(chunk){
      if(signal.aborted)return;
      const content=chunk.choices?.[0]?.delta?.content;
      if(typeof content==='string' && content) {
        output+=content;
        onText(output);
      }
    }
  });
  signal.throwIfAborted();
  if(!output.trim())throw Error('Empty answer');
  return output.trim();
}
export async function unload(){
  const active=model;
  model=undefined;
  await active?.exit();
}

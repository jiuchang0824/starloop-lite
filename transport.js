// The unmodified Unity bootstrap calls this private fetch adapter. It never
// replaces window.fetch. Each file's ordered bytes flow independently, so
// the game code can compile while the larger scene data is still in transit.
function createTransport(config,progress,fail) {
 const nativeFetch=globalThis.fetch.bind(globalThis);
 const controller=new AbortController();
 const files=new Map(), parts=[], workers=[], active=new Map();
 let closed=false,localDecode,nextId=0,blobURL,turn=0;
 const local=config.inline;
 const url=name=>new URL(config.base+name,document.baseURI).href;
 const toHex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
 async function verify(bytes,sha,size){
  if(bytes.length!==size)throw Error('Resource length mismatch');
  if(globalThis.crypto?.subtle&&toHex(await crypto.subtle.digest('SHA-256',bytes))!==sha)throw Error('Resource checksum mismatch');
 }
 function initPool(){
   if(!globalThis.Worker)return;
   try{
    const js='const decode=('+createDecoder.toString()+')();self.onmessage=async event=>{const {id,bytes,part}=event.data;try{const value=await decode(bytes,part);self.postMessage({id,value},[value.buffer])}catch(err){self.postMessage({id,error:String(err)})}};';
    blobURL=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
    const n=(navigator.hardwareConcurrency||4)>=4?2:1;
    for(let i=0;i<n;i++){
     const w=new Worker(blobURL);
     w.onmessage=({data})=>{
       const task=active.get(data.id);if(!task)return;active.delete(data.id);
       if(data.error)task.reject(Error(data.error));else task.resolve(data.value);
     };
     w.onerror=e=>{e.preventDefault();releasePool(true)};
     workers.push(w)
    }
   }catch{releasePool(true)}
 }
 function releasePool(fallback){
  for(const w of workers)w.terminate();
  workers.length=0;
  if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}
  for(const task of active.values()){
   if(fallback)task.resolve(decode(task.bytes,task.part));else task.reject(Error('Cancelled'));
  }
  active.clear()
 }
 async function decode(bytes,part){
  if(!workers.length){
   localDecode ||= createDecoder();
   return localDecode(bytes,part)
  }
  const id=nextId++;
  return new Promise((resolve,reject)=>{
   active.set(id,{resolve,reject,bytes,part});
   // Retain the compressed bytes until completion for browsers that reject Blob workers.
   workers[turn++%workers.length].postMessage({id,bytes,part})
  })
 }
 const allBytes=config.files.reduce((sum,f)=>sum+f.parts.reduce((n,p)=>n+p.size,0),0);
 let loaded=0,finished=0;
 function update(task,n){
  loaded+=n-task.received;task.received=n;
  progress(loaded,allBytes,finished===parts.length)
 }
 for(const f of config.files){
  const state={ready:new Map(),next:0,n:f.parts.length};
  const path=url(f.key+'.payload');
  const stream=new ReadableStream({start(s){state.s=s}});
  files.set(path,new Response(stream,{headers:{'Content-Length':String(f.size),'Content-Type':f.key==='codeUrl'?'application/wasm':'application/octet-stream'}}));
  f.parts.forEach((part,i)=>parts.push({part,i,state,received:0}));
 }
 function close(){
  if(closed)return;
  closed=true;controller.abort();releasePool(false);files.clear();
  for(const task of parts)task.buffer=null;
  for(const {state} of parts){state.ready.clear();if(state.next<state.n)state.s.error(Error('Cancelled'))}
 }
 // If Pages stalls, read the exact same published asset from this release's GitHub commit.
 // Use a second connection only on a stalled request. Never trust a response without its digest.
 const alternate=!local && location.hostname==='jiuchang0824.github.io' && globalThis.crypto?.subtle &&
    'https://raw.githubusercontent.com/jiuchang0824/starloop-lite/22b559bfa9f60ea3bff9cebd61230566cad6e856/play/';
 // Only store complete, verified, content-addressed pieces. A mirror or retry
 // URL must use the same key as the original so it survives a page reload.
 const saved=(async()=>{
  try{if(!local&&globalThis.crypto?.subtle&&globalThis.caches)return await caches.open('starloop-web-b54-v1')}
  catch{}return null
 })();
 async function compressed(task,attempt){
  const {part}=task,cache=await saved;
  const key=url(part.name);
  if(!attempt&&cache){
   try{
    const hit=await cache.match(key);
    if(hit){
     const bytes=new Uint8Array(await hit.arrayBuffer());
     await verify(bytes,part.sha,part.size);
     update(task,bytes.length);return bytes
    }
   }catch{cache.delete(key).catch(()=>{})}
  }
  const bytes=await download(task,attempt);
  if(local)await verify(bytes,part.sha,part.size);
  if(cache){
   try{cache.put(key,new Response(bytes)).catch(()=>{})}catch{}
  }
  return bytes
 }
 async function download(task,attempt){
  const {part}=task;
  if(local){
   const encoded=document.getElementById(part.name).textContent.trim();
   let bytes;
   if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded);
   else{
    const string=atob(encoded);bytes=new Uint8Array(string.length);
    for(let i=0;i<string.length;i++)bytes[i]=string.charCodeAt(i)
   }
   update(task,bytes.length);return bytes
  }
  const token=new AbortController(),stop=()=>token.abort();
  controller.signal.addEventListener('abort',stop,{once:true});
  let alarm,beginFallback,started=false;
  const delayed=new Promise(resolve=>{beginFallback=resolve});
  function fallback(){if(!started){started=true;beginFallback()}}
  function tick(n,mirror){
   if(token.signal.aborted)return;
   if(n>task.received)update(task,n);
   if(!mirror&&alternate&&!started){
    clearTimeout(alarm);alarm=setTimeout(fallback,10000)
   }
  }
  async function readPart(mirror){
   const address=(mirror?alternate+part.name:url(part.name))+(attempt?'?retry='+attempt:'');
   const request=new AbortController(),cancel=()=>request.abort();
   if(token.signal.aborted)throw Error('Cancelled');
   token.signal.addEventListener('abort',cancel,{once:true});
   let timer;
   function renew(n){clearTimeout(timer);timer=setTimeout(cancel,35000);tick(n,mirror)}
   renew(0);
   try{
    const response=await nativeFetch(address,{signal:request.signal,cache:attempt?'reload':'force-cache',
     priority:activated?(part.priority||'auto'):'low',...(mirror?{credentials:'omit',referrerPolicy:'no-referrer'}:{})});
    if(!response.ok)throw Error('HTTP '+response.status);
    let result;
    if(!response.body?.getReader){
     result=new Uint8Array(await response.arrayBuffer());tick(result.length,mirror)
    }else{
     const input=response.body.getReader();result=new Uint8Array(part.size);
     let at=0;
     for(;;){
      const {done,value}=await input.read();
      if(done)break;
      result.set(value,at);at+=value.byteLength;
      renew(at)
     }
     if(at!==part.size)throw Error('Incomplete response')
    }
    await verify(result,part.sha,part.size);
    return result
   }finally{clearTimeout(timer);token.signal.removeEventListener('abort',cancel)}
  }
  try{
   if(!alternate)return await readPart(false);
   const primary=readPart(false).catch(error=>{fallback();throw error});
   return await Promise.any([primary,delayed.then(()=>readPart(true))])
  }finally{stop();clearTimeout(alarm);controller.signal.removeEventListener('abort',stop)}
 }
 async function processPart(task){
  const {part,i,state}=task;
  for(let attempt=0;!closed;attempt++){
   try{
    const bytes=task.buffer || await compressed(task,attempt);
    task.buffer=null;
    if(closed)return;
    const output=await decode(bytes,part);
    await verify(output,part.hash,part.length);
    if(closed)return;
    if(local)document.getElementById(part.name).remove();
    state.ready.set(i,output);
    while(state.ready.has(state.next)){
     state.s.enqueue(state.ready.get(state.next));state.ready.delete(state.next++)
    }
    if(state.next===state.n)state.s.close();
    finished++;update(task,part.size);
    return
   }catch(err){
    if(closed)return;
    if(local||attempt>=3)throw err;
    update(task,0);
    await new Promise(resolve=>setTimeout(resolve,350*(2**attempt)))
   }
  }
 }
 let next=0;
 // Stage only the original compressed chunks before the player is near.
 // A single queue retains in-flight requests even without Cache Storage.
 let activated=false,queued=[];
 async function run(){
   while(!closed && ((activated && queued.length) || next<parts.length)){
     if(activated && queued.length){await processPart(queued.shift());continue}
     const task=parts[next++];
     if(!activated){
       try{task.buffer=await compressed(task,0)}
       catch{if(closed)return;update(task,0)}
       if(!activated){
         queued.push(task);
         if(queued.length===parts.length && queued.every(t=>t.buffer))progress(allBytes,allBytes,false,true);
         continue
       }
     }
     await processPart(task)
   }
 }
 function pool(n){
   Promise.all(Array.from({length:n},run)).then(()=>{
     if(finished===parts.length)releasePool(false)
   }).catch(error=>{if(!closed){close();fail(error)}})
 }
 function activate(background=false){
   if(activated||closed)return;
   initPool();
   if(background&&!workers.length)return;
   activated=true;
   pool(background?2:4)
 }
 pool(3);
 function fetchForUnity(input,options){
  const key=typeof input==='string'?input:input.url;
  if(!files.has(key))return nativeFetch(input,options);
  const res=files.get(key);files.delete(key);return Promise.resolve(res);
 }
 return {activate,fetch:fetchForUnity,close,paths:Object.fromEntries(config.files.map(f=>[f.key,url(f.key+'.payload')]))}
}

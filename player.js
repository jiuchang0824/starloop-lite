(function(){
 const config = {"base":"play/","options":{"companyName":"DefaultCompany","productName":"Starloop","productVersion":"1.0.54"},"files":[{"key":"frameworkUrl","parts":[{"name":"frameworkUrl-0-e0dfe58ecc6f5c05.bin","size":73410,"sha":"e0dfe58ecc6f5c05c819a20e6efd4f854eb6ad0ed9c5d510e6482978b521b717","hash":"22a8c5156756db6fd7b3b8f48ff150ca454c7da349d33510f830527defa56909","length":426060,"bufferSize":426060,"restore":false,"priority":"high"}],"size":426060},{"key":"codeUrl","parts":[{"name":"codeUrl-0-8a6a81e29d9fd0d8.bin","size":2290490,"sha":"8a6a81e29d9fd0d8f4a11cf7181bed03030c6cb40d59a330dce4ef82016992f0","hash":"255af30a207975d3ac1e23ae7bd2be03abc2ef25739a229bdffde58b2096e0ac","length":15044726,"bufferSize":15044726,"restore":false,"priority":"high"},{"name":"codeUrl-1-94daebf54856424c.bin","size":2444410,"sha":"94daebf54856424c4188aab584cf384fa600f65eca1fc2278ba14ef3f4f3d9e2","hash":"fc7e01f81e5277ef21b1b2e8cff5c70069878253ed6a47ec164de96073b1c7c4","length":15044727,"bufferSize":15044727,"restore":false,"priority":"high"},{"name":"codeUrl-2-8fc158b60a236528.bin","size":3668576,"sha":"8fc158b60a236528758e161d595ed8a9e7ba5890f090309328a72386558fc703","hash":"75f50e2ff691b345fc7c2919d12378d99d5d3b7c9a2f38657e19a98619e12297","length":15044727,"bufferSize":15044727,"restore":false,"priority":"high"}],"size":45134180},{"key":"dataUrl","parts":[{"name":"dataUrl-0-bdffc6ecda8889f7.bin","size":3692542,"sha":"bdffc6ecda8889f7b93876212836f40792db9e5b7d92f0355df9c626913aaf6d","hash":"309b247866e76675a5661b78ee64983add816f524547f1464f7e97d266856c46","length":5209632,"bufferSize":5210172,"restore":true},{"name":"dataUrl-1-7f50618310d0e8ff.bin","size":3338922,"sha":"7f50618310d0e8ff025ffc9e5740357ccc37de680abcdb45bd8f0583309698da","hash":"1db9c42c907d9ee95c61ee2bfefbbccdeeeda51ba0b598d5636f4af26b3bd8b6","length":5210933,"bufferSize":5211593,"restore":true},{"name":"dataUrl-2-9f6e90311e9e0da2.bin","size":3687507,"sha":"9f6e90311e9e0da206070b886d028cc3818594893599d23c2e9ac557f29623ec","hash":"cc6daee319e3af39e0656b923373dfbe65211dc287299ccaadbd515eff0c71d8","length":5211682,"bufferSize":5212174,"restore":true},{"name":"dataUrl-3-1c2732d29cf72732.bin","size":3667450,"sha":"1c2732d29cf727324554b99b23f0d3cf1484eb36ab48211a3e45edebb6e51e60","hash":"ce8e27a44e65b086c317bf85614528eba70f3bb3df199c50c8e6d114715ed814","length":5148466,"bufferSize":5148982,"restore":true},{"name":"dataUrl-4-265829fd44f857e0.bin","size":4026677,"sha":"265829fd44f857e0909cb271dcab1600d8101c6bb707635ecabd03f65310f396","hash":"4d04a4aa75a313e7853b4ba63e4763d7575d2f46513499f7a2ab3e6a620c6b23","length":5290649,"bufferSize":5290985,"restore":true},{"name":"dataUrl-5-df088bc33de1d9d7.bin","size":3695894,"sha":"df088bc33de1d9d7a672edc4daec93d025d90931396f2b947bea124eecee2784","hash":"e69fda8f886c517347fae3c7b2f11c664b1b3cbeb390a95f2cc4c9bd955fbb40","length":5142520,"bufferSize":5143080,"restore":true},{"name":"dataUrl-6-a4778b041c8d2b69.bin","size":3718963,"sha":"a4778b041c8d2b698d128b4d62dd3f9201bd2c56c1ae9b0664fb1add1a40579f","hash":"6381eba8dc113657b4f0bbe5f5ab5686c4e51208a979e6d1973926b4ff476c18","length":5157505,"bufferSize":5157845,"restore":true},{"name":"dataUrl-7-2356a8b21dbca650.bin","size":3839707,"sha":"2356a8b21dbca650456d8f7610ae7a5e2f36708ba9a16948d4e3d361be15dc29","hash":"3e843c50bacf3c1fb32389c98326d0a85225cdd0c814918a67e331884d1e240e","length":5238921,"bufferSize":5239209,"restore":true},{"name":"dataUrl-8-a443a84beb612219.bin","size":4132668,"sha":"a443a84beb612219e905b9596aac8eb7897afaf7438cfde2fff138f7c1712df9","hash":"10a08aa0c7032ff27c9753e89c24e4f2fdf3dd8e7dd04b50ad4a1776d7065382","length":5185314,"bufferSize":5185606,"restore":true},{"name":"dataUrl-9-dc07f987d763733d.bin","size":3567421,"sha":"dc07f987d763733db8b3931ae33704ef5e5fa959cccf0c56064b59c0f219025d","hash":"d02a6ec3b83b4dfdbf7e8524cb10aa54e9f96a26342ba75799e8d02b3d744408","length":5147174,"bufferSize":5147842,"restore":true},{"name":"dataUrl-10-2c1109bb7b43f83f.bin","size":6387568,"sha":"2c1109bb7b43f83f4b67dc9bd19b201f37ab97366b80e7aea49ee08d080a7151","hash":"d1e1952691a03a6eb1ceeae35b60cee981c7bacbf74f15dc3c85faed057efc12","length":15880170,"bufferSize":15880170,"restore":false}],"size":67822966}]};
 const element=id=>document.getElementById(id);
 const cover=element('loadScreen'), title=element('loadTitle'), bar=element('loaderTrack'), detail=element('loaderText'),number=element('loaderNumber'),state=element('state'),retry=element('reload'),canvas=element('unity-canvas');
 const area=element('workbench'),meter=document.querySelector('.meter'),hint=element('loadHint');
 function announce(label,pct){
   hint.textContent=label;
   meter.style.setProperty('--progress',pct+'%');
   meter.parentElement.title=label;
   meter.parentElement.setAttribute('aria-label','游戏试玩 · '+label);
 }
 let preparing=true,launched=false,settle=()=>{};
 let done=false,failed=false,updated=Date.now(),lastFrame=0,unpacked=false,transport;
 const shortcut=document.querySelector('#practice'), quickLabel=element('quickLabel');
 let wantsPractice=location.hash==='#practice', player=null;
 function showShortcut(){
  if(!shortcut)return;
  shortcut.setAttribute('aria-pressed',String(wantsPractice));
  quickLabel.textContent=wantsPractice?'取消直达':'直达战场';
 }
 function goToPractice(){
  if(!player||!wantsPractice||failed)return;
  wantsPractice=false;
  try{
   player.SendMessage('Start Game','StartPractice');
   if(shortcut)shortcut.hidden=true;
   if(document.body.classList.contains('inGame')&&!document.querySelector('dialog[open]'))canvas.focus({preventScroll:true})
  }catch(error){showShortcut();console.warn('Use the in-game practice button',error)}
 }
 if(shortcut){
  showShortcut();
  shortcut.onclick=()=>{wantsPractice=!wantsPractice;showShortcut();goToPractice()}
 }
 const mb=x=>(x/1000000).toFixed(1);
 function show(text,value,hint){
  if(done||failed)return;
  title.textContent=text;detail.textContent=hint;
  number.textContent=Math.round(value)+'%';bar.style.width=value+'%';
  if(state)state.textContent=text+' · '+Math.round(value)+'%';
  updated=Date.now()
 }
 function fail(message,error){
  if(done||failed)return;
  failed=true;meter.classList.add('issue');announce('加载失败，前往重试',100);transport?.close();clearInterval(interval);
  if(shortcut)shortcut.disabled=true;
  title.textContent='游戏暂时无法启动';number.textContent='';
  detail.textContent=message;retry.hidden=false;
  if(state)state.textContent='加载未完成';
  if(error)console.error(error)
 }
 retry.onclick=()=>{location.hash='workbench';location.reload()};
 const interval=setInterval(()=>{
  if(!failed&&(launched||preparing)&&Date.now()-updated>40000){retry.hidden=false;detail.textContent='加载较慢，可继续等待或点下方重试。'}
 },3500);
 function progress(loaded,total,ready,staged=false){
  if(failed||done)return;
  if(staged){
   preparing=false;announce('资源已备好',100);
   show('资源已备好',92,'进入试玩区后自动启动');settle();return
  }
  const now=Date.now();if(now-lastFrame<90&&!ready)return;
  lastFrame=now;
  const pct=Math.min(99,Math.floor(loaded*100/total));
  if(!launched&&!preparing){
   if(ready){unpacked=true;performance.mark?.('starloop-assets-ready')}
   return
  }
  announce(ready||launched&&loaded===total?'正在启动游戏':'试玩资源 '+pct+'%',ready?100:pct);
  if(ready){
   unpacked=true;performance.mark?.('starloop-assets-ready');
   show('正在启动游戏',95,'准备游戏场景')
  }else show(config.inline?'正在读取资源':'正在加载资源',loaded*92/total,mb(loaded)+' / '+mb(total)+' MB');
 }
 function preload(){
  if(!window.WebAssembly||!document.createElement('canvas').getContext('webgl2')){
   fail('此浏览器未开启 WebGL 2。请在 Safari 或 Chrome 中打开。');return
  }
  performance.mark?.('starloop-load-start');
  transport=createTransport(config,progress,e=>fail(config.inline?'文件读取失败，请重新下载完整版。':'资源加载失败，请检查网络后重试。',e));
  const enter=()=>{
    if(launched||failed)return;
    launched=true;
    performance.mark?.('starloop-unity-start');
    if(!preparing){show('正在启动游戏',unpacked?95:92,unpacked?'正在准备画面':'正在解压场景');announce('正在启动游戏',100)}
    transport.activate();
    launch().catch(e=>fail('游戏启动失败，请使用新版 Chrome 或 Safari 打开。',e))
  };
  // Stage compressed chunks on arrival, then wait for the scroll to settle.
  const lastArticle=element('system'),stage=element('stage');
  const canPrime=(navigator.hardwareConcurrency||0)>=6&&(navigator.deviceMemory??8)>=6&&
    (navigator.maxTouchPoints||0)<2&&typeof Worker==='function';
  let inView=false,near=false,primed=false,timer=0,observer,epoch=0;
  function stop(){
   clearTimeout(timer);observer?.disconnect();
   window.removeEventListener?.('scroll',settle);
   window.removeEventListener?.('resize',settle);
   document.removeEventListener?.('visibilitychange',settle)
  }
  settle=()=>{
   const tick=++epoch;
   clearTimeout(timer);
   if(launched||failed){stop();return}
   if(!observer){
    const b=stage.getBoundingClientRect();inView=b.top<innerHeight&&b.bottom>0
   }
   if(document.hidden||!(inView||(canPrime&&near&&!primed&&!preparing)))return;
   timer=setTimeout(()=>requestAnimationFrame(()=>{
    if(tick!==epoch||document.hidden||failed||launched)return;
    if(inView){stop();enter()}
    else if(near&&canPrime&&!primed&&!preparing){
     primed=true;transport.activate(true)
    }
   }),inView?190:300)
  };
  if('IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{
    for(const e of entries){
     if(e.target===lastArticle)near=e.isIntersecting;
     else inView=e.isIntersecting
    }
    settle()
   });
   if(canPrime)observer.observe(lastArticle);
   observer.observe(stage)
  }
  window.addEventListener('scroll',settle,{passive:true});
  window.addEventListener('resize',settle);
  document.addEventListener('visibilitychange',settle);
  document.querySelectorAll('#practice,#full').forEach(el=>el.addEventListener('click',()=>{stop();enter()},{once:true}));
  if(['#practice','#play','#workbench'].includes(location.hash))area.scrollIntoView({behavior:'instant'});
  if(!observer)settle()
 }
 async function launch(){
  const options={...config.options,...transport.paths,
   devicePixelRatio:Math.min(2,window.devicePixelRatio||1),
   streamingAssetsUrl:new URL(config.base+'StreamingAssets',document.baseURI).href,
   showBanner:(msg,type)=>{if(type==='error')fail('Unity 启动失败，请刷新后重试。',msg)}
  };
  const createPlayer=bindUnity(transport.fetch);
  const runtime=await createPlayer(canvas,options,p=>{if(unpacked&&p>=1)show('即将进入游戏',99,'正在准备画面')});
  if(!runtime||failed)return;
  done=true;clearInterval(interval);transport.close();cover.hidden=true;
  performance.mark?.('starloop-ready');
  announce('试玩已就绪',100);if(state)state.textContent='游戏已就绪';
  if(document.body.classList.contains('inGame')&&!document.querySelector('dialog[open]'))canvas.focus({preventScroll:true});
  // The optional deep link uses the original HomeMenu callback after the scene's first frames.
  if(shortcut||wantsPractice){
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    player=runtime;goToPractice()
   }))
  }
 }
 try{preload()}catch(e){fail("初始化失败，请刷新后重试。",e)}
})();

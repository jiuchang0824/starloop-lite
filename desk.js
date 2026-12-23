(()=>{
const byId=id=>document.getElementById(id);
const dialog=byId('dialog'),content=byId('content'),canvas=byId('unity-canvas'),stage=byId('stage'),desk=byId('workbench');
// Fetch only the first 10 seconds near the workbench. Never compete with the homepage.
const ar=byId('arPreview');
if(ar&&/^https?:$/.test(location.protocol)&&ar.origin===location.origin){
 let warming=false;
 const warm=async()=>{
  if(warming||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
  warming=true;
  const hint=document.createElement('link');
  hint.rel='prefetch';hint.as='document';hint.href=ar.href;
  document.head.append(hint);
  try{
   const MS=window.MediaSource||window.ManagedMediaSource;
   if(!window.caches||!MS?.isTypeSupported('video/mp4; codecs="avc1.64001f, mp4a.40.2"'))return;
   const cache=await caches.open('starloop-ar-v1');
   const src=new URL('preview-v1.mp4',ar.href).href;
   const key=src+'?opening';
   if(await cache.match(key))return;
   const r=await fetch(src,{headers:{Range:'bytes=0-972647'},priority:'low'});
   if(r.status!==206||r.headers.get('Content-Range')!=='bytes 0-972647/18023404'){
    await r.body?.cancel();return
   }
   const data=await r.arrayBuffer();
   if(data.byteLength===972648)await cache.put(key,new Response(data,{headers:{'Content-Type':'video/mp4'}}))
  }catch{ /* The player can always stream the public MP4 directly. */ }
 };
 for(const event of ['pointerenter','focus','touchstart'])ar.addEventListener(event,warm,{once:true,passive:true});
 if('IntersectionObserver' in window){
  const nearby=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){nearby.disconnect();warm()}
  },{rootMargin:'100% 0px'});
  nearby.observe(ar)
 }
}

const missions=[
 {"name":"基地守卫","goal":"保护基地，坚持到倒计时结束。","time":40,"waves":3,"score":"基地剩余耐久 ≥ 85%"},
 {"name":"赏金追击","goal":"识破赏金怪，在它们撤离前将其击败并收集金币。","time":60,"waves":5,"score":"回收至少 10 份赏金"},
 {"name":"轨道补给","goal":"在金色补给点装货，回到蓝色卸货点交付。","time":60,"waves":5,"score":"完成至少 6 次交付"},
 {"name":"拦截信使","goal":"在信使抵达蓝绿色出口前拦住它们。","time":50,"waves":4,"score":"拦截至少 6 名信使"},
 {"name":"星标充能","goal":"让列车经过不同的金色星标，为它们充能。","time":45,"waves":3,"score":"为 4 个星标充能"}
];
let index=0,restoreFocus,notes='',persisted=true;
const noteKey='starloop.b51.workspace.notes';
try { notes=localStorage.getItem(noteKey)||'' } catch {persisted=false}
function renderMission(n){
  index=(n+missions.length)%missions.length;
  const m=missions[index];
  const fields={missionIndex:String(index+1).padStart(2,'0'),missionName:m.name,missionGoal:m.goal,seconds:m.time+' 秒',waves:m.waves+' 波',gold:m.score};
  for(const [id,value] of Object.entries(fields)) byId(id).textContent=value;
}
byId('prevMission').onclick=()=>renderMission(index-1);
byId('nextMission').onclick=()=>renderMission(index+1);
function modal(title,body){
  byId('dialogTitle').textContent=title;
  content.innerHTML=body;
  if(!dialog.open)dialog.showModal();
}
byId('dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
});
const info=(heading,body)=>'<section><h3>'+heading+'</h3><p>'+body+'</p></section>';
function show(name){
 if(name==='guide'){
   modal('玩法指南',
    info('进入预设战场','打开网站后，游戏资源会在后台下载。在游戏首页选择「预设战场」，或点画面上方的「直达战场」。无需相机、桌布或实体轨道。')+
    info('检查轨道','可以直接沿用默认路线。想改路线时，点击格子切换轨道，让它围绕基地连成一圈。接通时，整圈轨道的中线会同时亮起。遇到断口，点「恢复预设」。')+
    info('预览全部特效','在备战页点左下角的「预览全部特效」，用约 16 秒查看轨道、护盾、战斗和结算效果。再点一次即可结束。')+
    info('守住基地','点击「开始战斗」，拖动左侧摇杆瞄准，主炮会自动发射。出现战术补给时，选择一张卡牌继续战斗。')+
    '<p class="sub">战斗中请先在游戏内暂停，再打开工作台面板。</p>');
 }else if(name==='missions'){
   modal('任务列表','<div class="choices">'+missions.map((m,n)=>'<button class="choice" data-index="'+n+'" aria-pressed="'+(n===index)+'"><span>'+String(n+1).padStart(2,'0')+'</span>'+m.name+'<small>'+m.time+' 秒 · '+m.waves+' 波</small></button>').join('')+'</div><p class="sub">选择任务可查看详情，不会切换游戏进度。</p>');
   content.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
     renderMission(+b.dataset.index);dialog.close();
     if(matchMedia('(max-width:960px)').matches)byId('details').scrollIntoView({block:'center'});
   });
 }else if(name==='notes'){
   modal('试玩笔记','<textarea maxlength="2000" rows="6" aria-label="试玩笔记" placeholder="记下轨道搭法、卡牌组合或试玩感受…"></textarea><div class="row"><span id="saveState" class="sub"></span><small id="counter"></small></div>');
   const input=content.querySelector('textarea');
   input.value=notes;
   const feedback=()=>{byId('saveState').textContent=persisted?'自动保存在此浏览器':'仅保留至本次页面关闭';byId('counter').textContent=input.value.length+' / 2000'};
   input.oninput=()=>{notes=input.value;try{localStorage.setItem(noteKey,notes);persisted=true}catch{persisted=false}feedback()};
   feedback();input.focus()
 }else if(name==='keys'){
   modal('试玩快捷键',[['放大或还原游戏','F'],['关闭面板或退出放大','Esc'],['打开玩法指南','?']].map(([k,v])=>'<div class="row">'+k+'<kbd>'+v+'</kbd></div>').join(''));
 }else if(name==='about'){
   modal('关于星轨计划',info('Starloop · Build 54','一款用轨道规划列车路线的塔防游戏。列车沿闭环巡航，你负责瞄准怪物、选择补给，保护星球基地。')+info('网页试玩','原版 Unity WebGL 预设战场，支持鼠标和触屏。实体 AR 玩法需要配合手机 App 使用。'));
 }else if(name==='faq'){
   modal('常见问题',info('为什么游戏还没打开？','首页会预载约 52 MB 的游戏资源，滑到试玩画面并停稳后，游戏会自动启动。首次打开可能需要几分钟。加载失败时，点「重新载入」重试。')+info('为什么不能开始战斗？','先选「预设战场」。如果调整过轨道，检查每个接点是否相连，或点击「恢复预设」。')+info('如何在手机上操作？','将手机横过来，点击「放大试玩」。点击画面上方的「退出放大」返回。'));
 }
}
document.querySelectorAll('button[data-panel]').forEach(b=>b.onclick=()=>show(b.dataset.panel));
byId('refreshBtn').onclick=()=>{
 if(!byId('loadScreen').hidden){ {location.hash='workbench';location.reload()};return }
 modal('重新载入游戏？','<p>当前对局会结束，游戏将回到首页。</p><div class="row"><button class="pill" id="cancelReload">取消</button><button class="pill primary" id="confirmReload">重新载入</button></div>');
 byId('cancelReload').onclick=()=>dialog.close();
 byId('confirmReload').onclick=()=>{location.hash='workbench';location.reload()}
};

function toggleZoom(on){
 const full=byId('full');
 if(on)restoreFocus=document.activeElement;
 stage.classList.toggle('large',on);document.body.classList.toggle('zoomed',on);
 byId('minimize').hidden=!on;full.setAttribute('aria-expanded',String(on));
 for(const el of document.querySelectorAll('.side,#home,#learn,#atlas,.intro,.details,.controls,.caption,.toolbar,.deskFoot'))el.inert=on;
 if(on)canvas.focus({preventScroll:true});else (restoreFocus||full).focus({preventScroll:true});
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))
}
byId('full').onclick=()=>toggleZoom(true);
byId('minimize').onclick=()=>toggleZoom(false);

window.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('inGame')||document.querySelector('dialog[open]')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const zoomed=stage.classList.contains('large');
 if(e.key==='Escape'&&zoomed)toggleZoom(false);
 else if(e.key==='f'||e.key==='F'){e.preventDefault();toggleZoom(!zoomed)}
 else if(e.key==='?')show('guide')
},true);
const status=byId('state');
new MutationObserver(()=>{
 const ready=byId('loadScreen').hidden;
 status.parentElement.classList.toggle('ready',ready);
 status.parentElement.classList.toggle('error',!ready&&status.textContent==='加载未完成');
}).observe(status,{childList:true});
renderMission(0);

for(const type of ['keydown','keyup','keypress','paste','copy','cut']){
 window.addEventListener(type,event=>{
  if(dialog.open && event.target?.matches?.('input,textarea'))event.stopImmediatePropagation()
 },true)
}
canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}),{passive:true});

})();
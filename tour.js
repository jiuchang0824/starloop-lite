(() => {
'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const clamp=n=>Math.min(1,Math.max(0,n)), mod=(i,n)=>(i%n+n)%n;
const pad=n=>String(n).padStart(2,'0'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const btn=(name,action,style='cta')=>{
 const b=document.createElement('button');b.textContent=name;b.className=style;b.onclick=action;return b
};
const press=(container,i)=>Array.from($(container).children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
function select(id,fn){Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{press(id,i);fn(i)})}
// The standalone build resolves assets from the document, including after localhost exits.
const webp=src=>'assets/'+src+'.webp';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function setArt(img,url,alt=''){
 img.alt=alt;img.decoding='async';
 let retries=0;
 img.onerror=()=>{
  if(!url.startsWith('data:')&&retries<2){
   const n=++retries;
   setTimeout(()=>{if(img.onerror===retry)img.src=url+'?retry='+n},n*280);
   return
  }
  img.classList.add('unavailable')
 };
 const retry=img.onerror;
 img.onload=()=>img.classList.remove('unavailable');
 img.src=url;return img
}
const image=(src,alt='')=>setArt(new Image(),webp(src),alt);
const still=n=>image('still'+n);
function zoom(src,alt){
 const d=$('lightbox');d.classList.remove('big');
 const pic=d.querySelector('img');setArt(pic,webp(src),alt);
 pic.onclick=()=>d.classList.toggle('big');d.showModal();d.scrollTo(0,0)
}
$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});
const mainLinks=all('.side nav a'),chapters=all('.catalog a'),articles=all('#atlas article');
let pending=false,demoVisible=false,started=false,step=0,lap=0,lastTick=0,laneActive=false;
let visibleSection='',visibleChapter='';
function mark(links,id){
 for(const link of links){
  if(link.hash==='#'+id)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current')
 }
}
function onScroll(){
 pending=false;
 // Collect bounds first, then update only elements whose state changed.
 const vh=innerHeight;
 const sections=mainLinks.map(a=>$(a.hash.slice(1)).getBoundingClientRect());
 const bounds=articles.map(a=>a.getBoundingClientRect());
 const lastVisible=(rects,line)=>{
  for(let i=rects.length-1;i>0;i--)if(rects[i].top<vh*line)return i;
  return 0
 };
 const section=mainLinks[lastVisible(sections,.42)].hash.slice(1);
 const chapter=articles[lastVisible(bounds,.45)].id;
 if(visibleSection!==section){
  visibleSection=section;mark(mainLinks,section);
  document.body.classList.toggle('inGame',section==='workbench');
 }
 if(visibleChapter!==chapter){visibleChapter=chapter;mark(chapters,chapter)}
 articles.forEach((el,i)=>{
  const r=bounds[i];if(r.bottom<0||r.top>vh+120)return;
  const v=reduce.matches?1:clamp((vh-r.top)/(Math.min(vh,r.height)*.51));
  const next=v.toFixed(3);
  if(el.style.getPropertyValue('--entry')!==next)el.style.setProperty('--entry',next)
 });
 demoVisible=sections[1].top<vh&&sections[1].bottom>0;
 if(demoVisible)move();
 if(!started&&bounds[2].top<vh*1.2&&bounds[2].bottom>0){started=true;chooseMonster(monster)}
}
function request(){if(!pending){pending=true;requestAnimationFrame(onScroll)}}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('load',request);
const map=$('trackmap'),runner=$('runner'),enemy=$('enemy'),sight=$('sight');
const path=[
 [0,0,3],[1,0,0],[2,0,0],[3,0,0],[4,0,0],
 [4,1,1],[4,2,1],[4,3,1],[3,3,2],[2,3,2],[1,3,2],[0,3,2],[0,2,3],[0,1,3]
];
const corners=new Set([0,4,7,11]),gaps=[2,7,11];
let facing=[],solved=0,launchTimer,hitTimer,boost=1;
function position(x,y){
 // Runner occupies 19% of the 5-column board width. Keep motion off the layout path.
 runner.style.translate=(x*100/0.95)+'% '+(y*100/0.95)+'%'
}
function move(){
 if(laneActive||step===0||!demoVisible||reduce.matches)return;
 laneActive=true;
 function frame(now){
  if(!step||!demoVisible||reduce.matches){laneActive=false;lastTick=0;return}
  lap=(lap+Math.min(50,now-(lastTick||now))*.00175*boost)%path.length;lastTick=now;
  const n=Math.floor(lap),u=lap-n;
  const [x,y,dir]=path[n];
  const rot=dir*Math.PI/2,c=Math.cos(rot),s=Math.sin(rot),turn=corners.has(n);
  const dx=turn?-.5+.5*Math.sin(u*Math.PI/2):u-.5;
  const dy=turn ? .5-.5*Math.cos(u*Math.PI/2):0;
  position(x+.5+dx*c-dy*s,y+.5+dx*s+dy*c);
  runner.classList.toggle('east',n<5);requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function setStep(n,title,body,status,hint){
 step=n;
 $('lessonTitle').textContent=title;$('lessonText').textContent=body;
 $('lessonState').textContent=status;$('matFoot').textContent=hint;
 all('.stepsBar li').forEach((el,i)=>el.classList.toggle('on',i===Math.min(n,2)));
 $('moves').replaceChildren()
}
function rotateTrack(i,tile){
 if(step||tile.disabled||solved===gaps.length)return;
 const angle=Number(tile.dataset.deg)+90;
 facing[i]=mod(angle/90,4);
 tile.style.setProperty('--angle',angle+'deg');
 tile.dataset.deg=String(angle);
 const left=mod(path[i][2]-facing[i],4);
 tile.setAttribute('aria-label',tile.dataset.label+(left?'':'，已接通'));
 if(left){
  $('matFoot').textContent='方向还没对齐，继续旋转这张卡牌';
  return
 }
 tile.disabled=true;tile.classList.remove('needed');tile.classList.add('joined');
 solved++;$('lessonState').textContent='接通 '+solved+' / '+gaps.length;
 $('matFoot').textContent=solved===gaps.length?'三处断轨全部接通，列车出发！':'已对齐，继续旋转其他发光的卡牌';
 if(solved===gaps.length){
  map.classList.add('connected');
  launchTimer=setTimeout(beginAim,reduce.matches?10:950)
 }
}
function resetLesson(){
 clearTimeout(launchTimer);clearTimeout(hitTimer);solved=0;boost=1;lap=10;lastTick=0;
 setStep(0,'接通三处断轨','点击发光的轨道卡，每次顺时针旋转 90°。沿着箭头接通环线，让列车出发。','接通 0 / '+gaps.length,'点击带旋转箭头的卡牌，接通环线');
 map.className='trackmap';$('railCards').replaceChildren();
 for(const el of [sight,enemy,$('guidePath'),$('shield')])el.hidden=true;
 runner.className='';position(1.5,3.5);pointer=null;
 facing=path.map(([x,y,dir],i)=>{
  const turns=gaps.indexOf(i)+1,interactive=turns>0,bend=corners.has(i),deg=(dir-turns)*90;
  const tile=document.createElement(interactive?'button':'div');
  tile.className='railCard '+(bend?'bend':'straight');
  tile.style.cssText='grid-column:'+(x+1)+';grid-row:'+(y+1)+';--angle:'+deg+'deg';
  tile.dataset.deg=String(deg);
  const pic=setArt(new Image(),bend?'assets/curve.png':'assets/straight.png');
  tile.append(pic);
  if(interactive){
   tile.classList.add('needed');tile.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#refresh"/></svg>');
   tile.dataset.label=['旋转上方的直轨','旋转右下方的弯轨','旋转左下方的弯轨'][turns-1];
   tile.setAttribute('aria-label',tile.dataset.label);
   tile.onclick=()=>rotateTrack(i,tile)
  }
  $('railCards').append(tile);return mod(deg/90,4)
 })
}
const start=[.308,.5],target=[.69,.5];
let pointer=null,pos=start,origin,zone;
function setSight(x,y){
 pos=[Math.min(.82,Math.max(.18,x)),Math.min(.76,Math.max(.24,y))];
 sight.style.left=pos[0]*100+'%';sight.style.top=pos[1]*100+'%';
 const inRange=Math.hypot(pos[0]-target[0],(pos[1]-target[1])*.8)<.066;
 map.classList.toggle('lock',inRange);return inRange
}
function beginAim(){
 setStep(1,'拖动准星，\n锁定星胶体','按住发光的准星，拖到星胶体身上。光圈收紧后松手，列车就会自动攻击。','环线已接通','按住准星向右拖动，也可用方向键移动');
 map.classList.add('aiming');[enemy,sight,$('guidePath')].forEach(el=>el.hidden=false);
 setSight(...start);move()
}
function lock(){
 if(step!==1||hitTimer&&map.classList.contains('hit'))return;
 map.classList.add('hit');$('lessonState').textContent='已锁定';
 $('matFoot').textContent='命中星胶体！';sight.disabled=true;
 hitTimer=setTimeout(()=>{
  map.classList.remove('aiming','hit','lock');sight.hidden=enemy.hidden=true;sight.disabled=false;
  setStep(2,'选择战术补给','第一波结束了。给基地加一层护盾，或让列车加快巡航速度。','补给抵达','点击一张卡，观察环线上的变化');
  for(const [id,label] of [['C03','基地护盾'],['A02','列车加速']]){
   const b=btn('',()=>finish(id),'reward');b.setAttribute('aria-label',label);
   const pic=image(id,label);pic.fetchPriority='high';b.append(pic);$('moves').append(b)
  }
 },reduce.matches?80:650)
}
function finish(id){
 boost=id==='A02'?1.1:1;$('shield').hidden=id!=='C03';
 setStep(3,'守住了基地！','你已经接通轨道、锁定目标并选好了补给。到图鉴里看看其他卡牌，或直接进入游戏。','教学完成',id==='C03'?'基地护盾已开启':'列车速度 +10%');
 $('moves').append(btn('看设计图鉴',()=>location.hash='atlas'),btn('游戏试玩',()=>location.hash='workbench','ghost'))
}
sight.onpointerdown=e=>{
 if(step!==1||sight.disabled||pointer!==null||e.button!==0)return;
 zone=map.getBoundingClientRect();pointer=e.pointerId;origin=[e.clientX,e.clientY,...pos];
 sight.setPointerCapture(pointer);map.classList.add('dragging');$('guidePath').hidden=true
};
function drag(e){
 if(pointer!==e.pointerId)return false;
 return setSight(origin[2]+(e.clientX-origin[0])/zone.width,origin[3]+(e.clientY-origin[1])/zone.height)
}
sight.onpointermove=drag;
function cancelDrag(){
 pointer=null;map.classList.remove('dragging');setSight(...start);$('guidePath').hidden=false;
 $('matFoot').textContent='还没对准，按住准星拖到星胶体中心再松手'
}
sight.onpointerup=e=>{
 if(pointer!==e.pointerId)return;
 const matched=drag(e)&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>zone.width*.12;
 pointer=null;map.classList.remove('dragging');if(matched)lock();else cancelDrag()
};
sight.onpointercancel=sight.onlostpointercapture=e=>{if(pointer===e.pointerId)cancelDrag()};
sight.onkeydown=e=>{
 const delta={ArrowRight:[.0475,0],ArrowLeft:[-.0475,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];
 if(!delta||step!==1||pointer!==null||sight.disabled)return;e.preventDefault();$('guidePath').hidden=true;
 if(setSight(pos[0]+delta[0],pos[1]+delta[1]))lock()
};
$('resetDemo').onclick=()=>{sight.disabled=false;resetLesson()};resetLesson();

// Cards are the user's design deck. The following previews do not change the player.
const deck=[
 ['A01','转向范围 +10%','炮塔能转过更大的角度，更容易跟上从侧面靠近的怪物。'],
 ['A02','列车速度 +10%','同一条环线，列车会更快地回到你面前。'],
 ['A03','炮塔伤害 +10%','命中同一只怪物，每一发都能削减更多生命值。'],
 ['A04','子弹数量 +10%','每轮发射更多弹药，适合应对成群出现的怪物。'],
 ['B01','普通车厢 +1','在列车后方再接一节车厢。'],
 ['B02-U','解锁减速冲击波','冲击波向外扩散，让经过的怪物慢下来。'],
 ['B02-P','减速效果 +10%','加强已有冲击波的减速效果，争取更多瞄准时间。'],
 ['B03-U','解锁太阳辐射','以列车为中心释放光环，对附近的怪物造成伤害。'],
 ['B03-P','太阳辐射伤害 +10%','强化已经解锁的太阳辐射，提升光环造成的伤害。'],
 ['B04-U','解锁爆破炸弹','炸弹在目标附近爆开，一次覆盖多个怪物。'],
 ['B04-P','爆破炸弹伤害 +10%','提升爆炸伤害，让聚在一起的怪物更快退场。'],
 ['C01','瞬间修复 10%','立即恢复一部分基地耐久，适合应急。'],
 ['C02','持续修复 10%','耐久会逐渐恢复。观察进度条如何缓慢补满。'],
 ['C03','基地护盾 10%','在基地外部生成能量护盾，抵挡下一次冲击。'],
 ['D01','减速与生命','怪物移动更慢，但需要更多次命中。',['移速','生命']],
 ['D02','伤害与移速','怪物的攻击变弱了，却能更快逼近基地。',['伤害','移速']],
 ['D03','生命与伤害','怪物更容易被击退，一旦靠近，造成的伤害也更高。',['生命','伤害']],
 ['E01','时间冻结','怪物暂时停在原地，给你留出调整的时间。'],
 ['E02','全屏清除','清掉画面里的怪物，让基地暂时脱离危险。'],
 ['E03','卡牌置换','对当前手牌不满意？换一组补给，再做决定。']
];
let card=-1;
const suits=['列车加成','车厢技能','基地防御','属性权衡','特殊技能'];
const group=idx=>deck[idx][0].charCodeAt(0)-65;
suits.forEach((s,i)=>$('suits').append(btn(s,()=>pick(deck.findIndex((d,j)=>group(j)===i)),'')));
function effect(){
 const fx=$('effect'),[id,,,attributes]=deck[card];fx.replaceChildren();
 function bar(label,value,color,delay=.8){
  const stat=document.createElement('div');stat.className='stat';
  stat.innerHTML='<span>'+label+'</span><i><b style="color:'+color+';width:'+value+'%;animation-duration:'+delay+'s"></b></i>';fx.append(stat)
 }
 if(attributes){bar(attributes[0]+' -10%',67.5,'#ffbc83');bar(attributes[1]+' +10%',82.5,'#63ece5');return}
 if(id==='C01'||id==='C02'){bar('耐久 +10%',85,'#7ef1b7',id==='C01'?.25:3);return}
 const car=still(7),mob=still(1),base=still(8);
 if(id==='A02'){car.className='run';car.style.animationDuration='2.73s';fx.append(car);return}
 if(id==='B01'){const pair=document.createElement('div');pair.className='pair';pair.style.justifyContent='start';pair.append(car,still(7));fx.append(pair);pair.lastChild.animate([{opacity:0,translate:'40px'},{opacity:1,translate:'0px'}],{duration:720});return}
 if(id[0]==='A'){
  fx.append(car,mob);mob.className='target';
  if(id==='A01'){car.animate([{transform:'rotate(-28deg)'},{transform:'rotate(28deg)'}],{duration:1200,direction:'alternate',iterations:reduce.matches?1:Infinity});return}
  for(let i=0;i<(id==='A04'?3:1);i++){const b=document.createElement('div');b.className='bolt';b.style.top=(52-9*i)+'%';fx.append(b)}return
 }
 if(id[0]==='E'){
  const pair=document.createElement('div');pair.className='pair';fx.append(pair);
  for(let i=0;i<3;i++){
   const item=id==='E03'?image(['C03','A01','B01'][i]):still(i);pair.append(item);
   if(id==='E03'){item.style.width='52px';item.animate([{transform:'rotateY(100deg)'},{transform:'rotateY(0)'}],{duration:680,delay:i*130,fill:'both'})}
   else if(id==='E02')item.animate([{scale:1},{scale:1.12},{scale:0}],{duration:650,delay:i*100,fill:'forwards'});
   else item.animate([{translate:'-20px'},{translate:'5px',filter:'none',offset:.42},{translate:'5px',filter:'saturate(.25) drop-shadow(0 0 10px cyan)'}],{duration:1200,fill:'forwards'})
  }return
 }
 const unit=id==='C03'?base:car;unit.style.margin='auto';fx.append(unit);
 const ring=document.createElement('div');ring.className='blast';
 ring.style.color=id==='C03'||id.startsWith('B02')?'#68fafa':id.startsWith('B03')?'#ffda72':'#ff8550';
 ring.style.left='calc(50% - 50px)';ring.style.top='calc(50% - 50px)';
 if(id==='C03'){ring.style.animation='none';ring.style.scale='.88'}
 if(id.endsWith('P'))ring.style.borderWidth='6px';
 fx.append(ring)
}
// Keep every card mounted. Category tabs are shortcuts into one continuous strip.
const hand=$('hand'),tabs=$('suits'),thumb=$('deckLine').firstChild;
let deckFrame=0,effectTimer=0,requestedCard=null,settleTimer=0;
for(const [j,[key,name]] of deck.entries()){
 const b=btn('',()=>pick(j),'deckCard');
 b.setAttribute('aria-label',name);
 const art=image(key,name);
 if(key!=='A02'&&key!=='C03')art.fetchPriority='low';
 b.append(art);hand.append(b)
}
function highlight(i,immediate=false){
 if(card===i)return;
 const g=group(i),changed=card<0||group(card)!==g;
 if(card>=0){
  hand.children[card].setAttribute('aria-pressed','false');
  hand.children[card].tabIndex=-1
 }
 card=i;
 const active=hand.children[i];
 active.setAttribute('aria-pressed','true');active.tabIndex=0;
 if(changed){
  press('suits',g);
  const tab=tabs.children[g];
  if(tabs.scrollWidth>tabs.clientWidth){
   tabs.scrollTo({left:tab.offsetLeft+(tab.offsetWidth-tabs.clientWidth)/2,behavior:reduce.matches?'instant':'smooth'})
  }
 }
 $('cardIndex').textContent=pad(i+1)+' / '+deck.length+'  ·  '+suits[g];
 $('cardName').textContent=deck[i][1];$('cardText').textContent=deck[i][2];
 clearTimeout(effectTimer);
 if(immediate||reduce.matches)effect();else effectTimer=setTimeout(effect,100)
}
function deckPosition(){
 deckFrame=0;
 const range=hand.scrollWidth-hand.clientWidth;
 if(range<=0)return;
 const ratio=clamp(hand.scrollLeft/range);
 thumb.style.transform='translate3d('+(ratio*5*100)+'%,0,0)';
 const i=Math.round(ratio*(deck.length-1));
 if(requestedCard===null||requestedCard===i)highlight(i);
 if(requestedCard===i)requestedCard=null;
}
function pick(i,instant=false){
 const target=Math.min(deck.length-1,Math.max(0,i));
 const left=(hand.scrollWidth-hand.clientWidth)*target/(deck.length-1);
 requestedCard=target;highlight(target,true);
 hand.scrollTo({left,behavior:instant||reduce.matches?'instant':'smooth'});
 clearTimeout(settleTimer);
 settleTimer=setTimeout(()=>{requestedCard=null;deckPosition()},780);
 if(instant)deckPosition()
}
for(const b of hand.children){b.tabIndex=-1;b.setAttribute('aria-pressed','false')}
for(const ev of ['pointerdown','touchstart','wheel'])hand.addEventListener(ev,()=>{requestedCard=null},{passive:true});
hand.addEventListener('scroll',()=>{
 if(!deckFrame)deckFrame=requestAnimationFrame(deckPosition)
},{passive:true});
hand.addEventListener('scrollend',()=>{requestedCard=null;deckPosition()});
hand.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 e.preventDefault();
 pick(e.key==='Home'?0:e.key==='End'?deck.length-1:card+(e.key==='ArrowRight'?1:-1));
 hand.children[card].focus({preventScroll:true})
};
let resizeFrame;
addEventListener('resize',()=>{
 cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>pick(card,true))
});
$('repeat').onclick=()=>{clearTimeout(effectTimer);effect()};pick(1,true);
// Touch and trackpad use native scrolling. A mouse can drag either strip.
function mouseSlide(el,vertical){
 let origin=null,dragging=false,block=false;
 const axis=vertical?'clientY':'clientX',prop=vertical?'scrollTop':'scrollLeft';
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  origin={point:e[axis],scroll:el[prop],id:e.pointerId};block=false
 });
 el.addEventListener('pointermove',e=>{
  if(!origin||origin.id!==e.pointerId||!(e.buttons&1))return;
  const dx=e[axis]-origin.point;
  if(!dragging&&Math.abs(dx)>6){el.setPointerCapture(e.pointerId);dragging=true;el.classList.add('sliding')}
  if(dragging)el[prop]=origin.scroll-dx
 });
 const end=()=>{if(dragging){block=true;el.classList.remove('sliding');setTimeout(()=>block=false,0)}origin=null;dragging=false};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('click',e=>{if(block){e.stopImmediatePropagation();e.preventDefault()}},true)
}
mouseSlide($('hand'),false);

// The viewer uses the project's low-poly meshes with baked colour.
// Each viewer owns one context. Draw on changes only, never an idle loop.
const cache=new Map(),models=new WeakMap();
async function readModel(id){
 const url='assets/m'+id;
 const response=await fetch(url+'.mesh');
 if(!response.ok)throw Error('Missing mesh '+id);
 const data=new Uint16Array(await response.arrayBuffer()),n=1+data[0]*5;
 if(n>=data.length||(data.length-n)%3!==0)throw Error('Invalid mesh '+id);
 const texture=id===6?null:image('m'+id);
 if(texture)await texture.decode();
 return {vertices:data.subarray(1,n),indices:data.subarray(n),texture}
}
function geometry(id){
 if(!cache.has(id)){
  const loading=(async()=>{
   for(let attempt=0;attempt<3;attempt++){
    try{return await readModel(id)}
    catch(error){if(attempt===2)throw error;await wait(250*(attempt+1))}
   }
  })().catch(error=>{cache.delete(id);throw error});
  cache.set(id,loading)
 }
 return cache.get(id)
}
async function warmGallery(){
 for(let i=0;i<7;i++){
  if(!cache.has(i))await geometry(i).catch(()=>null);
  await wait(65)
 }
}
if('requestIdleCallback' in window)requestIdleCallback(warmGallery,{timeout:1800});
else setTimeout(warmGallery,900);
function renderer(host){
 if(models.has(host))return models.get(host);
 const canvas=document.createElement('canvas');
 const size=Math.min(960,Math.max(480,Math.round(host.clientWidth*(window.devicePixelRatio||1.5))));
 canvas.width=canvas.height=size;
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();models.delete(host);
  if(host.contains(canvas))host.restoreArt?.()
 });
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL unavailable');
 const prog=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 in vec3 point;
 in vec2 mapping;
 uniform vec2 spin;
 uniform float scale;
 out vec2 uv;
 out vec3 pos;
 void main(){
  vec3 p=point*2.-1.;
  float z=p.z*spin.x-p.x*spin.y;
  pos=vec3(p.x*spin.x+p.z*spin.y,p.y*.989-z*.148,z*.989+p.y*.148);
  gl_Position=vec4(pos.xy*scale,-pos.z*.9,1.);
  uv=vec2(mapping.x,1.-mapping.y);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D art;
 uniform bool rock;
 in vec2 uv;
 in vec3 pos;
 out vec4 col;
 void main(){
  vec3 norm=normalize(cross(dFdx(pos),dFdy(pos)));
  vec3 shade=texture(art,uv).rgb*1.035;
  if(rock){
   float light=max(0.,dot(norm,normalize(vec3(-.42,.7,.58))));
   shade=mix(vec3(.19,.12,.24),vec3(.64,.36,.28),light);
   shade+=vec3(.71,.24,.03)*pow(1.-max(0.,norm.z),3.);
  }
  col=vec4(shade,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 for(const [name,size,start] of [['point',3,0],['mapping',2,6]]){
   const attr=gl.getAttribLocation(prog,name);
   gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.UNSIGNED_SHORT,true,10,start)
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 const uniform=k=>gl.getUniformLocation(prog,k),spin=uniform('spin');
 let count=0;
 const view={canvas,load({vertices,indices,texture},id){
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  if(texture)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(uniform('rock'),id===6?1:0);
  gl.uniform1f(uniform('scale'),.97);count=indices.length
 },draw(angle){
  gl.viewport(0,0,size,size);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(spin,Math.cos(angle),Math.sin(angle));gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }};
 models.set(host,view);return view
}
function drawing(host,id,view){
 const crop=document.createElement('div');crop.className='drawing';
 const pic=image('sheet'+id,cast[id][0]+['正面','侧面','背面'][view]);pic.style.left=(50-[.2,.408,.612][view]*420)+'%';crop.append(pic);host.replaceChildren(crop)
}
function exhibit(host,id,angle,info){
 const token=Symbol();host.current=token;
 const isCrew=host===$('menagerie'),sheetOnly=isCrew&&id===7;
 let view=null,start,origin,dragged=false,moved=false,lastView=-1,frame=0,width=1;
 const index=()=>Math.min(2,Math.round(Math.acos(Math.cos(angle))*2/Math.PI));
 function show(){
  frame=0;if(host.current!==token)return;
  const next=index();
  if(view)view.draw(angle);
  else if(isCrew&&(moved||id>=6)&&lastView!==next)drawing(host,id,next);
  if(isCrew&&lastView!==next)press('views',next);
  lastView=next
 }
 host.restoreArt=()=>{
  if(host.current!==token)return;
  view=null;lastView=-1;
  info.textContent=isCrew?'左右切换原画视角':'模型预览图';
  if(isCrew){moved=true;show()}else host.replaceChildren(still(id))
 };
 host.onpointerdown=e=>{if(e.button!==0)return;host.setPointerCapture(e.pointerId);start=e.clientX;width=host.clientWidth||1;origin=angle;dragged=false};
 host.onpointermove=e=>{
  if(start===undefined||!host.hasPointerCapture(e.pointerId))return;
  angle=origin+(e.clientX-start)*Math.PI*2/width;
  if(Math.abs(e.clientX-start)>3)dragged=moved=true;if(!frame)frame=requestAnimationFrame(show)
 };
 host.onpointercancel=()=>{start=undefined};
 host.onpointerup=()=>{start=undefined;if(isCrew&&!dragged)$('seeSheet').click()};
 host.onkeydown=e=>{
  if(e.key==='Enter'&&isCrew)$('seeSheet').click();
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();moved=true;angle+=(e.key==='ArrowRight'?1:-1)*(view ? .2 : Math.PI/2);show()
 };
 if(isCrew)select('views',j=>{angle=j*Math.PI/2;moved=true;show()});
 if(!isCrew||id<6)host.replaceChildren(still(id));
 info.textContent=sheetOnly?'左右拖动切换三视图':'左右拖动旋转模型';show();
 if(sheetOnly)return;
 geometry(id).then(data=>{
  if(host.current!==token)return;
  view=renderer(host);view.load(data,id);view.draw(angle);host.replaceChildren(view.canvas)
 }).catch(()=>{if(host.current===token)host.restoreArt()})
}
const cast=[
 ['星尘球','#ffdc82','把一颗柔软的小星星包进透明晶体。转到侧面，能看到两层星角之间的距离。'],
 ['星胶体','#ff9cca','一只大眼睛藏在果冻般的身体里。下沿的起伏让它看起来随时会弹起来。'],
 ['小岩兽','#b9ee7d','方正的岩石外壳上长出了两片嫩芽，亮黄色的眼睛从石缝里探出来。'],
 ['晶岩蟹','#81dcff','两只钳子压低重心，冰晶从背甲向上生长。侧面最能看清它的层次。'],
 ['星云团','#c9affa','卷曲的云朵包裹着一张小脸，细细的星环围成一条斜线。'],
 ['光翼虫','#ffbf79','展开的双翼像两瓣发光的花。转到背面，看看翅膀上的星点。'],
 ['陨石巨球','#ffa27c','沉重的岩块围住炽热的内核。对比轮廓模型和设定图，看看熔岩亮纹如何划分体块。'],
 ['环轨核心','#d4a5ff','外层的碎石沿着金色轨道环绕。在正面、侧面和背面之间切换，追踪中央的核心。']
];
let monster=0;
function chooseMonster(i){
 monster=mod(i,cast.length);
 const [name,color,fact]=cast[monster];
 $('crew').style.setProperty('--aura',color);
 $('monName').textContent=name;$('monFact').textContent=fact;
 $('classification').textContent=(monster<3?'小怪':monster<6?'中怪':'BOSS')+'  ·  '+pad(monster+1)+' / 08';
 press('monList',monster);
 if(started)exhibit($('menagerie'),monster,0,$('dragHint'))
}
const roster=$('monList');
let wheelTimer,goal=null;
function rowAtCenter(){
 const h=roster.firstElementChild.offsetHeight||1;
 return Math.min(cast.length-1,Math.max(0,Math.round(roster.scrollTop/h)))
}
function centerMonster(i){
 const h=roster.firstElementChild.offsetHeight;
 started=true;
 if(monster!==i||!$('menagerie').hasChildNodes())chooseMonster(i);
 goal=i;
 roster.scrollTo({top:h*i,behavior:reduce.matches?'instant':'smooth'});
 clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>goal=null,580)
}
cast.forEach(([name,color],i)=>{
 const b=btn('',()=>centerMonster(i),'monRow');
 b.style.setProperty('--tone',color);
 const portrait=document.createElement('span');portrait.className='portrait';
 if(i<6)portrait.append(still(i));
 else{const img=image('sheet'+i);img.fetchPriority='low';portrait.classList.add('sketch');portrait.append(img)}
 const label=document.createElement('b');label.textContent=name;
 const num=document.createElement('small');num.textContent=pad(i+1);
 b.append(num,portrait,label);roster.append(b)
});
roster.addEventListener('scroll',()=>{
 const i=rowAtCenter();
 if(i===goal)goal=null;
 if(goal!==null)return;
 clearTimeout(wheelTimer);
 wheelTimer=setTimeout(()=>{if(monster!==rowAtCenter()){started=true;chooseMonster(rowAtCenter())}},70)
},{passive:true});
for(const event of ['pointerdown','wheel','touchstart'])roster.addEventListener(event,()=>goal=null,{passive:true});
roster.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 e.preventDefault();const i=e.key==='Home'?0:e.key==='End'?7:mod(monster+(e.key==='ArrowUp'?-1:1),cast.length);
 centerMonster(i);roster.children[i].focus({preventScroll:true})
};
mouseSlide(roster,true);
addEventListener('resize',()=>{roster.scrollTop=monster*roster.firstElementChild.offsetHeight});
$('seeSheet').onclick=()=>zoom('sheet'+monster,cast[monster][0]+' · 三视图、配色、表情与细节');chooseMonster(0);


const layers=all('#layersDemo [data-level]');
function layer(level){
 for(const b of layers){
  const selected=+b.dataset.level===level;
  b.setAttribute('aria-pressed',selected);
  if(b.classList.contains('plane')){
   b.tabIndex=0
  }else b.setAttribute('aria-expanded',selected)
 }
 $('layersDemo').dataset.active=level
}
layers.forEach(b=>b.onclick=()=>layer(+b.dataset.level));layer(1);
if('IntersectionObserver' in window){
 const pause=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   target.classList.toggle('away',!isIntersecting);
   if(target.id==='virtual'){
    for(const animation of $('effect').getAnimations({subtree:true})){
     if(!animation.effect?.target?.getAnimations||animation.playState==='finished')continue;
     if(isIntersecting&&animation.playState==='paused')animation.play();
     if(!isIntersecting&&animation.playState==='running')animation.pause()
    }
   }
  }
 },{rootMargin:'90px'});
 for(const id of ['home','learn','paper','virtual','crew'])pause.observe($(id))
}
onScroll();
})();


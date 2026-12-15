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
const image=(src,alt='')=>{const img=new Image();img.src='assets/'+src+'.webp';img.alt=alt;return img};
const still=n=>image('still'+n);
function zoom(src,alt){
 const d=$('lightbox');d.classList.remove('big');
 const pic=d.querySelector('img');pic.src='assets/'+src+'.webp';pic.alt=alt;
 pic.onclick=()=>d.classList.toggle('big');d.showModal();d.scrollTo(0,0)
}
$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});
const mainLinks=all('.side nav a'),chapters=all('.catalog a');
let pending=false,demoVisible=false,started=false,step=0,lap=0,lastTick=0,laneActive=false;
function highlight(links){
 const selected=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.44).pop()||links[0];
 for(const a of links){
  if(a===selected){
   if(!a.hasAttribute('aria-current')){
    a.setAttribute('aria-current','location');
    if(links===chapters){
     const row=a.parentElement;
     row.scrollTo({left:a.offsetLeft-(row.clientWidth-a.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'})
    }
   }
  }else a.removeAttribute('aria-current')
 }
 return selected.hash
}
function onScroll(){
 pending=false;
 const active=highlight(mainLinks);
 document.body.classList.toggle('inGame',active==='#workbench'||document.body.classList.contains('zoomed'));
 highlight(chapters);
 for(const el of all('.reveal')){
  const rect=el.getBoundingClientRect();
  const fraction=reduce.matches?1:clamp((innerHeight-rect.top)/(Math.min(innerHeight,rect.height)*.63));
  el.style.setProperty('--entry',fraction.toFixed(3));
  if(el.id==='train')el.style.setProperty('--travel',clamp((innerHeight-rect.top)/(rect.height+innerHeight)));
 }
 const d=$('learn').getBoundingClientRect();demoVisible=d.top<innerHeight&&d.bottom>0;
 if(demoVisible)move();
 if(!started&&$('crew').getBoundingClientRect().top<innerHeight*1.35){
  started=true;chooseMonster(monster)
 }
}
function request(){if(!pending){pending=true;requestAnimationFrame(onScroll)}}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('load',request);
// A four-action introduction independent of WebGL.
const map=$('trackmap'),gap=$('gap'),runner=$('runner'),enemy=$('enemy'),rail=$('loop');
const lessons=[
 ['接上最后一段','把弯轨放进右上角的空格，再旋转卡牌，让发光的两端连起来。','轨道缺口 × 1','点击 ＋ 放置弯轨'],
 ['把弯轨转个方向','弯轨已经放下，出口却朝着外面。顺时针旋转一次，让它与下方的轨道相接。','方向不对','再点一次弯轨，旋转 90°'],
 ['瞄准星胶体','接通了！列车会沿环线自动巡航。点一下星胶体，试试锁定目标。正式对局中，拖动左侧摇杆瞄准，主炮会自动发射。','环线已接通','点选黄色圈内的怪物'],
 ['选择战术补给','一波结束了。选护盾，让基地抵挡冲击，或选加速，让列车更快地绕行一圈。','补给抵达','选一张卡，查看效果'],
 ['守住了基地！','你已经学会接轨、瞄准和选卡。接着看看每张卡的设计，或到试玩工作台试试完整对局。','教学完成','轨道已接通']
];
let speed=1;
function move(){
 if(laneActive||step<2||!demoVisible||reduce.matches)return;
 laneActive=true;
 const len=rail.getTotalLength();
 function frame(now){
  if(step<2||!demoVisible||reduce.matches){laneActive=false;lastTick=0;return}
  lap=(lap+Math.min(50,now-(lastTick||now))*.00017*speed)%1;lastTick=now;
  const p=rail.getPointAtLength(len*lap);
  runner.style.left=p.x/5+'%';runner.style.top=p.y/3+'%';requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function shoot(){
 if(step!==2)return;
 const origin=runner.getBoundingClientRect(),dst=enemy.getBoundingClientRect(),zone=map.getBoundingClientRect();
 const x=origin.left+origin.width/2,y=origin.top+origin.height/2,dx=dst.left+dst.width/2-x,dy=dst.top+dst.height/2-y;
 Object.assign($('beam').style,{left:x-zone.left+'px',top:y-zone.top+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});
 $('beam').animate([{opacity:1},{opacity:0}],{duration:400});lesson(3)
}
function lesson(n,bonus=''){
 step=n;
 const row=lessons[n];['lessonTitle','lessonText','lessonState','matFoot'].forEach((id,i)=>$(id).textContent=row[i]);
 const moves=$('moves');moves.replaceChildren();
 gap.disabled=n>1;gap.classList.toggle('placed',n>0);
 gap.setAttribute('aria-label',n===0?'放置弯轨':n===1?'旋转弯轨':'弯轨已接通');
 map.classList.toggle('live',n>=2);map.classList.toggle('guarded',bonus==='shield');enemy.hidden=n!==2;
 all('.stepsBar span').forEach((s,i)=>s.classList.toggle('on',i<=(n<2?0:n-1)));
 speed=bonus==='fast'?1.1:1;
 if(!n){lap=.53;runner.style.left='25%';runner.style.top='85%'}
 if(n<=1)moves.append(btn(n===0?'放置弯轨':'旋转 90°',()=>lesson(n+1)));
 if(n===2)moves.append(btn('瞄准星胶体',shoot));
 if(n===3)moves.append(btn('基地护盾',()=>lesson(4,'shield')),btn('列车速度 +10%',()=>lesson(4,'fast'),'ghost'));
 if(n===4){
  $('matFoot').textContent=bonus==='shield'?'基地护盾已开启':'列车速度 +10%';
  moves.append(btn('探索设计图鉴',()=>location.hash='atlas'),btn('去试玩',()=>location.hash='workbench','ghost'))
 }
 move()
}
gap.onclick=()=>lesson(step+1);enemy.onclick=shoot;$('resetDemo').onclick=()=>lesson(0);lesson(0);
// Printed track samples use the same four sprites from each edition.
const positions=['11% 9.85%','89.4% 9.85%','11% 84%','89.4% 84%'];
let turns=[0,0,0,0],assembled=false;
function lay(){
 const root=$('tiles');root.replaceChildren();root.classList.toggle('linked',assembled);
 const ids=assembled?[1,1,1,1]:[0,1,2,3];
 ids.forEach((id,i)=>{
  const tile=btn('',()=>{
   turns[i]++;
   tile.style.setProperty('--turn',turns[i]*90+'deg');
   updateTiles()
  },'tile');
  tile.setAttribute('aria-label','旋转'+['直轨','直角弯轨','左斜轨','右斜轨'][id]);
  tile.style.cssText='--turn:'+turns[i]*90+'deg;--pos:'+positions[id]+';--dx:'+(i%2?34:-34)+'%;--dy:'+(i>1?42:-42)+'%';
  root.append(tile)
 });updateTiles()
}
function updateTiles(){
 const closed=assembled&&turns.every((v,i)=>mod(v,4)===[3,0,2,1][i]);
 $('tiles').classList.toggle('linked',closed);
 $('paperStatus').textContent=closed?'四个弯轨首尾相接，环线已点亮':assembled?'接点错位，再旋转试试':'直轨、直角弯轨与两种斜轨 · 点击旋转';
 $('align').firstChild.textContent=closed?'查看四种卡面 ':'接通轨道 '
}
function resetTiles(){assembled=false;turns=[0,0,0,0];lay()}
$('align').onclick=()=>{
 if($('tiles').classList.contains('linked'))return resetTiles();
 assembled=true;turns=[-1,0,2,1];lay()
};
$('shuffle').onclick=resetTiles;select('edition',i=>$('tiles').classList.toggle('early',!i));lay();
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
let card=1;
const suits=['列车加成','车厢技能','基地防御','属性权衡','特殊技能'];
const group=idx=>deck[idx][0].charCodeAt(0)-65;
suits.forEach((s,i)=>$('suits').append(btn(s,()=>pick(deck.findIndex((d,j)=>group(j)===i)),'')));
function effect(){
 const fx=$('effect'),[id,,,attributes]=deck[card];fx.replaceChildren();
 function bar(label,value,color,delay=.8){
  const stat=document.createElement('div');stat.className='stat';
  stat.innerHTML='<span>'+label+'</span><i><b style="color:'+color+';width:'+value+'%;animation-duration:'+delay+'s"></b></i>';fx.append(stat)
 }
 if(attributes){bar(attributes[0]+' −10%',67.5,'#ffbc83');bar(attributes[1]+' +10%',82.5,'#63ece5');return}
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
function pick(i){
 card=mod(i,deck.length);const g=group(card);
 press('suits',g);
 const root=$('hand'),items=deck.map((_,j)=>j).filter(j=>group(j)===g);
 if(root.dataset.group!==String(g)){
  root.dataset.group=g;root.replaceChildren();
  items.forEach((j,k)=>{
   const b=btn('',()=>pick(j),'');b.setAttribute('aria-label',deck[j][1]);
   b.append(image(deck[j][0],deck[j][1]));root.append(b)
  })
 }
 const sel=items.indexOf(card);
 Array.from(root.children).forEach((b,k)=>{
  const half=Math.floor((items.length-1)/2);
  const offset=mod(k-sel+half,items.length)-half;
  // Keep the selected card upright and fan out its neighbours.
  b.style.setProperty('--ang',(offset*Math.min(19,34/Math.floor(items.length/2)))+'deg');
  b.style.zIndex=String(10-Math.abs(offset));
  b.setAttribute('aria-pressed',sel===k)
 });
 $('cardIndex').textContent=pad(card+1)+' / 20  ·  '+suits[g];
 $('cardName').textContent=deck[card][1];$('cardText').textContent=deck[card][2];effect()
}
$('lastCard').onclick=()=>pick(card-1);$('nextCard').onclick=()=>pick(card+1);$('repeat').onclick=effect;pick(1);

// The viewer uses the project's low-poly meshes with baked colour.
// Each viewer owns one context. Draw on changes only, never an idle loop.
const cache=new Map(),models=new WeakMap();
function geometry(id){
 if(!cache.has(id))cache.set(id,(async()=>{
  const url='assets/m'+id;
  const response=await fetch(url+'.mesh');if(!response.ok)throw Error('Missing mesh');
  const data=new Uint16Array(await response.arrayBuffer()),n=1+data[0]*5;
  const texture=id===6?null:image('m'+id);
  if(texture)await texture.decode();
  return {vertices:data.subarray(1,n),indices:data.subarray(n),texture}
 })());
 return cache.get(id)
}
function renderer(host){
 if(models.has(host))return models.get(host);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=800;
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
  gl.viewport(0,0,800,800);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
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
 let view=null,start,origin,dragged=false,moved=false;
 const index=()=>Math.min(2,Math.round(Math.acos(Math.cos(angle))*2/Math.PI));
 function show(){
  if(view)view.draw(angle);
  else if(isCrew&&(moved||id>=6))drawing(host,id,index());
  if(isCrew)press('views',index())
 }
 host.onpointerdown=e=>{if(e.button!==0)return;host.setPointerCapture(e.pointerId);start=e.clientX;origin=angle;dragged=false};
 host.onpointermove=e=>{
  if(start===undefined||!host.hasPointerCapture(e.pointerId))return;
  angle=origin+(e.clientX-start)*Math.PI*2/host.clientWidth;
  if(Math.abs(e.clientX-start)>3)dragged=moved=true;show()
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
  view=renderer(host);view.load(data,id);host.replaceChildren(view.canvas);show()
 }).catch(()=>{
  if(host.current!==token)return;view=null;
  info.textContent=isCrew?'左右切换原画视角':'模型预览图';
  if(isCrew){moved=true;show()}
 })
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
cast.forEach(([name],i)=>{
 const b=btn(name,()=>{started=true;chooseMonster(i)},'');
 if(i<6)b.prepend(still(i));else{const star=document.createElement('span');star.textContent='✦';star.style.color=cast[i][1];b.prepend(star)}
 $('monList').append(b)
});
$('prevMon').onclick=()=>chooseMonster(monster-1);$('nextMon').onclick=()=>chooseMonster(monster+1);
$('seeSheet').onclick=()=>zoom('sheet'+monster,cast[monster][0]+' · 三视图、配色、表情与细节');chooseMonster(0);
function visit(i){
 const host=$('scene');host.classList.toggle('island',i===0);host.current=null;
 $('sceneTitle').textContent=['环岛列车','巡航炮车','星球基地'][i];
 $('sceneText').textContent=['轨道把车站、隧道和高架桥串成一圈。向下滚动，看看列车如何绕过悬浮的小岛。','车体贴近轨道，上方的炮塔负责瞄准。试着转动模型，看看两侧的车轮和炮口。','基地位于环线中央。蓝色光柱标出需要保护的位置，方便你在战斗中找到它。'][i];
 if(!i){
  host.onpointerdown=host.onpointerup=host.onpointermove=host.onkeydown=null;
  host.replaceChildren(image('island','环岛轨道'),image('planet'),still(7));
  $('sceneHint').textContent='滚动浏览场景，或选择单个模型'
 }else exhibit(host,i===1?7:8,i===1?-.62:.32,$('sceneHint'))
}
select('sceneControl',visit);press('sceneControl',0);visit(0);
const colors=[['深空底色','#10152F','深色铺满背景，让轨道和列车轮廓从星空中显出来。'],['面板靛蓝','#252F70','面板承载说明和数值，保持战斗画面的层次。'],['辅助紫','#8871E8','用于次要操作，避免重新开始和继续游戏同时吸引注意。'],['交互青','#50E1EF','高亮当前选中的按钮，以及可以继续的主要操作。'],['奖励黄','#FFD479','用在奖励、星标和重要提醒上。'],['文字白','#F2F4FF','用于标题和正文，正文区域减少发光与装饰。']];
function spec(i){
 const area=$('specBody');area.innerHTML='<h3></h3><p></p>';
 const title=area.firstChild,copy=area.lastChild,layer=$('screenDemo');
 const say=(a,b)=>{title.textContent=a;copy.textContent=b};
 const reveal=n=>Array.from(layer.children).forEach((img,j)=>img.style.opacity=j<=n?1:0);
 layer.classList.toggle('split',i===3);reveal(2);
 if(!i){
  const palette=document.createElement('div');palette.className='colors';palette.id='palette';
  function display(j){const [name,hex,text]=colors[j];say(name+' · '+hex,text);press('palette',j);layer.style.boxShadow='0 0 0 2px '+hex+',0 0 50px '+hex+'33'}
  colors.forEach(([name,hex],j)=>{const b=btn('',()=>display(j),'');b.style.setProperty('--color',hex);b.setAttribute('aria-label',name);palette.append(b)});
  area.append(palette);display(3)
 }else layer.style.boxShadow='';
 if(i===1)say('优设标题黑 × 抖音美好体','游戏名使用 40 / 48 pt，页面标题使用 28 / 36 pt。正文以 18 / 28 pt 排版，给小朋友留出阅读间距。');
 if(i===2){
  const bar=document.createElement('div');bar.id='components';bar.className='parts';
  ['继续游戏','重新开始','返回主页','暂不可用'].forEach((name,j)=>{
   const b=btn('',()=>{say(name,['继续当前对局。青色描边表示这个操作已选中。','重开会清空本局进度，需要再次确认。','结束对局并返回首页。',''][j]);press('components',j)},'');
   b.disabled=j===3;b.setAttribute('aria-label',name);b.innerHTML='<svg><use href="#'+['next','refresh','orbit','game'][j]+'"/></svg>';bar.append(b)
  });
  area.append(bar);say('按钮状态','按下任意按钮，观察选中和按压反馈。灰色按钮表示暂不可用。')
 }
 if(i===3){
  const bar=document.createElement('div');bar.id='levels';bar.className='seg';
  ['场景','战斗信息','暂停菜单'].forEach((label,j)=>bar.append(btn(label,()=>{reveal(j);press('levels',j);say(label,['最底层负责呈现岛屿和轨道。','耐久、进度和操作图标靠近边缘，给中间的战斗留出空间。','弹窗集中在画面中间，让玩家清楚知道游戏已暂停。'][j])},'')));
  area.append(bar);bar.lastChild.click()
 }
 area.append(btn(i===1?'查看字体规范 ↗':'查看视觉规范 ↗',()=>zoom(i===1?'type':'guide','星轨计划 · 视觉设计规范'),'textBtn'))
}
select('specs',spec);press('specs',0);spec(0);
let timers=[];
function route(ok,instant=false){
 timers.forEach(clearTimeout);timers=[];
 const diagram=$('diagram'),flow=all('#flowList li');diagram.className='';
 const pieces=document.querySelector('.logicTiles');pieces.replaceChildren();flow.forEach(x=>x.className='');
 $('logicText').textContent=ok?'接点方向一致后，整段轨道的中线会同时亮起。列车出发，玩家可以把注意力转向战场。':'中间一张卡转错了方向，两端都接不上。列车停下，提示你调整这一张卡。';
 for(let i=0;i<3;i++){
  const tile=document.createElement('span');tile.className='piece';tile.style.setProperty('--pos',positions[0]);pieces.append(tile)
 }
 const lines=['放下三张直轨卡','读取每张卡的进出口',ok?'接点对齐':'中间断开，请旋转 90°','整段轨道同时高亮','线路接通，列车出发'];
 function show(i){
  flow[i].className=!ok&&i===2?'fail':'pass';
  $('flowState').textContent=lines[i];
  if(i===1&&!ok)pieces.children[1].style.rotate='90deg';
  if(i===2&&!ok)pieces.children[1].style.outline='2px solid #ff977b';
  if(i===3)diagram.classList.add('lit');
  if(i===4)diagram.classList.add('sent')
 }
 for(let i=0;i<(ok?5:3);i++)if(instant||reduce.matches)show(i);else timers.push(setTimeout(()=>show(i),i*440))
}
$('wrong').onclick=()=>route(false);$('correct').onclick=()=>route(true);route(false,true);
onScroll();
})();

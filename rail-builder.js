// Free building is independent of the guided lesson and Unity save state.
(() => {
'use strict';
const $=id=>document.getElementById(id);
const grid=$('railGrid'),stage=$('buildStage'),train=$('diyTrain');
const stock=[$('stockStraight'),$('stockBend')],names=['直轨','弯轨'];
const cols=6,rows=4,count=cols*rows;
const blank=()=>Array(count).fill(null);
const delta=[[1,0],[0,1],[-1,0],[0,-1]];
const opposite=d=>(d+2)%4;
const near=(i,d)=>{
 const x=i%cols+delta[d][0],y=Math.floor(i/cols)+delta[d][1];
 return x>=0&&x<cols&&y>=0&&y<rows?y*cols+x:-1
};
// A card has two physical ends. A turn can be traversed in either direction.
const ends=tile=>[(tile.r+2)%4,(tile.r+tile.kind)%4];
const meets=(i,d)=>{const t=board[near(i,d)];return t&&ends(t).includes(opposite(d))};
const openings=i=>[0,1,2,3].filter(d=>meets(i,d));
function sample(){
 const a=blank();
 for(const [i,kind,r] of [[0,1,3],[1,0,0],[3,1,0],[9,1,2],[10,0,0],[11,1,0],
  [17,0,1],[22,0,2],[21,0,2],[20,0,2],[19,0,2],[18,1,2],[12,0,3],[6,0,3]])a[i]={kind,r};
 return a
}
function snap(i,kind){
 const desired=openings(i);
 // A first curve points inwards, so even a small loop is easy to start.
 if(kind&&!board.some(Boolean)){
  const left=i%cols<cols/2,top=i<cols*rows/2;
  return {kind,r:top?(left?3:0):(left?2:1)}
 }
 let best=0,score=-Infinity;
 for(let r=0;r<4;r++){
  const ports=ends({kind,r});
  let s=0;
  for(const d of ports){
   if(desired.includes(d))s+=8;
   else if(near(i,d)===-1)s-=3;
   else if(board[near(i,d)])s-=2;
  }
  if(s>score){best=r;score=s}
 }
 return {kind,r:best}
}
// Follow matching ports. A chain, a dangling branch or wrap across rows cannot
// launch the train. Independent loops are allowed; run on the longest one.
function findLoop(){
 let longest=[];
 const visited=new Set();
 for(let start=0;start<count;start++){
  if(!board[start]||visited.has(start))continue;
  const walk=[];
  let i=start,incoming=ends(board[start])[0];
  while(board[i]&&!visited.has(i)){
   const [a,b]=ends(board[i]);
   if(incoming!==a&&incoming!==b)break;
   const out=incoming===a?b:a;
   visited.add(i);walk.push({i,incoming,out,reverse:incoming!==a});
   i=near(i,out);incoming=opposite(out);
   if(i===start&&incoming===walk[0].incoming){
    if(walk.length>longest.length)longest=walk;
    break
   }
  }
 }
 return longest
}
let board=sample(),selection=0,loop=[],activeDrag=null;
const history=[],cells=[];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let onscreen=false,frame=0,previous=0,distance=0,cycleLength=0;
// Express positions in cell units. The curves follow a quarter circle between
// edge midpoints. Movement uses transforms only, with no layout reads per frame.
function positionTrain(){
 const part=loop.find(p=>distance<p.end)||loop[0];
 const phase=(distance-part.start)/(part.end-part.start);
 const [ax,ay]=delta[part.incoming],[bx,by]=delta[part.out];
 let dx,dy,direction;
 if(board[part.i].kind===0){
  dx=(phase-.5)*bx;dy=(phase-.5)*by;direction=bx
 }else{
  const t=phase*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t);
  dx=(ax*(1-sn)+bx*(1-cs))*.5;dy=(ay*(1-sn)+by*(1-cs))*.5;
  direction=bx*sn-ax*cs
 }
 const x=part.i%cols+.5+dx,y=Math.floor(part.i/cols)+.5+dy;
 train.style.transform='translate3d('+(x*100-50)+'%,'+(y*100-50)+'%,0) scaleX('+(direction>.001?-1:1)+')'
}
function tick(time){
 frame=0;
 if(!onscreen||document.hidden||reduce.matches||!loop.length)return;
 distance=(distance+Math.min(48,time-(previous||time))*.00215)%cycleLength;
 previous=time;positionTrain();frame=requestAnimationFrame(tick)
}
function updateTrain(){
 if(frame)cancelAnimationFrame(frame);
 frame=previous=0;
 if(loop.length&&onscreen&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(tick)
}
function draw(){
 const next=findLoop();
 const reroute=next.length!==loop.length||next.some((p,k)=>loop[k].i!==p.i||loop[k].out!==p.out);
 if(reroute){
  loop=next;cycleLength=distance=0;
  for(const p of loop){
   p.start=cycleLength;cycleLength+=board[p.i].kind?Math.PI/4:1;p.end=cycleLength
  }
 }
 const occupied=board.filter(Boolean).length;
 const route=new Map(loop.map(p=>[p.i,p]));
 const slots=[];
 cells.forEach((cell,i)=>{
  const tile=board[i],part=route.get(i),canFill=!tile&&openings(i).length===2;
  const label='第 '+(Math.floor(i/cols)+1)+' 行，第 '+(i%cols+1)+' 列，';
  if(canFill)slots.push(i);
  cell.classList.toggle('filled',!!tile);
  cell.classList.toggle('socket',canFill);
  cell.classList.toggle('linked',!!part);
  if(!tile){
   if(cell.firstChild)cell.replaceChildren();
   cell.setAttribute('aria-label',label+'放置'+names[selection]);return
  }
  const {kind,r}=tile;
  if(!cell.firstChild||cell.dataset.kind!==String(kind)){
   const img=stock[kind].firstElementChild.cloneNode(false);
   img.alt='';img.draggable=false;
   cell.replaceChildren(img);cell.dataset.kind=String(kind)
  }
  // Reverse the artwork when the loop turns left, keeping its two ends fixed.
  cell.firstChild.style.transform='rotate('+(90*r)+'deg)'+(part?.reverse?(kind?' rotate(90deg) scaleX(-1)':' scaleX(-1)'):'');
  cell.setAttribute('aria-label',label+names[kind]+'，点击旋转，拖动换位，按删除键移除')
 });
 stage.classList.toggle('running',!!loop.length);
 train.hidden=!loop.length;
 if(loop.length)positionTrain();
 if(reroute)updateTrain();
 $('undoRail').disabled=!history.length;$('clearRail').disabled=!occupied;
 $('railStatus').textContent=loop.length?'环线已接通':'自由铺轨';
 let hint='点击旋转，拖动换位，拖出网格移除';
 if(loop.length)hint=reduce.matches?'轨道已经首尾相接':'列车出发！试试改变它的路线';
 else if(!occupied)hint='拖入第一张卡，或选好卡牌后点击空格';
 else if(slots.length){
  const [a,b]=openings(slots[0]);
  hint='试着把'+names[opposite(a)===b?0:1]+'拖到发光的空位'
 }else if(occupied===count)hint='点击卡面旋转，或把多余的卡拖出网格';
 $('buildHint').textContent=hint
}
function commit(next){
 history.push(board);if(history.length>80)history.shift();
 board=next;draw()
}
function choose(kind){
 selection=kind;
 stock.forEach((b,i)=>b.setAttribute('aria-pressed',i===kind?'true':'false'));
 draw()
}
function place(i,kind){
 const next=board.slice();next[i]=snap(i,kind);commit(next)
}
function tap(i){
 if(!board[i])return place(i,selection);
 const next=board.slice();next[i]={...board[i],r:board[i].r+1};commit(next)
}
function move(from,to){
 if(from===to||!board[from])return;
 const next=board.slice();next[from]=to<0?null:board[to];
 if(to>=0)next[to]=board[from];
 commit(next)
}
$('undoRail').onclick=()=>{if(history.length){board=history.pop();draw()}};
$('clearRail').onclick=()=>commit(blank());
$('sampleRail').onclick=()=>{commit(sample());choose(0)};

// Pointer capture keeps a drag alive across the gap between the supply and the board.
// Native button activation provides the same placement path for keyboard/tap users.
function hit(d,x,y){
 const b=d.rect;
 if(x<b.left||x>=b.right||y<b.top||y>=b.bottom)return -1;
 return Math.floor((y-b.top)*rows/b.height)*cols+Math.floor((x-b.left)*cols/b.width)
}
function previewDrop(d,e){
 const i=hit(d,e.clientX,e.clientY);
 if(i!==d.hover){
  cells[d.hover]?.classList.remove('dropTarget');cells[i]?.classList.add('dropTarget');
  d.hover=i;
  const turn=d.from<0?(i<0?0:snap(i,d.kind).r):board[d.from].r;
  d.turn=turn
 }
 d.ghost.style.transform='translate3d('+(e.clientX-d.size/2)+'px,'+(e.clientY-d.size/2)+'px,0) rotate('+(d.turn*90)+'deg)';
}
function release(d){
 activeDrag=null;
 d.ghost?.remove();cells[d.hover]?.classList.remove('dropTarget');
 d.el.classList.remove('pickedUp');stage.classList.remove('placing');
 if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)
}
function connect(el,from,kind){
 let suppress=false;
 el.ondragstart=e=>e.preventDefault();
 el.onclick=e=>{
  if(suppress&&e.detail){suppress=false;return}
  if(from<0)choose(kind);else tap(from)
 };
 el.onpointerdown=e=>{
  suppress=false;
  if(activeDrag||e.button!==0||e.isPrimary===false||from>=0&&!board[from])return;
  el.setPointerCapture(e.pointerId);
  activeDrag={el,id:e.pointerId,x:e.clientX,y:e.clientY,from,kind:from<0?kind:board[from].kind,hover:-2};
 };
 el.onpointermove=e=>{
  const d=activeDrag;
  if(!d||el!==d.el||e.pointerId!==d.id)return;
  if(!d.ghost){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
   suppress=true;
   d.rect=grid.getBoundingClientRect();d.size=d.rect.width/cols;
   d.ghost=stock[d.kind].firstElementChild.cloneNode(false);d.ghost.className='railGhost';
   d.ghost.alt='';d.ghost.style.width=d.size+'px';document.body.append(d.ghost);
   el.classList.add('pickedUp');stage.classList.add('placing');
   if(from<0&&selection!==kind)choose(kind)
  }
  previewDrop(d,e)
 };
 el.onpointerup=e=>{
  const d=activeDrag;
  if(!d||el!==d.el||e.pointerId!==d.id)return;
  release(d);
  if(!d.ghost)return;
  const i=hit(d,e.clientX,e.clientY);
  if(d.from<0){if(i>=0)place(i,d.kind)}
  else move(d.from,i)
 };
 el.onlostpointercapture=el.onpointercancel=e=>{
  const d=activeDrag;
  if(d&&d.el===el&&e.pointerId===d.id)release(d)
 }
}
stock.forEach((el,k)=>connect(el,-1,k));
for(let i=0;i<count;i++){
 const cell=document.createElement('button');cell.className='buildCell';cell.type='button';
 connect(cell,i);
 cell.onkeydown=e=>{
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();move(i,-1);return}
  const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
  if(d!==-1){
   e.preventDefault();const to=near(i,d);if(to>=0)cells[to].focus({preventScroll:true})
  }
 };
 cells.push(cell);grid.append(cell)
}
function cancel(){if(activeDrag)release(activeDrag)}
addEventListener('blur',cancel);
addEventListener('resize',cancel);
addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
document.addEventListener('visibilitychange',updateTrain);
reduce.addEventListener?.('change',updateTrain);
if('IntersectionObserver' in window){
 const visible=new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;updateTrain()});
 visible.observe(grid)
}else onscreen=true;
draw()
})();


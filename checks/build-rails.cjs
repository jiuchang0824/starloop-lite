// Run with node checks/build-rails.cjs, no external dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const offlineFile=path.resolve(root,'..','Starloop-Edited.html');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
class Node{
 constructor(){
  this.style={};this.dataset={};this.children=[];this.tags=new Set();
  this.classList={add:t=>this.tags.add(t),remove:t=>this.tags.delete(t),toggle:(t,on)=>on?this.tags.add(t):this.tags.delete(t)}
 }
 get firstChild(){return this.children[0]}
 get firstElementChild(){return this.firstChild}
 setAttribute(k,v){this[k]=String(v)}
 append(n){this.children.push(n)}
 replaceChildren(...items){this.children=items}
 cloneNode(){return new Node()}
 setPointerCapture(id){this.captured=id}
 releasePointerCapture(){this.captured=null}
 hasPointerCapture(id){return id===this.captured}
 remove(){}
 getBoundingClientRect(){return {left:100,top:100,width:600,height:400,bottom:500,right:700}}
 click(){if(!this.disabled)this.onclick({detail:1})}
}
function check(code){
 const els={};
 for(const m of html.matchAll(/\bid="([^"]+)"/g))els[m[1]]=new Node();
 const {stockBend:bend,stockStraight:straight,railGrid:grid,diyTrain:train,clearRail,undoRail,sampleRail}=els;
 straight.append(new Node());bend.append(new Node());
 let frame;
 const env={window:{},document:{body:new Node(),createElement:()=>new Node(),getElementById:id=>els[id],addEventListener(){}},
  matchMedia:()=>({matches:false}),addEventListener(){},requestAnimationFrame:cb=>{frame=cb;return 1},cancelAnimationFrame:()=>{frame=null}};
 vm.runInNewContext(code,env);
 const cells=grid.children;
 const count=()=>cells.filter(el=>el.firstChild).length;
 const drag=(source,i,cancel=false)=>{
  const e={pointerId:1,button:0,clientX:50,clientY:80};
  source.onpointerdown(e);e.clientX=i<0?10:150+(i%6)*100;e.clientY=150+Math.floor(i/6)*100;
  source.onpointermove(e);
  if(cancel)source.onpointercancel(e);else{source.onpointerup(e);source.click()}
 };
 assert.equal(cells.length,24);assert.equal(count(),14);assert(train.hidden);
 assert.deepEqual(cells.map((c,i)=>c.tags.has('socket')?i:-1).filter(i=>i>=0),[2,23]);
 drag(straight,2,true);assert.equal(count(),14);
 drag(straight,2);assert.equal(count(),15);assert(train.hidden);
 drag(bend,23);assert.equal(count(),16);assert(!train.hidden);
 const positions=new Set();
 for(let t=16;t<9000;t+=16){
  frame(t);assert(!/NaN|Infinity/.test(train.style.transform));positions.add(train.style.transform)
 }
 assert(positions.size>400);assert(cells[9].firstChild.style.transform.includes('scaleX(-1)'));
 cells[2].click();assert(train.hidden);undoRail.click();assert(!train.hidden);
 drag(cells[2],8);assert(train.hidden);assert(!cells[2].firstChild);assert(cells[8].firstChild);
 drag(cells[8],2);assert(!train.hidden);
 drag(cells[2],23);assert(train.hidden);assert.equal(cells[2].dataset.kind,'1');undoRail.click();assert(!train.hidden);
 drag(cells[23],-1);assert(train.hidden);assert.equal(count(),15);
 clearRail.click();assert.equal(count(),0);assert(undoRail.disabled===false);
 undoRail.click();assert.equal(count(),15);clearRail.click();
 // A different route from scratch: a two by two loop in the middle of the board.
 bend.click();for(const i of [8,9,15,14])cells[i].click();

 assert.equal(count(),4);assert(!train.hidden);
 cells[15].onkeydown({key:'Delete',preventDefault(){}});assert(train.hidden);
 sampleRail.click();assert.equal(count(),14);
}
check(fs.readFileSync(path.join(root,'rail-builder.js'),'utf8'));
if(fs.existsSync(offlineFile)){
 const js=[...fs.readFileSync(offlineFile,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function findLoop()'));
 assert(js);check(js);console.log('PASS offline rail builder');
}
console.log('PASS site: drag, cancel, snap, swap, rotate, delete, undo, reset, two distinct circuits and train motion.');


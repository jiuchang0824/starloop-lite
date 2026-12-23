const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const offlineFile=path.resolve(root,'..','Starloop-Edited.html');
const read=p=>fs.readFileSync(path.resolve(root,p),'utf8');
const html=read('index.html');
const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
class El{
 constructor(tag='div'){
  this.children=[];this.tag=tag;this.dataset={};this.events={};this.offsetWidth=175;this.offsetHeight=65;this.clientWidth=615;this.scrollWidth=1350;this.offsetLeft=0;this.scrollLeft=this.scrollTop=0;
  this.style={setProperty(k,v){this[k]=v},getPropertyValue(k){return this[k]||''}};
  this.className='';
 }
 set className(n){this.cls=new Set(n.split(' '));this.classList={add:(...a)=>a.forEach(x=>this.cls.add(x)),remove:(...a)=>a.forEach(x=>this.cls.delete(x)),contains:x=>this.cls.has(x),toggle:(k,x)=>x?this.cls.add(k):this.cls.delete(k)}}
 get className(){return [...this.cls].join(' ')}
 setAttribute(k,v){this[k]=String(v)}
 removeAttribute(k){delete this[k]}
 append(...ns){ns.forEach(n=>{n.offsetLeft=5+190*this.children.length;this.children.push(n)})}
 replaceChildren(...n){this.children=[];this.append(...n)}
 addEventListener(k,fn){this.events[k]=fn}
 get firstChild(){return this.children[0]}
 get firstElementChild(){return this.children[0]}
 get lastChild(){return this.children.at(-1)}
 hasChildNodes(){return this.children.length>0}
 click(){if(!this.disabled)this.onclick?.()}
 getBoundingClientRect(){return {top:this.id==='home'?0:1600,bottom:2400,height:800,width:500}}
 querySelector(s){return this.firstChild}
 focus(){} animate(){} setPointerCapture(){} insertAdjacentHTML(){} showModal(){}
 scrollTo(opts){if(opts.left!=null)this.scrollLeft=opts.left;if(opts.top!=null)this.scrollTop=opts.top}
}
const make=()=>new El();
async function check(js,offline){
 const ids=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],Object.assign(make(),{id:m[1]})]));
 const get=k=>{assert(ids[k],'Missing element '+k);return ids[k]};
 const nodes=(n)=>Array.from({length:n},make);
 const layers=nodes(6);layers.forEach((el,i)=>{if(i<3)el.className='plane';el.dataset.level=String(2-i%3)});
 const links=ids=>ids.map(id=>Object.assign(make(),{hash:'#'+id}));
 const art=['paper','virtual','crew','system'];
 const groups={'.side nav a':links(['home','learn','atlas','workbench']),'.catalog a':links(art),'#atlas article':art.map(get),'.stepsBar li':nodes(3),'#layersDemo [data-level]':layers};
 get('views').append(...nodes(3));get('deckLine').append(make());get('lightbox').append(make());
 const env={requestIdleCallback(){},window:{requestIdleCallback(){}},document:{body:make(),querySelectorAll:s=>{assert(groups[s],s);return groups[s]},createElement:t=>new El(t),getElementById:get},innerHeight:800,matchMedia:()=>({matches:true}),requestAnimationFrame(){},Image:El,addEventListener(){},setTimeout,clearTimeout,console,fetch:async()=>({ok:false})};
 vm.runInNewContext(js,env);
 const tiles=get('railCards').children;
 assert.equal(tiles.length,14);
 assert.equal(tiles.filter(e=>e.classList.contains('needed')).length,3);
 for(const el of tiles)assert(offline?el.firstChild.src.startsWith('data:image/png;'):['assets/curve.png','assets/straight.png'].includes(el.firstChild.src));
 for(const [i,clicks] of [[2,1],[7,2],[11,3]]){
  for(let n=1;n<=clicks;n++){
   assert(!tiles[i].disabled);
   assert(!/\d/.test(tiles[i]['aria-label']));assert(!('left' in tiles[i].dataset));
   tiles[i].click();
   assert.equal(get('lessonState').textContent,'接通 '+(clicks-1+(n===clicks?1:0))+' / 3');
   assert(get('sight').hidden);
  }
  assert(tiles[i].disabled)
 }
 assert(get('trackmap').classList.contains('connected'));await delay(25);
 const sight=get('sight');assert(!sight.hidden);assert.equal(get('lessonTitle').textContent,'拖动准星，\n锁定星胶体');
 const p=x=>({button:0,pointerId:2,clientX:x,clientY:200});
 for(const x of [100,145]){sight.onpointerdown(p(100));sight.onpointerup(p(x));assert(!sight.disabled);assert(!get('moves').children.length)}
 sight.onpointerdown(p(100));sight.onpointermove(p(291));assert(get('trackmap').classList.contains('lock'));sight.onpointerup(p(291));
 await delay(110);assert.equal(get('moves').children.length,2);get('moves').firstChild.click();assert(!get('shield').hidden);
 get('resetDemo').click();assert(sight.hidden&&get('shield').hidden);assert.equal(get('lessonState').textContent,'接通 0 / 3');
 assert(!/数字代表|还需旋转|再点击 \d/.test(get('matFoot').textContent))
 const seen=new Set();
 const strip=get('hand');assert.equal(strip.children.length,20);
 const initial=strip.children.slice();
 for(let i=0;i<20;i++){
  strip.events.wheel();strip.scrollLeft=(strip.scrollWidth-strip.clientWidth)*i/19;strip.events.scrollend();
  assert.equal(initial[i]['aria-pressed'],'true');
  assert(get('cardIndex').textContent.endsWith(get('suits').children.find(x=>x['aria-pressed']==='true').textContent))
 }
 for(const suit of get('suits').children){suit.click();for(const b of get('hand').children){
  b.click();assert.equal(b['aria-pressed'],'true');assert(get('effect').children.length);
  assert(b.firstChild.src?.length>4);seen.add(get('cardIndex').textContent)
 }}
 assert.equal(seen.size,20);assert(initial.every((b,i)=>strip.children[i]===b));
 const roster=get('monList');assert.equal(roster.children.length,8);
 const names=new Set();
 for(const el of roster.children){
  el.click();names.add(get('monName').textContent);
  for(const v of get('views').children){v.click();assert.equal(v['aria-pressed'],'true')}
  get('seeSheet').click();assert(get('lightbox').firstChild.src.length>4)
 }
 assert.equal(names.size,8);
 roster.events.wheel();roster.scrollTop=65;roster.events.scroll();await delay(90);assert.equal(get('monName').textContent,'星胶体');
 for(const b of layers){b.click();assert.equal(String(get('layersDemo').dataset.active),b.dataset.level);assert.equal(layers.filter(x=>x['aria-pressed']==='true').length,2)}
 console.log('PASS',offline?'single-file':'web','1/2/3 turn targets, click/short drag rejection, drag aim, rewards, reset, 20 cards, 8 monsters, scroll select, layer notes');
}
(async()=>{
 await check(read('tour.js'),false);
 if(!fs.existsSync(offlineFile))return;
 const preview=read(offlineFile);
 assert.equal((preview.match(/data:font\/woff;base64,/g)||[]).length,2);
 const bits=[...preview.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 for(const script of bits)new vm.Script(script);
 assert(!/src="(?:assets|fonts)\//.test(preview));
 await check(bits.find(js=>js.includes("const map=$('trackmap')")),true)
})().catch(e=>{console.error(String(e),e.stack.slice(-650));process.exitCode=1})

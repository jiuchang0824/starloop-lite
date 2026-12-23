// node checks/verify.cjs — run from any directory, no packages required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file));
const text=file=>read(file).toString();
const html=text('index.html'),scripts=['tour','rail-builder','desk','engine','player','transport'];
const player=text('player.js'),tour=text('tour.js');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const tag of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 const target=tag[1].split('?')[0];
 if(target.startsWith('#'))assert(ids.includes(target.slice(1)),target);
 else assert(fs.statSync(path.join(__dirname,'..',target)).size>0,target);
}
const preview=html.match(/<a id="arPreview"[^>]*>/)?.[0]||'';
for(const attr of ['href="video/ar.html"','target="_blank"','rel="noopener noreferrer"'])assert(preview.includes(attr),attr);
const ar=text('video/ar.html'),demo=read('video/preview-v1.mp4');
new vm.Script(ar.match(/<script>([\s\S]*?)<\/script>/)[1],{filename:'video/ar.html'});
assert(ar.includes('preview-v1.mp4')&&ar.includes('using.mp4'));
assert.equal(fs.statSync(path.join(__dirname,'../video/using.mp4')).size,93706449);
assert.equal(demo.length,18023404);
assert.equal(demo.toString('ascii',972652,972656),'moof');
assert.equal(demo.toString('ascii',32,36),'moov');
assert(text('desk.js').includes('bytes=0-972647')&&ar.includes('972648'));
assert(!html.includes('shareBtn')&&!text('desk.js').includes('shareBtn'));
for(const n of scripts)new vm.Script(text(n+'.js'),{filename:n+'.js'});
for(const name of ['canvas','desk','tour']){
 const css=text(name+'.css');
 for(const u of css.matchAll(/url\(["']?([^)"']+)/g))assert(u[1].startsWith('#') ? ids.includes(u[1].slice(1)) : read(u[1]).length,u[1]);
 assert.equal(css.split('{').length,css.split('}').length);
}
assert.equal((html.match(/class="navName"/g)||[]).length,4);
assert.equal((html.match(/class="paperTile"/g)||[]).length,2);
assert.equal((html.match(/class="plane"/g)||[]).length,3);
assert.equal((html.match(/<article /g)||[]).length,4);
assert(!/45°|试玩工作台|prototype\.webp|tracks\.webp|列车与场景|如何知道接对了/.test(html+tour));
for(const tag of ['straight','curve','sight']){
 const b=read('assets/'+tag+'.png');
 assert.equal(b.toString('ascii',1,4),'PNG');
 assert.equal(b.readUInt32BE(16),b.readUInt32BE(20))
}
for(const key of ['Text','Title']){
 const b=read('fonts/Starloop'+key+'.woff');
 assert.equal(b.toString('ascii',0,4),'wOFF');
 assert.equal(b.readUInt32BE(8),b.length)
}
const keys=[...tour.matchAll(/\['([A-E]\d\d(?:-[PU])?)',/g)].map(x=>x[1]);
assert.equal(new Set(keys).size,20);
for(const key of new Set(keys))assert.equal(read('assets/'+key+'.webp').toString('ascii',8,12),'WEBP');
for(let i=0;i<8;i++)assert(read('assets/sheet'+i+'.webp').length);
for(let i=0;i<9;i++){
 const mesh=read('assets/m'+i+'.mesh'),n=mesh.readUInt16LE(0),start=2+10*n;
 assert(start<mesh.length);
 assert.equal((mesh.length-start)%6,0);
 for(let off=start;off<mesh.length;off+=2)assert(mesh.readUInt16LE(off)<n);
 if(i!==6)for(const key of ['still','m'])assert(read('assets/'+key+i+'.webp').length);
}
const config=str=>JSON.parse(str.match(/const config = (\{"base":[^\n]+\});/)[1]);
const web=config(player),standalone=config(text('play/index.html'));
assert.deepEqual(web,{...standalone,base:'play/'});
assert.equal(web.options.productVersion,'1.0.54');
const parts=web.files.flatMap(f=>f.parts);
assert.equal(parts.length,15);
for(const p of parts){
 const raw=read('play/'+p.name);
 assert.equal(raw.length,p.size);
 assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),p.sha);
}
console.log('OK — 20 cards, 8 character sheets, 9 meshes and '+parts.length+' B54 parts ('+parts.reduce((a,p)=>a+p.size,0)+' bytes).');

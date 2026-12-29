import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const original='38da95651bdb87bf5e6967f4d23dde8ad28cb5179ab0677395aef54d57f6ce05';
const repaired='9a7d81b4a9bfd80e8143dc1a0b4bce4b68bf56e2604d24172cddb0982195358a';
const delta='95086d53607f5e282323ebe277d169a658167217a0846b9df3f2c3ece0c187d8';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const jejunum='ZA:BOWELWALL:jejunum:';
const fold=jejunum+'circular-folds';
const ileal=JSON.parse(readFileSync(new URL('../geometry/ta98-ileal-fit.json',import.meta.url)));
assert.equal(ileal.previous.sha256,repaired);
export const ilealMetadata=id=>ileal.bounds[id]?{bounds:ileal.bounds[id]}:{};
const cache=new Map();
function refine(positions,normals,hash=delta){
 let controls=cache.get(hash);
 if(!controls){
  const data=gunzipSync(readFileSync(new URL('../geometry/ta98-muscles/'+hash+'.bin.gz',import.meta.url)));
  assert.equal(digest(data),hash);
  assert.equal(data.length%22,0);
  controls=data;
  cache.set(hash,data);
 }
 // Shared chart vertices carry a local float32 position and a signed normal.
 for(let offset=0;offset<controls.length;offset+=22){
  const i=controls.readUInt32LE(offset);
  assert.ok(i<63180);
  controls.copy(positions,i*12,offset+4,offset+16);
  controls.copy(normals,i*6,offset+16,offset+22);
 }
}

const ilealFold='LOCAL:male:BOWELWALL:ileum:circular-folds';
function pairFold(indices,ileum=false){
 // Mirror the wall diagonal on each internal quadrilateral of the nine
 // fold patches. The first 94 triangles are the exposed layers.
 assert.equal(indices.length,ileum?5160:624);
 // Only change the ileal fold walls in the reconstructed stations.
 for(let i=(ileum?982:94)*3;i<(ileum?1718*3:indices.length);i+=6){
  if(ileum&&!indices.subarray(i,i+6).some(j=>{
   const station=Math.floor(j%7020/12)-257;
   return station>103&&station<121;
  }))continue;
  const [a,b,c,x,y,d]=indices.subarray(i,i+6);
  assert.ok(a===x&&c===y);
  indices.set([d,a,b,c,d,b],i);
 }
}

export function jejunalArrays(part,bytes){
 if(part.vertexCount!==63180||!(part.id.startsWith(jejunum)||
    part.id.startsWith('LOCAL:male:BOWELWALL:ileum:')))return;
 const p=Buffer.alloc(part.vertexCount*12),n=Buffer.alloc(part.vertexCount*6);
 bytes.copy(p,0,part.positions,part.positions+p.length);
 bytes.copy(n,0,part.normals,part.normals+n.length);
 refine(p,n);
 refine(p,n,ileal.delta);
 const arrays={positions:new Float32Array(p.buffer),normals:new Int16Array(n.buffer)};
 if(part.id.startsWith(fold)||part.id.startsWith(ilealFold)){
  arrays.indices=new Uint32Array(part.indexCount);
  bytes.copy(Buffer.from(arrays.indices.buffer),0,part.indices,part.indices+part.indexCount*4);
  pairFold(arrays.indices,part.id.startsWith(ilealFold));
 }
 return arrays;
}

export async function bakeJejunalWall(atlas,read,store){
 const wall=atlas.parts.find(p=>p.id===jejunum+'serosa');
 const bank=atlas.chunks[wall.chunk];
 assert.ok([original,repaired,ileal.bank].includes(bank.sha256));
 const data=gunzipSync(await read(bank.gzip.replace(bank.sha256,original)));
 assert.equal(digest(data),original);
 refine(data.subarray(wall.positions),data.subarray(wall.normals));
 for(const p of atlas.parts.filter(p=>p.id.startsWith(fold))){
  assert.equal(p.chunk,wall.chunk);
  pairFold(new Uint32Array(data.buffer,data.byteOffset+p.indices,p.indexCount));
 }
 assert.equal(digest(data),repaired);
 refine(data.subarray(wall.positions),data.subarray(wall.normals),ileal.delta);
 for(const p of atlas.parts.filter(p=>p.id.startsWith(ilealFold))){
  assert.equal(p.chunk,wall.chunk);
  pairFold(new Uint32Array(data.buffer,data.byteOffset+p.indices,p.indexCount),true);
 }
 assert.equal(digest(data),ileal.bank);
 for(const p of atlas.parts)if(ileal.bounds[p.id]){
  assert.equal(p.chunk,wall.chunk);
  Object.assign(p,ilealMetadata(p.id));
 }
 const url=bank.gzip.replace(bank.sha256,ileal.bank);
 const packed=gzipSync(data,{level:6});
 await store(url,packed);
 Object.assign(bank,{url,gzip:url,sha256:ileal.bank,gzipBytes:packed.length});
}

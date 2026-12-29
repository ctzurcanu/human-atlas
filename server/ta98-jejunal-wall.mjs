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
let controls;
function refine(positions,normals){
 if(!controls){
  const data=gunzipSync(readFileSync(new URL('../geometry/ta98-muscles/'+delta+'.bin.gz',import.meta.url)));
  assert.equal(digest(data),delta);
  assert.equal(data.length%22,0);
  controls=data;
 }
 // Shared chart vertices carry a local float32 position and a signed normal.
 for(let offset=0;offset<controls.length;offset+=22){
  const i=controls.readUInt32LE(offset);
  assert.ok(i<63180);
  controls.copy(positions,i*12,offset+4,offset+16);
  controls.copy(normals,i*6,offset+16,offset+22);
 }
}

function pairFold(indices){
 // Mirror the wall diagonal on each internal quadrilateral of the nine
 // fold patches. The first 94 triangles are the exposed layers.
 assert.equal(indices.length,624);
 for(let i=94*3;i<indices.length;i+=6){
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
 const arrays={positions:new Float32Array(p.buffer),normals:new Int16Array(n.buffer)};
 if(part.id.startsWith(fold)){
  arrays.indices=new Uint32Array(part.indexCount);
  bytes.copy(Buffer.from(arrays.indices.buffer),0,part.indices,part.indices+part.indexCount*4);
  pairFold(arrays.indices);
 }
 return arrays;
}

export async function bakeJejunalWall(atlas,read,store){
 const wall=atlas.parts.find(p=>p.id===jejunum+'serosa');
 const bank=atlas.chunks[wall.chunk];
 assert.ok([original,repaired].includes(bank.sha256));
 const data=gunzipSync(await read(bank.gzip.replace(bank.sha256,original)));
 assert.equal(digest(data),original);
 refine(data.subarray(wall.positions),data.subarray(wall.normals));
 for(const p of atlas.parts.filter(p=>p.id.startsWith(fold))){
  assert.equal(p.chunk,wall.chunk);
  pairFold(new Uint32Array(data.buffer,data.byteOffset+p.indices,p.indexCount));
 }
 assert.equal(digest(data),repaired);
 const url=bank.gzip.replace(bank.sha256,repaired);
 const packed=gzipSync(data,{level:6});
 await store(url,packed);
 Object.assign(bank,{url,gzip:url,sha256:repaired,gzipBytes:packed.length});
}

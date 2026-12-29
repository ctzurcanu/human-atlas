import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const sources=JSON.parse(readFileSync(new URL('../geometry/ta98-pyloric-sources.json',import.meta.url)));
const key=sex=>'GASTRIC:'+sex+':023:014';

function matchSphincter(part,bytes,sex){
 const group=part.tissueDrawGroups.find(g=>g.neighbor==='GASTRIC:'+sex+':024:014');
 assert.equal(group.count,19*6);
 const indices=new Uint32Array(part.indexCount);
 bytes.copy(Buffer.from(indices.buffer),0,part.indices,part.indices+part.indexCount*4);
 // Each radial quad keeps its perimeter and takes its diagonal from the
 // sphincter side. Only the internal faces of the circular layer change.
 for(let i=group.start;i<group.start+group.count;i+=6){
  const [a,b,c,x,y,d]=indices.subarray(i,i+6);
  assert.ok(a===x&&c===y);
  indices.set([a,b,d,b,c,d],i);
 }
 return indices;
}

export function pyloricArrays(sex,part,bytes){
 if(part.id!==key(sex))return;
 const positions=new Float32Array(part.vertexCount*3);
 bytes.copy(Buffer.from(positions.buffer),0,part.positions,part.positions+positions.byteLength);
 return {positions,indices:matchSphincter(part,bytes,sex)};
}

export function fitPyloricSeam(atlas,bytes){
 const {sex}=atlas;
 const part=atlas.parts.find(p=>p.id===key(sex));
 const ref=sources[sex];
 assert.equal(digest(bytes),ref.previous.sha256);
 Buffer.from(matchSphincter(part,bytes,sex).buffer).copy(bytes,part.indices);
 assert.equal(digest(bytes),ref.installed.sha256);
}

// Female circular muscle shares the digestive bank with the small bowel.
// The independent male bank is replayed from its unmodified source.
export async function bakeMalePyloricSeam(atlas,read,store){
 const {previous,installed}=sources.male;
 const bank=atlas.chunks[atlas.parts.find(p=>p.id===key('male')).chunk];
 assert.ok([previous.sha256,installed.sha256].includes(bank.sha256));
 const bytes=gunzipSync(await read(previous.gzip));
 fitPyloricSeam(atlas,bytes);
 const packed=gzipSync(bytes,{level:6});
 assert.equal(packed.length,installed.gzipBytes);
 await store(installed.gzip,packed);
 Object.assign(bank,installed);
}

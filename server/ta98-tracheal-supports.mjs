import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const asset=name=>new URL('../geometry/ta98-junction/'+name,import.meta.url);
const fit=JSON.parse(readFileSync(asset('supports.json')));
const sha=b=>createHash('sha256').update(b).digest('hex');
const duplicate=new Map([
 ['FJ1574','ZA:Sternohyoid muscle.l'],
 ['FJ1596','ZA:Sternohyoid muscle.r']
]);

export function supportMetadata(sex,id){
 if(sex!=='male')return;
 if(duplicate.has(id))return {suppressed:true,replacementParts:[duplicate.get(id)],
  reviewStatus:'alternate unregistered sternohyoid source retained for review'};
 if(!Object.hasOwn(fit.parts,id))return;
 return {...fit.parts[id],reviewSource:'native-male-trachea-and-cricoid',
  reviewStatus:'provisional-cricotracheal-assembly',
  coverageLimitation:(id.startsWith('TRACHEALCART:')?'First cartilage only. ':'')+
   'Fitted to the male airway. Thickness and the attachment along the inferior cricoid remain provisional.'};
}

function supportBank(){
 const packed=readFileSync(asset('supports.bin.gz')),raw=gunzipSync(packed);
 assert.equal(sha(raw),fit.result);
 return {packed,raw};
}

export function supportArrays(sex,part,source){
 if(sex!=='male'||!Object.hasOwn(fit.parts,part.id))return;
 // The original interleaves signs before indices. Publication packs them
 // in the reverse order. Verify each range against the retained source.
 const old=fit.previousParts[part.id];
 const bank=gunzipSync(readFileSync(new URL('../public'+fit.source.gzip,import.meta.url)));
 assert.equal(sha(bank),fit.source.sha256);
 assert.equal(part.vertexCount,old.vertexCount);
 assert.equal(part.indexCount,old.indexCount);
 for(const [key,width] of Object.entries({positions:12,normals:6,indices:4,normalSigns:1})){
  const n=width*(key==='indices'?old.indexCount:old.vertexCount);
  assert.ok(source.subarray(part[key],part[key]+n).equals(bank.subarray(old[key],old[key]+n)),key);
 }
 const {raw}=supportBank(),p=fit.parts[part.id];
 const field=(Type,key,n)=>new Type(raw.buffer.slice(raw.byteOffset+p[key],raw.byteOffset+p[key]+n*Type.BYTES_PER_ELEMENT));
 return {
  positions:field(Float32Array,'positions',3*p.vertexCount),
  normals:field(Int16Array,'normals',3*p.vertexCount),
  normalSigns:field(Int8Array,'normalSigns',p.vertexCount),
  indices:field(Uint32Array,'indices',p.indexCount)
 };
}

export async function bakeTrachealSupports(atlas,read,store){
 if(atlas.sex!=='male')return;
 const parts=new Map(atlas.parts.map(p=>[p.id,p]));
 // Keep both archived sources and the complete selected bilateral muscles.
 // Only the two same-side alternatives have a replacement relationship.
 for(const [id,owner] of duplicate){
  const p=parts.get(id),canonical=parts.get(owner);
  const left=owner.endsWith('.l');
  assert.equal(p.name,(left?'Left':'Right')+' sternohyoid');
  assert.equal(canonical.name,'Sternohyoid muscle ('+(left?'left':'right')+')');
  assert.equal(p.ta98Term,'A04.2.04.001');
  assert.ok(atlas.defaultHidden.includes(id)&&!atlas.defaultHidden.includes(owner));
  assert.ok(!canonical.suppressed&&canonical.system==='muscular'&&p.system==='muscular');
  Object.assign(p,supportMetadata('male',id));
 }
 const keys=Object.keys(fit.parts),i=parts.get(keys[0]).chunk;
 const current=atlas.chunks[i];
 assert.deepEqual(atlas.parts.filter(p=>p.chunk===i).map(p=>p.id).sort(),keys.sort());
 assert.ok([fit.source.sha256,fit.result].includes(current.sha256));
 assert.equal(sha(gunzipSync(await read(fit.source.gzip))),fit.source.sha256);
 const {raw,packed}=supportBank();
 for(const id of keys){
  const p=parts.get(id);
  assert.deepEqual(p.geometryOrigin,[0,1.5,0]);
  assert.ok(p.pairedTissue&&p.sectionSolid);
  atlas.triangles+=(fit.parts[id].indexCount-p.indexCount)/3;
  Object.assign(p,supportMetadata('male',id));
 }
 const gzip=fit.source.gzip.replace(fit.source.sha256,fit.result);
 assert.notEqual(gzip,fit.source.gzip);
 await store(gzip,packed);
 atlas.chunks[i]={...current,gzip,url:gzip,sha256:fit.result,bytes:raw.length,gzipBytes:packed.length};
}

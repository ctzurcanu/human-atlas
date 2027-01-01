import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const load=name=>readFileSync(new URL('../geometry/'+name,import.meta.url));

const hash=b=>createHash('sha256').update(b).digest('hex');
const widths={positions:12,uvs:8,normals:6,indices:4,normalSigns:1,tissueChart:6};
function fieldRepair(recipe,sex='male'){
 const fields=new Map();
 let delta;
 function applyField(key,original){
  const [from,to]=key.split(':');
  assert.equal(hash(original),from);
  if(fields.has(key))return fields.get(key);
  if(!delta){
   delta=gunzipSync(load('ta98-muscles/'+recipe.delta+'.bin.gz'));
   assert.equal(hash(delta),recipe.delta);
  }
  const [length,ranges]=recipe.blocks[key];
  const result=Buffer.alloc(length);
  original.copy(result);
  for(const [offset,start,count] of ranges)delta.copy(result,offset,start,start+count);
  assert.equal(hash(result),to);
  fields.set(key,result);
  return result;
 }
 const sourceField=(p,data,key)=>data.subarray(p[key],p[key]+widths[key]*(key==='indices'?p.indexCount:p.vertexCount));
 const flexureMetadata=id=>recipe.parts[id]?.metadata??{};
 function flexureArrays(p,data,prior){
  const update=recipe.parts[p.id];
  if(!update||!Object.keys(update.fields).length)return prior;
  const result={...prior};
  for(const [key,block] of Object.entries(update.fields)){
   const raw=prior?.[key]?Buffer.from(prior[key].buffer,prior[key].byteOffset,prior[key].byteLength):sourceField(p,data,key);
   const bytes=applyField(block,raw);
   const Type={positions:Float32Array,uvs:Float32Array,normals:Int16Array,normalSigns:Int8Array,indices:Uint32Array,tissueChart:Int16Array}[key];
   result[key]=new Type(bytes.buffer);
  }
  if(!result.positions)result.positions=new Float32Array(Uint8Array.from(sourceField(p,data,'positions')).buffer);
  return result;
 }

 function restoreFlexure(atlas){
  if(atlas.sex!==sex||!recipe.previous)return;
  const old=recipe.previous;
  if(!old.banks.some(b=>atlas.chunks[b.index].sha256===b.installed))return;
  for(const {index,bank,installed} of old.banks){
   assert.equal(atlas.chunks[index].sha256,installed);
   atlas.chunks[index]=structuredClone(bank);
  }
  for(const part of atlas.parts){
   const row=old.parts[part.id];
   if(row){
    for(const key of Object.keys(recipe.parts[part.id].metadata)){
     if(!Object.hasOwn(row,key))delete part[key];
    }
    Object.assign(part,structuredClone(row));
   }
  }
  atlas.triangles-=old.addedTriangles;
 }

 async function bakeFlexure(atlas,read,store){
  const parts=atlas.parts.filter(p=>recipe.parts[p.id]);
  assert.equal(parts.length,Object.keys(recipe.parts).length);
  const previous={banks:[],parts:{},addedTriangles:0};
  for(const index of new Set(parts.map(p=>p.chunk))){
   const bank=atlas.chunks[index];
   const prior=gunzipSync(await read(bank.gzip));
   assert.equal(hash(prior),bank.sha256);
   const buffers=[Buffer.from(prior)],offsets=new Map();
   let length=prior.length;
   for(const part of parts.filter(p=>p.chunk===index)){
    const {metadata,fields}=recipe.parts[part.id];
    const keys=new Set([...Object.keys(metadata),...Object.keys(fields)]);
    previous.parts[part.id]=Object.fromEntries([...keys].filter(k=>Object.hasOwn(part,k)).map(k=>[k,part[k]]));
    for(const [key,block] of Object.entries(fields)){
     const input=sourceField(part,prior,key);
     const data=applyField(block,input);
     if(data.length<=input.length){
      data.copy(buffers[0],part[key]);
     }else{
      if(!offsets.has(block)){
       const pad=(4-length%4)%4;
       buffers.push(Buffer.alloc(pad),data);
       offsets.set(block,length+pad);
       length+=pad+data.length;
      }
      part[key]=offsets.get(block);
     }
    }
    if(metadata.indexCount)previous.addedTriangles+=(metadata.indexCount-part.indexCount)/3;
    Object.assign(part,structuredClone(metadata));
   }
   if(!offsets.size && buffers[0].equals(prior))continue;
   const data=Buffer.concat(buffers);
   const installed=hash(data);
   const packed=gzipSync(data,{level:6});
   // Female release banks use the first sixteen hex digits in their URL.
   const width=bank.gzip.includes(bank.sha256)?64:16;
   const url=bank.gzip.replace(bank.sha256.slice(0,width),installed.slice(0,width));
   assert.notEqual(url,bank.gzip);
   previous.banks.push({index,bank:structuredClone(bank),installed});
   await store(url,packed);
   Object.assign(bank,{url,gzip:url,bytes:data.length,gzipBytes:packed.length,sha256:installed});
  }
  atlas.triangles+=previous.addedTriangles;
  if(recipe.previous)assert.deepEqual(previous,recipe.previous);
  return previous;
 }

 return {flexureMetadata,flexureArrays,restoreFlexure,bakeFlexure};
}
const passage=fieldRepair(JSON.parse(load('ta98-flexure.json')));
const caval=fieldRepair(JSON.parse(load('ta98-caval-fit.json')));
const pancreas=fieldRepair(JSON.parse(load('ta98-pancreatic-fit.json')));
const walls={
 male:fieldRepair(JSON.parse(load('ta98-walls-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-walls-female.json')),'female'),
};
const outlet=fieldRepair(JSON.parse(load('ta98-outlet.json')));
const transition={
 male:fieldRepair(JSON.parse(load('ta98-transition-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-transition-female.json')),'female'),
};
const duodenalFit={
 male:fieldRepair(JSON.parse(load('ta98-duodenal-fit-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-duodenal-fit-female.json')),'female'),
};
// Apply the pharyngeal surfaces after the abdominal fit has fixed
// the oesophageal frame. The paired plans use the published bank offsets.
const pharynx={
 male:fieldRepair(JSON.parse(load('ta98-pharynx-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-pharynx-female.json')),'female'),
};
// Apply the paired pharyngeal wall and neighbouring cervical surfaces
// together, retaining the original pharyngeal repair as the donor.
const cervical={
 male:fieldRepair(JSON.parse(load('ta98-pharyngeal-interfaces-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-pharyngeal-interfaces-female.json')),'female'),
};
export const transitionMetadata=(sex,id)=>({
 ...transition[sex].flexureMetadata(id),
 ...duodenalFit[sex].flexureMetadata(id),
 ...pharynx[sex].flexureMetadata(id),
 ...cervical[sex].flexureMetadata(id),
});
export const outletMetadata=outlet.flexureMetadata;
export async function bakeWalls(atlas,read,store){
 await walls[atlas.sex].bakeFlexure(atlas,read,store);
 if(atlas.sex==='male')await outlet.bakeFlexure(atlas,read,store);
 await transition[atlas.sex].bakeFlexure(atlas,read,store);
 await duodenalFit[atlas.sex].bakeFlexure(atlas,read,store);
 await pharynx[atlas.sex].bakeFlexure(atlas,read,store);
 await cervical[atlas.sex].bakeFlexure(atlas,read,store);
}
export const flexureMetadata=id=>({...passage.flexureMetadata(id),...caval.flexureMetadata(id),...pancreas.flexureMetadata(id)});
export function flexureArrays(sex,p,data,prior){
 if(sex==='male'){
  prior=passage.flexureArrays(p,data,prior);
  prior=caval.flexureArrays(p,data,prior);
  prior=pancreas.flexureArrays(p,data,prior);
 }
 prior=walls[sex].flexureArrays(p,data,prior);
 if(sex==='male')prior=outlet.flexureArrays(p,data,prior);
 prior=transition[sex].flexureArrays(p,data,prior);
 // Large bowel regions share the coordinate and normal buffers. Replay
 // the carrier fields once per chart, retaining each region's own indices.
 const carrier=sex==='male'&&p.id.startsWith('LOCAL:male:CAECOWALL:')&&p.vertexCount===94392
  ? {...p,id:'LOCAL:male:CAECOWALL:transverse:serosa'} : p;
 prior=duodenalFit[sex].flexureArrays(carrier,data,prior);
 prior=pharynx[sex].flexureArrays(p,data,prior);
 return cervical[sex].flexureArrays(p,data,prior);
}
export function restoreFlexure(atlas){
 cervical[atlas.sex].restoreFlexure(atlas);
 pharynx[atlas.sex].restoreFlexure(atlas);
 duodenalFit[atlas.sex].restoreFlexure(atlas);
 transition[atlas.sex].restoreFlexure(atlas);
 outlet.restoreFlexure(atlas);
 walls[atlas.sex].restoreFlexure(atlas);
 pancreas.restoreFlexure(atlas);
 caval.restoreFlexure(atlas);
 passage.restoreFlexure(atlas);
}
export const bakePancreaticFit=pancreas.bakeFlexure;
export const bakeCavalFit=caval.bakeFlexure;
export async function bakeFlexure(atlas,read,store){
 await passage.bakeFlexure(atlas,read,store);
 await bakeCavalFit(atlas,read,store);
 await bakePancreaticFit(atlas,read,store);
}

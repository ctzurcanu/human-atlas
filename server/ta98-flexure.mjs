import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const load=name=>readFileSync(new URL('../geometry/'+name,import.meta.url));

const hash=b=>createHash('sha256').update(b).digest('hex');
const widths={positions:12,normals:6,indices:4,normalSigns:1,tissueChart:6};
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
  if(!update)return prior;
  const result={...prior};
  for(const [key,block] of Object.entries(update.fields)){
   const raw=prior?.[key]?Buffer.from(prior[key].buffer):sourceField(p,data,key);
   const bytes=applyField(block,raw);
   const Type={positions:Float32Array,normals:Int16Array,normalSigns:Int8Array,indices:Uint32Array,tissueChart:Int16Array}[key];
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
   if(row)Object.assign(part,structuredClone(row));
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
    previous.parts[part.id]=Object.fromEntries([...keys].map(k=>[k,part[k]]));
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
export function bakeWalls(atlas,read,store){
 return walls[atlas.sex].bakeFlexure(atlas,read,store);
}
export const flexureMetadata=id=>({...passage.flexureMetadata(id),...caval.flexureMetadata(id),...pancreas.flexureMetadata(id)});
export function flexureArrays(sex,p,data,prior){
 if(sex==='male'){
  prior=passage.flexureArrays(p,data,prior);
  prior=caval.flexureArrays(p,data,prior);
  prior=pancreas.flexureArrays(p,data,prior);
 }
 return walls[sex].flexureArrays(p,data,prior);
}
export function restoreFlexure(atlas){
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

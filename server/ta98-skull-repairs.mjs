import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';

const changes=JSON.parse(readFileSync(new URL('../geometry/ta98-skull-repairs.json',import.meta.url)));
const sha=b=>createHash('sha256').update(b).digest('hex');
const bankUrl=(url,hash)=>url.replace(/([a-f0-9]{16,64})\.bin\.gz$/,(_,old)=>hash.slice(0,old.length)+'.bin.gz');

// A full surface reconstruction has no stable correspondence to the old
// triangle numbers. Store its packed attributes once, outside the catalogue.
function reconstructedArrays(part,{sha256,vertices,triangles}){
 assert.match(sha256,/^[a-f0-9]{64}$/);
 const url=new URL('../geometry/ta98-muscles/'+sha256+'.bin.gz',import.meta.url);
 const data=gunzipSync(readFileSync(url));
 assert.equal(sha(data),sha256);
 let offset=0;
 function take(Type,count){
  const start=offset;
  offset+=Type.BYTES_PER_ELEMENT*count;
  assert.ok(offset<=data.length);
  return new Type(data.buffer.slice(data.byteOffset+start,data.byteOffset+offset));
 }
 const positions=take(Float32Array,vertices*3);
 const normals=take(Int16Array,vertices*3);
 const indices=take(Uint32Array,triangles*3);
 assert.ok(positions.every(Number.isFinite)&&indices.every(i=>i<vertices));
 const arrays={positions,normals,indices};
 if(part.uvs!=null){
  arrays.uvs=take(Float32Array,vertices*2);
  assert.ok(arrays.uvs.every(Number.isFinite));
 }
 assert.equal(offset,data.length);
 return arrays;
}

// The edits are in original bank vertex and triangle numbers. The source
// layout remains the audit trail. Changes are baked into the delivered bank.
export function repairArrays(part,bytes,patch){
 const {vertices,triangles,remove,add,positions,normals,appendUVFrom}=patch;
 assert.equal(part.vertexCount,vertices);
 assert.equal(part.indexCount,triangles*3);
 assert.ok(!part.tissueDrawGroups&&!part.pairedTissue&&!part.colors);
 if(patch.suprahyoidBranch){
  // Retain the vessel's per-vertex signs and the original triangle order.
  assert.equal(patch.replacement.vertices,vertices);
  assert.equal(patch.replacement.triangles,triangles);
  assert.ok(Number.isInteger(part.normalSigns));
  const signs=bytes.subarray(part.normalSigns,part.normalSigns+vertices);
  assert.equal(signs.length,vertices);
  assert.ok(signs.every(sign=>sign===1));
  const arrays=reconstructedArrays(part,patch.replacement);
  const indices=bytes.subarray(part.indices,part.indices+triangles*12);
  assert.ok(Buffer.from(arrays.indices.buffer).equals(indices));
  return {...arrays,normalSigns:Int8Array.from(signs)};
 }
 assert.equal(part.normalSigns,undefined);
 if(patch.replacement)return reconstructedArrays(part,patch.replacement);
 const n=vertices+Number(!!appendUVFrom)+(patch.appendUVs?.length??0);
 function copy(field,Type,width){
  const out=new Type(n*width);
  out.set(new Type(bytes.buffer,bytes.byteOffset+part[field],vertices*width));
  return out;
 }
 const xyz=copy('positions',Float32Array,3),ns=copy('normals',Int16Array,3);
 const uvs=part.uvs==null?null:copy('uvs',Float32Array,2);
 assert.ok(uvs||(!patch.appendUVs&&!appendUVFrom));
 patch.appendUVs?.forEach((uv,i)=>uvs.set(uv,2*(vertices+Number(!!appendUVFrom)+i)));
 if(appendUVFrom)for(const d of [0,1])uvs[vertices*2+d]=appendUVFrom.reduce((sum,i)=>sum+uvs[i*2+d],0)/appendUVFrom.length;
 for(const [i,...value] of positions)xyz.set(value,i*3);
 for(const [i,...value] of normals)ns.set(value,i*3);
 const original=new Uint32Array(bytes.buffer,bytes.byteOffset+part.indices,part.indexCount);
 const omit=new Set(remove),indices=new Uint32Array((triangles-remove.length+add.length)*3);
 let at=0;
 for(let i=0;i<triangles;i++)if(!omit.has(i)){
  indices.set(original.subarray(i*3,i*3+3),at);at+=3;
 }
 assert.equal(at,3*(triangles-remove.length));
 for(const face of add){assert.equal(face.length,3);indices.set(face,at);at+=3;}
 assert.ok(indices.every(i=>i<n));
 return {positions:xyz,normals:ns,indices,...(uvs?{uvs}:{})};
}

export async function bakeSkullRepairs(atlas,read,store){
 const edits=changes[atlas.sex],records={};
 // Replaying a delivered catalogue starts from the immutable input banks.
 // Never apply original triangle numbers to a previously repaired mesh.
 const previous=atlas.skullSurfaceRepairs;
 if(previous){
  assert.equal(previous.version,1);
  assert.deepEqual(Object.keys(previous.records).sort(),Object.keys(edits).sort());
 }
 const banks=new Map();
 for(const [id,patch] of Object.entries(edits)){
  const part=atlas.parts.find(p=>p.id===id);
  if(previous){
   const record=previous.records[id];
   assert.equal(record.sourceBank,patch.bank,id);
   atlas.triangles+=patch.triangles-part.indexCount/3;
   Object.assign(part,record.sourceOffsets,{vertexCount:patch.vertices,indexCount:patch.triangles*3});
  }else assert.equal(atlas.chunks[part.chunk].sha256,patch.bank,id);
  if(!banks.has(part.chunk))banks.set(part.chunk,[]);
  banks.get(part.chunk).push({part,patch,id});
 }
 // The lacrimal and ethmoid share a bank. Apply all edits before hashing it.
 for(const [index,entries] of banks){
  const chunk=atlas.chunks[index],bank=entries[0].patch.bank;
  const input=gunzipSync(await read(bankUrl(chunk.gzip,bank)));
  assert.equal(sha(input),bank);
  const segments=[input];
  let length=input.length;
  for(const {part,patch,id} of entries){
   assert.equal(patch.bank,bank);
   const arrays=repairArrays(part,input,patch);
   const original={};
   for(const [key,a] of Object.entries(arrays)){
    const offset=part[key],buf=Buffer.from(a.buffer);
    const width=a.BYTES_PER_ELEMENT*(key==='indices'||key==='normalSigns'?1:key==='uvs'?2:3);
    const old=width*(key==='indices'?part.indexCount:part.vertexCount);
    original[key]=offset;
    // No other part may alias any modified range.
    for(const peer of atlas.parts)if(peer!==part&&peer.chunk===part.chunk&&peer[key]!=null){
     const end=peer[key]+width*(key==='indices'?peer.indexCount:peer.vertexCount);
     assert.ok(end<=offset||peer[key]>=offset+old,id+' shared '+key);
    }
    if(buf.length<=old){buf.copy(input,offset);input.fill(0,offset+buf.length,offset+old);}
    else{
     const pad=(4-length%4)%4;
     // The immutable bank is retained separately for replay. Avoid shipping
     // a second, unreachable copy of each expanded array.
     input.fill(0,offset,offset+old);
     segments.push(Buffer.alloc(pad),buf);part[key]=length+pad;length+=pad+buf.length;
    }
   }
   records[id]={sourceBank:patch.bank,sourceOffsets:original,sourceTriangles:patch.triangles,sourceVertices:patch.vertices};
   // Open partitions and fascial sheets must not receive a solid section fill.
   Object.assign(part,expectedRepairMetadata(atlas.sex,id));
   part.vertexCount=arrays.positions.length/3;
   part.indexCount=arrays.indices.length;
   atlas.triangles+=part.indexCount/3-patch.triangles;
  }
  const raw=Buffer.concat(segments),compressed=gzipSync(raw,{level:6}),hash=sha(raw);
  const url=bankUrl(chunk.gzip,hash);
  if(previous)assert.equal(hash,chunk.sha256,bank+' replay');
  else assert.notEqual(url,chunk.gzip);
  await store(url,compressed);
  atlas.chunks[index]={...chunk,sha256:hash,url,gzip:url,bytes:length,gzipBytes:compressed.length};
 }
 atlas.skullSurfaceRepairs={version:1,records};
}

export function expectedRepairMetadata(sex,id){
 const patch=changes[sex]?.[id];
 return {
  ...(patch?.replacement && {bounds:patch.replacement.bounds}),
  // The two halves of the anastomosis use one local coordinate frame.
  ...(patch?.suprahyoidBranch && {geometryOrigin:patch.replacement.geometryOrigin}),
  ...((patch?.suprahyoidBranch||patch?.posteriorSheet||id==='BDX:skull:ethmoid_bone') && {sectionSolid:false}),
 };
}

export function expectedSkullArrays(sex,part,bytes){
 const patch=changes[sex]?.[part.id];
 return patch?repairArrays(part,bytes,patch):null;
}

if(process.argv[1]===import.meta.filename){
 const dest=process.argv[2]&&resolve(process.argv[2]);
 for(const sex of ['male','female']){
  const source='/models/'+sex+'-ta98/atlas.json';
  const atlas=JSON.parse(await readFile('public'+source));
  const store=async(url,data)=>{
   if(!dest){
    if(url===source)return;
    const installed=gunzipSync(await readFile('public'+url));
    assert.ok(installed.equals(gunzipSync(data)),url);
    return;
   }
   await mkdir(dirname(dest+url),{recursive:true});
   await writeFile(dest+url,data);
  };
  const before=structuredClone(atlas);
  await bakeSkullRepairs(atlas,url=>readFile('public'+url),store);
  if(before.skullSurfaceRepairs){
   assert.deepEqual(atlas.parts,before.parts);
   assert.equal(atlas.triangles,before.triangles);
   assert.deepEqual(atlas.skullSurfaceRepairs,before.skullSurfaceRepairs);
  }
  await store(source,JSON.stringify(atlas));
  console.log(sex,Object.keys(atlas.skullSurfaceRepairs.records));
 }
}

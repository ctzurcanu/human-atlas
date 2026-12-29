import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {bakeBiliaryConcepts,biliaryMetadata} from './ta98-biliary-ducts.mjs';

const read=path=>JSON.parse(readFileSync(path));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const proof=read('reports/ta98-alimentary-selections/biliary-validation.json');
const [bile,pancreas,legacy]=Object.keys(proof.result);

test('The three female duct regions share one exterior with identical seam normals and intact UVs',()=>{
 const atlas=read('public/models/female-ta98/atlas.json');
 const repairs=read('geometry/ta98-skull-repairs.json').female;
 const parts=[bile,pancreas,legacy].map(id=>atlas.parts.find(p=>p.id===id));
 assert.deepEqual(parts.map(p=>p.indexCount/3),[116,656,466]);
 assert.equal(new Set(parts.map(p=>p.chunk)).size,1);
 const chunk=atlas.chunks[parts[0].chunk];
 const bank=gunzipSync(readFileSync('public'+chunk.gzip));
 assert.equal(sha(bank),chunk.sha256);
 const normals=new Map(),edges=new Map();
 for(const p of parts){
  const replacement=repairs[p.id].replacement;
  assert.equal(replacement.sha256,proof.result[p.id]);
  const arrays=[['positions',12],['normals',6],['indices',4],['uvs',8]].map(([field,width])=>{
   const count=field==='indices'?p.indexCount:p.vertexCount;
   return bank.subarray(p[field],p[field]+width*count);
  });
  const packed=Buffer.concat(arrays);
  assert.equal(sha(packed),replacement.sha256);
  assert.deepEqual(packed,gunzipSync(readFileSync('geometry/ta98-muscles/'+replacement.sha256+'.bin.gz')));
  const [xyz,norm,indices]=arrays;
  const keys=Array.from({length:p.vertexCount},(_,i)=>{
   const key=xyz.toString('hex',12*i,12*i+12);
   const n=norm.toString('hex',6*i,6*i+6);
   if(normals.has(key))assert.equal(normals.get(key),n);
   normals.set(key,n);
   return key;
  });
  for(let i=0;i<indices.length;i+=12){
   const tri=[0,4,8].map(j=>keys[indices.readUInt32LE(i+j)]);
   assert.equal(new Set(tri).size,3);
   tri.forEach((x,k)=>{
    const y=tri[(k+1)%3],key=[x,y].sort().join('/');
    const owners=edges.get(key)??[];
    owners.push([p.id,x<y?1:-1]);
    edges.set(key,owners);
   });
  }
 }
 const rims=[],shared=[];
 for(const owners of edges.values()){
  if(owners.length===1){rims.push(owners[0][0]);continue;}
  assert.equal(owners.length,2);
  assert.equal(owners[0][1],-owners[1][1]);
  if(owners[0][0]!==owners[1][0])shared.push(owners.map(([id])=>id));
 }
 assert.equal(normals.size,625);
 assert.deepEqual(rims.sort(),[...Array(5).fill(bile),...Array(7).fill(legacy)].sort());
 assert.equal(shared.length,9);
 assert.equal(shared.filter(ids=>ids.includes(pancreas)&&ids.includes(bile)).length,4);
 assert.equal(shared.filter(ids=>ids.includes(legacy)&&ids.includes(bile)).length,5);
});

test('Female hepatic context stays distinct from the separately named male accessory duct',()=>{
 const female=read('public/models/female-ta98/atlas.json');
 const select=atlas=>atlas.concepts.filter(c=>c.ta98Term==='A05.9.01.017'&&c.ta98Kind==='exact');
 assert.deepEqual(select(female),[]);
 const prior=female.concepts;
 female.concepts=structuredClone(prior);
 bakeBiliaryConcepts(female);
 assert.deepEqual(female.concepts,prior);
 const tree=prior.find(c=>c.id==='BILIARY:female:hepatic-tree');
 assert.equal(tree.ta98Kind,'parent');
 assert.equal(tree.ta98Term,'A05.8.01.061');
 assert.deepEqual(tree.elements,[legacy]);
 const male=read('public/models/male-ta98/atlas.json');
 assert.ok(select(male).some(c=>c.elements.includes('ZA:Accessory pancreatic duct')));
 assert.equal(biliaryMetadata('male',legacy),undefined);
});

test('Both male pancreatic ducts retain opposing interfaces with their gland regions',()=>{
 const atlas=read('public/models/male-ta98/atlas.json');
 const tissue=atlas.parts.filter(p=>p.id.startsWith('TA98PART:ZA:Pancreas:'));
 const banks=new Map();
 function interfaceKeys(part,other,reverse){
  if(!banks.has(part.chunk)){
   const chunk=atlas.chunks[part.chunk];
   const bytes=gunzipSync(readFileSync('public'+chunk.gzip));
   assert.equal(sha(bytes),chunk.sha256);
   banks.set(part.chunk,bytes);
  }
  const bytes=banks.get(part.chunk);
  const keys=[];
  for(const {neighbor,start,count} of part.tissueDrawGroups){
   if(neighbor!==other.id)continue;
   assert.deepEqual(part.geometryOrigin,other.geometryOrigin);
   assert.equal(part.geometryScale,other.geometryScale);
   assert.deepEqual(part.sourceOffset,other.sourceOffset);
   for(let i=start;i<start+count;i+=3){
    const tri=[0,1,2].map(j=>{
     const offset=part.positions+12*bytes.readUInt32LE(part.indices+4*(i+j));
     return bytes.toString('hex',offset,offset+12);
    });
    if(reverse)tri.reverse();
    const [a,b,c]=tri;
    keys.push([a+b+c,b+c+a,c+a+b].sort()[0]);
   }
  }
  return keys.sort();
 }
 for(const id of ['ZA:Pancreatic duct','ZA:Accessory pancreatic duct']){
  const duct=atlas.parts.find(p=>p.id===id);
  const interfaces=new Set();
  for(const part of tissue){
   const gland=interfaceKeys(part,duct,false);
   assert.deepEqual(interfaceKeys(duct,part,true),gland,part.id+' / '+id);
   for(const key of gland){
    assert.ok(!interfaces.has(key));
    interfaces.add(key);
   }
  }
  assert.ok(interfaces.size>0,id);
 }
});

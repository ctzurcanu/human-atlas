import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';

const original='7d8aab335fa083e4d260c2502d57a4e6681ac8db0b9be5a261a03535acf7cb30';
const repaired='524dcda494f87c3d5463145c0167373c64bab9a8ad4a6b1ea36dfa249b8210ee';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const head='TA98PART:ZA:Pancreas:head';

// Each duct has one folded patch. Move the entire set of matching chart
// vertices together, including the opposed gland charts. The second
// control on the accessory duct also opens the adjacent sliver triangle.
function refine(positions){
 for(const [indices,axis,word,delta] of [
  [[9532,14046,46956],1,3132466661,-1],
  [[9533,14047,46962],1,3132520374,-117],
  [[9533,14047,46962],2,1023813855,-2],
  [[16642,16644],0,3163259187,73],
  [[16642,16644],1,1003811687,-79],
  [[16642,16644],2,1024682325,6],
 ]){
  for(const vertex of indices){
   const offset=12*vertex+4*axis;
   assert.equal(positions.readUInt32LE(offset),word);
   positions.writeUInt32LE(word+delta,offset);
  }
 }
}

export function pancreaticArrays(part,bytes){
 if(part.vertexCount!==62232||!part.tissueDrawGroups||
   !(part.id.startsWith('LOCAL:male:BOWELWALL:duodenum:')||
     part.id.startsWith('TA98PART:ZA:Pancreas:')||
     ['ZA:Accessory pancreatic duct','ZA:Pancreatic duct','TA98PART:FJ3079:A05.8.02.013'].includes(part.id)))return;
 const data=Buffer.alloc(12*part.vertexCount);
 bytes.copy(data,0,part.positions,part.positions+data.length);
 refine(data);
 return {positions:new Float32Array(data.buffer)};
}

export async function bakePancreaticInterfaces(atlas,read,store){
 const gland=atlas.parts.find(p=>p.id===head);
 const bank=atlas.chunks[gland.chunk];
 assert.equal(gland.positions,0);
 assert.ok([original,repaired].includes(bank.sha256));
 const data=gunzipSync(await read(bank.gzip.replace(bank.sha256,original)));
 assert.equal(digest(data),original);
 refine(data);
 assert.equal(digest(data),repaired);
 const url=bank.gzip.replace(bank.sha256,repaired);
 const packed=gzipSync(data,{level:6});
 await store(url,packed);
 Object.assign(bank,{url,gzip:url,sha256:repaired,gzipBytes:packed.length});
}

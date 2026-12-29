import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const asset=name=>new URL('../geometry/ta98-junction/'+name,import.meta.url);
const fits=JSON.parse(readFileSync(asset('fit.json')));
const sha=data=>createHash('sha256').update(data).digest('hex');

export function cervicalWallMetadata(sex,id){
 const bounds=fits[sex]?.bounds[id];
 return bounds && {bounds,reviewStatus:'provisional-cervical-junction',
  coverageLimitation:'The upper oesophageal wall follows the reconstructed laryngopharyngeal outlet. Thickness, regional limits and contacts with neighbouring tissues remain provisional.'};
}

// Each bank carries the same eight fields. Apply the change once to the
// shared positions and normals. Indices, signs and tissue charts stay intact.
export function cervicalWallArrays(sex,part,source){
 if(!cervicalWallMetadata(sex,part.id))return null;
 const fit=fits[sex],count=part.vertexCount;
 const raw=Buffer.concat([source.subarray(part.positions,part.positions+12*count),
                          source.subarray(part.normals,part.normals+6*count)]);
 assert.equal(sha(raw),fit.source);
 const delta=gunzipSync(readFileSync(asset(sex+'.bin.gz')));
 assert.equal(delta.length,raw.length);
 for(let i=0;i<raw.length;i++)raw[i]^=delta[i];
 assert.equal(sha(raw),fit.result);
 const cut=raw.byteOffset+12*count;
 return {positions:new Float32Array(raw.buffer.slice(raw.byteOffset,cut)),
         normals:new Int16Array(raw.buffer.slice(cut,cut+6*count))};
}

export async function bakeCervicalWall(atlas,read,store,sharedBanks=new Map()){
 const {sex}=atlas,fit=fits[sex];
 const layers=atlas.parts.filter(p=>Object.hasOwn(fit.bounds,p.id));
 assert.equal(layers.length,7);
 const groups=Map.groupBy(layers,p=>p.chunk);
 assert.equal(groups.size,fit.banks.length);
 for(const [i,parts] of groups){
  const chunk=atlas.chunks[i],first=parts[0];
  const bank=fit.banks[[...groups.keys()].indexOf(i)];
  const url=hash=>chunk.gzip.replace(/([a-f0-9]{16,64})\.bin\.gz$/,(_,prefix)=>hash.slice(0,prefix.length)+'.bin.gz');
  const raw=gunzipSync(await read(url(bank)));
  assert.equal(sha(raw),bank);
  for(const part of parts){
   for(const key of ['positions','normals','vertexCount'])
    assert.equal(part[key],first[key]);
   Object.assign(part,cervicalWallMetadata(sex,part.id));
  }
  const arrays=cervicalWallArrays(sex,first,raw);
  for(const [key,array] of Object.entries(arrays))Buffer.from(array.buffer).copy(raw,first[key]);
  // The female oesophagus, bowel and ducts use the same digestive bank.
  // Carry the fitted bytes into the other repairs before hashing it once.
  if(sharedBanks.has(i)){
   assert.equal(sharedBanks.get(i).source,bank);
   sharedBanks.get(i).input=raw;
   continue;
  }
  const hash=sha(raw),gzip=url(hash),packed=gzipSync(raw,{level:6});
  if(chunk.sha256!==bank)assert.equal(chunk.sha256,hash);
  assert.notEqual(gzip,url(bank));
  await store(gzip,packed);
  atlas.chunks[i]={...chunk,url:gzip,gzip,sha256:hash,gzipBytes:packed.length};
 }
 const record=atlas.oesophagealWallGeometry;
 if(record.visualApproval)record.sourceVisualApproval=record.visualApproval;
 delete record.visualApproval;
 record.userAcceptedGeometryAsIs=false;
 record.anatomicallyAccepted=false;
 record.cervicalFit={source:fit.source,result:fit.result,
  rimVertices:fit.rim.length,anatomicallyAccepted:false};
}

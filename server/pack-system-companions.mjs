import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

// Follow the Systems tree. A digestive view includes teeth and pharyngeal
// muscles from other systems' source banks. Preserve the catalogue and its
// binding hashes, and publish compact copies of just the required arrays.
export async function packCompanions(directory){
 const modules=['anatomy-hierarchy','preferred-source-representations','reviewed-catalogue-identities','system-geometry'];
 const bundle=await build({stdin:{contents:modules.map(id=>"export * from './app/"+id+".ts';").join(''),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
 const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
 const source=JSON.parse(await readFile(directory+'/atlas.json','utf8'));
 const atlas=api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(api.withReviewedCatalogueIdentities(api.withSystemGeometry(source))));
 assert.equal(atlas.sex,'female');
 assert.ok(!atlas.systemGeometry&&!atlas.liverSectionIntegration&&!atlas.liverCompletionIntegration);
 const members=new Set(api.hierarchyEntries(atlas).filter(e=>api.majorSystemFor(e)==='digestive').flatMap(e=>e.parts.map(p=>p.id)));
 const widths={positions:12,normals:6,indices:4,uvs:8,normalSigns:1,tissueChart:6,gastricLumen:1,colors:3};
 const packs=[];
 const hash=b=>createHash('sha256').update(b).digest('hex');
 await mkdir(directory+'/companions',{recursive:true});
 for(const [index,bank] of atlas.chunks.entries()){
  const all=atlas.parts.filter(p=>p.chunk===index),parts=all.filter(p=>members.has(p.id));
  if(!parts.length||parts.length*2>=all.length)continue;
  const raw=gunzipSync(await readFile('public'+bank.gzip));
  assert.equal(hash(raw),bank.sha256);
  const fields=[],copies=new Map(),blocks=[];
  let bytes=0;
  for(const p of parts){
   assert.ok(!p.hairField);
   for(const [field,width] of Object.entries(widths)){
    const start=p[field];
    if(start===undefined)continue;
    const length=width*(field==='indices'?p.indexCount:p.vertexCount);
    assert.ok(Number.isInteger(start)&&start>=0&&start+length<=raw.length);
    const key=start+':'+length;
    if(!copies.has(key)){
     const pad=(4-bytes%4)%4;
     blocks.push(Buffer.alloc(pad),raw.subarray(start,start+length));
     bytes+=pad;copies.set(key,bytes);bytes+=length;
    }
    fields.push([p.id,field,start,copies.get(key),length]);
   }
  }
  const compact=Buffer.concat(blocks),gzip=gzipSync(compact);
  if(gzip.length>=bank.gzipBytes/2)continue;
  const check=gunzipSync(gzip),layouts={};
  for(const [id,field,start,offset,n] of fields){
   assert.ok(check.subarray(offset,offset+n).equals(raw.subarray(start,start+n)));
   (layouts[id]??={})[field]=offset;
  }
  const file=hash(compact)+'.bin.gz';
  await writeFile(directory+'/companions/'+file,gzip);
  packs.push({source:bank.gzip,url:'/models/female-ta98/companions/'+file,bytes,layouts});
  console.log(bank.gzip,parts.length,'parts',bank.gzipBytes,'->',gzip.length);
 }
 return packs;
}

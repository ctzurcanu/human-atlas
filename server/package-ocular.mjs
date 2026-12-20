/** Produce standalone eye and retina catalogues in a new staging directory.
 * Keep the original gzip streams, texture bytes, identities and source notices. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function ocularPackage(model,source,emit){
 assert.ok(['eye-ta98','retina-ta98'].includes(model));
 const local='/local-models/'+model+'/',target='/models/'+model+'/';
 const json=readFileSync(join(source,'atlas.json'),'utf8');
 const atlas=JSON.parse(json.replaceAll(local,target));
 assert.ok(!JSON.stringify(atlas).includes('/local-models/'));
 const assets=new Set();
 function copy(url){
  assert.ok(url.startsWith(target));
  const file=url.slice(target.length);
  assert.match(file,/^(geometry|textures)\/[a-z0-9._-]+$/i);
  const bytes=readFileSync(join(source,file));
  assert.ok(bytes.length);
  if(!assets.has(file))emit(file,bytes);
  assets.add(file);
  return bytes;
 }
 for(const chunk of atlas.chunks){
  assert.equal(chunk.gzip,chunk.url+'.gz');
  const compressed=copy(chunk.gzip),raw=gunzipSync(compressed);
  assert.equal(compressed.length,chunk.gzipBytes);
  assert.equal(raw.length,chunk.bytes);
  assert.equal(sha(raw),chunk.sha256);
  assert.ok(raw.equals(readFileSync(join(source,chunk.url.slice(target.length)))));
  chunk.url=chunk.gzip;
 }
 for(const material of Object.values(atlas.materials))if(material.map)copy(material.map);
 for(const url of JSON.stringify(atlas).match(/"\/models\/[^"]+/g)??[]){
  assert.ok(url.startsWith('"'+target)&&assets.has(url.slice(target.length+1)),url);
 }
 emit('atlas.json',Buffer.from(JSON.stringify(atlas)));
 return atlas;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const output=resolve(process.argv[2]);
 mkdirSync(output);
 for(const model of ['eye-ta98','retina-ta98']){
  const dest=join(output,model);
  for(const folder of ['geometry','textures'])mkdirSync(join(dest,folder),{recursive:true});
  const atlas=ocularPackage(model,join('.local-models',model),(file,data)=>writeFileSync(join(dest,file),data,{flag:'wx'}));
  console.log(model,atlas.parts.length,atlas.triangles,atlas.chunks.length);
 }
}

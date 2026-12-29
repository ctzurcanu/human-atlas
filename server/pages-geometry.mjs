import {createHash} from 'node:crypto';
import {readdir,readFile,rename,stat,unlink,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';

/** Compact only the generated Pages site. Model loaders support standalone
 * gzip banks, and some catalogues share the same bank. Verify before pruning. */
export async function compactPagesGeometry(directory) {
 const version=bytes=>({version:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length});
 async function replace(file,bytes) {
  const temporary=file+'.'+process.pid+'.tmp';
  await writeFile(temporary,bytes);
  await rename(temporary,file);
 }
 const manifestFile=resolve(directory,'asset-manifest.json');
 const manifest=JSON.parse(await readFile(manifestFile,'utf8'));
 // The source package retains immutable reconstruction inputs. Ship only
 // referenced male system banks in the generated site. Other catalogues
 // may reuse them, including a compressed catalogue served by Pages.
 const references=new Set();
 let installed=false;
 const rawFiles=new Set();
 const models=resolve(directory,'models');
 for (const entry of await readdir(models,{recursive:true,withFileTypes:true})) {
  if (!entry.isFile() || !/\.json(?:\.gz)?$/.test(entry.name)) continue;
  const file=resolve(entry.parentPath,entry.name);
  const compressed=entry.name.endsWith('.gz');
  const source=compressed?gunzipSync(await readFile(file)).toString():await readFile(file,'utf8');
  for(const match of source.matchAll(/models\/male-ta98\/geometry\/[\w-]+\/[a-f0-9]{64}\.bin\.gz/g))references.add(match[0]);
  if(compressed)continue;
  const atlas=JSON.parse(source);
  if(file===resolve(models,'male-ta98/atlas.json')&&atlas.parts?.length&&atlas.chunks?.length&&
     atlas.chunks.every(c=>c.gzip?.startsWith('/models/male-ta98/geometry/')&&references.has(c.gzip.slice(1)))){
   for(const c of atlas.chunks){
    const bank=resolve(directory,'.'+c.gzip);
    if(!manifest.files[c.gzip.slice(1)]||(await stat(bank)).size!==c.gzipBytes)throw Error('Missing or incomplete bank '+c.gzip);
   }
   installed=true;
  }
  if (!Array.isArray(atlas.parts) || !Array.isArray(atlas.chunks)) continue;
  let changed=false;
  for (const chunk of atlas.chunks??[]) {
   if (!chunk.url?.startsWith('/models/') || !chunk.url.endsWith('.bin')) continue;
   const rawFile=resolve(directory,'.'+chunk.url);
   if (!rawFile.startsWith(models+sep)) throw Error('Invalid Pages bank path');
   const zipped=chunk.url+'.gz', gzipFile=rawFile+'.gz';
   if (!rawFiles.has(rawFile)) {
    const raw=await readFile(rawFile);
    if (raw.length!==chunk.bytes) throw Error('Incomplete Pages bank '+chunk.url);
    const compressed=chunk.gzip===zipped ? await readFile(gzipFile) : gzipSync(raw,{level:6});
    if (!gunzipSync(compressed).equals(raw)) throw Error('Pages gzip mismatch '+zipped);
    if (chunk.gzip!==zipped) await replace(gzipFile,compressed);
    manifest.files[zipped.slice(1)]=version(compressed);
    rawFiles.add(rawFile);
   }
   chunk.url=zipped; chunk.gzip=zipped; chunk.gzipBytes=manifest.files[zipped.slice(1)].bytes;
   changed=true;
  }
  if (changed) {
   const bytes=Buffer.from(JSON.stringify(atlas));
   await replace(file,bytes);
   manifest.files[file.slice(directory.length+1).split(sep).join('/')]=version(bytes);
  }
 }
 // Serve the smaller catalogue to new clients and keep the original
 // endpoint for older clients and recovery after an interrupted download.
 const catalogue='models/male-ta98/atlas.json';
 if(manifest.files[catalogue]){
  const file=resolve(directory,catalogue);
  const bytes=await readFile(file);
  const packed=gzipSync(bytes,{level:9});
  if(!gunzipSync(packed).equals(bytes))throw Error('Invalid male TA98 catalogue gzip');
  await replace(file+'.gz',packed);
  manifest.files[catalogue+'.gz']=version(packed);
 }
 for (const file of rawFiles) {
  await unlink(file);
  delete manifest.files[file.slice(directory.length+1).split(sep).join('/')];
 }
 if(installed){
  for(const key of Object.keys(manifest.files)){
   if(!/^models\/male-ta98\/geometry\/[\w-]+\/[a-f0-9]{64}\.bin\.gz$/.test(key)||references.has(key))continue;
   await unlink(resolve(directory,key));
   delete manifest.files[key];
  }
 }
 await replace(manifestFile,JSON.stringify(manifest));
}

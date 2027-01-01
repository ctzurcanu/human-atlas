import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
const compiled=await build({entryPoints:['app/model-download.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {decodeModelResponse,loadModelBuffer}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'));
test('gzip model buffers load with native and fallback decoding, without double decoding',async()=>{
 const bytes=Buffer.from('original anatomical vertices and indices'),gzip=gzipSync(bytes),native=globalThis.DecompressionStream;
 for(const decoder of [native,undefined]){try{globalThis.DecompressionStream=decoder;
  assert.deepEqual(Buffer.from(await decodeModelResponse(new Response(gzip),bytes.length,true)),bytes);
  assert.deepEqual(Buffer.from(await decodeModelResponse(new Response(bytes),bytes.length,true)),bytes);
  await assert.rejects(decodeModelResponse(new Response(gzip),bytes.length+1,true),/incomplete/);
 }finally{globalThis.DecompressionStream=native;}}
});
test('a transient heart geometry fetch retries once and returns the complete buffer',async()=>{
 const original=globalThis.fetch,bytes=Buffer.from('heart geometry'),requests=[];
 try{
  globalThis.fetch=async(url,init)=>{requests.push({url,init});if(requests.length===1)throw new TypeError('Failed to fetch');return new Response(bytes);};
  assert.deepEqual(Buffer.from(await loadModelBuffer('/local-models/heart/cells.bin',bytes.length,false,new AbortController().signal)),bytes);
  assert.equal(requests.length,2);assert.equal(requests[1].init.cache,'reload');
 }finally{globalThis.fetch=original;}
});
test('a heart geometry body interrupted after headers also retries once',async()=>{
 const original=globalThis.fetch,bytes=Buffer.from('female heart geometry');let requests=0;
 try{
  globalThis.fetch=async()=>++requests===1?new Response(new ReadableStream({start(controller){controller.error(new TypeError('Failed to fetch'));}})):new Response(bytes);
  assert.deepEqual(Buffer.from(await loadModelBuffer('/local-models/female-heart/cells.bin',bytes.length,false,new AbortController().signal)),bytes);
  assert.equal(requests,2);
 }finally{globalThis.fetch=original;}
});
test('persistent fetch failure stops after two attempts and identifies the failing asset',async()=>{
 const original=globalThis.fetch;let requests=0;
 try{
  globalThis.fetch=async()=>{requests++;throw new TypeError('Failed to fetch');};
  await assert.rejects(loadModelBuffer('/local-models/heart/cells.bin',16,false,new AbortController().signal),error=>error.message.includes('/local-models/heart/cells.bin')&&error.cause instanceof TypeError);
  assert.equal(requests,2);
 }finally{globalThis.fetch=original;}
});
test('cancelled anatomy fetches and missing files do not retry',async()=>{
 const original=globalThis.fetch,controller=new AbortController();let requests=0;
 try{
  globalThis.fetch=async()=>{requests++;controller.abort();throw controller.signal.reason;};
  await assert.rejects(loadModelBuffer('/cancelled.bin',16,false,controller.signal),{name:'AbortError'});assert.equal(requests,1);
  requests=0;globalThis.fetch=async()=>{requests++;return new Response('',{status:404});};
  await assert.rejects(loadModelBuffer('/missing.bin',16,false,new AbortController().signal),/missing\.bin/);assert.equal(requests,1);
 }finally{globalThis.fetch=original;}
});

const catalogueBuild=await build({
 stdin:{contents:"export * from './app/asset-cache'; export * from './app/asset-url';export * from './app/model-download';",resolveDir:process.cwd()},
 bundle:true,platform:'node',format:'esm',write:false,
 define:{'import.meta.env.BASE_URL':JSON.stringify('/human-atlas/'),'import.meta.env.VITE_FEMALE_TA98_ASSETS':JSON.stringify('https://example.org/revision/public/')}
});
const {fetchAssetJson,assetUrl,loadModelBuffer:pagesBuffer}=await import('data:text/javascript;base64,'+Buffer.from(catalogueBuild.outputFiles[0].contents).toString('base64'));
test('female Pages geometry loads locally and recovers from an unavailable bank at the pinned revision',async t=>{
 const path='models/female-ta98/geometry/digestive-df027acc87b7c73c.bin.gz';
 const local=assetUrl('/'+path),remote='https://example.org/revision/public/'+path;
 assert.equal(local,'/human-atlas/'+path);
 assert.equal(assetUrl('/models/female-ta98/textures/a.png'),'/human-atlas/models/female-ta98/textures/a.png');
 assert.equal(assetUrl('/models/brain-ta98/geometry/b.bin.gz'),'https://example.org/revision/public/models/brain-ta98/geometry/b.bin.gz');
 const bytes=Buffer.from('geometry'),calls=[];
 const fetch=t.mock.method(globalThis,'fetch',async url=>{
  calls.push(url);
  return url===local?new Response('',{status:404}):new Response(gzipSync(bytes));
 });
 assert.deepEqual(Buffer.from(await pagesBuffer(local,bytes.length,true,new AbortController().signal)),bytes);
 assert.deepEqual(calls,[local,remote]);
 fetch.mock.mockImplementation(async()=>new Response(gzipSync(bytes)));
 assert.deepEqual(Buffer.from(await pagesBuffer(local,bytes.length,true,new AbortController().signal)),bytes);
 assert.equal(fetch.mock.callCount(),3);
});
const male=assetUrl('/models/male-ta98/atlas.json'),female=assetUrl('/models/female-ta98/atlas.json');
test('Pages catalogues accept gzip and HTTP-decoded JSON without a second request',async t=>{
 const atlas={parts:[{id:'part'}]},text=JSON.stringify(atlas);
 assert.equal(male,'/human-atlas/models/male-ta98/atlas.json.gz');
 assert.equal(female,'/human-atlas/models/female-ta98/atlas.json.gz');
 const fetch=t.mock.method(globalThis,'fetch',async url=>new Response(url===male?gzipSync(text):text));
 for(const url of [male,female])assert.deepEqual(await fetchAssetJson(url),atlas);
 assert.equal(fetch.mock.callCount(),2);
});
test('Interrupted Pages catalogues bypass cache and load their own fallback',async t=>{
 const calls=[];
 const failures=[()=>{throw new TypeError('Failed to fetch');},()=>new Response('',{status:503}),
  ()=>new Response(new ReadableStream({start(c){c.error(new TypeError('Failed to fetch'));}})),
  ()=>new Response('{"incomplete":'),()=>new Response(gzipSync('abc').subarray(0,5))];
 const expected=new Map([[male,'/human-atlas/models/male-ta98/atlas.json'],[female,'https://example.org/revision/public/models/female-ta98/atlas.json']]);
 let fail;
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  calls.push([url,init.cache]);
  if(expected.has(url))return fail();
  return Response.json({url});
 });
 for(const [url,alternate] of expected)for(fail of failures){
  calls.length=0;
  assert.deepEqual(await fetchAssetJson(url),{url:alternate});
  assert.deepEqual(calls,[[url,undefined],[alternate,'no-store']]);
 }
});
test('Catalogue failures stop after recovery and cancellation never starts recovery',async t=>{
 const controller=new AbortController();
 const fetch=t.mock.method(globalThis,'fetch',async(_url,init)=>{
  if(init.signal)controller.abort();
  throw new TypeError('Failed to fetch');
 });
 await assert.rejects(fetchAssetJson(male),e=>e.message.includes(male)&&e.cause instanceof TypeError);
 assert.equal(fetch.mock.callCount(),2);
 await assert.rejects(fetchAssetJson(male,{signal:controller.signal}),{name:'AbortError'});
 assert.equal(fetch.mock.callCount(),3);
});

test('compact delivery preserves a unique owner when expanding a saved system',async()=>{
 const bundle=await build({entryPoints:['app/system-companions.ts'],bundle:true,platform:'node',format:'esm',write:false});
 const {sceneBanks}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
 const source='/models/female-ta98/geometry/old.bin.gz';
 const atlas={sex:'female',delivery:{mode:'on-demand'},chunks:[{gzip:source}],parts:[{id:'one',chunk:0},{id:'two',chunk:0}]};
 const pack={source,url:'/small',bytes:12,layouts:{one:{positions:0}}};
 const partial=sceneBanks(atlas,p=>p.id==='one',[pack]);
 assert.deepEqual(partial.chunkParts,[[1],[0]]);
 assert.equal(partial.compact.get(1).original,0);
 assert.equal(partial.compact.get(1).layouts.one.positions,0);
 assert.equal(atlas.chunks.length,1);
 for(const [model,visible] of [[atlas,()=>true],[{...atlas,sex:'male'},()=>false],[{...atlas,chunks:[{gzip:'/other'}]},p=>p.id==='one']]){
  assert.deepEqual(sceneBanks(model,visible,[pack]).chunkParts,[[0,1]]);
 }
});

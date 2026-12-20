import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {ocularPackage} from './package-ocular.mjs';
import {DEFAULT_MODELS,MODELS} from '../mcp/atlas-core.mjs';

const modules=['model-catalogues','guest-hierarchy','system-geometry','reviewed-catalogue-identities',
 'preferred-source-representations','triangle-indices','viewer-state','body-ta98'];
const bundle=await build({stdin:{contents:modules.map(id=>"export * from './app/"+id+".ts';").join(''),
 resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false});
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const read=f=>JSON.parse(readFileSync('public/'+f));
const tree=api.parseGuestHierarchy(read('assets/ta98.json'));
function entries(atlas){
 const nodes=new Map();
 function visit(n){if(nodes.has(n.id))return;nodes.set(n.id,n);n.children.forEach(visit);}
 api.resolveGuestHierarchy(atlas,tree).forEach(visit);
 return nodes;
}

test('Pages and MCP expose the same ordered models and catalogue paths',()=>{
 const menu=api.availableModels(false,true);
 assert.deepEqual(menu.map(m=>m.label),['Male TA98','Male · Visible Korean sliced','Female · TA98',
  'Brain · TA98 detailed','Embryo 3month','Human eukaryotic cell','Left Eye','Retinal Tissue']);
 assert.deepEqual(menu.map(m=>m.value),DEFAULT_MODELS);
 for(const {value} of menu)assert.equal(api.modelCataloguePath(value,new URLSearchParams(),false),'/models/'+MODELS[value]);
});

for(const [model,parts,triangles,terms,textureCount] of [
 ['eye-ta98',226,1279634,208,5],['retina-ta98',154,3067741,19,3],
])test(model+' preserves the complete detailed model and all TA98 eye selections',()=>{
 const root=process.env.OCULAR_PACKAGE_DIR??'public/models';
 const file=name=>readFileSync(root+'/'+model+'/'+name);
 const atlas=JSON.parse(file('atlas.json')),nodes=entries(atlas);
 assert.doesNotMatch(JSON.stringify(atlas),/\/local-models\//);
 assert.equal(atlas.parts.length,parts);
 assert.equal(atlas.triangles,triangles);
 assert.equal(atlas.parts.reduce((n,p)=>n+p.indexCount/3,0),triangles);
 const prefix='/models/'+model+'/';
 for(const bank of atlas.chunks){
  assert.ok(bank.url.startsWith(prefix+'geometry/'));
  assert.equal(bank.url,bank.gzip);
  const buffer=gunzipSync(file(bank.gzip.slice(prefix.length)));
  assert.equal(buffer.length,bank.bytes);
  assert.equal(createHash('sha256').update(buffer).digest('hex'),bank.sha256);
 }
 const textures=new Set(Object.values(atlas.materials).map(m=>m.map).filter(Boolean));
 assert.equal(textures.size,textureCount);
 for(const path of textures){
  assert.ok(path.startsWith(prefix+'textures/'));
  assert.ok(file(path.slice(prefix.length)).length);
 }
 const direct=atlas.concepts.filter(c=>c.id.startsWith('TA:A15.2.'));
 assert.equal(direct.length,terms);
 for(const concept of direct){
  const code=concept.ta98Term;
  assert.deepEqual(new Set(nodes.get(code).directParts.map(p=>p.id)),new Set(concept.elements),code);
  assert.deepEqual(api.resolveSelection(atlas,[code]),concept.elements);
 }
 const source='.local-models/'+model;
 if(existsSync(source+'/atlas.json')){
  ocularPackage(model,source,(name,data)=>assert.ok(file(name).equals(data),name));
 }
});

for(const [sex,minimum,collapsed] of [['male',2397,13303],['female',2521,3507]])test(sex+' TA98 coverage, sides and drawable faces',()=>{
 const raw=read('models/'+sex+'-ta98/atlas.json');
 const atlas=api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(
  api.withReviewedCatalogueIdentities(api.withSystemGeometry(raw))));
 const nodes=entries(atlas);
 const direct=[...nodes.values()].filter(n=>/^A\d\d\./.test(n.id)&&n.directParts.length);
 assert.ok(direct.length>=minimum);
 const target=nodes.get(sex==='male'?'A15.2.06.003':'A15.2.02.012');
 assert.equal(target.directParts.length,2);
 const active=new Set(atlas.parts.filter(p=>!p.suppressed).map(p=>p.id));
 const banks=raw.chunks.map(()=>[]);
 for(const p of atlas.parts)if(active.has(p.id)){
  const layout=atlas.systemGeometry?.parts.get(p.id)??p;
  banks[layout.chunk].push([p,layout]);
 }
 let removed=0,corrected=0;
 for(const [i,parts] of banks.entries()){
  if(!parts.length)continue;
  const bytes=gunzipSync(readFileSync('public'+raw.chunks[i].gzip));
  for(const [part,layout] of parts){
   const xyz=new Float32Array(bytes.buffer,bytes.byteOffset+layout.positions,part.vertexCount*3);
   const indices=new Uint32Array(bytes.buffer,bytes.byteOffset+layout.indices,part.indexCount);
   if(part.geometrySourceId){
    corrected++;
    const side=part.name.includes('(left)')?1:-1;
    for(const vertex of indices)assert.ok((xyz[vertex*3]+(part.geometryOrigin?.[0]??0))*side>0,part.id);
   }
   if(part.tissueDrawGroups||part.pairedTissue)continue;
   const faces=api.drawableTriangles(xyz,indices);
   assert.ok(faces.length>0&&faces.length%3===0,part.id);
   removed+=(indices.length-faces.length)/3;
   if(indices!==faces)assert.equal(api.drawableTriangles(xyz,faces),faces);
  }
 }
 assert.equal(corrected,4);
 assert.equal(removed,collapsed);
});

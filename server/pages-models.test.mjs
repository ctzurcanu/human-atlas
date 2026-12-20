import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {ocularPackage} from './package-ocular.mjs';
import {DEFAULT_MODELS,MODELS,resolveAnatomy} from '../mcp/atlas-data.mjs';

const modules=['model-catalogues','guest-hierarchy','system-geometry','reviewed-catalogue-identities',
 'preferred-source-representations','triangle-indices','viewer-state','body-ta98','anatomy-label-plan'];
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

for(const [sex,minimum,collapsed] of [['male',2447,13303],['female',2594,3507]])test(sex+' TA98 coverage, sides and drawable faces',()=>{
 const raw=read('models/'+sex+'-ta98/atlas.json');
 const atlas=api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(
  api.withReviewedCatalogueIdentities(api.withSystemGeometry(raw))));
 const nodes=entries(atlas);
 const direct=[...nodes.values()].filter(n=>/^A\d\d\./.test(n.id)&&n.directParts.length);
 assert.ok(direct.length>=minimum);
 const reviewed=atlas.concepts.filter(c=>c.id.startsWith('TA98BODY:'));
 assert.equal(reviewed.length,sex==='male'?51:73);
 for(const c of reviewed){
  const code=c.ta98Term,expected=new Set(c.elements);
  assert.ok(expected.size>0);
  assert.equal(expected.size,c.elements.length);
  assert.deepEqual(new Set(nodes.get(code).directParts.map(p=>p.id)),expected,code);
  assert.deepEqual(api.resolveSelection(atlas,[code]),c.elements,code);
  assert.deepEqual(api.resolveSelection(atlas,['TA98:'+code]),c.elements,code);
  assert.deepEqual(resolveAnatomy('TA98:'+code,sex+'-ta98').flatMap(q=>q.elements),c.elements,code);
 }
 for(const [code,count] of [['A05.1.03.002',sex==='male'?28:16],['A05.1.03.003',sex==='male'?30:16],
  ['A04.3.02.501',6],['A03.6.10.008',6],['A05.1.02.002',6]]){
  assert.equal(nodes.get(code).directParts.length,count,code);
 }
 assert.equal(nodes.get('A12.3.11.014').directParts.length,2);
 assert.ok(nodes.get('A12.3.11.014').directParts.every(p=>p.id.includes('_foot_ID')));
 assert.ok(nodes.get('A04.7.02.001').directParts.every(p=>p.bounds[1][1]<1.3));
 assert.ok(nodes.get('A04.6.02.001').directParts.every(p=>p.bounds[0][1]>.6));
 const relabel=sex==='male'?'right_internal_thoracic_veins1_ID':'left_psoas_fascia2_ID';
 const fixed=atlas.parts.find(p=>p.id.endsWith(relabel));
 assert.equal(fixed.name,sex==='male'?'Left internal thoracic veins':'Psoas fascia (right)');
 assert.equal(atlas.concepts.find(c=>c.id===fixed.conceptId).name,fixed.name);
 assert.ok(fixed.bounds.every(v=>v[0]*(sex==='male'?1:-1)>0));
 const ribs=reviewed.find(c=>c.ta98Term==='A02.3.01.001');
 const labels=api.selectedAnatomyLabels(atlas,ribs.elements,ribs,false);
 assert.equal(new Set(labels.map(item=>item.name)).size,24);
 assert.ok(labels.every(item=>/rib/i.test(item.name)));
 assert.deepEqual(new Set(labels.flatMap(item=>item.members)),new Set(ribs.elements));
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
    const side=/^Left |\(left\)/.test(part.name)?1:-1;
    const original=raw.parts.find(p=>p.id===part.geometrySourceId);
    for(const field of ['positions','indices','normals','normalSigns','uvs','chunk','vertexCount','indexCount']){
     assert.equal(layout[field],original[field],part.id+' '+field);
    }
    assert.deepEqual(part.geometryOrigin,original.geometryOrigin);
    let correct=0;
    const vertices=new Set(indices);
    for(const vertex of vertices){
     if((xyz[vertex*3]+(part.geometryOrigin?.[0]??0))*side>0)correct++;
    }
    // These three vessels cross the midline slightly at their ends.
    const crosses=/inferior_labial_artery|superficial_(anterior|inguinal)_lymphatic/.test(part.id);
    assert.ok(correct/vertices.size>=(crosses ? .97 : 1),part.id);
   }
   if(part.tissueDrawGroups||part.pairedTissue)continue;
   const faces=api.drawableTriangles(xyz,indices);
   assert.ok(faces.length>0&&faces.length%3===0,part.id);
   removed+=(indices.length-faces.length)/3;
   if(indices!==faces)assert.equal(api.drawableTriangles(xyz,faces),faces);
  }
 }
 assert.equal(corrected,sex==='male'?6:10);
 assert.equal(removed,collapsed);
});

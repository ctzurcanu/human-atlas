import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {ocularPackage} from './package-ocular.mjs';
import {DEFAULT_MODELS,MODELS,resolveAnatomy} from '../mcp/atlas-data.mjs';

const modules=['body-selections','model-catalogues','guest-hierarchy','guest-choice','system-geometry','reviewed-catalogue-identities',
 'preferred-source-representations','triangle-indices','viewer-state','body-ta98','anatomy-label-plan','virtual-anatomy','virtual-overlay','anatomical-components','anatomy-hierarchy','skull-regions','surface-feature-overlay','hepatic-connection-controls','bowel-wall-peeling'];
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

test('TA98 reaches every authoritative term and preserves its parent edges',()=>{
 const codes=Object.keys(JSON.parse(readFileSync('app/data/ta98-metadata.json')).byCode);
 const parents=JSON.parse(readFileSync('app/data/ta98-parents.json')).parents;
 const hierarchy=read('assets/ta98.json'),nodes=new Map(hierarchy.nodes.map(n=>[n.id,n]));
 const seen=new Set();
 function visit(id){
  if(seen.has(id))return;
  seen.add(id);
  assert.ok(nodes.has(id),id);
  for(const child of nodes.get(id).childIds??[])visit(child);
 }
 hierarchy.roots.forEach(visit);
 assert.equal(codes.length,7474);
 for(const id of codes)assert.ok(seen.has(id),id);
 for(const [child,parent] of Object.entries(parents))assert.ok(nodes.get(parent)?.childIds.includes(child),child);
});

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

for(const [sex,minimum,collapsed] of [['male',2636,13206],['female',2795,3340]])test(sex+' TA98 coverage, sides and drawable faces',()=>{
 const raw=read('models/'+sex+'-ta98/atlas.json');
 const atlas=api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(
  api.withReviewedCatalogueIdentities(api.withSystemGeometry(raw))));
 const nodes=entries(atlas);
 const direct=[...nodes.values()].filter(n=>/^A\d\d\./.test(n.id)&&n.directParts.length);
 assert.ok(direct.length>=minimum);
 const chapterMinimum=sex==='male'?[131,191,186,484,198,105,1,54,20,4,18,790,118,268,63,5]
  :[4,389,221,456,120,80,9,16,21,18,14,721,125,524,68,9];
 for(const [i,count] of chapterMinimum.entries()){
  assert.ok(direct.filter(n=>Number(n.id.slice(1,3))===i+1).length>=count,sex+' chapter '+(i+1));
 }
 const female=sex==='female';
 const directIds=term=>nodes.get(term).directParts.map(p=>p.id);
 const hasBiliaryTree=female&&atlas.concepts.some(c=>c.id==='BILIARY:female:hepatic-tree');
 assert.equal(!!hasBiliaryTree,female);
 const retiredDuct=Number(hasBiliaryTree);
 const alimentary=direct.filter(n=>n.id.startsWith('A05.'));
 assert.equal(alimentary.length,female?134-retiredDuct:201);
 if(hasBiliaryTree){
  const tree=atlas.concepts.find(c=>c.id==='BILIARY:female:hepatic-tree');
  assert.equal(tree.ta98Term,'A05.8.01.061');
  assert.equal(tree.ta98Kind,'parent');
  assert.deepEqual(directIds('A05.9.01.017'),[]);
  assert.deepEqual(api.resolveSelection(atlas,['Accessory pancreatic duct']),[]);
  assert.deepEqual(api.resolveSelection(atlas,['Hepatic duct tree']),tree.elements);
  assert.ok(tree.elements.every(id=>directIds('A05.0.00.000').includes(id)));
  assert.deepEqual(directIds('A05.9.01.015'),['GAP:bile_duct:pancreatic_duct']);
  assert.deepEqual(directIds('A05.8.02.013'),['GAP:bile_duct:bile_duct']);
 }
 for(const {id,directParts} of alimentary){
  const expected=new Set(directParts.map(p=>p.id));
  assert.deepEqual(new Set(api.bodySelection(atlas,id)?.elements),expected,id);
  for(const term of [id,'TA98:'+id]){
   assert.deepEqual(new Set(api.resolveSelection(atlas,[term])),expected,term);
   assert.deepEqual(new Set(resolveAnatomy(term,sex+'-ta98').flatMap(c=>c.elements)),expected,term);
  }
 }
 const tract='A05.0.00.000',mouth='A05.1.00.001',tongue='A05.1.04.001';
 for(const [code,n] of [[tract,female?211:309],[mouth,female?50:95]]){
  assert.equal(directIds(code).length,n);
  assert.deepEqual(new Set(directIds(code)),new Set(nodes.get(code).parts.map(p=>p.id)),code);
 }
 for(const term of [tongue,'A05.1.03.001','A05.1.02.001'])
  assert.ok(directIds(term).every(id=>directIds(mouth).includes(id)));
 if(!female){
  const regions=['ZA:Nasopharynx','ZA:Oropharynx','ZA:Laryngopharynx'];
  assert.deepEqual(new Set(directIds('A05.3.01.001')),new Set(regions));
  for(const [i,code] of ['A05.3.01.003','A05.3.01.019','A05.3.01.023'].entries()){
   assert.deepEqual(directIds(code),[regions[i]]);
   assert.match(api.bodySelection(atlas,code).coverageLimitation,/left side was reconstructed/i);
  }
  const inspection=api.withReviewedCatalogueIdentities(api.withSystemGeometry(raw));
  for(const id of ['LOCAL:male:mouth','LOCAL:male:pharynx']){
   assert.ok(!atlas.concepts.some(c=>c.id===id));
   const c=inspection.concepts.find(c=>c.id===id);
   assert.match(c.name,/alternate source/);
   assert.ok(c.elements.every(p=>!directIds(tract).includes(p)));
  }
 }
 const reviewed=atlas.concepts.filter(c=>c.id.startsWith('TA98BODY:'));
 assert.equal(reviewed.length,sex==='male'?518:417);
 for(const c of reviewed){
  const code=c.ta98Term,expected=new Set(c.elements);
  assert.ok(expected.size>0);
  assert.ok(nodes.get(code).directParts.every(p=>p.system!=='attachments'),code+' annotation-only member');
  assert.equal(expected.size,c.elements.length);
  assert.deepEqual(new Set(nodes.get(code).directParts.map(p=>p.id)),expected,code);
  if(/^A0[1-4]\./.test(code)){
   assert.deepEqual(new Set(nodes.get(code).parts.map(p=>p.id)),expected,code);
   assert.ok(!c.elements.some(id=>/^DMT[AM]:/.test(id)),code);
  }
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
 const skull=api.skullRegions(atlas);
 assert.equal(skull.size,sex==='male'?53:20);
 {
  const partitions=sex==='male'?[['A02.1.07.',[2,4,6,7]],['A02.1.15.',[2,24]]]:[['A02.1.07.',[6,7]]];
  for(const [stem,codes] of partitions){
   const whole=skull.get(stem+'001');
   for(const partId of Object.keys(whole.faces)){
    const count=raw.parts.find(p=>p.id===partId).indexCount/3;
    const uses=new Uint8Array(count);
    for(const n of codes){
     const runs=skull.get(stem+String(n).padStart(3,'0')).faces[partId]??[];
     for(let j=0;j<runs.length;j+=2){
      for(let k=0;k<runs[j+1];k++)uses[runs[j]+k]++;
     }
    }
    assert.ok(uses.every(n=>n===1),partId+' must have one primary region per triangle');
   }
  }
 }
 // Compare actual facet identities, including material boundaries.
 const facets=code=>{
  const result=new Set();
  for(const [id,spans] of Object.entries(skull.get(code).faces)){
   for(let i=0;i<spans.length;i+=2)for(let k=0;k<spans[i+1];k++)result.add(id+'#'+(spans[i]+k));
  }
  assert.ok(result.size>0,code);
  return result;
 };
 const jaw=n=>'A02.1.15.'+String(n).padStart(3,'0');
 const inside=(a,b)=>{const parent=facets(b);assert.ok([...facets(a)].every(f=>parent.has(f)),a+' outside '+b);};
 const separate=(a,b)=>{const other=facets(b);assert.ok(![...facets(a)].some(f=>other.has(f)),a+' overlaps '+b);};
 inside('A02.1.07.014','A02.1.07.007');
 for(const n of [6,10,11]){
  assert.equal(skull.get(jaw(n)).method,'reconstruction');
  assert.ok(facets(jaw(n)).size>40);
 }
 for(const [a,b] of [[14,15],[12,14],[12,15],[10,11]])separate(jaw(a),jaw(b));
 if(sex==='male'){
  inside(jaw(6),jaw(5));
  inside(jaw(23),jaw(22));
  inside('A02.1.07.005','A02.1.07.004');
  for(const n of [3,12,14,15,16,17,18,19,20,22,23])inside(jaw(n),jaw(2));
  for(const n of [25,26,27,28,29,32,33,34,35])inside(jaw(n),jaw(24));
  for(const [a,b] of [[9,12],[10,12],[11,12],[29,30],[32,34],[34,35],[36,37]])separate(jaw(a),jaw(b));
  separate('A02.1.07.013','A02.1.07.014');
  const hiatus=facets('A02.1.07.018'),bulla=facets('A02.1.07.015'),uncinate=facets('A02.1.07.016');
  assert.ok([...hiatus].every(f=>bulla.has(f)||uncinate.has(f)));
  assert.ok([...hiatus].some(f=>bulla.has(f))&&[...hiatus].some(f=>uncinate.has(f)));
 }else{
  const orbital=skull.get('A02.1.07.011');
  assert.ok(Object.keys(orbital.faces).length>1);
  assert.ok(!('BDX:skull:ethmoid_bone' in orbital.faces));
  assert.match(skull.get('A02.1.07.004').anchor.partId,/frontal_bone/);
  const partial={...atlas,parts:atlas.parts.filter(p=>p.id!==orbital.anchor.partId)};
  assert.ok(!api.skullRegions(partial).has('A02.1.07.011'));
  assert.ok(api.skullRegions(partial).has('A02.1.07.001'));
 }
 let variants=0;
 for(const [code,region] of skull){
  const choice=atlas.concepts.find(c=>c.id==='TA98BODY:'+code);
  const pieces=api.skullSurfaceFeatures(atlas,choice);
  const treeChoice=api.guestNodeChoice('ta98',nodes.get(code));
  assert.deepEqual(api.skullSurfaceFeatures(atlas,treeChoice),pieces,code);
  if(region.whole){assert.equal(pieces,undefined);continue;}
  const features=api.selectedAnatomyLabels(atlas,choice.elements,choice,false);
  assert.equal(features[0].anchor.partId,region.anchor.partId);
  const url=api.viewUrl('https://example.org',sex+'-ta98',{visible:['skeletal'],selected:choice.elements,view:'three-quarter'},undefined,atlas,choice);
  assert.equal(new URL(url).searchParams.get('select'),code);
  assert.equal(api.skullSurfaceFeatures(atlas,{...choice,elements:[]}),undefined);
  for(const {surface,variant,tracks} of pieces){
   if(code==='A02.1.15.008'||code==='A02.1.15.021'){
    assert.equal(tracks.paths.length,code.endsWith('.008')?2:10);
    assert.ok(tracks.radius>0&&tracks.radius<.002);
    for(const path of tracks.paths){
     assert.ok(path.length>12);
     for(const xyz of path)assert.ok(xyz.length===3&&xyz.every(Number.isFinite));
    }
   }
   const host=raw.parts.find(p=>p.id===surface.partId);
   assert.ok(choice.elements.includes(host.id));
   if(variant){
    assert.match(features[0].name,/variant/);
    assert.equal(surface.faces.length,0);
    assert.ok(variant.indices.length>0&&variant.indices.every(i=>i>=0&&i*3<variant.xyz.length));
    variants++;
   }else{
    assert.ok(surface.faces.length>0);
    assert.equal(new Set(surface.faces).size,surface.faces.length);
    assert.ok(surface.faces.every(i=>Number.isInteger(i)&&i>=0&&i*3<host.indexCount),code);
   }
  }
 }
 assert.equal(variants,sex==='male'?2:1);
 const labelsById=JSON.parse(readFileSync('app/data/body-ta98-selections.json','utf8'))[sex].sourceLabels;
 for(const [id,name] of Object.entries(labelsById)){
  assert.equal(atlas.concepts.find(c=>c.id===id)?.name,name,id);
  assert.equal(atlas.parts.find(p=>p.conceptId===id)?.name,name,id);
 }
 const directMembers=code=>nodes.get(code).directParts;
 const ids=code=>directMembers(code).map(p=>p.id);
 if(sex==='male'){
  // Selecting the whole duodenum must retain its proximal wall at the stomach.
  assert.ok(ids('A05.6.02.001').includes('GASTRIC:male:pyloric-connection'));
  const smallBowel=api.bodySelection(atlas,'A05.6.01.001');
  assert.match(smallBowel.coverageLimitation,/Eight fitted wall intervals/);
  assert.match(smallBowel.coverageLimitation,/jejunal layers/);
  const layers=nodes.get('SIW:duodenum:transition');
  assert.equal(layers.children.length,8);
  assert.equal(api.bowelWallPeelSteps(atlas,api.guestNodeChoice('ta98',layers)).length,8);
  for(const {id,indices,indexCount,tissueDrawGroups} of layers.parts){
   assert.ok(ids('A05.6.02.001').includes(id));
   assert.equal(atlas.systemGeometry.parts.get(id).indices,indices);
   assert.equal(tissueDrawGroups.reduce((total,g)=>total+g.count,0),indexCount);
   for(const group of tissueDrawGroups)if(group.neighbor){
    const peer=atlas.systemGeometry.parts.get(group.neighbor);
    assert.ok(peer.tissueDrawGroups.some(g=>g.neighbor===id&&g.count===group.count),id);
   }
  }
  assert.deepEqual(new Set(ids('A05.6.01.001')),new Set([
   ...['A05.6.02.001','A05.6.03.001','A05.6.04.001'].flatMap(ids)]));
  assert.deepEqual(new Set(atlas.concepts.find(c=>c.id==='HA:small-intestine').elements),new Set(ids('A05.6.01.001')));
 }
 const sameUnion=(whole,...codes)=>{
  const union=codes.flatMap(ids);
  assert.equal(new Set(union).size,union.length,whole+' has overlapping members');
  assert.deepEqual(new Set(ids(whole)),new Set(union),whole);
 };
 sameUnion('A04.6.01.001',...['002','003','004','007'].map(n=>'A04.6.01.'+n));
 sameUnion('A04.7.01.001',...['002','003','004','005','006','009'].map(n=>'A04.7.01.'+n));
 sameUnion('A04.0.00.003','A04.0.00.004','A04.0.00.005');
 sameUnion('A04.0.00.004','A15.2.07.015');
 sameUnion('A04.0.00.005','A04.7.02.048');
 sameUnion('A04.0.00.012','A04.6.02.013','A04.7.02.032');
 sameUnion('A04.0.00.025','A04.6.02.025','A04.6.02.038');
 sameUnion('A04.0.00.027','A04.6.02.058','A04.6.02.064');
 sameUnion('A04.0.00.024','A04.7.02.038');
 sameUnion('A04.0.00.015','A04.6.02.042');
 sameUnion('A04.0.00.016','A04.7.02.018');
 sameUnion('A04.0.00.017','A04.6.02.002');
 sameUnion('A04.0.00.022','A04.3.02.210');
 sameUnion('A04.0.00.028',sex==='male'?'A04.5.04.012':'A09.2.03.006F');
 sameUnion('A04.0.00.029','A06.2.08.004');
 sameUnion('A04.0.00.030','A04.7.01.009');
 sameUnion('A04.0.00.031','A04.7.03.002');
 if(sex==='male'){
  sameUnion('A04.5.03.007','A04.5.03.011');
  sameUnion('A04.5.03.001','A04.5.03.007');
 }else{
  assert.equal(ids('A05.3.01.111').length,4);
  for(const id of ids('A05.3.01.113'))assert.ok(ids('A05.3.01.111').includes(id));
  for(const id of ids('A05.3.01.111'))assert.ok(ids('A04.2.06.001').includes(id));
  sameUnion('A04.5.03.002','A04.5.03.004F');
  sameUnion('A04.0.00.036','A04.5.03.002');
  sameUnion('A04.5.03.007',...['009','010','011','012','018','019','020'].map(n=>'A04.5.03.'+n));
  sameUnion('A04.5.03.001','A04.5.03.007','A04.5.03.002');
  sameUnion('A04.5.02.007','A04.5.02.008','A04.5.02.009');
  sameUnion('A04.5.02.006','A04.5.02.007','A04.5.02.011');
  sameUnion('A04.5.02.001','A04.5.02.006');
  sameUnion('A04.7.03.009','A04.5.02.009');
  for(const id of ids('A04.7.03.009'))assert.ok(ids('A04.7.03.001').includes(id));
 }
 sameUnion('A04.5.04.001','A04.5.04.002','A04.5.04.011');
 for(const id of ids('A04.5.03.001'))assert.ok(ids('A04.0.00.033').includes(id));
 sameUnion('A04.0.00.034','A04.5.02.011');
 sameUnion('A04.0.00.038','A04.0.00.039','A04.0.00.040');
 sameUnion('A04.0.00.039','A04.2.05.002');
 sameUnion('A04.0.00.040','A04.1.04.013');
 sameUnion('A04.0.00.049','A15.2.07.017');
 assert.equal(ids('A15.2.07.017').length,2);
 assert.ok(ids('A15.2.07.017').every(id=>/trochlea/i.test(id)));
 sameUnion('A04.6.01.004','A04.6.01.005','A04.6.01.006');
 const lateral=ids('A04.6.01.008');
 assert.equal(lateral.length,sex==='male'?12:6);
 assert.ok(lateral.every(id=>ids('A04.6.01.007').includes(id)&&/brachioradialis|extensor[ _]carpi[ _]radialis/i.test(id)));
 const thighs=['002','003','004'].map(n=>ids('A04.7.01.'+n));
 assert.equal(new Set(thighs.flat()).size,sex==='male'?58:32);
 assert.equal(thighs.flat().length,new Set(thighs.flat()).size);
 assert.ok(thighs.flat().every(id=>!/retinaculum/i.test(id)));
 for(const muscle of ['gracilis','obturator[ _]externus']){
  const pair=thighs[2].filter(id=>new RegExp(muscle,'i').test(id));
  assert.ok(pair.some(id=>/\.l\b|:l_/.test(id))&&pair.some(id=>/\.r\b|:r_/.test(id)));
 }
 if(sex==='male')for(const c of atlas.concepts.filter(c=>/^ZA:collection:.*compartment of thigh$/.test(c.id))){
  assert.deepEqual(new Set(c.elements),new Set(ids(c.ta98Term)));
 }
 sameUnion('A04.7.01.006','A04.7.01.007','A04.7.01.008');
 const compartments=['005','007','008','009'].flatMap(n=>directMembers('A04.7.01.'+n));
 assert.equal(new Set(compartments.map(p=>p.id)).size,sex==='male'?60:30);
 assert.ok(compartments.every(p=>p.bounds[1][1]<.8), 'leg compartments must stay below the thigh');
 assert.ok(directMembers('A04.1.04.003').every(p=>p.bounds[0][1]>1.4));
 if(sex==='male')for(const c of atlas.concepts.filter(c=>/^TA98(MASSETER|URETER|DUODENUM):/.test(c.id))){
  assert.ok(!/^A04\.(7\.01|3\.01|4\.01)\./.test(c.ta98Term??''),c.id);
 }
 for(const [code,count] of [['001',24],['002',14],['003',10],['004',4]]){
  const ribs=reviewed.find(c=>c.ta98Term==='A02.3.01.'+code);
  const labels=api.selectedAnatomyLabels(atlas,ribs.elements,ribs,false);
  assert.equal(new Set(labels.map(item=>item.name)).size,count);
  assert.ok(labels.every(item=>/rib/i.test(item.name)));
  assert.deepEqual(new Set(labels.flatMap(item=>item.members)),new Set(ribs.elements));
 }
 sameUnion('A02.3.01.001','A02.3.01.002','A02.3.01.003');
 for(const id of ids('A02.3.01.004'))assert.ok(ids('A02.3.01.003').includes(id));
 for(const code of ['A02.3.02.014','A02.3.02.018']){
  for(const id of ids(code))assert.ok(ids('A02.3.01.002').includes(id));
 }
 for(const limb of ['A02.4','A02.5']){
  sameUnion(limb+'.00.001',limb+'.00.002',limb+'.03.001');
  assert.ok(nodes.get(limb+'.00.001').parts.every(p=>p.system==='skeletal'&&!p.id.startsWith('DMTA:')));
 }
 sameUnion('A02.4.03.001','A02.4.04.001','A02.4.05.001','A02.4.06.001','A02.4.07.001');
 sameUnion('A02.5.03.001','A02.5.04.001','A02.5.05.001','A02.5.06.001','A02.5.07.001','A02.5.08.001');
 sameUnion('A03.0.00.033','A03.6.08.002','A03.6.08.005');
 sameUnion('A04.8.00.001','A04.8.03.001','A04.8.04.001','A04.8.05.001','A04.8.06.001');
 assert.equal(directMembers('A03.2.02.003').filter(p=>/^Intervertebral disc /.test(p.name)).length,23);
 assert.ok(!ids('A03.2.02.003').some(id=>/cervical_disc_c1_|Sacrococcygeal/.test(id)));
 for(const [code,word] of [['A03.6.08.002','Lateral'],['A03.6.08.005','Medial']]){
  const pair=directMembers(code);
  assert.equal(pair.length,2);
  assert.ok(pair.every(p=>p.name.startsWith(word+' meniscus')));
  for(const [side,sign] of [['left',1],['right',-1]]){
   assert.ok(pair.some(p=>p.name.endsWith('('+side+')')&&p.bounds.every(v=>v[0]*sign>0)));
  }
 }
 if(sex==='female'){
  sameUnion('A04.7.02.043','A04.7.02.044','A04.7.02.047');
  sameUnion('A04.1.04.002','A04.1.04.003','A04.1.04.004');
  for(const code of ['A04.7.02.047','A03.6.05.003','A03.6.05.004']){
   const pair=directMembers(code);
   assert.equal(pair.length,2);
   assert.ok(pair.every(p=>!p.name.includes('talus')));
   assert.ok(pair.some(p=>p.bounds[0][0]>0)&&pair.some(p=>p.bounds[1][0]<0));
  }
  assert.equal(directMembers('A03.2.06.001').length,46);
 }
 const target=nodes.get(sex==='male'?'A15.2.06.003':'A15.2.02.012');
 assert.equal(target.directParts.length,2);
 const active=new Set(atlas.parts.filter(p=>!p.suppressed).map(p=>p.id));
 const banks=raw.chunks.map(()=>[]);
 for(const p of atlas.parts)if(active.has(p.id)){
  const layout=atlas.systemGeometry?.parts.get(p.id)??p;
  banks[layout.chunk].push([p,layout]);
 }
 assert.ok(!direct.some(n=>n.id.endsWith(sex==='male'?'F':'M')));
 const stem='A12.3.02.111',veins=[...ids(stem)];
 assert.equal(veins.length,1);
 assert.match(veins[0],/-right_middle_lobe_vein_ID$/);
 for(const [number,side] of [['112','lateral'],['113','medial']]){
  const branch=directMembers('A12.3.02.'+number);
  assert.equal(branch.length,1);
  assert.ok(branch[0].id.endsWith('-right_'+side+'_segmental_vein_ID'));
  assert.ok(branch[0].bounds[1][0]<0);
  veins.push(branch[0].id);
 }
 assert.deepEqual(new Set(nodes.get(stem).parts.map(p=>p.id)),new Set(veins));
 sameUnion('A03.3.01.001','A03.3.01.002','A03.3.01.003');
 for(const prefix of ['A08.1.03.','A08.1.04.']){
  sameUnion(prefix+'001',prefix+'002',prefix+'003',prefix+'004');
  assert.equal(ids(prefix+'001').length,6);
 }
 for(const [lobe,children] of [['102',[103,105,108,112,116]],['201',[202,206,207,212,213,215,216,221,222]]]){
  sameUnion('A14.1.07.'+lobe,...children.map(id=>'A14.1.07.'+id));
 }
 sameUnion('A13.3.01.002',...['003','004','005','006','007'].map(x=>'A13.3.01.'+x));
 sameUnion('A14.2.03.003','A14.2.03.004','A14.2.03.005','A14.2.03.006');
 sameUnion('A06.1.03.005','A06.1.03.006','A06.1.03.007','A06.1.03.008');
 assert.equal(ids('A04.1.01.001').length,14);
 assert.ok(!ids('A04.1.01.001').some(id=>/ring/i.test(id)));
 const systems=new Map(api.hierarchyEntries(atlas).map(e=>[e.id,e.parts.map(p=>p.id)]));
 for(const code of ['A05.8.01.001','A05.8.02.001','A05.9.01.001']){
  assert.ok(directMembers(code).length,code);
  for(const p of directMembers(code))assert.ok(systems.get(p.conceptId)?.includes(p.id),p.id);
 }
 if(sex==='male'){
  const partMap=new Map(atlas.parts.map(p=>[p.id,p]));
  const ducts=api.hepaticConnectionRegistry(atlas);
  assert.deepEqual(ducts.marker.wholePartIds,['TA98HEPATIC:male:biliary']);
  const wall=ducts.byId.get(ducts.marker.wholePartIds[0]);
  assert.equal(ducts.marker.regionPartIds.length,8);
  const layout=atlas.systemGeometry.parts.get(wall.id);
  const data=gunzipSync(readFileSync('public'+raw.chunks[layout.chunk].gzip));
  const indices=p=>new Uint32Array(data.buffer,data.byteOffset+p.indices,p.indexCount);
  const original=indices(layout);
  let total=0;
  for(const id of ducts.marker.regionPartIds){
   const region=atlas.systemGeometry.parts.get(id);
   for(const field of ['chunk','positions','normals','normalSigns'])assert.equal(region[field],layout[field],id);
   const faces=indices(region);
   let start=0;
   for(const group of wall.tissueDrawGroups)if(group.replacement===id){
    assert.deepEqual(faces.subarray(start,start+group.count),original.subarray(group.start,group.start+group.count),id);
    start+=group.count;
   }
   assert.equal(start,faces.length);
   total+=start;
  }
  assert.equal(total,original.length);
  for(const group of ducts.marker.termGroups)assert.deepEqual(new Set(ids(group.term)),new Set(group.parts));
  assert.deepEqual(ids('A05.8.01.061'),['TA98HEPATIC:male:region:A05.8.01.061','TA98PART:FJ3079:A05.8.01.061']);
  assert.equal(ids('A05.8.01.068').length,0);
  const wrong=atlas.parts.map(p=>p.id===wall.id?{...p,indexCount:p.indexCount-3}:p);
  assert.equal(api.hepaticConnectionRegistry({...atlas,parts:wrong}),null);
  const source=new Map(raw.concepts.map(c=>[c.id,c]));
  let hosts=0,overlays=0,retired=0;
  for(const c of atlas.concepts){
   if(!c.id.startsWith('ZA:')||!c.componentElements?.length)continue;
   const seeds=source.get(c.id)?.elements.filter(id=>/^DMT[AM]:/.test(id))??[];
   if(!seeds.length||seeds.every(id=>c.elements.includes(id)))continue;
   hosts++;
   assert.deepEqual(new Set(systems.get(c.id)),new Set(c.elements),c.id);
   assert.ok(c.elements.length&&c.elements.every(id=>!/^DMT[AM]:/.test(id)),c.id);
   assert.deepEqual(c.componentElements,source.get(c.id).componentElements);
   for(const id of seeds){
    assert.ok(c.componentElements.includes(id),id);
    const p=partMap.get(id),state={selected:c.elements,visible:[p.system]};
    assert.equal(api.partVisible(p,state),false,id);
    assert.equal(api.sectionPartVisible(p,state),false,id);
    if(['ZA:Ethmoid bone','ZA:Mandible'].includes(c.id)){
     assert.equal(p.suppressed,true,id);
     assert.equal(api.partVisible(p,{...state,selected:[id]}),false,id);
     const code=id.slice(id.lastIndexOf(':')+1);
     const members=ids(code);
     assert.ok(members.length&&!members.some(member=>member.startsWith('DMTA:')),code);
     assert.deepEqual(api.resolveSelection(atlas,[id]),members,code);
     retired++;
     continue;
    }
    assert.equal(api.partVisible(p,{...state,selected:[id]}),true,id);
    overlays++;
   }
  }
  assert.deepEqual([hosts,overlays,retired],[160,1998,54]);
  const ethmoid=atlas.concepts.find(c=>c.id==='ZA:Ethmoid bone');
  assert.deepEqual(api.resolveSelection(atlas,[ethmoid.id]),[ethmoid.id]);
  const plate='DMTA:ZA:Ethmoid bone:A02.1.07.002';
  assert.equal(active.has(plate),false);
  assert.ok(!api.anatomicalComponentIds(ethmoid,[],partMap,atlas.concepts).includes(plate));
  for(const k of ['A07.1.02.101','A07.1.02.102','A07.1.02.103','A07.1.02.104','A09.5.00.001','A10.1.02.002','A10.1.02.006'])assert.equal(ids(k).length,0,k);
  assert.equal(ids('A08.5.01.001M').length,9);
  sameUnion('A16.0.01.001','A16.0.01.004','A16.0.01.009');
  assert.equal(ids('A16.0.01.009').length,4);
 }else{
  sameUnion('A07.1.02.005','A07.1.02.006','A07.1.02.007','A07.1.02.008','A07.1.02.009');
  sameUnion('A08.0.00.000','A08.1.01.001','A08.2.01.001','A08.3.01.001','A08.4.01.001F');
 }
 let removed=0,corrected=0,repeated=0,ribbons=0,normalCount=0,originalBytes=0,extraBytes=0;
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
   const basic=api.drawableTriangles(xyz,indices);
   const faces=api.drawableTriangles(xyz,indices,part.id);
   if(basic!==indices)originalBytes+=indices.byteLength;
   if(faces!==indices&&faces.buffer!==indices.buffer)extraBytes+=faces.buffer.byteLength;
   if(part.id.startsWith('BDX:suture:')){
    assert.equal(part.material,'BDX:suture');
    assert.equal(faces.buffer,indices.buffer);
    assert.equal(faces.length*2,indices.length);
    for(let j=0;j<faces.length;j+=3)
     assert.deepEqual([...faces.subarray(j,j+3)].reverse(),[...indices.subarray(faces.length+j,faces.length+j+3)]);
    ribbons++;
   }
   repeated+=(basic.length-faces.length)/3;
   if(layout.normalSigns===undefined&&!part.hairField&&!atlas.materials?.[part.material]?.screenLine){
    const ns=new Int16Array(bytes.buffer,bytes.byteOffset+layout.normals,part.vertexCount*3);
    const fixed=api.drawableNormals(xyz,faces,ns);
    if(fixed!==ns){
     extraBytes+=fixed.byteLength;
     for(let j=0;j<ns.length;j+=3){
      if(ns[j]===fixed[j]&&ns[j+1]===fixed[j+1]&&ns[j+2]===fixed[j+2])continue;
      assert.equal(ns[j]|ns[j+1]|ns[j+2],0);
      assert.ok(Math.abs(Math.hypot(fixed[j],fixed[j+1],fixed[j+2])-32767)<1);
      normalCount++;
     }
    }
   }
   assert.ok(faces.length>0&&faces.length%3===0,part.id);
   removed+=(indices.length-basic.length)/3;
   if(indices!==faces)assert.equal(api.drawableTriangles(xyz,faces,part.id),faces);
  }
 }
 assert.equal(corrected,sex==='male'?6:10);
 // Repairs removed 82 collapsed female duct faces and 10 collapsed tooth faces.
 assert.equal(removed,collapsed);
 assert.equal(ribbons,sex==='male'?0:47);
 assert.equal(repeated,sex==='male'?0:4000);
 // Four duct and fourteen pharyngeal normals are now in the banks.
 assert.equal(normalCount,sex==='male'?0:4737);
 assert.ok(extraBytes<originalBytes);
});

test('TA98 virtual references share codes, preserve camera intent and round-trip independently of tissue',()=>{
 const terms=readFileSync('app/data/ta98-metadata.json','utf8');
 const byCode=JSON.parse(terms).byCode;
 let previous;
 for(const sex of ['male','female']){
  const atlas=read('models/'+sex+'-ta98/atlas.json');
  const guides=api.virtualGroups(atlas).flatMap(g=>g.guides);
  const codes=guides.map(g=>g.code);
  assert.equal(new Set(codes).size,27);
  assert.ok(codes.every(k=>byCode[k]&&tree.nodes.some(n=>n.id===k)));
  if(previous)assert.deepEqual(previous,codes);
  previous=codes;
  assert.deepEqual(api.virtualGroups({...atlas,delivery:{sourceAtlasSha256:'stale'}}),[]);
  const mark=k=>guides.find(g=>g.code===k).marks[0];
  assert.ok(mark('A01.0.00.006').to[0]<0&&mark('A01.0.00.007').to[0]>0);
  assert.ok(mark('A01.0.00.011').to[2]>0&&mark('A01.0.00.012').to[2]<0);
  assert.equal(mark('A01.2.00.004').at,0);
  assert.ok(mark('A01.2.00.008').at>mark('A01.2.00.009').at);
  assert.ok(mark('A02.1.00.015').at[2]>0&&mark('A02.1.00.017').at[2]<0);
  assert.ok(mark('A02.1.00.033').at[1]>mark('A02.1.00.015').at[1]);
  const base={camera:[0,1,3,0,1,0],selected:[],visible:['skeletal'],view:'front',explode:0,reset:0,rotate:false,isolate:false};
  const one=api.toggleGuide(base,codes[0]),two=api.toggleGuide(one,codes[4]);
  for(const key of Object.keys(base))assert.equal(two[key],base[key]);
  const url=api.viewUrl('http://localhost/',sex+'-ta98',two,base.camera,atlas);
  const state=api.readViewUrl(url,atlas,base);
  assert.deepEqual(state.virtual,two.virtual);
  assert.deepEqual(state.camera,base.camera);
  assert.deepEqual(api.virtualSelection(atlas,'bad,'+codes[0]+','+codes[0]),[codes[0]]);
  assert.equal(api.toggleGuide(one,codes[0]).virtual,undefined);
  const axes=codes.slice(0,3);
  assert.equal(api.guideCheck(two.virtual,axes),'mixed');
  assert.deepEqual(api.toggleGuides(two,axes,'systems').virtual,[codes[4]]);
  const filled=api.toggleGuides(two,axes,'ta98');
  assert.equal(api.guideCheck(filled.virtual,axes),'true');
  assert.equal(api.guideCheck(filled.virtual,codes),'mixed');
  for(const mode of ['systems','ta98']){
   const all=api.toggleGuides(base,codes,mode);
   assert.deepEqual(all.virtual,codes);
   assert.equal(api.guideCheck(all.virtual,codes),'true');
   assert.deepEqual(api.toggleGuides(all,codes,mode),{...base,virtual:undefined});
   for(const key of Object.keys(base))assert.equal(all[key],base[key]);
  }
 }
});

test('draw cleanup preserves winding, bank data, seams and wide indices',()=>{
 const xyz=new Float32Array([0,0,0,1,0,0,0,1,0,0,0,0]);
 const src=new Uint32Array([0,1,2,1,2,0,0,2,1,3,1,2,0,0,0]);
 const copy=src.slice();
 const clean=api.drawableTriangles(xyz,src,'ZA:Ethmoid bone');
 assert.ok(clean instanceof Uint16Array);
 assert.deepEqual([...clean],[0,1,2,0,2,1,3,1,2]);
 assert.deepEqual(src,copy);
 const ribbon=new Uint32Array([0,1,2,2,1,0]);
 assert.equal(api.drawableTriangles(xyz,ribbon,'ZA:Mandible:Bone'),ribbon);
 assert.deepEqual([...api.drawableTriangles(xyz,ribbon,'BDX:suture:example')],[0,1,2]);
 const separate=new Uint32Array([0,1,2,2,1,3]);
 assert.equal(api.drawableTriangles(xyz,separate,'BDX:suture:example'),separate);
 const large=new Float32Array(65536*3);
 large[3]=1;large[65535*3+1]=1;
 const wide=api.drawableTriangles(large,new Uint32Array([0,0,0,0,1,65535]));
 assert.ok(wide instanceof Uint32Array);
 assert.deepEqual([...wide],[0,1,65535]);
 const packed=new Int16Array([0,0,0,0,0,32767,0,0,32767,0,0,0]);
 const fixed=api.drawableNormals(xyz,clean.subarray(0,3),packed);
 assert.deepEqual([...fixed],[0,0,32767,0,0,32767,0,0,32767,0,0,0]);
 assert.equal(packed[2],0);
 assert.equal(api.drawableNormals(xyz,clean.subarray(0,6),packed),packed);
});


test('Ridge highlights stay on the host facets and return to exact outlines for openings',async()=>{
 const T=await import('three');
 const parent=new T.Group(),overlay=api.createSurfaceFeatureOverlay(parent,[]);
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, .01,0,0, 0,.01,0, 0,.01,0, .01,0,0, .01,.01,0,
 ],3)).setIndex([0,1,2,3,4,5]);
 const host=new T.Mesh(geometry);
 const surface={partId:'jaw',faces:[0,1]};
 const [fill,outline]=parent.children;
 overlay.update({conceptId:'TA98SKULL:A02.1.15.008',surface,
  tracks:{radius:.0015,paths:[[[.005,.005,0]]]}},host);
 assert.ok(fill.visible&&!outline.visible);
 const p=fill.geometry.getAttribute('position'),color=fill.geometry.getAttribute('color');
 assert.ok(fill.geometry.index.array.every(i=>i<p.count));
 assert.ok(color.count===p.count&&color.array.some(v=>v===0));
 let painted=0;
 for(let i=0;i<p.count;i++){
  assert.equal(p.getZ(i),0);
  if(color.getW(i)>0){
   assert.ok(Math.hypot(p.getX(i)-.005,p.getY(i)-.005)<.001501);
   painted++;
  }
 }
 assert.ok(painted>0);
 overlay.update({conceptId:'TA98SKULL:A02.1.15.028',surface},host);
 assert.ok(outline.visible&&!fill.material.vertexColors);
 assert.equal(outline.geometry.getAttribute('position').count,8);
 overlay.dispose();
 assert.equal(parent.children.length,0);
 assert.equal(geometry.getAttribute('position').count,6);
 geometry.dispose();host.material.dispose();
});

test('Virtual axes use plane-width strokes and screen-sized tips across camera zoom and roll',async()=>{
 const T=await import('three');
 const atlas=read('models/male-ta98/atlas.json');
 const parent=new T.Group(),overlay=api.createVirtualOverlay(parent,atlas);
 const camera=new T.PerspectiveCamera(48,1.5,.01,100),size=new T.Vector2(900,600);
 camera.position.set(0,1,4);
 const [axes,planes]=api.virtualGroups(atlas);
 overlay.update([axes.guides[1].code,planes.guides[0].code]);
 const objects=parent.children[0].children;
 const lines=objects.filter(o=>o.isLineSegments);
 assert.equal(lines.length,1);
 assert.equal(lines[0].material.linewidth,1);
 assert.equal(objects.filter(o=>o.isMesh).length,1);
 const positions=lines[0].geometry.attributes.position;
 assert.equal(positions.count,18); // Shaft, four wings and four plane edges
 for(const zoom of [.75,1,3,8]){
  camera.zoom=zoom;camera.rotation.z=zoom*.28;camera.updateProjectionMatrix();
  overlay.layout(camera,size);
  const pixel=i=>{
   const p=new T.Vector3().fromBufferAttribute(positions,i).project(camera);
   return new T.Vector2(p.x*450,p.y*300);
  };
  for(const i of [2,4,6,8])assert.ok(Math.abs(pixel(i).distanceTo(pixel(i+1))-Math.hypot(9,4.05))<.01);
 }
 overlay.update(undefined);
 assert.equal(parent.children.length,0);
 overlay.dispose();
});

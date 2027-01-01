import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {ocularPackage} from './package-ocular.mjs';
import {DEFAULT_MODELS,MODELS,resolveAnatomy} from '../mcp/atlas-data.mjs';

const modules=['bowel-wall-peeling','requested-selection-choice','tongue-controls','liver-completion-controls','model-catalogues','guest-hierarchy','guest-choice','system-geometry','reviewed-catalogue-identities',
 'preferred-source-representations','triangle-indices','viewer-state','body-selections','body-ta98','anatomy-label-plan','virtual-anatomy','virtual-overlay','anatomical-components','anatomy-hierarchy','skull-regions','surface-feature-overlay','hepatic-connection-controls','urinary-wall','renal-wall'];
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
 assert.deepEqual(nodes.get('chapter-13').childIds,['A13.0.00.000']);
 const lymphoid=new Set();
 function visitLymphoid(id){
  assert.ok(!lymphoid.has(id),id+' repeated in chapter 13');
  lymphoid.add(id);
  for(const child of nodes.get(id).childIds??[])visitLymphoid(child);
 }
 visitLymphoid('A13.0.00.000');
 assert.equal(lymphoid.size,215);
 assert.equal([...lymphoid].filter(id=>id.startsWith('A13.')).length,202);
 for(const id of ['A05.1.04.022','A05.2.01.011','A05.3.01.006','A05.3.01.016','A12.4.02.001'])assert.ok(lymphoid.has(id),id);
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

test('TA98 limb and spinal vascular controls retain corresponding named vessels',()=>{
 const variants=new Map([
  ['left_ulnar_artery1_ID','left_ulnar_artery_ID'],
  ['dorsal_veins_of_right_foot|right_intercapitular_veins_of_foot_ID','right_intercapitular_veins_of_foot_ID'],
 ]);
 for(const [term,count] of Object.entries({
  'A12.2.09.001':90,'A12.2.09.042':4,'A12.2.16.001':118,'A12.3.07.018':4,'A12.3.07.023':5,
  'A12.3.08.001':52,'A12.3.08.014':20,'A12.3.08.028':10,
  'A12.3.11.001':146,'A12.3.11.002':16,'A12.3.11.022':70,
 })){
  const courses=(sex,prefix)=>{
   const ids=resolveAnatomy('TA98:'+term,sex+'-ta98').flatMap(q=>q.elements);
   assert.equal(ids.length,count,term);
   return new Set(ids.map(id=>{
    assert.ok(id.startsWith(prefix),id);
    const name=id.slice(prefix.length);
    return sex==='female'?variants.get(name)??name:name;
   }));
  };
  assert.deepEqual(courses('male','BDM:male:human_20_male_cardiovascular_system-'),
   courses('female','BDF:female:human_20_female_cardiovascular_system-'),term);
 }
});

// Both female brachial vein banks now omit twelve repeated-point faces per side.
for(const [sex,minimum,collapsed] of [['male',2842,13206],['female',3136,3294]])test(sex+' TA98 coverage, sides and drawable faces',()=>{
 const raw=read('models/'+sex+'-ta98/atlas.json');
 const humeralSides=new Set();
 const brachialVeinSides=new Set();
 // A change to another part in a shared bank can disable many landmarks.
 // Check the exact public layout before counting the resulting selections.
 const {carriers,regions:skullCodes}=JSON.parse(readFileSync('app/data/ta98-skull-regions.json','utf8'))[sex];
 const delivered=new Map(raw.parts.map(part=>[part.id,part]));
 for(const [id,carrier] of Object.entries(carriers)){
  const part=delivered.get(id);
  assert.ok(part,sex+' missing skull carrier '+id);
  const affected=Object.keys(skullCodes).filter(code=>Object.hasOwn(skullCodes[code].faces,id));
  assert.deepEqual([raw.chunks[part.chunk].sha256,part.vertexCount,part.indexCount],
   [carrier.bank,carrier.vertices,carrier.indices],sex+' bank '+part.chunk+' '+id+' affects '+affected.join(', '));
 }
 const atlas=api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(
  api.withReviewedCatalogueIdentities(api.withSystemGeometry(raw))));
 const nodes=entries(atlas);
 const direct=[...nodes.values()].filter(n=>/^A\d\d\./.test(n.id)&&n.directParts.length);
 assert.ok(direct.length>=minimum);
 // The female source has one main pancreatic course and a hepatic
 // tree. The previous accessory label identifies no separate course.
 const hasBiliaryTree=sex==='female'&&raw.concepts.some(c=>c.id==='BILIARY:female:hepatic-tree');
 const retiredDuct=Number(hasBiliaryTree);
 const chapterMinimum=sex==='male'?[167,194,237,491,201,111,1,54,25,5,18,817,147,299,72,8]
  :[48,426,289,462,134-retiredDuct,88,9,16,30,20,14,781,146,579,86,12];
 for(const [i,count] of chapterMinimum.entries()){
  assert.ok(direct.filter(n=>Number(n.id.slice(1,3))===i+1).length>=count,sex+' chapter '+(i+1));
 }
 const {skeletal,articular,muscular}=JSON.parse(readFileSync('app/data/body-ta98-selections.json','utf8'))[sex];
 const reviewed=atlas.concepts.filter(c=>c.id.startsWith('TA98BODY:'));
 assert.equal(reviewed.length,sex==='male'?2830:3140-retiredDuct);
 for(const c of reviewed){
  const code=c.ta98Term,expected=new Set(c.elements);
  assert.ok(expected.size>0);
  assert.ok(nodes.get(code).directParts.every(p=>p.system!=='attachments'),code+' annotation-only member');
  assert.equal(expected.size,c.elements.length);
  assert.deepEqual(new Set(nodes.get(code).directParts.map(p=>p.id)),expected,code);
  if(/^A0[1-4]\./.test(code)){
   const expanded=new Set(expected);
   if(Object.hasOwn(skeletal,code)||Object.hasOwn(articular,code)||Object.hasOwn(muscular,code))
    for(const child of nodes.get(code).children)for(const p of child.parts)expanded.add(p.id);
   assert.deepEqual(new Set(nodes.get(code).parts.map(p=>p.id)),expanded,code);
   assert.ok(!c.elements.some(id=>/^DMT[AM]:/.test(id)),code);
  }
  assert.deepEqual(api.resolveSelection(atlas,[code]),c.elements,code);
  assert.deepEqual(api.resolveSelection(atlas,['TA98:'+code]),c.elements,code);
  assert.deepEqual(resolveAnatomy('TA98:'+code,sex+'-ta98').flatMap(q=>q.elements),c.elements,code);
 }
 for(const [code,count] of [['A05.1.03.002',sex==='male'?28:16],['A05.1.03.003',sex==='male'?30:16],
  ['A03.1.06.001',sex==='male'?10:8],['A03.3.00.001',sex==='male'?10:123],
  ['A03.4.00.001',sex==='male'?16:22],['A05.1.01.102',sex==='male'?2:5],
  ['A04.3.02.501',6],['A03.6.10.008',6],['A05.1.02.002',6]]){
  assert.equal(nodes.get(code).directParts.length,count,code);
 }
 const directIds=key=>nodes.get(key).directParts.map(p=>p.id);
 const unionOf=(term,...children)=>assert.deepEqual(new Set(directIds(term)),new Set(children.flatMap(directIds)),term);
 const female=sex==='female';
 const muscleNodes=direct.filter(n=>n.id.startsWith('A04.'));
 assert.equal(muscleNodes.length,female?462:491);
 assert.deepEqual(new Set(muscleNodes.map(n=>n.id)),new Set(reviewed.map(c=>c.ta98Term).filter(k=>k.startsWith('A04.'))));
 for(const {id,directParts} of muscleNodes){
  const expected=new Set(directParts.map(p=>p.id));
  assert.deepEqual(new Set(resolveAnatomy(id,sex+'-ta98').flatMap(c=>c.elements)),expected,id);
 }
 unionOf('A04.0.00.000',...[1,2,3,4,5,6,7,8].map(n=>'A04.'+n+'.00.001'));
 unionOf('A04.6.00.001','A04.6.02.001','A04.6.03.001');
 for(const [region,children] of [
  ['A04.4.00.001',['A04.4.01.002','A04.4.02.001','A04.4.02.017']],
  ['A04.5.00.001',['A04.5.02.001','A04.5.04.001','A04.5.05.001']],
  ['A04.7.00.001',['A04.7.02.001','A04.7.03.001']]
 ])for(const code of children)assert.ok(directIds(code).every(id=>directIds(region).includes(id)),code);
 if(female){
  unionOf('A04.8.01.007','A04.8.04.007');
  assert.ok(directIds('A04.5.02.021').every(id=>directIds('A04.5.00.001').includes(id)));
  assert.ok(!directIds('A04.7.00.001').some(id=>/_superior_(extensor_retinaculum_of_ankle|fibular_retinaculum)_ID$/.test(id)));
  assert.equal(nodes.get('A04.3.02.210').parts.length,2);
  for(const term of ['A04.3.02.012','A04.3.02.212']){
   assert.equal(directIds(term).length,0);
   assert.throws(()=>resolveAnatomy('TA98:'+term,'female-ta98'));
  }
  const psoas=nodes.get('A04.5.02.008').directParts;
  assert.equal(psoas.length,2);
  for(const side of ['left','right']){
   const selected=psoas.filter(p=>side==='left'?p.bounds[0][0]>0:p.bounds[1][0]<0).map(p=>p.id);
   assert.equal(selected.length,1);
   for(const code of ['A04.0.00.000','A04.5.00.001','A04.5.02.001','A04.5.02.006','A04.5.02.007','A04.5.02.008']){
    const alias=atlas.concepts.find(c=>c.id==='TAGROUP:'+code+':'+side);
    if(code==='A04.5.02.008')assert.ok(alias);
    if(alias)assert.deepEqual(alias.elements.filter(id=>directIds('A04.5.02.008').includes(id)),selected,alias.id);
   }
  }
 }else{
  for(const code of ['A04.5.02.010','A04.5.04.009'])
   assert.ok(directIds(code).every(id=>directIds('A04.5.00.001').includes(id)));
  assert.equal(atlas.concepts.find(c=>c.id==='ZA:collection:Head').ta98Term,'A01.1.00.001');
  for(const c of atlas.concepts)if(c.id.startsWith('ZA:collection:')&&c.ta98Term?.startsWith('A04.')&&c.ta98Kind==='exact')
   assert.deepEqual(new Set(c.elements),new Set(directIds(c.ta98Term)),c.id);
  assert.ok(!directIds('A04.1.00.001').some(id=>/tarsus/.test(id)));
  assert.equal(nodes.get('A04.8.04.015').parts.length,4);
  for(const term of ['A04.4.02.010','A04.4.02.011','A04.4.02.014','A04.4.02.015','A04.4.02.016'])
   assert.ok(directIds(term).every(id=>directIds('A04.4.02.001').includes(id)),term);
 }
 // Use the same A04.2.04.003 assemblies as the constrictor clearance checks.
 const omohyoid=(side,region)=>female?
  'BDF:female:human_20_female_muscular_system-'+side+'_'+region+'_belly_of_omohyoid_ID':
  'TA98PART:ZA:Omohyoid muscle.'+side[0]+':'+region+'-belly';
 const selectedBellies=[];
 for(const [code,region] of [['A04.2.04.004','superior'],['A04.2.04.005','inferior']]){
  const members=['left','right'].map(side=>omohyoid(side,region));
  assert.deepEqual(new Set(directIds(code)),new Set(members),code);
  selectedBellies.push(...members);
 }
 if(!female)for(const side of ['l','r'])selectedBellies.push('TA98PART:ZA:Omohyoid muscle.'+side+':intermediate-tendon');
 assert.deepEqual(new Set(directIds('A04.2.04.003')),new Set(selectedBellies));
 assert.ok(selectedBellies.every(id=>directIds('A04.2.04.001').includes(id)));
 const jointNodes=direct.filter(n=>n.id.startsWith('A03.'));
 assert.equal(jointNodes.length,female?289:237);
 assert.deepEqual(new Set(jointNodes.map(n=>n.id)),new Set(reviewed.map(c=>c.ta98Term).filter(k=>k.startsWith('A03.'))));
 for(const {id,directParts} of jointNodes){
  const expected=new Set(directParts.map(p=>p.id));
  assert.deepEqual(new Set(resolveAnatomy(id,sex+'-ta98').flatMap(c=>c.elements)),expected,id);
  // A whole capsule and its alternative layers must not be drawn together.
  // The dorsal calcaneocuboid ligaments have their own direct control.
  // Gingiva does not identify a periodontal attachment.
  if(female?['A03.0.00.026','A03.6.10.514'].includes(id):id==='A03.1.00.002'){
   assert.deepEqual(new Set(nodes.get(id).parts.map(p=>p.id)),expected,id);
   continue;
  }
  assert.deepEqual(new Set(nodes.get(id).parts.map(p=>p.id)),new Set([...expected,...nodes.get(id).children.flatMap(c=>c.parts.map(p=>p.id))]),id);
 }
 unionOf('A03.0.00.041','A03.5.08.002','A03.5.08.003','A03.5.08.004','A03.5.08.005');
 unionOf('A03.0.00.042','A03.5.09.001');
 unionOf('A03.0.00.051',...[3,6,7,8,9,10].map(n=>'A03.6.07.'+String(n).padStart(3,'0')));
 unionOf('A03.5.02.001','A03.5.03.001','A03.5.04.001');
 unionOf('A03.5.03.004','A03.5.03.005','A03.5.03.006');
 unionOf('A03.5.07.001','A03.5.08.001','A03.5.09.001','A03.5.10.001','A03.5.11.001');
 assert.equal(directIds('A03.6.08.001').length,32);
 assert.equal(directIds('A03.5.08.001').length,14);
 const upper=directIds('A03.5.00.001');
 assert.equal(upper.length,female?284:158);
 if(female){
  assert.ok(!upper.some(id=>/^BDF:.*_(?:coracoclavicular_(?:conoid|trapezoid)|(?:inferior|middle|superior)_(?:acromioclavicular|glenohumeral))_ligament_ID$/.test(id)));
  assert.equal(directIds('A03.2.01.009').length,0);
  assert.throws(()=>resolveAnatomy('TA98:A03.2.01.009','female-ta98'));
  assert.ok(directIds('A03.6.08.006').every(i=>i.endsWith('_transverse_ligament_of_knee_ID')));
  assert.equal(directIds('A03.3.04.006').length,20);
  assert.equal(directIds('A03.3.04.005').length,60);
  const floating=directIds('A03.3.00.001').filter(id=>/_(eleventh|twelfth)_costotransverse_joint_ID$/.test(id));
  assert.equal(floating.length,4);
  assert.equal(directIds('A03.3.04.001').length,100);
  assert.ok(floating.every(id=>!directIds('A03.3.03.001').includes(id)));
  assert.ok(floating.every(id=>!directIds('A03.3.04.005').includes(id)));
  for(const n of [5,6]){
   const term='A03.3.04.00'+n;
   const aliases=atlas.concepts.filter(c=>c.id.startsWith('TAGROUP:'+term));
   assert.ok(aliases.length&&aliases.every(c=>!floating.some(id=>c.elements.includes(id))));
  }
  unionOf('A03.0.00.040','A04.8.06.005');
 }else{
  assert.ok(!upper.some(id=>/^ZA:(Articular disc of (acromio|sterno)clavicular joint|(Palmar|Collateral) interphalangeal ligaments)/.test(id)));
  for(const k of ['A03.5.11.602','A03.5.11.603']){
   assert.equal(directIds(k).length,4);
   assert.ok(directIds(k).every(id=>id.startsWith('O3M:')));
  }
 }
 const bones=direct.filter(n=>n.id.startsWith('A02.'));
 assert.equal(bones.length,female?426:194);
 assert.deepEqual(new Set(bones.map(n=>n.id)),new Set(reviewed.map(c=>c.ta98Term).filter(k=>k.startsWith('A02.'))));
 for(const {id,directParts} of bones){
  const expected=new Set(directParts.map(p=>p.id));
  assert.deepEqual(new Set(resolveAnatomy(id,sex+'-ta98').flatMap(c=>c.elements)),expected,id);
  assert.ok(!directParts.some(p=>p.id.includes(':Skin-')),id);
 }
 for(const k of ['A02.1.16.003','A02.1.16.004','A02.5.07.005','A02.5.07.014']){
  const pair=nodes.get(k).directParts;
  assert.ok(pair.some(p=>p.bounds[0][0]>0)&&pair.some(p=>p.bounds[1][0]<0),k);
 }
 unionOf('A02.0.00.001','A02.1.11.001','A02.5.05.002','A02.5.05.003','A02.5.05.005');
 const missingBase=directIds('A02.5.05.002')[0];
 const noBase=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==missingBase)});
 assert.ok(!api.bodySelection(noBase,'A02.5.05.002')&&!api.bodySelection(noBase,'A02.0.00.001'));
 if(female){
  unionOf('A02.2.01.005','A02.2.01.006','A02.2.01.007');
  unionOf('A02.4.02.009','A02.4.02.010','A02.4.02.011');
  unionOf('A02.5.01.002','A02.5.01.004','A02.5.01.006');
  unionOf('A02.5.04.013','A02.5.04.014','A02.5.04.015');
  unionOf('A02.4.04.021',...[22,23,24,25,26].map(n=>'A02.4.04.0'+n));
  const condyle=directIds('A02.4.04.021');
  for(const side of ['left','right']){
   const alias=atlas.concepts.find(c=>c.id==='TAGROUP:A02.4.04.021:'+side);
   assert.equal(alias.elements.length,5);
   assert.deepEqual(new Set(alias.elements),new Set(condyle.filter(id=>id.startsWith('BONE:LOCAL_female_'+side[0]+'_humerus_'))));
  }
  for(const [code,excluded] of [['005',[11,12]],['008',[11,12]],['010',[12]],['011',[1,12]]]){
   const term='A02.3.02.'+code;
   const pieces=directIds('A02.3.02.001').filter(id=>id.endsWith(':'+term));
   assert.equal(pieces.length,24);
   const included=pieces.filter(id=>!excluded.includes(Number(/_rib_(\d+)_/.exec(id)[1])));
   assert.deepEqual(new Set(directIds(term)),new Set(included),term);
   for(const id of pieces.filter(i=>!included.includes(i))){
    const c=atlas.concepts.find(c=>c.id===id);
    assert.equal(c.ta98Term,'A02.3.02.001');
    assert.equal(c.ta98Kind,'parent');
   }
  }
 }else{
  unionOf('A02.0.00.017','A02.4.10.007','A02.5.07.006','A02.5.18.007');
  unionOf('A02.0.00.036','A02.5.05.004','A02.5.07.003','A02.5.07.015');
  for(const k of ['A02.1.00.044','A02.5.06.020']){
   assert.equal(directIds(k).length,0);
   assert.deepEqual(api.resolveSelection(atlas,[k]),[]);
   assert.throws(()=>resolveAnatomy('TA98:'+k,'male-ta98'));
  }
  assert.ok(directIds('A02.5.07.014').every(id=>id.startsWith('TA98FIBULA')));
 }
 const skullBone=n=>'A02.1.'+String(n).padStart(2,'0')+'.001';
 unionOf('A02.1.00.007',...[2,3,4,5,6,7].map(skullBone));
 unionOf('A02.1.00.008',...[8,9,10,11,12,13,14,15].map(skullBone));
 unionOf('A02.1.01.001','A02.1.00.001',skullBone(16),skullBone(17));
 assert.ok(directIds('A02.0.00.000').every(id=>!/cornea|lens|iris[.]|tooth|teeth|intervertebral_disc|intervertebral disc|retinaculum/i.test(id)));
 assert.ok(directIds('A02.0.00.011').every(id=>!/rib[. _]/i.test(id)));
 if(!female){
  assert.equal(directIds('A02.1.00.067').length,0);
  assert.deepEqual(directIds('A03.5.09.007').sort(),['ZA:Annular ligament of radius.l','ZA:Annular ligament of radius.r']);
  assert.ok(atlas.parts.find(p=>p.id==='ZA:Ulnopisiform ligament').bounds[1][0]<0);
  assert.equal(atlas.parts.find(p=>p.id==='ZA:Ulnopisiform ligament').name,'Ulnopisiform ligament (right)');
 }
 unionOf('A03.0.00.046','A03.5.11.601','A03.6.10.901');
 unionOf('A14.2.03.001','A14.2.03.002','A14.2.03.003','A14.2.03.007','A14.2.03.008','A14.2.03.009');
 unionOf('A14.2.03.009','A14.2.03.021','A14.2.03.022','A14.2.03.023');
 assert.equal(directIds('A14.2.03.001').length,female?34:18);
 assert.equal(directIds('A14.2.03.014').length,2);
 for(const [term,node] of nodes){
  if(!/^A14\.2\.0[37]\./.test(term))continue;
  assert.ok(node.parts.every(p=>p.system!=='muscular'),term+' includes innervated muscle');
 }
 if(!female){
  assert.ok(!directIds('A14.1.00.019').includes('ZA:Linea alba'));
  assert.ok(directIds('A04.5.01.022').includes('ZA:Linea alba'));
  for(const [chapter,counts] of [
   ['03',{11:2,12:2,13:2,14:2,18:2,24:4,31:14,40:18,49:16,59:6}],
   ['07',{12:6,20:4,46:42,47:2,50:8,55:6,58:2,66:6,69:6}]
  ])for(const [n,count] of Object.entries(counts)){
   const term='A14.2.'+chapter+'.0'+n;
   const parts=nodes.get(term).directParts;
   assert.equal(parts.length,count,term);
   assert.ok(parts.every(p=>p.system==='nervous'),term);
  }
 }
 unionOf('A03.1.01.001','A03.1.01.002','A03.1.01.003',...(female?['A03.1.08.002','A03.1.08.004']:[]));
 unionOf('A03.1.00.002','A03.1.01.001',...(female?['A03.1.02.001']:[]));
 unionOf('A03.1.00.001','A03.1.00.002','A03.1.06.001',...(female?['A03.1.08.002','A03.1.08.004']:[]));
 unionOf('A03.3.03.001','A03.3.04.001',...(female?['A03.3.05.001']:[]));
 unionOf('A03.6.00.001','A03.6.04.001');
 if(female){
  const sutures=directIds('A03.1.02.001');
  assert.equal(sutures.length,47);
  assert.ok(sutures.every(id=>id.startsWith('BDX:suture:')));
  unionOf('A03.2.04.001','A03.2.04.002','A03.2.04.003','A03.2.04.004','A03.2.04.007');
  unionOf('A03.2.08.001','A03.2.08.002','A03.2.08.003','A03.2.08.004','A03.2.08.005');
  unionOf('A04.5.02.021','A04.5.02.022');
  const abdominal=directIds('A16.0.03.005').filter(id=>id.endsWith('_abdominal_subcutaneous_tissue_ID'));
  assert.equal(abdominal.length,2);
  assert.deepEqual(new Set(directIds('A04.5.02.022')),new Set(abdominal));
 }
 // The orbital group remains selectable on its own even where the
 // imported catalogue nests it under the superficial cerebral veins.
 unionOf('A12.3.06.001','A12.3.06.002','A12.3.06.017');
 unionOf('A12.3.06.002','A12.3.06.003','A12.3.06.009','A12.3.06.010','A12.3.06.012','A12.3.06.013');
 unionOf('A12.3.06.015','A12.3.06.102','A12.3.06.103','A12.3.06.105','A12.3.06.106','A12.3.06.111','A12.3.06.117');
 unionOf('A12.3.06.017','A12.3.06.018','A12.3.06.019','A12.3.06.020','A12.3.06.027','A12.3.06.028');
 const lymphoid='A13.0.00.000',regional='A12.4.02.001';
 unionOf(lymphoid,'A13.1.00.001','A13.2.00.001');
 unionOf('A13.2.03.001',regional);
 const groupId=sex==='male'?'ZA:collection:Lymphoid system':'TAGROUP:'+lymphoid;
 assert.deepEqual(atlas.concepts.find(c=>c.id===groupId).elements,directIds(lymphoid));
 for(const [term,male,female] of [[lymphoid,161,188],[regional,153,179],['A13.3.00.001',42,51],['A13.3.00.028',4,4],
  ['A13.3.00.032',4,4],['A13.3.01.011',4,4],['A13.3.02.001',16,23],['A13.3.03.033',10,11],['A13.3.03.042',3,3],
  ['A13.3.05.007',4,4]]){
  assert.equal(directIds(term).length,sex==='male'?male:female,term);
  assert.deepEqual(new Set(directIds(term)),new Set(nodes.get(term).parts.map(p=>p.id)),term);
 }
 assert.ok(directIds('A13.3.03.042').some(id=>/middle[ _]colic[ _]nodes/i.test(id)));
 assert.deepEqual(new Set(directIds('A13.3.00.025')),new Set(directIds('A13.3.00.038')));
 for(const code of ['A13.1.01.001','A13.2.02.002','A13.2.02.003','A13.3.00.030'])assert.deepEqual(directIds(code),[],code);
 if(sex==='male'){
  assert.deepEqual(new Set(directIds('A13.3.00.035')),new Set(['ZA:Anterior inferior jugular nodes.l','ZA:Anterior inferior jugular nodes.r']));
  for(const side of ['l','r'])assert.ok(directIds('A13.3.00.028').includes('ZA:Lateral superior jugular node.'+side));
  assert.deepEqual(directIds('A13.3.04.028F'),[]);
  assert.deepEqual(directIds('A13.3.04.029F'),[]);
 }else{
  assert.deepEqual(directIds('A13.3.00.035'),[]);
  assert.equal(directIds('A13.3.00.026').filter(id=>id.includes('sternocleidomastoid_nodes')).length,2);
  assert.ok(directIds('A13.3.00.019').some(id=>id.includes('juxtaesophageal_cervical_nodes')));
  assert.equal(directIds('A13.3.02.005').filter(id=>id.includes('group_of_superior_diaphragmatic_nodes')).length,4);
  for(const id of directIds('A13.3.02.005')){
   assert.equal(atlas.parts.find(p=>p.id===id).ta98Term,'A13.3.02.005');
   assert.equal(atlas.concepts.find(c=>c.id===id).ta98Term,'A13.3.02.005');
   for(const term of ['A13.3.02.006','A13.3.02.010'])assert.ok(!directIds(term).includes(id));
  }
  for(const term of [lymphoid,'A13.2.00.001','A13.2.02.001']){
   assert.deepEqual(directIds(term).filter(id=>id.includes('adenoids')||id.includes('pharyngeal_tonsil')),directIds('A05.3.01.006'));
   assert.deepEqual(new Set(atlas.concepts.find(c=>c.id==='TAGROUP:'+term).elements),new Set(directIds(term)));
  }
 }
 unionOf('A13.1.00.001','A13.1.02.001');
 unionOf('A13.2.00.001','A13.2.01.001','A13.2.02.001','A13.2.03.001');
 // Use the represented tissue. Caves, internal nuclei and the grey
 // matter over the callosum retain their own selections.
 const nervous='A14.0.00.000',central='A14.1.00.001',peripheral='A14.2.00.001';
 unionOf(nervous,central,peripheral);
 unionOf('A14.1.03.001','A14.1.03.002','A14.1.03.005','A14.1.03.006');
 unionOf('A14.1.03.009','A14.1.03.003','A14.1.03.005','A14.1.03.010');
 unionOf('A14.1.09.001','A14.1.03.008');
 unionOf('A14.1.09.506','A14.1.09.507','A14.1.09.518');
 unionOf('A14.1.09.517','A14.1.09.502','A14.1.09.507');
 unionOf('A14.1.09.279','A14.1.01.307');
 for(const [term,m,f] of [[nervous,634,1771],[central,379,442],[peripheral,255,1329],['A14.1.03.001',375,375],
   ['A14.1.01.001',6,12],['A14.2.01.001',54,194],['A14.2.02.001',188,469],['A14.3.00.001',6,160]]){
  assert.equal(directIds(term).length,female?f:m,term);
  assert.deepEqual(new Set(directIds(term)),new Set(nodes.get(term).parts.map(p=>p.id)),term);
 }
 assert.ok(!directIds(nervous).some(id=>id.startsWith('HRA:VH_F_')||id.startsWith('ZA:Lentiform nucleus.')));
 const pnsMembers=new Set(directIds(peripheral));
 assert.ok(!directIds(central).some(id=>pnsMembers.has(id)));
 assert.ok(!directIds('A14.1.01.001').some(id=>/quadratus femoris|root of spinal nerve|cauda equina/i.test(id)));
 assert.ok(directIds('A14.2.07.023').every(id=>/saphenous/i.test(id)));
 assert.equal(directIds('A14.2.07.023').length,6);
 const branchPairs=[
  ['03.038','median'],['03.046','ulnar'],['07.054','superficial fibular'],['07.057','deep fibular'],
  ['07.067','common plantar digital branches of medial'],['07.068','proper plantar digital branches of medial'],
  ['07.071','common plantar digital branches of lateral'],['07.072','proper plantar digital branches of lateral'],
  ['07.025','medial crural cutaneous']
 ];
 const distinct=new Set();
 for(const [suffix,source] of branchPairs){
  const term='A14.2.'+suffix,parts=nodes.get(term).directParts;
  assert.equal(parts.length,2,term);
  assert.deepEqual(new Set(parts.map(p=>Math.sign(p.bounds[0][0]+p.bounds[1][0]))),new Set([-1,1]),term);
  for(const p of parts){
   assert.ok(p.id.toLowerCase().replaceAll('_',' ').includes(source),term);
   assert.ok(!distinct.has(p.id),term);
   distinct.add(p.id);
  }
 }
 const missingBranch=directIds('A14.2.07.057')[0];
 const partial=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==missingBranch)});
 assert.ok(!partial.concepts.some(c=>c.id==='TA98BODY:A14.2.07.057'));
 if(female){
  for(const term of ['A14.2.00.006','A14.2.00.027']){
   assert.equal(directIds(term).length,62);
   assert.equal(directIds(term).filter(id=>id.includes('Co1_')).length,2);
  }
  assert.deepEqual(directIds('A14.2.07.004'),[]);
  assert.ok(nodes.get('A14.2.07.014').directParts.every(p=>!p.name.includes('L5')));
  for(const id of directIds('A14.2.03.046')){
   assert.equal(atlas.parts.find(p=>p.id===id).ta98Term,'A14.2.03.046');
   assert.equal(atlas.concepts.find(c=>c.id===id).ta98Term,'A14.2.03.046');
  }
  assert.ok(!directIds('A14.2.07.002').some(id=>id.includes('T1_lateral_cutaneous')));
  assert.equal(directIds('A14.2.04.006').filter(id=>id.includes('T1_lateral_cutaneous')).length,2);
  assert.equal(directIds('A14.3.01.002').length,8);
  assert.ok(directIds('A14.3.01.002').every(id=>id.includes('sympathetic_trunk')));
  unionOf('A14.3.01.005','A14.3.01.006','A14.3.01.007');
  for(const [code,text] of [['2.03.042','dorsal_branch'],['2.03.045','superficial_branch'],
   ['2.07.013','anterior_branch'],['2.07.014','cutaneous_branch'],['3.01.007','white_rami']]){
   const parts=nodes.get('A14.'+code).directParts;
   assert.equal(parts.length,code==='3.01.007'?4:2);
   assert.ok(parts.every(p=>p.id.includes(text)));
  }
 }else{
  assert.deepEqual(directIds('A14.1.09.524'),[]);
  assert.deepEqual(directIds('A14.2.00.013'),[]);
  assert.ok(directIds('A14.2.03.058').every(id=>id.startsWith('ZA:')));
  assert.equal(directIds('A14.1.07.417').length,2);
 }
 unionOf('A14.1.01.102','A14.1.01.103','A14.1.01.104','A14.1.01.106','A14.1.01.107');
 unionOf('A14.1.01.101','A14.1.01.102','A14.1.01.111');
 unionOf('A14.1.01.002','A14.1.01.101');
 unionOf('A14.1.06.011','A14.1.06.014','A14.1.06.015');
 unionOf('A14.1.06.601','A14.1.06.011');
 unionOf('A14.1.08.301','A14.1.08.302','A14.1.08.303');
 unionOf('A14.1.09.569','A14.1.08.421','A14.1.09.241','A14.1.09.571');
 const sensory='A15.0.00.000',eye='A15.2.00.001',globe='A15.2.01.001',ear='A15.3.00.001';
 const visual='A15.2.07.001',lacrimal='A15.2.07.056',glandPair='A15.2.07.057',retinal='A15.2.04.002';
 const outer='A15.3.01.001',middle='A15.3.02.001',inner='A15.3.03.001',tube='A15.3.02.073';
 assert.equal(reviewed.filter(c=>c.ta98Term.startsWith('A15.')).length,female?86:72);
 unionOf(sensory,eye,ear);
 unionOf(eye,globe,visual,'A15.2.04.024');
 unionOf('A15.2.04.024','A14.2.01.006');
 unionOf('A15.2.04.001',retinal);
 unionOf(lacrimal,glandPair,'A15.2.07.066','A15.2.07.068','A15.2.07.070',...(female?[]:['A15.2.07.067']));
 unionOf(ear,outer,middle,inner,...(female?['A15.3.03.043','A15.3.03.045']:[]));
 unionOf(middle,'A15.3.02.033','A15.3.02.038','A15.3.02.043',tube,...(female?['A15.3.02.061']:[]));
 for(const [k,m,f] of [[sensory,141,136],[eye,81,96],[globe,41,38],[visual,38,56],[lacrimal,10,10],
   [ear,60,40],[outer,42,18],[middle,14,12],[retinal,2,10]]){
  assert.equal(directIds(k).length,female?f:m,k);
  assert.deepEqual(new Set(directIds(k)),new Set(nodes.get(k).parts.map(p=>p.id)),k);
 }
 const allSensory=new Set(directIds(sensory));
 for(const [k,n] of nodes)if(k.startsWith('A15.'))assert.ok(n.parts.every(p=>allSensory.has(p.id)),k);
 assert.ok(directIds('A04.1.01.001').every(id=>directIds(visual).includes(id)));
 assert.ok(directIds('A02.1.17.001').every(id=>directIds(middle).includes(id)));
 assert.equal(directIds('A15.1.00.001').length+directIds('A15.4.00.001').length,0);
 const missingOssicle=directIds('A15.3.02.033')[0];
 const noStapes=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==missingOssicle)});
 for(const code of [middle,ear,sensory])assert.ok(!noStapes.concepts.some(c=>c.id==='TA98BODY:'+code),code);
 if(female){
  const cartilage='A15.3.02.079';
  assert.equal(directIds(cartilage).length,2);
  assert.ok(nodes.get(cartilage).directParts.every(p=>p.ta98Term===cartilage&&p.id.endsWith('_auditory_tube_ID')));
  assert.ok(directIds(glandPair).every(id=>id.endsWith('_lacrimal_gland_ID')));
  assert.ok(!directIds(sensory).some(id=>id.includes('_lacrimal_gland:')));
  const medialSources=atlas.concepts.filter(c=>/^LOCAL:female:[lr]_lacrimal_gland$/.test(c.id));
  assert.equal(medialSources.length,2);
  assert.ok(medialSources.every(c=>c.ta98Kind==='parent'&&c.ta98Term===lacrimal));
  for(const code of ['A15.2.02.001','A15.2.03.001']){
   const alias='TAGROUP:'+code;
   assert.deepEqual(atlas.concepts.find(c=>c.id===alias).elements,raw.concepts.find(c=>c.id===alias).elements);
  }
  assert.equal(directIds(retinal).filter(id=>id.endsWith('_retina_ID')).length,2);
  for(const code of [sensory,eye,globe,visual,lacrimal,ear,outer,middle]){
   const halves=['left','right'].map(side=>atlas.concepts.find(c=>c.id==='TAGROUP:'+code+':'+side).elements);
   assert.deepEqual(new Set(halves.flat()),new Set(directIds(code)),code);
   assert.ok(halves.every((ids,i)=>ids.every(id=>nodes.get(code).parts.find(p=>p.id===id).bounds.every(b=>b[0]*(i?-1:1)>0))),code);
  }
 }else{
  for(const group of raw.eyePhysicalComponentMembership.groups)
   assert.ok(group.activeComponentIds.every(id=>directIds(globe).includes(id)));
  assert.deepEqual(directIds('A15.2.05.016'),['ZA:Zonular fibres.l']);
  assert.equal(directIds('A15.2.05.015').length,0);
  assert.equal(api.resolveSelection(atlas,['Eye']).length,57);
 }
 unionOf('A15.3.03.001','A15.3.03.003');
 const bodyPart=n=>'A01.1.00.'+String(n).padStart(3,'0');
 const regionalIds=n=>directIds(bodyPart(n));
 for(const [n,code] of [[5,'A15.3.00.001'],[7,'A15.2.00.001'],[9,'A06.1.01.001'],[39,'A04.7.02.043'],[41,'A02.5.09.001']])
  unionOf(bodyPart(n),code);
 for(const [n,code] of [[1,'A02.1.00.001'],[6,'A02.1.00.008'],[10,'A05.1.03.001'],[12,'A02.2.02.001'],[12,'A04.2.00.001'],
   [12,'A02.1.16.001'],[23,'A03.5.09.001'],[34,'A03.6.07.001'],[36,'A03.6.08.001'],[36,'A02.5.05.001'],[42,'A02.5.11.001']]){
  const set=new Set(regionalIds(n));
  assert.ok(directIds(code).length&&directIds(code).every(x=>set.has(x)),code);
 }
 assert.ok(!directIds('A02.1.16.001').some(p=>regionalIds(6).includes(p)));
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
 const airwayNodes=[...nodes.values()].filter(n=>n.id.startsWith('A06.'));
 const respiratory=airwayNodes.filter(n=>n.directParts.length);
 assert.equal(airwayNodes.filter(n=>n.parts.length).length,female?93:115);
 for(const n of airwayNodes)
  assert.deepEqual(new Set(n.parts),new Set([...n.directParts,...n.children.flatMap(child=>child.parts)]),n.id);
 assert.equal(respiratory.length,female?88:111);
 for(const {id,directParts} of [...alimentary,...respiratory]){
  const expected=new Set(directParts.map(p=>p.id));
  const choice=api.bodySelection(atlas,id);
  assert.ok(choice,id);
  assert.equal(choice.elements.length,expected.size,id);
  assert.deepEqual(new Set(choice.elements),expected,id);
  for(const term of [id,'TA98:'+id]){
   const ids=api.resolveSelection(atlas,[term]);
   assert.deepEqual(new Set(ids),expected,term);
   assert.deepEqual(new Set(resolveAnatomy(term,sex+'-ta98').flatMap(c=>c.elements)),expected,term);
   assert.equal(api.requestedSelectionChoice(atlas,[term],ids)?.id,choice.id,term);
   assert.equal(api.requestedSelectionChoice(atlas,[term],ids.slice(1)),null,term);
  }
 }
 const membrane=female?'A06.2.09.022':'A06.2.02.013';
 assert.deepEqual(directIds(membrane),[]);
 assert.match(nodes.get(membrane).description,/Only the child ligaments/);
 const alias=female?'TAGROUP:A06.2.09.022':'ZA:collection:Thyrohyoid membrane';
 const legacy=atlas.concepts.find(c=>c.id===alias);
 assert.match(legacy.name,/ligaments/i);
 assert.deepEqual(new Set(api.resolveSelection(atlas,[alias])),new Set(nodes.get(membrane).parts.map(p=>p.id)));
 assert.deepEqual(api.resolveSelection(atlas,['TA98:'+membrane]),[]);
 assert.deepEqual(new Set(nodes.get(membrane).parts.map(p=>p.id)),new Set(
  female?directIds('A06.2.09.023'):[...directIds('A06.2.02.014'),...directIds('A06.2.02.017')]));
 assert.deepEqual(new Set(directIds('A06.4.01.002')),new Set(directIds('A06.4.01.001')));
 for(const main of ['A06.4.01.003','A06.4.01.004'])
  assert.ok(directIds('A06.4.01.002').includes(directIds(main)[0]));
 const noBranch=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==directIds('A06.4.01.003')[0])});
 for(const term of ['A06.4.01.003','A06.4.01.002','A06.4.01.001','A06.0.00.000'])
  assert.ok(!api.bodySelection(noBranch,term),term);
 if(!female){
  const donor=api.withBodySelections({...raw,parts:raw.parts.map(p=>
   p.id==='FJ2777'?{...p,reviewStatus:undefined}:p)});
  for(const term of ['A06.2.09.024','A06.2.09.025'])assert.ok(!api.bodySelection(donor,term),term);
  // Raw packages also lack the two cuneiforms registered by the viewer.
  const unavailable=new Set(['FJ2773','FJ2795','LOCAL:male:larynx:1936','FJ2777','FJ2794','FJ2787','FJ2805']);
  assert.deepEqual(new Set(api.bodySelection(donor,'A06.2.01.001').elements),
   new Set(directIds('A06.2.01.001').filter(id=>!unavailable.has(id))));
  const rejected=api.withBodySelections({...raw,cricoidPartition:{...raw.cricoidPartition,partIds:[]}});
  for(const term of ['A06.2.03.001','A06.2.03.004','A06.2.02.001','A06.2.01.001','A06.0.00.000'])
   assert.ok(!api.bodySelection(rejected,term),term);
  const branch='A06.4.02.002';
  assert.equal(directIds(branch).length,1);
  assert.deepEqual(new Set(nodes.get(branch).parts.map(p=>p.id)),new Set(
   [branch,'A06.4.02.003','A06.4.02.004','A06.4.02.005'].flatMap(directIds)));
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
 const noTongue=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==directIds(tongue)[0])});
 for(const term of [tongue,mouth,tract])assert.ok(!api.bodySelection(noTongue,term),term);
 if(female){
  assert.deepEqual(directIds('A05.1.01.104'),[]);
  assert.deepEqual(directIds('A05.2.01.004'),['LOCAL:female:uvula:1088']);
  for(const id of ['LOCAL:female:nasopharynx','LOCAL:female:mouth']){
   const c=atlas.concepts.find(c=>c.id===id);
   assert.equal(c.ta98Kind,'parent');
   assert.deepEqual(api.resolveSelection(atlas,[id]),c.elements);
   assert.ok(!c.elements.some(p=>directIds(tract).includes(p)));
  }
  assert.equal(directIds('A05.3.01.107').length,2);
  assert.ok(!directIds('A05.3.01.107').some(p=>directIds(tract).includes(p)));
 }else{
  assert.equal(api.bodySelection(atlas,'A05.5.01.001').id,'ZA:Stomach');
  const noStomachPart=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==directIds('A05.5.01.001')[0])});
  assert.ok(!api.bodySelection(noStomachPart,'A05.5.01.001'));
  assert.ok(!api.bodySelection(noStomachPart,tract));
  for(const term of ['A05.9.01.015','A05.9.01.017'])assert.ok(api.bodySelection(atlas,term).id.startsWith('ZA:'));
  const marker=api.tongueRegistry(atlas)?.marker;
  assert.equal(marker?.termGroups.length,17);
  for(const g of marker.termGroups){
   const choice=api.bodySelection(atlas,g.term);
   assert.equal(api.selectedTongueFeature(atlas,choice),g,g.term);
   if(g.representation)assert.equal(api.selectedTongueSurfaceFeature(atlas,choice),g);
  }
  const fibres=['A05.1.04.108','A05.1.04.109'].map(term=>api.bodySelection(atlas,term));
  assert.deepEqual(fibres[0].elements,fibres[1].elements);
  assert.deepEqual(fibres.map(c=>api.tongueFibreWeights(atlas,c)),[[1,0],[0,1]]);
  const apo='TA98TONGUE:male:aponeurosis';
  assert.equal(atlas.concepts.find(c=>c.id===apo).ta98Term,'A05.1.04.025');
  assert.ok(directIds('A04.0.00.047').includes(apo));
  const views=api.liverCompletionRegistry(atlas);
  assert.equal(views?.partIds.length,16);
  assert.ok([...views.functionalPartIds,...views.microscopicPartIds].every(id=>!directIds(tract).includes(id)));
  for(const g of views.termGroups){
   const choice=api.bodySelection(atlas,g.term);
   if(g.curves)assert.equal(api.selectedLiverBoundary(atlas,choice),g);
   if(views.microscopicPartIds.includes(g.partIds[0]))assert.ok(api.liverMicroscopicDetailUrl(choice));
  }
  const invalid=api.withBodySelections({...raw,finiteTongueIntegration:null,liverCompletionIntegration:null});
  for(const term of ['A05.1.04.004','A05.8.01.055',mouth,tract])
   assert.ok(!api.bodySelection(invalid,term),term);
 }
 assert.equal(directIds('A01.2.00.019').length,0);
 for(const c of reviewed.filter(c=>c.ta98Term.startsWith('A01.'))){
  const parent=new Set(c.elements);
  for(const child of nodes.get(c.ta98Term).children)assert.ok(child.parts.every(p=>parent.has(p.id)),c.ta98Term+' omits '+child.id);
 }
 if(!female){
  unionOf('A01.2.01.000','A16.0.00.002');
  assert.deepEqual(directIds('A01.2.01.014').sort(),['ZA:Parotideomasseteric region.l','ZA:Parotideomasseteric region.r']);
  assert.equal(directIds('A01.2.08.014').filter(id=>id.includes('malleolus')).length,12);
  assert.equal(directIds('A01.2.07.001').length,92);
  assert.equal(directIds('A01.2.08.001').length,154);
  assert.ok(!directIds('A01.2.01.000').some(id=>id.includes('axillary line')));
 }else assert.deepEqual(directIds('A01.2.01.000'),[]);
 const missingFace=regionalIds(8)[0];
 const partialBody=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==missingFace)});
 for(const n of [8,6,1])assert.ok(!partialBody.concepts.some(c=>c.id==='TA98BODY:'+bodyPart(n)));
 const skinCode='A16.0.00.002',hairs='A16.0.00.014',covering='A16.0.00.001';
 const a16=reviewed.filter(c=>c.ta98Term.startsWith('A16.'));
 assert.equal(a16.length,female?12:8);
 const coveringSet=new Set(directIds(covering));
 for(const [key,node]of nodes)if(key.startsWith('A16.')){
  assert.ok(node.parts.every(p=>coveringSet.has(p.id)),key);
  if(node.directParts.length)assert.ok(a16.some(c=>c.ta98Term===key),key);
 }
 const absent=female?'HRA:VH_F_main_lactiferous_ducts_R':'ZA:Nail plate (foot).r';
 const noSource=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==absent)});
 for(const code of [covering,...(female?['A16.0.02.010','A16.0.02.006','A16.0.02.001']:['A16.0.01.001','A16.0.01.004'])])
  assert.ok(!noSource.concepts.some(c=>c.id==='TA98BODY:'+code),code);
 const sourceItems=id=>atlas.concepts.find(c=>c.id===id).elements;
 if(!female){
  unionOf(hairs,'A16.0.00.016','A16.0.00.017','A15.2.07.037');
  unionOf('A16.0.01.001','A16.0.01.004','A16.0.01.009');
  assert.deepEqual(new Set(sourceItems('ZA:collection:Hairs')),new Set(directIds(hairs)));
  assert.deepEqual(new Set(sourceItems('ZA:collection:Nail')),new Set(directIds('A16.0.01.001')));
  assert.equal(directIds('A16.0.02.001').length,0);
 }else{
  unionOf(hairs,'A16.0.00.016');
  assert.deepEqual(directIds(skinCode).sort(),['LOCAL:female:skin:1005','LOCAL:female:skin:180']);
  assert.equal(nodes.get(skinCode).parts.length,3);
  unionOf(covering,skinCode,hairs,'A16.0.02.001','A16.0.03.001');
  unionOf('A16.0.03.001','A16.0.03.005');
  unionOf('A16.0.02.006','A16.0.02.008','A16.0.02.010','A16.0.02.011');
  assert.equal(directIds('A16.0.02.001').length,11);
  assert.equal(directIds('A16.0.02.009').length,3);
  assert.equal(directIds('A16.0.02.005').length,0);
  assert.deepEqual(directIds('A16.0.02.010').sort(),['HRA:VH_F_main_lactiferous_ducts_L','HRA:VH_F_main_lactiferous_ducts_R']);
  for(const id of ['LOCAL:female:l_lactiferous_duct:99','LOCAL:female:r_lactiferous_duct:97']){
   assert.ok(!coveringSet.has(id));
   assert.deepEqual(api.resolveSelection(atlas,[id]),[id]);
   assert.match(atlas.parts.find(p=>p.id===id).name,/Alternate lactiferous duct/);
  }
  for(const c of atlas.concepts.filter(c=>/^(?:TAGROUP|TA98FEMALE):A16[.]/.test(c.id))){
   const side=c.id.split(':')[2],target=directIds(c.ta98Term);
   const expected=side?target.filter(id=>side==='left'?/:l_|_L$|_left_/.test(id):/:r_|_R$|_right_/.test(id)):target;
   assert.deepEqual(new Set(c.elements),new Set(expected),c.id);
  }
 }
 if(sex==='female'){
  unionOf('A15.2.03.001','A15.2.03.002','A15.2.03.009','A15.2.03.020');
  unionOf('A16.0.03.001','A16.0.03.005');
 }
 unionOf('A09.5.00.003','A04.5.04.012');
 if(sex==='male'){
  unionOf('A09.4.01.001','A09.4.01.007','A09.4.01.014','A09.4.01.015');
  unionOf('A09.4.00.001','A09.4.01.001');
  unionOf('A09.0.00.002','A09.3.00.001','A09.4.00.001');
  assert.equal(directIds('A09.0.00.001').length,0);
 }else{
  unionOf('A12.3.01.001','A12.3.01.002','A12.3.01.003','A12.3.01.004','A12.3.01.005',
   'A12.3.01.006','A12.3.01.007','A12.3.01.009','A12.3.01.010','A12.3.01.012','A12.0.00.023');
  unionOf('A09.5.00.004','A09.5.02.003','A09.5.02.004','A09.5.02.005','A09.2.03.006F');
  unionOf('A09.2.01.001','A09.2.01.007','A09.2.01.013');
  unionOf('A09.2.02.001','A09.2.02.002','A09.2.02.004');
  unionOf('A09.2.00.001','A09.2.01.001','A09.2.02.001');
  unionOf('A09.1.00.001','A09.1.01.001','A09.1.01.017','A09.1.01.018F','A09.1.02.001',
   'A09.1.03.001','A09.1.03.031','A09.1.03.032','A09.1.04.001');
  unionOf('A09.0.00.001','A09.1.00.001','A09.2.00.001');
  unionOf('A10.1.02.002','A10.1.02.005','A10.1.02.007','A10.1.02.009','A10.1.02.101','A10.1.02.201','A10.1.02.303');
  assert.equal(directIds('A09.0.00.002').length,0);
 }
 for(const term of ['A05.3.01.001','A05.3.01.023']){
  assert.match(api.bodySelection(atlas,term).coverageLimitation,/joins the oesophagus/);
 }
 if(sex==='male')unionOf('A05.3.01.001','A05.3.01.003','A05.3.01.019','A05.3.01.023');
 else{
  const regions=['nasopharynx','oropharynx','laryngopharynx'].map(name=>'GAP:pharynx:'+name);
  assert.deepEqual(new Set(directIds('A05.3.01.001')),new Set(regions));
  assert.deepEqual(directIds('A05.3.01.003'),[regions[0]]);
 }
 for(const term of ['A06.2.02.001','A06.2.09.021']){
  const children=nodes.get(term).children.flatMap(child=>child.parts.map(p=>p.id));
  assert.deepEqual(new Set(directIds(term)),new Set(children),term);
 }
 if(sex==='male'){
  assert.deepEqual(new Set(directIds('A06.2.08.008')),new Set([
   'ZA:External part of thyro-arytenoid muscle.l','ZA:External part of thyro-arytenoid muscle.r',
   ...directIds('A06.2.08.009')
  ]));
  assert.deepEqual(new Set(directIds('A06.2.09.025')),new Set(['FJ2787','FJ2805']));
  assert.deepEqual(new Set(directIds('A06.2.09.024')),new Set(['FJ2777','FJ2794','FJ2787','FJ2805']));
  assert.deepEqual(new Set(directIds('A06.2.01.001')),new Set([
   ...directIds('A06.2.02.001'),...directIds('A06.2.09.021'),'ZA:Epiglottis','LOCAL:male:larynx:1936'
  ]));
 }else{
  unionOf('A05.8.01.033','A05.8.01.037','A05.8.01.045');
  unionOf('A05.8.01.037','A05.8.01.038','A05.8.01.041','A05.8.01.043');
  unionOf('A05.8.01.045','A05.8.01.046','A05.8.01.049');
  for(const term of ['038','041','043','046','049']){
   const code='A05.8.01.'+term;
   unionOf(code,...nodes.get(code).children.map(child=>child.id));
  }
 }
 unionOf('A05.7.03.011','A05.7.03.012','A05.7.03.017');
 assert.deepEqual(new Set(directIds('A05.7.03.012')),new Set([
  ...directIds('A05.7.03.013'),
  ...['ascending','transverse','descending','sigmoid'].map(region=>'LOCAL:'+sex+':CAECOWALL:'+region+':longitudinal-muscle:interband')
 ]));
 assert.deepEqual(new Set(directIds('A05.1.01.102')),new Set([
  ...directIds('A05.1.01.104'),...directIds('A05.2.01.004'),...directIds('A05.1.01.103')
 ]));
 assert.deepEqual(directIds('A05.1.01.103').sort(),sex==='male'?[]:['left','right'].flatMap(side=>[
  'BONE:BDX_skull_maxilla_'+side+':A02.1.12.029',
  'BONE:BDX_skull_palatine_bone_'+side+':A02.1.13.013'
 ]).sort());
 if(sex==='female'){
  const ribs=directIds('A03.3.05.001');
  assert.equal(ribs.length,14);
  assert.ok(ribs.every(id=>id.includes('-radiate_sternochondral_ligament_of_')));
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
 const sameUnion=(whole,...codes)=>{
  const union=codes.flatMap(ids);
  assert.equal(new Set(union).size,union.length,whole+' has overlapping members');
  assert.deepEqual(new Set(ids(whole)),new Set(union),whole);
 };
 // Each of these direct selections is a disjoint union of the listed controls.
 const type=(n)=>'A02.0.00.'+String(n).padStart(3,'0');
 const jointType=(n)=>'A03.0.00.'+String(n).padStart(3,'0');
 assert.deepEqual(new Set(ids(type(0))),new Set([...ids(type(9)),...ids(type(10)),...(female?[]:['ZA:Nasal septal cartilage'])]));
 assert.ok(ids(type(5)).every(id=>ids(type(0)).includes(id)));
 sameUnion(type(9),'A02.1.01.001','A02.2.00.001','A02.3.01.001','A02.3.03.001','A02.3.01.005');
 sameUnion(type(10),'A02.4.00.001','A02.5.00.001',...(sex==='male'?['A02.4.11.001','A02.5.19.001']:[]));
 sameUnion(type(11),'A02.4.02.001','A02.4.04.001','A02.4.05.001','A02.4.06.001','A02.4.09.001','A02.4.10.001','A02.5.04.001','A02.5.06.001','A02.5.07.001','A02.5.17.001','A02.5.18.001');
 sameUnion(type(12),'A02.4.08.001','A02.5.09.001');
 sameUnion(type(15),'A02.1.03.001','A02.1.05.001','A02.1.06.001','A02.1.07.001','A02.1.12.001');
 sameUnion('A02.1.00.001','A02.1.00.007','A02.1.00.008');
 sameUnion('A02.1.16.001','A02.1.16.002','A02.1.16.003','A02.1.16.004');
 sameUnion('A02.2.01.001','A02.2.02.001','A02.2.03.001','A02.2.04.001');
 sameUnion('A02.3.02.001','A02.3.01.001');
 assert.ok(directMembers(type(0)).every(p=>p.system==='skeletal'&&!/Teeth|ligament|cornea|nucleus pulposus|disc |^DMT[AM]:/i.test(p.id)));
 assert.equal(ids(type(0)).length,sex==='male'?696:938);
 sameUnion(jointType(7),'A03.5.06.002','A03.6.05.002');
 sameUnion(jointType(17),'A03.2.02.003','A03.6.02.002');
 sameUnion(jointType(34),jointType(35),jointType(36),jointType(37));
 sameUnion(jointType(39),'A04.8.03.001','A04.8.05.001');
 sameUnion(jointType(44),jointType(45),jointType(46));
 sameUnion(jointType(45),'A03.5.09.004','A03.5.10.001');
 sameUnion('A03.5.09.004','A03.5.09.007',...(sex==='male'?['A03.5.09.008']:[]));
 assert.equal(ids('A03.5.09.007').length,2);
 assert.ok(!ids('A03.5.00.001').some(id=>id.startsWith('O3M:Radial annular')));
 assert.ok(!ids('A03.5.10.001').some(id=>/radiocarpal/.test(id)));
 assert.equal(ids('A03.5.11.101').length,sex==='male'?38:40);
 for(const code of ['A03.5.11.101','A03.6.01.001',jointType(44)]){
  assert.deepEqual(new Set(ids(code)),new Set(nodes.get(code).children.flatMap(child=>child.parts.map(p=>p.id))),code);
 }
 if(sex==='female'){
  sameUnion(jointType(48),'A03.5.11.304');
  sameUnion('A03.6.10.204','A03.6.10.515','A03.6.10.518');
  sameUnion('A03.6.10.301','A03.6.10.514','A03.6.10.519');
  sameUnion('A03.6.10.401','A03.6.10.508','A03.6.10.521');
 }
 sameUnion('A03.2.02.001','A03.2.02.002');
 sameUnion('A03.2.02.002','A03.2.02.003');
 const lumbosacral=[
  ...ids('A03.2.07.002'),
  ...ids('A03.2.02.003').filter(id=>/L5-S1$|:lumbar_disc_l5:/.test(id)),
  ...ids('A03.2.06.001').filter(id=>id.includes('L5_hyphen_S1')),
 ];
 assert.equal(lumbosacral.length,sex==='male'?4:5);
 assert.deepEqual(new Set(ids('A03.2.07.001')),new Set(lumbosacral));
 const bowelWall=atlas.parts.filter(p=>p.id.startsWith('LOCAL:'+sex+':CAECOWALL:')&&!p.suppressed);
 assert.equal(bowelWall.length,68);
 for(const [code,segments] of [
  ['A05.7.02.001',['caecum']],['A05.7.02.007',['appendix']],
  ['A05.7.03.002',['ascending']],['A05.7.03.004',['transverse']],
  ['A05.7.03.006',['descending']],['A05.7.03.007',['sigmoid']],
  ['A05.7.03.001',['ascending','transverse','descending','sigmoid']],
  ['A05.7.04.001',['rectum']]
 ]){
  const expected=bowelWall.filter(p=>segments.includes(p.caecocolicRegion));
  assert.ok(expected.length&&expected.every(p=>p.sectionSolid&&p.pairedTissue&&p.indexCount>0),code);
  assert.deepEqual(new Set(ids(code)),new Set(expected.map(p=>p.id)),code);
 }
 const colonIds=new Set(ids('A05.7.03.001'));
 assert.equal(colonIds.size,44);
 assert.deepEqual(new Set(nodes.get('A05.7.03.001').parts.map(p=>p.id)),colonIds);
 sameUnion('A05.7.01.001','A05.7.02.001','A05.7.02.007','A05.7.03.001','A05.7.04.001');
 assert.deepEqual(new Set(ids('A05.7.01.001')),new Set(bowelWall.map(p=>p.id)));
 assert.deepEqual(new Set(nodes.get('A05.7.01.001').parts.map(p=>p.id)),
  new Set([...ids('A05.7.01.001'),...nodes.get('A05.7.05.001').parts.map(p=>p.id)]));
 for(const [code,layers] of [
  ['A05.7.01.004',['longitudinal-muscle','circular-muscle']],
  ['A05.7.01.006',['muscularis-mucosae','lamina-propria','epithelium']]
 ])assert.deepEqual(new Set(ids(code)),new Set(bowelWall.filter(p=>layers.includes(p.caecocolicLayer)).map(p=>p.id)));
 if(sex==='female'){
  for(const id of ['HRA:VH_F_colon','TA98FEMALE:A05.7.03.001'])
   assert.deepEqual(new Set(atlas.concepts.find(c=>c.id===id).elements),colonIds);
  assert.equal(ids('A05.1.03.007').length,12);
  assert.ok(ids('A05.1.03.008').every(id=>ids('A05.1.03.007').includes(id)));
 }else{
  // Selecting the whole duodenum must retain its proximal wall at the stomach.
  assert.ok(ids('A05.6.02.001').includes('GASTRIC:male:pyloric-connection'));
  const smallBowel=api.bodySelection(atlas,'A05.6.01.001');
  assert.match(smallBowel.coverageLimitation,/Eight fitted wall intervals/);
  assert.match(smallBowel.coverageLimitation,/jejunal layers/);
  assert.doesNotMatch(smallBowel.coverageLimitation,/no distinct layers|known self-intersections/);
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

 // The same endothoracic fascia node belongs to the muscle tree and
 // the thoracic chapter menu. The cavity itself has no direct tissue.
 const thorax='A07.0.00.000',fascia='A04.4.01.020';
 const pleura=n=>'A07.1.02.'+String(n).padStart(3,'0');
 const membersOf=code=>new Set(nodes.get(code).parts.map(p=>p.id));
 assert.deepEqual(nodes.get('chapter-07').children.map(c=>c.id),[thorax,fascia]);
 assert.ok(nodes.get('A04.4.00.001').children.some(c=>c.id===fascia));
 assert.deepEqual(nodes.get(fascia).children.map(c=>c.id),[pleura(18),pleura(19)]);
 assert.deepEqual(membersOf('chapter-07'),new Set([...membersOf(thorax),...membersOf(fascia)]));
 assert.deepEqual(membersOf(pleura(1)),new Set(ids(pleura(1))));
 // Space codes navigate to the same available descendants without
 // manufacturing direct surfaces for the spaces themselves.
 const thoracicNodes=[...nodes.values()].filter(n=>n.id.startsWith('A07.'));
 assert.equal(thoracicNodes.length,28);
 assert.equal(thoracicNodes.filter(n=>n.parts.length).length,female?13:6);
 for(const node of thoracicNodes){
  const {id,directParts,parts,children}=node;
  assert.deepEqual(new Set(parts),new Set([...directParts,...children.flatMap(child=>child.parts)]),id);
  const choice=api.bodySelection(atlas,id);
  if(!parts.length){
   assert.equal(choice,undefined,id);
   continue;
  }
  const context=!directParts.length;
  const expected=new Set((context?parts:directParts).map(p=>p.id));
  assert.equal(choice?.id,(context?'TA98CONTEXT:':'TA98BODY:')+id);
  assert.equal(choice.ta98Kind,context?'parent':'exact');
  if(context)assert.match(choice.coverageLimitation,/No volume or boundary/);
  for(const term of [id,'TA98:'+id]){
   const selected=api.resolveSelection(atlas,[term]);
   assert.deepEqual(new Set(selected),expected,term);
   assert.equal(selected.length,expected.size);
   const resolved=resolveAnatomy(term,sex+'-ta98');
   assert.deepEqual(resolved.map(c=>c.id),[choice.id],term);
   assert.deepEqual(new Set(resolved[0].elements),expected,term);
   assert.equal(api.requestedSelectionChoice(atlas,[term],selected)?.id,choice.id,term);
   assert.equal(api.requestedSelectionChoice(atlas,[term],selected.slice(1)),null,term);
  }
 }
 // A missing pleural source invalidates the whole thoracic selection
 // while the independently complete mediastinal controls remain available.
 const missingPleuralSource=female?ids(pleura(6))[0]:'ZA:Pleura';
 const incomplete=api.withReviewedCatalogueIdentities(api.withSystemGeometry({
  ...raw,parts:raw.parts.map(p=>p.id===missingPleuralSource?{...p,suppressed:true}:p)
 }));
 for(const code of [thorax,pleura(1),...(female?[pleura(5),pleura(6)]:[])])
  assert.equal(api.bodySelection(incomplete,code),undefined,code);
 assert.equal(api.bodySelection(incomplete,pleura(101))?.ta98Kind,'parent');
 for(const code of [thorax,'A07.1.01.001','A07.1.03.001',...[3,4,10,11,12,13,14,15,16].map(pleura)])
  assert.deepEqual(ids(code),[],code);
 if(sex==='male'){
  assert.deepEqual(ids(pleura(1)),['ZA:Pleura']);
  for(const n of [2,5,6,7,8,9,17,18])assert.equal(ids(pleura(n)).length,0);
 }else{
  sameUnion(pleura(1),pleura(2),pleura(5),pleura(17));
  assert.equal(ids(pleura(1)).length,12);
  assert.equal(membersOf(fascia).size,3);
  const legacy=id=>new Set(atlas.concepts.find(c=>c.id===id).elements);
  assert.deepEqual(legacy('TA98FEMALE:'+pleura(1)),membersOf(pleura(1)));
  assert.deepEqual(legacy('TAGROUP:'+thorax),membersOf(thorax));
  assert.equal(membersOf(thorax).size,15);
  for(const [side,sign,src] of [['left',1,'l_pleura:1046'],['right',-1,'r_pleura:1045']]){
   const sideIds=[];
   for(const n of [2,6,7,8,9,17,18]){
    const pair=directMembers(pleura(n));
    assert.equal(pair.length,2);
    const part=pair.find(p=>p.name.endsWith('('+side+')'));
    assert.ok(part?.bounds.every(v=>v[0]*sign>0),pleura(n)+' '+side);
    if(n!==18)sideIds.push(part.id);
   }
   assert.deepEqual(legacy('TAGROUP:'+thorax+':'+side),new Set(sideIds));
   const shell='LOCAL:female:'+src;
   assert.ok(!membersOf('chapter-07').has(shell));
   assert.deepEqual(api.resolveSelection(atlas,[shell]),[shell]);
  }
 }
 const resp=term=>'A06.'+term;
 sameUnion(resp('0.00.000'),...[1,2,3,4,5].map(i=>resp(i+'.01.001')));
 assert.deepEqual(new Set(ids(resp('0.00.000'))),new Set(nodes.get(resp('0.00.000')).parts.map(p=>p.id)));
 assert.equal(ids(resp('0.00.000')).length,sex==='male'?101:80);
 assert.ok(!ids(resp('0.00.000')).some(id=>ids('A07.1.02.001').includes(id)));
 assert.equal(nodes.get(resp('1.01.002')).parts.length,0);
 assert.equal(nodes.get(resp('5.01.004')).parts.length,0);
 const lobe=n=>resp('5.02.'+String(n).padStart(3,'0'));
 const lung=n=>resp('5.01.'+String(n).padStart(3,'0'));
 for(const n of [15,20])assert.ok(nodes.get(lung(3)).children.some(c=>c.id===lobe(n)));
 sameUnion(lung(1),lung(2),lung(3));
 sameUnion(lung(2),lobe(2),lobe(6),lobe(9));
 sameUnion(lung(3),lobe(15),lobe(20));
 sameUnion(lung(17),lobe(2),lobe(15));
 sameUnion(lung(18),lobe(18),lobe(19));
 sameUnion(lung(19),lobe(6));
 sameUnion(lung(20),lobe(9),lobe(20));
 sameUnion(lobe(1),lung(17),lung(19),lung(20));
 assert.equal(ids(lung(2)).length,10);
 assert.equal(ids(lung(3)).length,sex==='male'?9:8);
 assert.equal(ids(lobe(22)).length,sex==='male'?1:0);
 for(const [n,end] of [[2,5],[6,8],[9,14],[15,19],[20,25]]){
  sameUnion(lobe(n),...Array.from({length:end-n},(_,j)=>lobe(n+j+1)));
 }
 if(sex==='female'){
  assert.equal(ids(resp('3.01.005')).length,0);
  assert.ok(!ids(resp('0.00.000')).includes('GAP:bd:trachealis'));
  assert.ok(atlas.parts.some(p=>p.id==='GAP:bd:trachealis'&&!p.suppressed&&p.indexCount>0));
  assert.equal(atlas.concepts.find(c=>c.id==='GAP:bd:trachealis').ta98Kind,'parent');
  assert.deepEqual(new Set(ids(resp('4.01.002'))),new Set([
   'LOCAL:female:bronchial_tree:1033',...ids(resp('4.01.003')),...ids(resp('4.01.004'))]));
  assert.equal(ids(resp('1.01.006')).length,7);
  assert.equal(atlas.concepts.find(c=>c.id==='GAP:group:lung:left').ta98Term,lung(3));
 }

 sameUnion('A05.1.02.001','A05.1.02.002','A05.1.02.006');
 assert.equal(ids('A05.1.02.001').length,sex==='male'?8:6);
 assert.ok(!ids('A05.1.02.001').some(id=>/duct/i.test(id)));
 sameUnion('A03.6.04.001','A03.6.05.001','A03.6.06.001');
 sameUnion('A12.4.02.001',...Array.from({length:6},(_,i)=>'A13.3.0'+i+'.001'));
 sameUnion('A14.1.07.101','A14.1.07.102','A14.1.07.201');
 const tarsal=new Set(ids('A03.6.10.501'));
 assert.equal(tarsal.size,sex==='male'?34:38);
 assert.equal(ids('A03.6.10.515').length,2);
 for(const member of ids('A03.6.10.515'))assert.ok(tarsal.has(member));
 // Several joints share the same ligament. Use each part once, including
 // the pair nested beneath the dorsal cuneonavicular entry in TA98.
 for(const code of ['A03.6.10.501','A03.6.10.001','A03.6.06.001']){
  const children=nodes.get(code).children.flatMap(child=>child.parts.map(p=>p.id));
  if(code==='A03.6.10.501')children.push(...ids('A03.6.10.515'));
  assert.deepEqual(new Set(ids(code)),new Set(children),code);
 }
 sameUnion('A03.5.00.001','A03.5.00.002','A03.5.05.001');
 sameUnion('A03.5.05.001','A03.5.06.001','A03.5.07.001');
 const upperSynovial=new Set(ids('A03.5.07.001'));
 const joints=['A03.5.08.001','A03.5.09.001','A03.5.10.001','A03.5.11.001'];
 assert.deepEqual(upperSynovial,new Set(joints.flatMap(code=>nodes.get(code).parts.map(p=>p.id))));
 const wristLigaments=nodes.get('A03.5.11.002').children.flatMap(c=>c.parts.map(p=>p.id));
 const capsules=sex==='male'?['l','r'].map(side=>'ZA:Articular capsule of radiocarpal joint.'+side):[];
 assert.deepEqual(new Set(ids('A03.5.11.002')),new Set([...wristLigaments,...capsules]));
 assert.equal(ids('A03.5.11.002').length,sex==='male'?26:16);
 assert.ok(directMembers('A03.5.00.001').every(p=>p.system==='connective'));
 sameUnion('A03.5.00.002','A03.5.01.001','A03.5.02.001');
 assert.equal(ids('A03.6.10.002').length,sex==='male'?12:16);
 assert.equal(ids('A13.2.02.001').length,sex==='male'?2:7);
 if(sex==='male'){
  sameUnion('A03.6.10.003','A03.6.10.004','A03.6.10.005','A03.6.10.007');
  sameUnion('A03.6.10.002','A03.6.10.003','A03.6.10.008');
 }else{
  sameUnion('A04.5.04.012','A04.5.04.013','A04.5.04.014','A04.5.04.015');
  sameUnion('A12.3.09.005','A12.3.09.006','A12.3.09.007','A12.3.09.008');
  sameUnion('A12.4.01.007','A12.4.01.009','A12.4.01.010','A12.4.01.011');
 }
 for(const code of ['A03.3.04.001','A03.5.02.001','A03.6.10.002','A13.2.02.001',
  'A13.3.00.001','A13.3.00.017','A13.3.03.001','A13.3.03.002','A13.3.03.014',
  'A13.3.05.001','A13.3.05.002','A13.3.05.003','A13.3.05.011']){
  const children=nodes.get(code).children.flatMap(n=>n.parts.map(p=>p.id));
  assert.deepEqual(new Set(ids(code)),new Set(children),code);
 }
 assert.equal(ids('A13.3.03.001').length,sex==='male'?32:44);
 sameUnion('A13.3.03.001','A13.3.03.002','A13.3.03.014');
 sameUnion('A13.3.03.002','A13.3.03.003','A13.3.03.007','A13.3.03.008','A13.3.03.012','A13.3.03.013');
 if(sex==='female')sameUnion('A13.3.03.027','A13.3.03.028','A13.3.03.029');
 assert.equal(ids('A14.2.04.001').length,sex==='male'?2:134);
 if(sex==='male'){
  sameUnion('A14.2.04.001','A14.2.04.006');
 }else{
  sameUnion('A14.2.04.001','A14.2.04.002','A14.2.04.006');
  sameUnion('A14.2.04.002','A14.2.04.003','A14.2.04.004','A14.2.04.005');
  sameUnion('A14.2.01.031','A14.2.01.032','A14.2.01.033');
  sameUnion('A14.2.01.049','A14.2.01.050','A14.2.01.051','A14.2.01.052');
 }
 assert.equal(ids('A15.2.07.024').length,sex==='male'?6:12);
 const headHair=sex==='male'?'ZA:Scalp hair:metric':'LOCAL:female:hair:1949';
 assert.deepEqual(ids('A16.0.00.016'),[headHair]);
 const shafts=atlas.parts.find(p=>p.id===headHair).hairField;
 assert.equal(shafts.count,sex==='male'?152995:98370);
 assert.equal(shafts.length,.001);
 assert.equal(shafts.diameter,.0001);
 const fieldData=gunzipSync(readFileSync('public'+shafts.url+'.gz'));
 assert.equal(fieldData.byteLength,shafts.bytes);
 assert.equal(createHash('sha256').update(fieldData).digest('hex'),shafts.sha256);
 assert.ok(ids('A16.0.00.014').includes(headHair));
 const integument=nodes.get('A16.0.00.001');
 assert.equal(integument.directParts.length,sex==='male'?493:17);
 assert.deepEqual(new Set(ids(integument.id)),new Set(integument.children.flatMap(n=>n.parts.map(p=>p.id))));
 for(const code of ['A16.0.00.009','A16.0.00.010','A16.0.00.023'])assert.deepEqual(ids(code),[],code);
 if(sex==='male'){
  const patches=directMembers('A16.0.00.002');
  assert.equal(patches.length,480);
  assert.ok(patches.every(p=>p.system==='integumentary'&&p.material.includes(':Skin-')));
  assert.deepEqual(new Set(nodes.get('A16.0.00.002').parts.map(p=>p.id)),new Set(ids(integument.id)));
  for(const suffix of ['left_circumflex_scapular_artery','left_deep_brachial_artery','right_deep_brachial_artery']){
   const branch=atlas.parts.find(p=>p.id.endsWith('-'+suffix+'_ID'));
   assert.equal(branch.sectionSolid,false,suffix+' retains open ends');
  }
 }
 if(sex==='male'){
  sameUnion('A15.2.07.024','A15.2.07.025','A15.2.07.026');
  sameUnion('A15.3.03.003','A15.3.03.004','A15.3.03.025');
 }else{
  sameUnion('A15.2.03.009','A15.2.03.011','A15.2.03.014');
  sameUnion('A15.2.07.024','A15.2.07.025','A15.2.07.026','A15.2.07.040','A15.2.07.041');
  sameUnion('A15.2.07.025','A15.2.07.038','A15.2.07.045');
  sameUnion('A15.2.07.026','A15.2.07.039','A15.2.07.046');
  sameUnion('A15.2.07.047','A15.2.07.049','A15.2.07.050','A15.2.07.051');
  sameUnion('A15.3.01.036','A15.3.01.037','A15.3.01.038','A15.3.01.039',
   'A15.3.01.042','A15.3.01.043','A15.3.01.044');
 }
 sameUnion('A13.3.04.001','A13.3.04.002','A13.3.04.023');
 sameUnion('A13.3.04.002','A13.3.04.003','A13.3.04.009','A13.3.04.018');
 sameUnion('A13.3.04.018','A13.3.04.019','A13.3.04.022');
 sameUnion('A13.3.04.019','A13.3.04.020','A13.3.04.021');
 if(sex==='male'){
  sameUnion('A13.3.04.003','A13.3.04.004','A13.3.04.005','A13.3.04.006','A13.3.04.007');
  sameUnion('A13.3.04.009','A13.3.04.010','A13.3.04.011','A13.3.04.015','A13.3.04.017');
  sameUnion('A13.3.04.023','A13.3.04.024','A13.3.04.030');
  sameUnion('A13.3.04.024','A13.3.04.025','A13.3.04.026','A13.3.04.027');
 }else{
  sameUnion('A13.3.04.003','A13.3.04.004','A13.3.04.005','A13.3.04.006');
  sameUnion('A13.3.04.009','A13.3.04.010','A13.3.04.011','A13.3.04.012');
  sameUnion('A13.3.04.023','A13.3.04.024','A13.3.04.028F','A13.3.04.029F','A13.3.04.030');
 }
 sameUnion('A13.3.05.003','A13.3.05.004','A13.3.05.005','A13.3.05.006');
 sameUnion('A13.3.05.011','A13.3.05.012','A13.3.05.013');
 if(sex==='male'){
  sameUnion('A13.3.05.007','A13.3.05.008','A13.3.05.009');
  sameUnion('A13.3.00.019','A13.3.00.022','A13.3.00.023','A13.3.00.024','A13.3.00.025');
 }
 assert.ok(nodes.get('A04.3.02.001').children.some(n=>n.id==='A04.3.02.002'));
 assert.equal(nodes.get('A04.3.01.008').parts.length,sex==='male'?4:2);
 for(const [region,group,count] of [
  ['A01.1.00.019','A04.6.02.001',sex==='male'?809:322],
  ['A01.1.00.031','A04.7.02.001',sex==='male'?968:414]
 ]){
  const members=new Set(ids(region));
  assert.equal(members.size,count,region);
  assert.ok(ids(group).every(id=>members.has(id)),group);
 }
 if(sex==='male'){
  const reviewed=new Set(ids('A04.6.02.001'));
  for(const side of ['Left','Right']){
   const region=atlas.concepts.find(c=>c.id==='ZA:collection:'+side+' upper limb');
   const local=region.elements.filter(id=>reviewed.has(id));
   assert.equal(local.length,100);
   assert.ok(local.every(id=>(side==='Left'?/\.l(:|$)/:/\.r(:|$)/).test(id)));
   assert.ok(!region.elements.some(id=>/^ZA:(.*part of deltoid muscle|Lumbrical muscles of hand|(?:Dorsal|Palmar) interossei muscles)/.test(id)));
  }
 }
 sameUnion('A04.2.02.001',...['002','003','004','005','006','007'].map(n=>'A04.2.02.'+n));
 sameUnion('A04.2.03.001','A04.2.03.002','A04.2.03.005','A04.2.03.006','A04.2.03.007');
 sameUnion('A04.5.05.001','A09.5.00.003',...(sex==='female'?['A09.5.00.004']:[]));
 for(const [whole,...children] of [
  ['A04.2.00.001','A04.2.02.001','A04.2.03.001','A04.2.05.001','A04.2.06.001'],
  ['A04.3.00.001','A04.3.01.001','A04.3.01.006','A04.3.02.002','A04.3.02.501'],
  ['A04.6.02.001','A04.6.02.002','A04.6.02.013','A04.6.02.033','A04.6.02.045','A04.6.02.065','A04.6.02.066','A04.6.02.067'],
  ['A04.7.02.001','A04.7.02.009'],
 ])for(const id of children.flatMap(ids))assert.ok(ids(whole).includes(id),whole+' misses '+id);
 assert.equal(ids('A04.2.00.001').length,sex==='male'?81:91);
 assert.equal(ids('A04.3.00.001').length,sex==='male'?78:66);
 if(sex==='male'){
  for(const [code,role] of [['002','Descending'],['004','Ascending']]){
   const members=directMembers('A04.3.01.'+code);
   assert.equal(members.length,4);
   for(const side of ['left','right']){
    const pair=members.filter(p=>p.name===role+' part of trapezius muscle ('+side+')');
    assert.equal(pair.length,2);
    assert.ok(pair.every(p=>Math.sign(p.bounds[0][0]+p.bounds[1][0])===(side==='left'?1:-1)));
    const top=Math.max(...pair.map(p=>p.bounds[1][1]));
    const bottom=Math.min(...pair.map(p=>p.bounds[0][1]));
    assert.ok(code==='002'?top>1.67&&bottom>1.50:top<1.52&&bottom<1.21,role);
   }
  }
  for(const [whole,...heads] of [['013','014','015'],['019','020','021','022'],['025','026','027'],
   ['030','031','032'],['033','034','035'],['045','046','047']])
   sameUnion('A04.6.02.'+whole,...heads.map(n=>'A04.6.02.'+n));
  for(const [code,count] of [['002',2],['005',4],['063',4],['065',8],['066',8],['067',6]])
   assert.equal(ids('A04.6.02.'+code).length,count,code);
  assert.equal(ids('A04.6.02.001').length,200);
  assert.ok(!ids('A04.6.02.001').some(id=>id.startsWith('O3M:Common tendon')));
  assert.deepEqual(new Set(ids('A04.3.01.006')),new Set(['O3M:Latissimus dorsi.l','O3M:Latissimus dorsi.r']));
 }
 sameUnion('A04.3.02.005','A04.3.02.006','A04.3.02.009');
 sameUnion('A04.3.02.006','A04.3.02.007','A04.3.02.008');
 for(const [code,region] of [['007','lumborum'],['008','thoracis']]){
  const pair=ids('A04.3.02.'+code);
  assert.deepEqual(new Set(pair),new Set(['left','right'].map(side=>sex==='male'
   ?'ZA:Iliocostalis '+region+' muscle.'+side[0]
   :'BDF:female:human_20_female_muscular_system-'+side+'_iliocostalis_'+region+'_ID')));
 }
 sameUnion('A04.6.01.001',...['002','003','004','007'].map(n=>'A04.6.01.'+n));
 sameUnion('A04.7.01.001',...['002','003','004','005','006','009'].map(n=>'A04.7.01.'+n));
 sameUnion('A04.0.00.046','A04.5.01.002');
 sameUnion('A04.0.00.008','A04.5.01.001');
 if(sex==='male')for(const side of ['l','r']){
  const stem='ZA:Rectus abdominis muscle.'+side+':';
  const tendon=atlas.systemGeometry.parts.get(stem+'Tendon'),bands=atlas.systemGeometry.parts.get(stem+'Intersections');
  const original=raw.parts.find(p=>p.id===tendon.id);
  assert.equal(bands.indices,tendon.indices+tendon.indexCount*4);
  assert.equal(tendon.indexCount+bands.indexCount,original.indexCount);
  assert.equal(bands.indexCount,3248*3);
  assert.deepEqual(bands.sectionClosureParts,[stem+'Flexion',tendon.id,bands.id]);
  for(const id of bands.sectionClosureParts){
   const member=atlas.parts.find(p=>p.id===id);
   assert.deepEqual(member.sectionClosureParts,bands.sectionClosureParts);
   assert.equal(member.sectionAssembly,bands.sectionAssembly);
  }
  assert.match(api.selectedAnatomyLabels(atlas,[bands.id],undefined,false)[0].name,/tendinous intersections/i);
  for(const field of ['chunk','positions','normals','uvs','vertexCount'])assert.equal(bands[field],tendon[field]);
  const bytes=gunzipSync(readFileSync('public'+raw.chunks[bands.chunk].gzip));
  for(const part of [tendon,bands]){
   for(let i=0;i<part.indexCount;i++){
    const index=bytes.readUInt32LE(part.indices+i*4);
    const y=bytes.readFloatLE(part.positions+12*index+4);
    assert.equal(y>1.05&&y<1.27,part===bands);
   }
  }
 }
 sameUnion('A04.8.01.002','A04.8.03.005');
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
 const opposite=sex==='male'?'F':'M';
 assert.ok(!direct.some(n=>n.id.endsWith(opposite)));
 for(const node of nodes.values()){
  if(/^A\d{2}\.\d\.\d{2}\.\d{3}[FM]$/.test(node.id)&&node.id.endsWith(opposite))
   assert.equal(node.parts.length,0,sex+' incompatible selection '+node.id);
 }
 const plexus=nodes.get('A12.3.09.015');
 assert.equal(plexus.parts.length,2);
 assert.ok(plexus.parts.every(part=>part.id.includes('_pampiniform_plexus_ID')));
 const cava=nodes.get('A12.3.09.001');
 assert.equal(cava.children.filter(child=>child===plexus).length,1);
 assert.ok(plexus.parts.every(part=>cava.parts.includes(part)));
 for(const code of ['A12.3.09.014F','A12.3.09.014M']){
  const vein=nodes.get(code);
  assert.equal(vein.parts.length,code.endsWith(opposite)?0:1);
  assert.deepEqual(vein.parts,vein.directParts);
 }
 assert.ok(tree.nodes.find(node=>node.id==='A12.3.09.014F').childIds.includes(plexus.id));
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
 // Every reviewed endocrine selection covers its represented children.
 const gland=(n,t=1)=>'A11.'+n+'.00.'+String(t).padStart(3,'0');
 const endocrine=gland(0,0);
 const mapped11=direct.filter(c=>c.id.startsWith('A11.'));
 assert.equal(mapped11.length,sex==='male'?18:14);
 for(const {id} of mapped11){
  assert.deepEqual(new Set(ids(id)),membersOf(id),id);
  assert.ok(atlas.concepts.some(c=>c.id==='TA98BODY:'+id),id);
 }
 sameUnion(endocrine,...[1,2,3,4,5].map(n=>gland(n)));
 sameUnion(gland(1),gland(1,2),gland(1,6));
 sameUnion(gland(3),gland(3,2),gland(3,3),gland(3,4));
 sameUnion(gland(4),gland(4,2),gland(4,3));
 assert.equal(ids(gland(4)).length,4);
 assert.equal(ids(endocrine).length,sex==='male'?24:14);
 const nativeRoot=sex==='male'?'ZA:collection:Endocrine glands':'TAGROUP:'+endocrine;
 assert.deepEqual(new Set(atlas.concepts.find(c=>c.id===nativeRoot).elements),membersOf(endocrine));
 for(const id of [gland(3,9),gland(1,8),'A05.9.01.019'])assert.deepEqual(ids(id),[],id);
 if(sex==='male'){
  sameUnion(gland(3),gland(3,6),gland(3,7),gland(3,8));
  assert.equal(ids(gland(5)).length,6);
  assert.deepEqual(ids(gland(1,7)),[]);
  const unregistered=api.withBodySelections({...raw,thyroidWallAssembly:undefined,finiteSuprarenalIntegration:undefined});
  for(const id of [endocrine,gland(3),gland(3,8),gland(5),gland(5,7)])
   assert.ok(!unregistered.concepts.some(c=>c.id==='TA98BODY:'+id),id);
  assert.ok(unregistered.concepts.some(c=>c.id==='TA98BODY:'+gland(4)));
 }else{
  assert.equal(ids(gland(1)).length,3);
  assert.equal(ids(gland(1,6)).length,2);
  assert.ok(ids(gland(1,6)).includes(ids(gland(1,7))[0]));
  assert.equal(ids(gland(2)).length,1);
  for(const [i,name,part] of [[1,'pituitary_gland',64],[2,'pineal_gland',61]]){
   const id='LOCAL:female:'+name,original=id+':'+part;
   assert.deepEqual(api.resolveSelection(atlas,[id]),[original]);
   assert.ok(!membersOf(endocrine).has(original));
   assert.deepEqual(new Set(atlas.concepts.find(c=>c.id==='TA98FEMALE:'+gland(i)).elements),membersOf(gland(i)));
  }
  for(const id of [gland(3,6),gland(3,7),gland(3,8),gland(5,7),gland(5,8)])assert.deepEqual(ids(id),[],id);
 }
 // The heart and vessel trees cover only their registered sources.
 {
 const root12='A12.0.00.000',arteries='A12.2.00.001',veins='A12.3.00.001';
 const certified=new Set(reviewed.map(c=>c.ta98Term));
 const chapter12=direct.filter(c=>c.id.startsWith('A12.'));
 assert.equal(chapter12.length,sex==='male'?817:781);
 for(const {id} of chapter12)assert.ok(certified.has(id),id);
 const contexts12=[...nodes.values()].filter(n=>n.id.startsWith('A12.')&&!n.directParts.length&&n.parts.length);
 assert.equal(contexts12.length,sex==='male'?14:18);
 for(const {id} of contexts12){
  const expected=membersOf(id);
  const choice=api.bodySelection(atlas,id);
  assert.equal(choice?.id,'TA98CONTEXT:'+id,id);
  assert.equal(choice.ta98Kind,'parent');
  assert.equal(certified.has(id),false,id);
  for(const key of [id,'TA98:'+id]){
   assert.deepEqual(new Set(api.resolveSelection(atlas,[key])),expected,key);
   assert.deepEqual(new Set(resolveAnatomy(key,sex+'-ta98').flatMap(c=>c.elements)),expected,key);
   assert.equal(api.requestedSelectionChoice(atlas,[key],choice.elements)?.id,choice.id);
   assert.equal(api.requestedSelectionChoice(atlas,[key],choice.elements.slice(1)),null);
  }
 }
 const incomplete12=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==ids('A12.2.09.018')[0])});
 assert.equal(api.bodySelection(incomplete12,'A12.2.02.001'),undefined);
 if(sex==='female'){
  const spinal=new Set([...ids('A12.2.08.006'),...ids('A12.2.08.007')]);
  assert.equal(spinal.size,3);
  for(const id of ['A12.2.08.004','A12.2.08.005'])assert.deepEqual(membersOf(id),spinal);
 }
 for(const id of [root12,arteries,veins,'A12.1.00.001'])
  assert.deepEqual(new Set(ids(id)),membersOf(id),id);
 // Both axillary plexuses occur in the named group and the general class.
 // Count them once at the root, under the named trunks and ducts.
 sameUnion(root12,'A12.1.00.001',arteries,veins,...(female?['A12.4.01.001','A12.0.00.039','A12.0.00.040']:[]));
 assert.equal(ids(root12).length,sex==='male'?1499:1632);
 assert.ok(directMembers(root12).every(p=>p.system!=='digestive'));
 for(const alias of sex==='male'?['FMA7161','TA98GROUP:'+root12]:['TAGROUP:'+root12]){
  assert.deepEqual(new Set(atlas.concepts.find(c=>c.id===alias).elements),membersOf(root12),alias);
 }
 const cvPrefix=sex==='male'?'BDM:male:human_20_male_cardiovascular_system-':'BDF:female:human_20_female_cardiovascular_system-';
 const circle='A12.2.07.080',anterior=cvPrefix+'anterior_communicating_artery_ID';
 const ring=[anterior,...['left','right'].flatMap(side=>{
  const stem=cvPrefix+side+'_';
  return [stem+'posterior_communicating_artery_ID',...(female?[]:[
   stem+'anterior_cerebral_artery_ID:region:A12.2.07.023',
   stem+'posterior_cerebral_artery_ID:region:A12.2.07.083'
  ])];
 })];
 assert.deepEqual(new Set(ids(circle)),new Set(ring));
 assert.deepEqual(membersOf(circle),new Set(ring));
 assert.deepEqual(ids('A12.2.07.029'),[anterior]);
 assert.ok(ring.every(id=>membersOf('A12.2.07.001').has(id)));
 for(const key of [circle,'TA98:'+circle]){
  assert.deepEqual(new Set(resolveAnatomy(key,sex+'-ta98').flatMap(c=>c.elements)),new Set(ring));
  assert.equal(api.requestedSelectionChoice(atlas,[key],ids(circle))?.id,'TA98BODY:'+circle);
 }
 assert.deepEqual(api.resolveSelection(atlas,['TA98CONTEXT:'+circle]),[anterior]);
 assert.deepEqual(resolveAnatomy('TA98CONTEXT:'+circle,sex+'-ta98').flatMap(c=>c.elements),[anterior]);
 assert.match(api.bodySelection(atlas,circle).coverageLimitation,female?/Partial circle/:/open junctions/);
 const noPosterior=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==ring[1])});
 assert.equal(api.bodySelection(noPosterior,circle)?.ta98Kind,'parent');
 const aorta='A12.2.02.001',descending='A12.2.10.001';
 const aorticParts=['aortic_arch','thoracic_aorta','abdominal_aorta'].map(k=>cvPrefix+k+'_ID');
 for(const [code,expected,size] of [[aorta,aorticParts,female?810:800],[descending,aorticParts.slice(1),female?429:426]]){
  assert.deepEqual(ids(code),expected);
  assert.equal(membersOf(code).size,size);
  const branchId='TA98CONTEXT:'+code;
  assert.deepEqual(new Set(api.resolveSelection(atlas,[branchId])),membersOf(code));
  assert.deepEqual(new Set(resolveAnatomy(branchId,sex+'-ta98').flatMap(c=>c.elements)),membersOf(code));
  assert.deepEqual(membersOf(code),new Set(nodes.get(code).children.flatMap(c=>c.parts.map(p=>p.id))));
  for(const key of [code,'TA98:'+code]){
   assert.deepEqual(api.resolveSelection(atlas,[key]),expected);
   assert.deepEqual(resolveAnatomy(key,sex+'-ta98').flatMap(c=>c.elements),expected);
   assert.equal(api.requestedSelectionChoice(atlas,[key],expected)?.id,'TA98BODY:'+code);
  }
 }
 assert.deepEqual(ids('A12.2.03.001'),[]);
 const noAbdominal=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==aorticParts[2])});
 for(const code of [aorta,descending])assert.equal(api.bodySelection(noAbdominal,code),undefined);
 const vessel=(code,course)=>assert.deepEqual(new Set(ids(code)),new Set(['left','right'].map(side=>cvPrefix+side+'_'+course+'_ID')),code);
 const general=n=>'A12.0.00.'+String(n).padStart(3,'0');
 for(const code of [general(6),general(7)]){
  assert.deepEqual(new Set(ids(code)),new Set(ring));
  assert.match(api.bodySelection(atlas,code).coverageLimitation,female?/Partial circle/:/open junctions/);
  assert.equal(api.bodySelection(noPosterior,code),undefined);
  assert.equal(api.requestedSelectionChoice(atlas,[code],ids(code))?.id,'TA98BODY:'+code);
 }
 const valve=cvPrefix+'vieussens_valve_of_coronary_sinus_ID';
 assert.deepEqual(ids(general(23)),[valve]);
 for(const code of [root12,veins,'A12.3.01.001'])assert.ok(ids(code).includes(valve),code);
 for(const code of [general(30),general(20),'A12.1.01.016','A12.3.01.002'])assert.ok(!ids(code).includes(valve),code);
 const noValve=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==valve)});
 assert.equal(api.bodySelection(noValve,general(23)),undefined);
 const cvCases=[
  [1,sex==='male'?1450:1457],[3,sex==='male'?865:871],[4,4],[10,sex==='male'?18:20],[11,sex==='male'?18:20],
  [12,2],[15,4],[16,21],[24,4],[26,8],[30,sex==='male'?585:586],[31,2],[33,9],[35,89],[36,46]
 ];
 for(const [number,count] of cvCases){
  const code=general(number),group=ids(code);
  assert.equal(group.length,count,code);
  assert.deepEqual(new Set(group),membersOf(code),code);
  assert.deepEqual(resolveAnatomy(code,sex+'-ta98').flatMap(c=>c.elements),group,code);
  assert.ok(group.every(k=>k.startsWith(cvPrefix)),code);
 }
 if(sex==='female'){
  sameUnion(general(38),general(39),general(40),general(41));
  sameUnion(general(41),'A12.4.01.004');
  assert.deepEqual(new Set(ids(general(41))),new Set(['left','right'].map(side=>
   'BDF:female:human_20_female_lymphatic_system-'+side+'_axillary_lymphatic_vessels_ID')));
  const noPlexus=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==ids(general(41))[0])});
  for(const n of [38,41])assert.equal(api.bodySelection(noPlexus,general(n)),undefined);
  const sources=new Map(raw.concepts.map(c=>[c.id,c.elements]));
  for(const [number,count] of [[38,104],[39,26],[40,76],[41,2]]){
   const code=general(number);
   assert.equal(ids(code).length,count,code);
   if(number===38){
    assert.deepEqual(new Set([...ids(general(39)),...ids(general(40))]),new Set(sources.get('TAGROUP:'+code)));
   }else if(number!==41)assert.deepEqual(new Set(ids(code)),new Set(sources.get('TAGROUP:'+code)),code);
   assert.deepEqual(new Set(ids(code)),membersOf(code),code);
   assert.ok(directMembers(code).every(p=>p.system==='lymphatic'&&
    p.id.startsWith('BDF:female:human_20_female_lymphatic_system-')&&
    (p.material==='BDL:review:vessel'||p.material==='BDL:review:trunk')),code);
   assert.deepEqual(resolveAnatomy(code,sex+'-ta98').flatMap(c=>c.elements),ids(code),code);
  }
  for(const side of ['left','right']){
   const key='BDF:female:human_20_female_lymphatic_system-'+side+'_deep_lateral_lymphatic_vessels_of_neck_ID';
   assert.ok(ids(general(40)).includes(key));
   assert.ok(!ids(general(39)).includes(key));
  }
  const absent=ids(general(40))[0];
  const partial=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==absent)});
  for(const code of [general(40),general(38),root12])assert.equal(api.bodySelection(partial,code),undefined);
  assert.equal(api.bodySelection(partial,general(39)).elements.length,26);
 }else{
  for(const n of [38,39,40,41])assert.deepEqual(ids(general(n)),[]);
  for(const n of ['001','006','007','012'])assert.deepEqual(ids('A12.4.01.'+n),[]);
 }
 sameUnion(general(12),'A12.2.09.033');
 sameUnion(general(16),'A12.3.05.101','A12.3.01.002');
 if(female){
  sameUnion(general(8),'A12.4.01.012');
  assert.deepEqual(resolveAnatomy(general(8),'female-ta98').flatMap(c=>c.elements),ids(general(8)));
 }else assert.deepEqual(ids(general(8)),[]);
 sameUnion(general(1),general(3),general(30));
 assert.deepEqual(ids(general(10)),ids(general(11)));
 sameUnion(general(26),'A12.2.09.023','A12.2.09.024','A12.2.09.025','A12.2.09.026');
 assert.ok(ids(general(26)).every(id=>id.endsWith('_collateral_artery_ID')));
 sameUnion(general(20),'A12.1.02.003','A12.1.02.010','A12.1.04.003','A12.1.04.012');
 sameUnion(general(21),'A12.1.02.010','A12.1.04.012');
 assert.equal(ids(general(20)).length,sex==='male'?8:11);
 assert.equal(ids(general(21)).length,6);
 if(sex==='male')assert.deepEqual(ids(general(22)),[]);
 else{
  sameUnion(general(22),'A12.1.02.003','A12.1.04.003');
  assert.equal(ids(general(22)).length,5);
  assert.ok(ids(general(22)).every(id=>!ids(general(21)).includes(id)));
 }
 for(const number of sex==='male'?[20,21]:[20,21,22]){
  const code=general(number);
  assert.deepEqual(resolveAnatomy(code,sex+'-ta98').flatMap(c=>c.elements),ids(code),code);
 }
 const absentSources=new Set([ids(general(21))[0],ids(general(26))[0],ids(general(11))[0]]);
 const incompleteGroups=api.withBodySelections({...raw,parts:raw.parts.filter(p=>!absentSources.has(p.id))});
 for(const n of [10,20,21,26])assert.equal(api.bodySelection(incompleteGroups,general(n)),undefined);

 for(const [number,tree,exclude] of [
  [3,arteries,/_(?:umbilical_ligament|arteriosum|carotid_body)_ID$/],
  [30,veins,/_(?:sinus|sinuses)_ID$|^HRA:/]
 ]){
  assert.deepEqual(new Set(ids(general(number))),new Set(ids(tree).filter(k=>!exclude.test(k))),tree);
 }
 for(const [number,pattern] of [[4,/nutrient_arter/],[11,/plexus/],[15,/venous_ne(?:t)?work/],
   [24,/anastomotic_vein/],[31,/vena_comitans/],[33,/emissary_vein/]]){
  const source=ids(number===4?arteries:veins);
  assert.deepEqual(new Set(ids(general(number))),new Set(source.filter(k=>pattern.test(k))),general(number));
 }
 sameUnion(general(35),'A12.3.06.017','A12.3.08.028','A12.3.11.022');
 sameUnion(general(36),'A12.3.06.002','A12.3.08.014','A12.3.11.002');
 for(const number of [1,3])assert.equal(api.bodySelection(incomplete12,general(number)),undefined);
 const partialVeins=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==cvPrefix+'left_mastoid_emissary_vein_ID')});
 for(const number of [1,30,33])assert.equal(api.bodySelection(partialVeins,general(number)),undefined);
 assert.deepEqual(ids('A12.3.07.019'),[cvPrefix+'anterior_external_vertebral_venous_plexus_ID']);
 sameUnion('A12.3.07.018','A12.3.07.019','A12.3.07.020','A12.3.07.021','A12.3.07.026');
 for(const [code,course] of [
  ['A12.2.09.002','axillary_artery'],['A12.2.09.013','subscapular_artery'],
  ['A12.2.09.014','thoracodorsal_artery'],['A12.2.09.015','circumflex_scapular_artery'],
  ['A12.2.09.018','brachial_artery'],['A12.2.09.020','deep_brachial_artery'],
  ['A12.3.08.008','thoracodorsal_vein'],['A12.3.08.018','basilic_vein'],
  ['A12.2.12.002','inferior_phrenic_artery'],['A12.2.12.003','superior_suprarenal_artery'],
  ['A12.3.09.004','ascending_lumbar_vein']])vessel(code,course);
 assert.deepEqual(new Set(ids('A12.3.07.011')),new Set(ids('A12.3.09.004')));
 const lumbarVeins=['left','right'].flatMap(side=>[1,2,3,4].map(level=>
  cvPrefix+side+'_lumbar_vein_'+level+(sex==='male'?'_0_ID':'_00_ID')));
 for(const code of ['A12.3.07.012','A12.3.09.003']){
  assert.deepEqual(new Set(ids(code)),new Set(lumbarVeins),code);
  assert.deepEqual(membersOf(code),new Set(lumbarVeins),code);
 }
 assert.deepEqual(membersOf('A12.3.07.011'),new Set([...ids('A12.3.07.011'),...lumbarVeins]));
 assert.deepEqual(membersOf('A12.3.09.004'),new Set(ids('A12.3.09.004')));
 const missingLumbar=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==lumbarVeins[0])});
 for(const code of ['A12.3.07.012','A12.3.09.003'])assert.equal(api.bodySelection(missingLumbar,code),undefined);
 assert.deepEqual(new Set(ids('A12.3.12.009')),new Set(['II','III'].map(n=>cvPrefix+'branch_of_left_hepatic_portal_vein_to_segment_'+n+'_ID')));
 assert.equal(ids('A12.2.01.102').length,4);
 assert.equal(ids('A12.2.01.203').length,5);
 assert.equal(ids('A12.2.12.041').length,5);
 assert.equal(ids('A12.3.05.101').length,20);
 for(const k of ['A12.2.09.041','A12.3.11.019','A12.3.05.021'])assert.equal(ids(k).length,2,k);
 assert.equal(ids('A12.2.12.050').length,1);
 if(sex==='female'){
  for(const alt of ['left_ulnar_artery','veins_of_right_foot|right_intercapitular_veins_of_foot',
    'tributaries_of_right_superior_ophthalmic_vein|right_supraorbital_vein','short_gastric_arteries1']){
   const key=cvPrefix+alt+'_ID';
   assert.deepEqual(api.resolveSelection(atlas,[key]),[key]);
   assert.ok(!membersOf(root12).has(key));
  }
 }
 const absent=sex==='male'?'A12.2.15.041F':'A12.2.15.044M';
 assert.deepEqual(api.resolveSelection(atlas,[absent]),[]);
 assert.throws(()=>resolveAnatomy('TA98:'+absent,sex+'-ta98'),/No modeled structure|No exact structure/);
 }
 // Chapter 10 presents the available folds and ligaments. Keep the
 // cavity and the unpartitioned visceral lining free of direct meshes.
 const peritoneal=n=>'A10.1.02.'+String(n).padStart(3,'0');
 const peritoneum=peritoneal(2);
 const mapped10=direct.filter(c=>c.id.startsWith('A10.'));
 assert.equal(mapped10.length,sex==='male'?5:20);
 for(const c of mapped10){
  const selected=new Set(c.directParts.map(p=>p.id));
  for(const code of [c.id,'TA98:'+c.id])assert.deepEqual(new Set(api.resolveSelection(atlas,[code])),selected,code);
  assert.deepEqual(new Set(resolveAnatomy('TA98:'+c.id,sex+'-ta98').flatMap(q=>q.elements)),selected,c.id);
 }
 for(const k of ['A10.1.00.000',...[1,3,4,6,8,402,403].map(peritoneal),'A10.1.02.509F'])
  assert.deepEqual(ids(k),[],k);
 const context10=sex==='male'?['A10.1.00.000']:['A10.1.00.000',peritoneal(301),peritoneal(302)];
 for(const code of context10){
  assert.deepEqual(ids(code),[]);
  const expected=membersOf(code);
  const choice=api.bodySelection(atlas,code);
  assert.equal(choice.ta98Kind,'parent');
  assert.deepEqual(expected,new Set(ids(code==='A10.1.00.000'?peritoneum:peritoneal(303))));
  for(const key of [code,'TA98:'+code]){
   assert.deepEqual(new Set(api.resolveSelection(atlas,[key])),expected,key);
   assert.deepEqual(new Set(resolveAnatomy(key,sex+'-ta98').flatMap(c=>c.elements)),expected,key);
   assert.equal(api.requestedSelectionChoice(atlas,[key],choice.elements)?.id,choice.id);
   assert.equal(api.requestedSelectionChoice(atlas,[key],choice.elements.slice(1)),null);
  }
 }
 const absentFold=ids(sex==='male'?peritoneal(14):peritoneal(303))[0];
 const incomplete10=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==absentFold)});
 for(const code of context10)assert.equal(api.bodySelection(incomplete10,code),undefined,code);
 assert.deepEqual(new Set(ids(peritoneum)),membersOf(peritoneum));
 assert.equal(ids(peritoneum).length,sex==='male'?4:20);
 if(sex==='male'){
  sameUnion(peritoneum,...[9,14,101,201].map(peritoneal));
  assert.ok(!ids(peritoneum).includes('FJ3398'));
  assert.deepEqual(ids(peritoneal(10)),[]);
  assert.deepEqual(ids(peritoneal(103)),[]);
  assert.ok(!atlas.concepts.some(c=>c.id==='TA98GROUP:A10.1.02.002'));
 }else{
  sameUnion(peritoneal(9),...[10,13,14].map(peritoneal));
  sameUnion(peritoneal(101),...[103,104,105].map(peritoneal));
  sameUnion(peritoneal(201),...[202,205,206,207,209,210,211].map(peritoneal));
  const key='BDF:female:human_20_female_fascia-hepatoesophageal_ligament_of_lesser_omentum_ID';
  const sheet=atlas.concepts.find(c=>c.id===key);
  assert.deepEqual(ids(peritoneal(103)),[key]);
  assert.equal(sheet.ta98Kind,'exact');
  assert.equal(sheet.ta98Term,peritoneal(103));
  assert.equal(directMembers(peritoneal(103))[0].ta98Term,peritoneal(103));
  assert.equal(atlas.concepts.find(c=>c.id==='TAGROUP:A10.1.00.000').ta98Kind,'parent');
  assert.deepEqual(ids(peritoneal(302)),[]);
 }
 // A09 shares existing urethral, muscular and perineal controls with
 // other chapters. Test the direct links independently of the menu.
 const genital=nodes.get('A09.0.00.000'),chapter09=nodes.get('chapter-09');
 const mapped09=direct.filter(c=>c.id.startsWith('A09.'));
 assert.equal(mapped09.length,sex==='male'?25:30);
 for(const c of mapped09){
  const directIds=new Set(c.directParts.map(p=>p.id));
  for(const code of [c.id,'TA98:'+c.id]){
   assert.deepEqual(new Set(api.resolveSelection(atlas,[code])),directIds,code);
  }
  assert.deepEqual(new Set(resolveAnatomy('TA98:'+c.id,sex+'-ta98').flatMap(q=>q.elements)),directIds,c.id);
 }
 assert.deepEqual(new Set(genital.directParts),new Set(genital.children.flatMap(c=>c.parts)));
 assert.equal(chapter09.parts.length,sex==='male'?27:41);
 for(const id of ['A08.4.01.001F','A08.5.01.001M','A04.5.05.001','A08.3.01.027M','A08.3.01.028F']){
  assert.equal(chapter09.children.filter(c=>c.id===id).length,1,id);
  assert.ok(nodes.get(id).parts.every(p=>chapter09.parts.includes(p)),id);
 }
 assert.ok(!chapter09.children.some(c=>/^A09\.(?:[24]\.0[23]\.|5\.00\.00[34])/.test(c.id)));
 assert.ok(!chapter09.parts.some(p=>p.id.includes('bulbourethral_gland')||p.id.includes('superficial_fascia_of_scrotum')));
 const sheet='BDF:female:human_20_female_fascia-membranous_layer_of_perineal_subcutaneous_tissue_ID';
 if(sex==='male'){
  sameUnion(genital.id,'A09.0.00.002');
  sameUnion('A09.3.00.001',...['01','02','05','06','07','08'].map(n=>'A09.3.'+n+'.001'));
  assert.deepEqual(ids('A09.5.00.007'),[]);
  assert.ok(!chapter09.parts.some(p=>p.id.startsWith('BDF:')));
 }else{
  sameUnion(genital.id,'A09.0.00.001','A09.5.00.001');
  sameUnion('A09.5.00.001','A09.5.00.003','A09.5.00.004','A09.5.00.007','A09.5.02.002','A09.5.03.002','A09.5.04.003');
  for(const tissue of ['A09.5.02.002','A09.5.03.002']){
   assert.ok(ids(tissue).every(id=>membersOf('A09.5.00.001').has(id)&&!membersOf('A04.5.05.001').has(id)));
  }
  assert.deepEqual(ids('A09.5.00.007'),[sheet]);
  assert.deepEqual(ids('A09.5.00.006'),[]);
  assert.deepEqual(membersOf('A09.5.00.006'),new Set([sheet]));
  assert.ok(ids('A16.0.03.005').includes(sheet));
  assert.equal(ids('A16.0.03.005').length,3);
  assert.ok(!ids('A09.5.02.002').includes(sheet)&&!ids('A09.5.03.002').includes(sheet));
  assert.deepEqual(new Set(ids('A09.1.03.001')),new Set(['LOCAL:female:uterus:104','LOCAL:female:cervix:102']));
  assert.equal(ids('A09.1.00.001').length,15);
  for(const term of ['A09.0.00.000','A09.1.03.001']){
   const alias=(term===genital.id?'TAGROUP:':'TA98FEMALE:')+term;
   assert.deepEqual(new Set(atlas.concepts.find(c=>c.id===alias).elements),new Set(ids(term)));
  }
  const foreign=raw.parts.filter(p=>/^A09\.5\.03\.00[34]M$/.test(p.ta98Term??''));
  assert.equal(foreign.length,3);
  for(const source of foreign){
   const c=atlas.concepts.find(c=>c.id===source.conceptId);
   assert.equal(c.ta98Kind,'parent');
   assert.equal(c.ta98Term,'A09.5.03.001');
   assert.deepEqual(ids(source.ta98Term),[]);
   assert.ok(!chapter09.parts.some(p=>p.id===source.id));
  }
  assert.deepEqual(ids('A09.5.03.005F'),[]);
  assert.deepEqual(ids('A09.5.03.006F'),[]);
  const contexts=['A09.2.02.003','A09.5.00.006','A09.5.02.001','A09.5.03.001','A09.5.04.001'];
  const omit=new Set();
  for(const code of contexts){
   assert.deepEqual(ids(code),[]);
   const expected=membersOf(code);
   const ctx=api.bodySelection(atlas,code);
   assert.equal(ctx.ta98Kind,'parent');
   assert.deepEqual(new Set(ctx.elements),expected,code);
   omit.add(ctx.elements[0]);
   for(const term of [code,'TA98:'+code]){
    assert.deepEqual(new Set(api.resolveSelection(atlas,[term])),expected,term);
    assert.deepEqual(new Set(resolveAnatomy(term,sex+'-ta98').flatMap(c=>c.elements)),expected,term);
    assert.equal(api.requestedSelectionChoice(atlas,[term],ctx.elements)?.id,ctx.id);
    assert.equal(api.requestedSelectionChoice(atlas,[term],ctx.elements.slice(1)),null);
   }
  }
  const missing=api.withBodySelections({...raw,parts:raw.parts.filter(p=>!omit.has(p.id))});
  for(const code of contexts)assert.equal(api.bodySelection(missing,code),undefined,code);
 }
 const urinaryTerms=reviewed.filter(c=>c.ta98Term.startsWith('A08.'));
 assert.equal(urinaryTerms.length,sex==='male'?54:16);
 assert.deepEqual(new Set(urinaryTerms.map(c=>c.ta98Term)),
  new Set(direct.filter(n=>n.id.startsWith('A08.')).map(n=>n.id)));
 for(const term of urinaryTerms){
  const node=nodes.get(term.ta98Term);
  assert.deepEqual(new Set(node.parts),new Set([...node.directParts,...node.children.flatMap(c=>c.parts)]),term.ta98Term);
  for(const key of [term.ta98Term,'TA98:'+term.ta98Term]){
   assert.equal(api.requestedSelectionChoice(atlas,[key],term.elements)?.id,term.id,key);
   assert.equal(api.requestedSelectionChoice(atlas,[key],term.elements.slice(1)),null,key);
  }
 }
 assert.equal(nodes.get('A08.1.01.026').parts.length,sex==='male'?22:0);
 const urinary=nodes.get('A08.0.00.000'),pyramids=nodes.get('A08.1.01.029');
 assert.deepEqual(new Set(urinary.directParts),new Set(urinary.children.flatMap(c=>c.parts)));
 assert.equal(urinary.parts.length,sex==='male'?131:26);
 for(const code of ['A08.1.01.026','A08.1.01.031','A08.1.05.002','A08.1.05.008'])assert.deepEqual(ids(code),[]);
 if(sex==='male'){
  sameUnion('A08.0.00.000','A08.1.01.001','A08.1.05.001','A08.1.03.001','A08.1.04.001',
   'A08.2.01.001','A08.3.01.001','A08.5.01.001M');
  assert.ok(api.urinaryWallRegistry(atlas));
  assert.ok(api.renalWallRegistry(atlas));
  const inner='A08.1.01.026',tips=ids('A08.1.01.027');
  for(const key of [inner,'TA98:'+inner]){
   assert.deepEqual(api.resolveSelection(atlas,[key]),tips);
   assert.deepEqual(resolveAnatomy(key,sex+'-ta98').flatMap(c=>c.elements),tips);
  }
  const apex=api.bodySelection(atlas,'A08.3.01.002');
  const ref=api.urinaryPointReference(atlas,apex);
  assert.ok(apex.elements.includes(ref.partId)&&ref.point.every(Number.isFinite));
  assert.equal(api.urinaryPointReference(atlas,{...apex,elements:[]}),undefined);
  const withoutWalls=api.withBodySelections({...raw,finiteUrinaryIntegration:undefined,finiteRenalIntegration:undefined});
  for(const key of [inner,'A08.3.01.002','A08.1.01.027','A08.3.01.026','A08.5.01.001M'])
   assert.ok(!withoutWalls.concepts.some(c=>c.id==='TA98BODY:'+key||c.id==='TA98CONTEXT:'+key),key);
  assert.deepEqual(ids('A04.5.03.014'),ids('A08.3.01.020'));
  assert.equal(ids('A04.5.03.014').length,2);
  const mucosa=ids('A08.3.01.023');
  assert.equal(mucosa.length,11);
  assert.ok(['006','025','026','027M'].flatMap(k=>ids('A08.3.01.'+k)).every(id=>mucosa.includes(id)));
  assert.equal(pyramids.directParts.length,22);
  assert.equal(pyramids.parts.length,44);
  assert.deepEqual(new Set(pyramids.parts),new Set(directMembers('A08.1.01.020')));
  assert.deepEqual(new Set(pyramids.children.flatMap(c=>c.parts)),new Set(pyramids.parts));
  assert.equal(pyramids.children.length,2);
  for(const side of ['left','right']){
   const group=pyramids.children.find(c=>c.id==='RENALDETAIL:male:'+side+':pyramids');
   assert.equal(group.children.length,11);
   assert.deepEqual(group.parts,group.children.flatMap(c=>c.parts));
   for(const pair of group.children){
    assert.equal(pair.parts.length,2);
    const [body,tip]=pair.parts;
    assert.equal(body.tissueWallAssembly,'renal:male:'+side);
    assert.equal(tip.tissueWallAssembly,body.tissueWallAssembly);
    assert.equal(tip.id,body.id.replace(':pyramid:',':papilla:'));
    assert.ok(directMembers('A08.1.01.027').includes(tip));
    const face=body.tissueDrawGroups.find(g=>g.neighbor===tip.id);
    assert.ok(face.count>0);
    assert.equal(face.count,tip.tissueDrawGroups.find(g=>g.neighbor===body.id).count);
   }
  }
 }else{
  const missingKidney=ids('A08.1.01.001')[0];
  const single=api.withBodySelections({...raw,parts:raw.parts.filter(p=>p.id!==missingKidney)});
  assert.ok(!single.concepts.some(c=>c.id==='TA98BODY:A08.1.01.001'));
  assert.deepEqual(pyramids.parts,[]);
  assert.deepEqual(pyramids.children,[]);
  assert.deepEqual(ids('A08.1.01.027'),[]);
 }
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
   const oldBand='DMTM:'+c.id+':A04.5.01.002';
   const replacement=id=>id===oldBand&&c.id.startsWith('ZA:Rectus abdominis muscle.')?c.id+':Intersections':id;
   assert.deepEqual(c.componentElements,source.get(c.id).componentElements.map(replacement));
   for(const id of seeds){
    assert.ok(c.componentElements.includes(replacement(id)),id);
    const p=partMap.get(id),state={selected:c.elements,visible:[p.system]};
    assert.equal(api.partVisible(p,state),false,id);
    assert.equal(api.sectionPartVisible(p,state),false,id);
    if(replacement(id)!==id){
     assert.ok(p.suppressed);
     assert.deepEqual(api.resolveSelection(atlas,[id]),[replacement(id)]);
     retired++;
     continue;
    }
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
  assert.deepEqual([hosts,overlays,retired],[160,1996,56]);
  const ethmoid=atlas.concepts.find(c=>c.id==='ZA:Ethmoid bone');
  assert.deepEqual(api.resolveSelection(atlas,[ethmoid.id]),[ethmoid.id]);
  const plate='DMTA:ZA:Ethmoid bone:A02.1.07.002';
  assert.equal(active.has(plate),false);
  assert.ok(!api.anatomicalComponentIds(ethmoid,[],partMap,atlas.concepts).includes(plate));
  for(const k of ['A07.1.02.101','A07.1.02.102','A07.1.02.103','A07.1.02.104','A09.5.00.001','A10.1.02.006'])assert.equal(ids(k).length,0,k);
  assert.equal(ids('A08.5.01.001M').length,9);
  sameUnion('A16.0.01.001','A16.0.01.004','A16.0.01.009');
  assert.equal(ids('A16.0.01.009').length,4);
 }else{
  sameUnion('A07.1.02.005','A07.1.02.006','A07.1.02.007','A07.1.02.008','A07.1.02.009');
  sameUnion('A08.0.00.000','A08.1.01.001','A08.2.01.001','A08.3.01.001','A08.4.01.001F',
   'A08.1.01.010','A08.1.01.011','A08.1.01.012','A08.1.03.001','A08.1.04.001');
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
    if(part.id.endsWith('_inferior_epigastric_lymphatic_vessels_ID')){
     assert.equal(vertices.size,402);
     assert.equal(correct,side===1?402:274);
     // Check the lower end independently of the midline-crossing upper course.
     const rim=[324,325,326,327,328,329];
     const edgeCounts=new Map();
     for(let i=0;i<indices.length;i++){
      const a=indices[i],b=indices[i%3===2?i-2:i+1];
      const edge=Math.min(a,b)*vertices.size+Math.max(a,b);
      edgeCounts.set(edge,(edgeCounts.get(edge)??0)+1);
     }
     for(const [i,a] of rim.entries()){
      const b=rim[(i+1)%rim.length];
      assert.equal(edgeCounts.get(Math.min(a,b)*vertices.size+Math.max(a,b)),1);
     }
     const x=rim.reduce((sum,i)=>sum+xyz[i*3],0)/rim.length+part.geometryOrigin[0];
     assert.ok(x*side>.063&&x*side<.064,part.id);
    }else assert.ok(correct/vertices.size>=(crosses ? .97 : 1),part.id);
   }
   if(part.tissueDrawGroups||part.pairedTissue)continue;
   const basic=api.drawableTriangles(xyz,indices);
   if(part.id==='LOCAL:female:tooth_7:967'||part.id==='LOCAL:female:tooth_10:983'){
    assert.equal(basic,indices,part.id);
    assert.equal(indices.length,408*3);
    assert.equal(new Set(indices).size,231);
   }
   if(part.id==='LOCAL:female:tooth_17:992'||part.id==='LOCAL:female:tooth_32:976'){
    assert.equal(basic,indices,part.id);
    assert.equal(indices.length/3,part.id==='LOCAL:female:tooth_17:992'?938:940);
   }
   const faces=api.drawableTriangles(xyz,indices,part.id);
   const brachialVeins=part.id.match(/-(left|right)_brachial_veins_ID$/);
   if(brachialVeins){
    const leftFemale=part.id.startsWith('BDF:')&&brachialVeins[1]==='left';
    brachialVeinSides.add(brachialVeins[1]);
    assert.equal(indices.length,(leftFemale?1070:1068)*3,part.id);
    assert.equal(new Set(indices).size,leftFemale?537:536,part.id);
    assert.equal(faces,indices,part.id);
    assert.equal(part.sectionSolid,false,part.id);
   }
   const humeral=part.id.match(/-(left|right)_posterior_circumflex_humeral_artery_ID$/);
   if(humeral){
    humeralSides.add(humeral[1]);
    assert.equal(indices.length,1392*3,part.id);
    assert.equal(new Set(indices).size,714,part.id);
    assert.equal(faces,indices,part.id);
    assert.equal(part.sectionSolid,false,part.id);
   }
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
    if(brachialVeins)assert.equal(fixed,ns,part.id);
    if(part.id.startsWith('GAP:pharynx:')){
     assert.equal(fixed,ns,part.id);
     assert.equal(faces,indices,part.id);
     assert.equal(part.sectionSolid,false,part.id);
    }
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
 assert.equal(corrected,sex==='male'?6:12);
 assert.deepEqual([...humeralSides].sort(),['left','right']);
 assert.deepEqual([...brachialVeinSides].sort(),['left','right']);
 // The former three duct fragments contributed 3, 72 and 7
 // collapsed faces and four zero normals before the source repair.
 assert.equal(removed,collapsed-(hasBiliaryTree?82:0));
 assert.equal(ribbons,sex==='male'?0:47);
 assert.equal(repeated,sex==='male'?0:4000);
 // Four laryngopharyngeal and ten nasopharyngeal normals now come from the bank.
 assert.equal(normalCount,sex==='male'?0:4741-(hasBiliaryTree?4:0));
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
  assert.equal(new Set(codes).size,40);
  assert.ok(codes.every(k=>byCode[k]&&tree.nodes.some(n=>n.id===k)));
  if(previous)assert.deepEqual(previous,codes);
  previous=codes;
  assert.deepEqual(api.virtualGroups({...atlas,delivery:{sourceAtlasSha256:'stale'}}),[]);
  const mark=k=>guides.find(g=>g.code===k).marks[0];
  assert.ok(mark('A01.0.00.006').to[0]<0&&mark('A01.0.00.007').to[0]>0);
  assert.ok(mark('A01.0.00.011').to[2]>0&&mark('A01.0.00.012').to[2]<0);
  const direction=id=>mark('A01.0.00.'+String(id).padStart(3,'0'));
  for(const [a,b,axis]of [[13,14,2],[19,20,1],[35,36,1],[39,40,0],[41,42,0]]){
   assert.deepEqual(direction(a).from,direction(b).from);
   assert.ok(direction(a).to[axis]>direction(a).from[axis]);
   assert.ok(direction(b).to[axis]<direction(b).from[axis]);
  }
  assert.ok(direction(43).to[2]>direction(43).from[2]);
  assert.ok(direction(44).to[1]<direction(44).from[1]);
  const lines=guides.find(g=>g.code==='A01.2.00.019').marks;
  assert.equal(lines.length,2);
  for(const m of lines){
   assert.equal(m.kind,'line');
   assert.equal(m.from[0],m.to[0]);
   assert.equal(m.from[2],m.to[2]);
   assert.ok(m.from[2]<0&&m.to[1]>m.from[1]);
  }
  assert.equal(lines[0].from[0],-lines[1].from[0]);
  // Upper endpoints project onto the posterior fold of the trunk,
  // medial to the adjoining upper arm in the packed skin sections.
  assert.deepEqual(lines[1].to.map(v=>Math.round(1000*v)),sex==='male'?[176,1346,-65]:[126,1269,-54]);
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

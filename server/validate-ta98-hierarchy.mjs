import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs'
import {build} from 'esbuild'
const modules=['guest-hierarchy','system-geometry','reviewed-catalogue-identities','preferred-source-representations','body-ta98','ta98-term-bindings',
 'spinal-cord-controls','urinary-wall','diaphragm-controls','liver-controls','cardiac-label-sites','tongue-controls',
 'liver-surface-features','carotid-surface-features','liver-landmark','hepatic-connection-controls','liver-completion-controls','cricoid-partition'];
const built=await build({stdin:{contents:modules.map(id=>"export * from './app/"+id+".ts';").join(''),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false})
const api=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'))
const read=f=>JSON.parse(readFileSync(f))
const raw=read('public/assets/ta98.json');
const tree=api.parseGuestHierarchy(raw),nodes=new Map(tree.nodes.map(n=>[n.id,n]));
// Validate the installed graph and catalogues directly. The historical
// coverage export names a retired female model and predates context rows.
const reviewedSources=read('app/data/body-ta98-selections.json');
const metadata=read('app/data/ta98-metadata.json'),parents=read('app/data/ta98-parents.json');
const codes=Object.keys(metadata.byCode);
const coverage=process.argv.includes('--coverage') ? {} : null;
assert.equal(codes.length,7474);
assert.equal(parents.hierarchySha256,createHash('sha256').update(readFileSync('public/assets/ta98.json')).digest('hex'));
for(const code of codes)assert.ok(nodes.has(code),code);
for(const [child,parent] of Object.entries(parents.parents))assert.ok(nodes.get(parent).childIds.includes(child),child);
const wallPlan=JSON.parse(readFileSync('app/data/small-intestine-wall-plan.json','utf8'));
const scoped=tree.nodes.filter(node=>node.id.startsWith('SIW:'));
const expectedScoped=wallPlan.organs.reduce((sum,organ)=>{const count=key=>1+([...wallPlan.terms[key].children,...(organ.extraChildren?.[key]??[])].reduce((n,child)=>n+count(child),0));return sum+[...wallPlan.innerToOuter,...(organ.outerAlternatives??[])].reduce((n,key)=>n+count(key),0);},0);
assert.equal(scoped.length,expectedScoped);
const colonPlan=JSON.parse(readFileSync('app/data/colon-wall-plan.json','utf8'));
const colonIds=new Set();
const visitColon=key=>{
 const id=`CW:colon:${key}`;
 assert(!colonIds.has(id),`${id}: repeated or cyclic colon wall plan`);
 colonIds.add(id);
 colonPlan.terms[key].children.forEach(visitColon);
};
colonPlan.innerToOuter.forEach(visitColon);
const colonNodes=tree.nodes.filter(node=>node.id.startsWith('CW:colon:'));
assert.deepEqual(new Set(colonNodes.map(node=>node.id)),colonIds);
const contextOccurrences=tree.nodes.filter(node=>node.id.startsWith('ALIMENTARY:'));
assert.deepEqual(contextOccurrences.map(node=>node.id),['ALIMENTARY:anal-canal:external-sphincter']);
const sphincterOccurrence=raw.nodes.find(node=>node.id===contextOccurrences[0].id);
assert.equal(sphincterOccurrence.matchFrom,'A04.5.04.012');
assert.ok(raw.nodes.find(node=>node.id==='A05.7.05.001').childIds.includes(sphincterOccurrence.id));
const bladder='TA98CONTEXT:A08.3.01.001:A04.5.03.017';
assert.equal(nodes.get(bladder).matchFrom,'A04.5.03.017');
assert.ok(nodes.get('A08.3.01.001').childIds.includes(bladder));
assert.equal(parents.parents['A04.5.03.017'],'A04.5.03.016');
assert.deepEqual(nodes.get('A04.3.02.010').childIds,['A04.3.02.011','A04.3.02.013','A04.3.02.014']);
assert.equal(parents.parents['A04.3.02.012'],'A04.3.02.011');
assert.equal(parents.parents['A04.3.02.013'],'A04.3.02.010');
assert.equal(nodes.size,codes.length+16+expectedScoped+colonIds.size+contextOccurrences.length+1);
assert.equal(tree.roots.length,16);
assert.deepEqual(nodes.get('chapter-07').childIds,['A07.0.00.000','A04.4.01.020']);
assert.deepEqual(nodes.get('chapter-08').childIds,['A08.0.00.000','A08.1.05.002','A08.1.05.008']);
assert.deepEqual(nodes.get('chapter-09').childIds,[
 'A09.0.00.000','A04.5.02.019F','A04.5.02.023F','A08.4.01.001F','A08.3.01.028F',
 'A04.5.04.005M','A08.3.01.021M','A04.5.02.019M','A04.5.02.023M',
 'A08.5.01.001M','A08.3.01.027M','A04.5.05.001','A04.5.04.016'
]);
const genitalTerms=new Set();
function visitGenital(id){
 if(genitalTerms.has(id))return;
 genitalTerms.add(id);
 for(const child of nodes.get(id).childIds??[])visitGenital(child);
}
visitGenital('chapter-09');
assert.deepEqual(new Set([...genitalTerms].filter(k=>k.startsWith('A09.'))),new Set(codes.filter(k=>k.startsWith('A09.'))));
assert.equal(parents.parents['A08.1.01.027'],'A08.1.01.026');
assert.equal(parents.parents['A08.1.01.029'],'A08.1.01.001');
assert.equal(parents.parents['A04.4.01.020'],'A04.4.00.001');
assert.deepEqual(nodes.get('A04.4.01.020').childIds,['A07.1.02.018','A07.1.02.019']);
assert.ok(nodes.get('A02.4.10.001').childIds.includes('A02.4.10.002'));
assert.ok(nodes.get('A05.5.01.001').matches.includes('ZA:Stomach'));
for(const side of ['l','r']){
 const vein=metadata.byConceptMatch['LOCAL:female:'+side+'_uterine_vein'];
 assert.equal(vein.term,'A12.3.10.015F');
 assert.equal(vein.kind,'parent');
}
for(const [model,file] of Object.entries({'male-detail':'public/models/atlas-male-complete.json',male:'public/models/atlas.json','female-ta98':'public/models/female-ta98/atlas.json','male-ta98':'public/models/male-ta98/atlas.json','female-preview':'.local-models/female-ta98-pages-by-system-preview/atlas-local.json','local-reference':'.local-models/reference.json','local-male':'.local-models/male.json','local-female':'.local-models/female.json','local-ta98':'.local-models/ta98-review/bowel-wall-local-atlas/male/atlas.json','local-female-ta98':'.local-models/ta98-review/bowel-wall-local-atlas/female/atlas.json'})){
 if(file.startsWith('.local-models/')&&!existsSync(file))continue
 const source=read(file);
 const packaged=['male-ta98','female-ta98','female-preview'].includes(model);
 if(packaged){
  assert.equal(source.sex,model.startsWith('male')?'male':'female');
  assert.equal(source.delivery.sourceAtlasSha256,reviewedSources[source.sex].source,model+' source');
 }
 const atlas=packaged?api.withHiddenReviewAlternatives(api.withPreferredSourceRepresentations(
  api.withReviewedCatalogueIdentities(api.withSystemGeometry(source)))):source;
 const terms=api.bodyTermParts(atlas),bound=new Map(api.catalogueTa98TermParts(atlas)),parts=new Set(atlas.parts.filter(p=>!p.suppressed).map(p=>p.id)),concepts=new Map(atlas.concepts.map(c=>[c.id,c]))
 // Independent evidence for each direct mesh set. Exact catalogue IDs
 // take precedence over aliases. Explicit assemblies override donor lists.
 const byName=new Map();
 for(const c of atlas.concepts){
  const key=c.name.toLowerCase();
  if(!byName.has(key))byName.set(key,[]);
  byName.get(key).push(...c.elements);
 }
 for(const registry of [api.spinalCordTermParts,api.urinaryTermParts,api.diaphragmTermParts,
  api.liverTermParts,api.cardiacLabeledTermParts,api.tongueTermParts,api.liverSurfaceTermParts,
  api.carotidSurfaceTermParts,api.liverLandmarkTermParts,api.hepaticConnectionTermParts,
  api.liverCompletionTermParts,api.cricoidPartitionTermParts]){
  for(const [code,members] of registry(atlas)??[])bound.set(code,members);
 }
 const resolved=new Map();
 function visit(n){if(resolved.has(n.id))return;resolved.set(n.id,n);n.children.forEach(visit)}
 api.resolveGuestHierarchy(atlas,tree).forEach(visit)
 if(model==='male-ta98'||model==='female-ta98'){
  const urinary=resolved.get('A08.0.00.000');
  assert.equal(urinary.directParts.length,atlas.sex==='male'?131:26);
  assert.deepEqual(new Set(urinary.directParts),new Set(urinary.children.flatMap(c=>c.parts)));
  // The general anatomy selections use the whole phalanges of each digit.
  const a01=i=>'A01.1.00.'+String(i).padStart(3,'0');
  const selected=code=>resolved.get(code).directParts;
  const ids=members=>new Set(members.map(p=>p.id));
  for(const [meta,group,first,metas,bones] of [[27,30,53,'A02.4.09.001','A02.4.10.001'],[43,46,58,'A02.5.17.001','A02.5.18.001']]){
   assert.deepEqual(ids(selected(a01(meta))),ids(selected(metas)));
   const digits=[];
   for(let i=0;i<5;i++){
    const members=selected(a01(first+i));
    assert.equal(members.length,atlas.sex==='male'?(i===0?18:28):(i===0?4:6));
    const ordinal=['first','second','third','fourth','fifth'][i];
    const limb=first===53?'hand':'foot';
    for(const side of ['l','r']){
     const local=members.filter(p=>atlas.sex==='male'?p.id.includes(' '+ordinal+' finger of '+limb+'.'+side+':'):p.id.startsWith('LOCAL:female:'+side+'_')&&p.id.includes('_phalanx_'+limb+'_'+(i+1)+':'));
     assert.equal(local.length,members.length/2);
     assert.equal(new Set(local.map(p=>p.sectionAssembly??p.id)).size,i===0?2:3);
    }
    digits.push(...members);
   }
   assert.equal(ids(digits).size,digits.length);
   assert.deepEqual(ids(digits),ids(selected(a01(group))));
   assert.deepEqual(ids(digits),ids(selected(bones)));
  }
  assert.deepEqual(ids(selected(a01(17))),ids(selected('A02.5.02.001')));
  // Whole muscles span some joints. Check the complete bilateral
  // compartments and the two explicitly shared elbow and wrist structures.
  for(const [region,...groups] of [
   [22,'A02.4.04.001','A04.6.01.002','A04.6.01.003','A04.6.02.023'],
   [24,'A02.4.05.001','A02.4.06.001','A04.6.01.004','A04.6.01.007','A04.6.03.013'],
   [35,'A02.5.04.001','A04.7.01.002','A04.7.01.003','A04.7.01.004'],
   [38,'A02.5.06.001','A02.5.07.001','A04.7.01.005','A04.7.01.006','A04.7.01.009']
  ]){
   const code=a01(region),members=groups.flatMap(selected);
   assert.ok(members.length&&ids(members).size===members.length,code);
   assert.deepEqual(ids(selected(code)),ids(members),code);
  }
  for(const [region,bones,first,second] of [[19,'A02.4.00.001',22,24],[31,'A02.5.00.001',35,38]]){
   const code=a01(region),members=ids(selected(code));
   const core=[bones,a01(first),a01(second)].flatMap(selected);
   const muscles=selected(region===19?'A04.6.02.001':'A04.7.02.001');
   assert.ok(core.every(p=>members.has(p.id)),code);
   assert.ok(muscles.every(p=>members.has(p.id)),code+' missing reviewed muscle');
   if(atlas.sex==='female'){
    const local=(region===19?[23,28]:[34,36,44]).flatMap(n=>selected(a01(n)));
    assert.deepEqual(members,ids([...core,...muscles,...local]),code);
   }
  }
  if(atlas.sex==='male')assert.ok(selected('A04.6.02.011').every(p=>ids(selected(a01(19))).has(p.id)));
  for(const n of resolved.values()){
   if(!n.id.startsWith('A01.'))continue;
   const members=ids(n.parts);
   for(const c of n.children)assert.ok(c.parts.every(p=>members.has(p.id)),model+' '+n.id+' missing '+c.id);
  }
  if(atlas.sex==='male')assert.equal(selected('A01.2.08.022').length,52);
  if(atlas.sex==='female'){
   for(const [region,bones] of [[25,'A02.4.07.001'],[26,'A02.4.08.001'],[40,'A02.5.08.001']])
    assert.deepEqual(ids(selected(a01(region))),ids([...selected(bones),...(region===26?[]:selected(a01(region===25?28:44)))]));
   for(const [region,proximal,meta,digits] of [[25,26,27,30],[40,'A02.5.09.001',43,46]]){
    const groups=[typeof proximal==='number'?a01(proximal):proximal,a01(meta),a01(digits)];
    const union=[...groups.flatMap(selected),...selected(a01(region===25?28:44))];
    assert.equal(union.length,ids(union).size);
    assert.deepEqual(ids(union),ids(selected(a01(region))));
   }
  }
  if(atlas.sex==='female'){
   const id='BDF:female:human_20_female_connective_tissue-right_trochlea_ID';
   const pulley=atlas.parts.find(p=>p.id===id);
   assert.equal(pulley.ta98Term,'A15.2.07.017');
   assert.equal(concepts.get(id).ta98Kind,'parent');
   assert.doesNotMatch(pulley.description,/humerus|A02\.4/);
   assert.deepEqual(selected('A15.2.07.017').map(p=>p.id).sort(),['LOCAL:female:l_trochlea:615','LOCAL:female:r_trochlea:582']);
   assert.deepEqual(selected('A02.4.04.023').map(p=>p.id).sort(),['BONE:LOCAL_female_l_humerus_957:A02.4.04.023','BONE:LOCAL_female_r_humerus_952:A02.4.04.023']);
   assert.ok(!resolved.get('A02.4.04.001').parts.includes(pulley));
  }
  for(const code of ['A04.6.02.001','A04.6.00.001']){
   const members=ids(selected(code));
   assert.equal(selected('A04.6.02.011').length,2);
   assert.ok(selected('A04.6.02.011').every(p=>members.has(p.id)),model+' bilateral teres major '+code);
   assert.ok(selected(code).every(p=>p.bounds[0][1]>.6),model+' upper limb '+code);
  }
  if(atlas.sex==='female'){
   for(const id of ['A04.6.03.013','A04.7.03.026','A15.2.07.017'])assert.equal(selected(id).length,2);
   for(const donor of atlas.parts.filter(p=>p.id.endsWith('_flexor_retinaculum_of_ankle_ID')||p.id.endsWith('-right_trochlea_ID'))){
    const target=donor.replacementParts?.[0];
    assert.ok(donor.suppressed&&target&&ids(selected(donor.ta98Term)).has(target));
    assert.ok(!atlas.concepts.some(c=>c.elements.includes(donor.id)));
   }
   assert.deepEqual(ids(selected('A04.2.05.001')),ids([...selected('A04.2.05.002'),...selected('A04.2.05.007')]));
   assert.equal(selected('A04.1.03.036').find(p=>p.bounds[0][0]>0).name,'Buccinator (left)');
  }
  const cartilages=resolved.get('A06.2.06.001').directParts;
  const pair=atlas.sex==='male'?['FJ2773','FJ2795']:['GAP:bd:left_cuneiform_cartilage','GAP:bd:right_cuneiform_cartilage'];
  assert.deepEqual(cartilages.map(p=>p.id).sort(),pair,model+' paired cuneiform cartilages');
  assert.ok(cartilages.every(p=>p.system==='respiratory'&&!atlas.defaultHidden.includes(p.id)));
  assert.ok(cartilages.every(p=>selected('A06.2.02.001').includes(p)));
  if(atlas.sex==='male')assert.ok(cartilages.every(p=>selected('A06.2.01.001').includes(p)));
  if(atlas.sex==='male'){
   const left=source.parts.find(p=>p.id===pair[0]);
   const chunks=source.chunks.map((chunk,i)=>i===left.chunk?{...chunk,gzip:'prior.bin.gz'}:chunk);
   const old=api.withHiddenReviewAlternatives(api.withReviewedCatalogueIdentities(api.withSystemGeometry({...source,chunks})));
   assert.ok(old.parts.filter(p=>pair.includes(p.id)).every(p=>p.suppressed),'unregistered cuneiform donors');
  }
  const whole=resolved.get('A04.3.02.010'),lumbar=resolved.get('A04.3.02.012'),neck=resolved.get('A04.3.02.013');
  assert.equal(neck.parts.length,2,model+' paired longissimus cervicis');
  assert.ok(neck.parts.every(p=>/longissimus[ _](colli|cervicis)/i.test(p.id)));
  assert.ok(!lumbar.parts.some(p=>neck.parts.includes(p)),model+' cervical muscle under lumbar part');
  assert.deepEqual(new Set(whole.parts.map(p=>p.id)),new Set(whole.children.flatMap(c=>c.parts.map(p=>p.id))));
 }
 for(const [code,n] of resolved){
  if(!/^A\d\d\./.test(code))continue
  const g=nodes.get(code),reviewed=concepts.get('TA98BODY:'+code)
  const sourceWithChildren=reviewed&&atlas.sex&&(
   Object.hasOwn(reviewedSources[atlas.sex].skeletal,code)||Object.hasOwn(reviewedSources[atlas.sex].articular,code)||
   Object.hasOwn(reviewedSources[atlas.sex].muscular,code))
  const exact=reviewed&&!sourceWithChildren&&(/^(A0[1-4]\.|A16\.0\.01\.00[19])/.test(code)||atlas.sex==='female'&&code==='A05.3.01.103')
  let expected=new Set((g.matches??[]).flatMap(id=>concepts.get(id)?.elements??(parts.has(id)?[id]:byName.get(id.toLowerCase())??byName.get(api.guestAnatomyAlias(id))??[])).filter(id=>parts.has(id)))
  if(bound.has(code))expected=new Set(bound.get(code).map(p=>p.id))
  if(!expected.size)expected=new Set((terms.get(code)??[]).map(p=>p.id))
  // These reviewed sets own direct membership, while their descendants
  // still contribute to the full selection.
  // The twelve wall cells stop at the bulb. The whole organ also owns the
  // transition, which must belong to the superior part and share its rim.
  if(reviewed&&atlas.sex==='male'&&code==='A05.6.02.001'){
   const outlet='GASTRIC:male:pyloric-connection';
   assert.ok(concepts.get('TA98BODY:A05.6.02.002')?.elements.includes(outlet));
   assert.equal(expected.size,12);
   expected.add(outlet);
   const layers=atlas.parts.filter(p=>p.tissueWallAssembly==='SIW:duodenum:transition');
   if(layers.length){
    assert.equal(layers.length,8);
    for(const cell of layers)expected.add(cell.id);
   }
   assert.deepEqual(new Set(reviewed.elements),expected);
  }
  if(reviewed&&(sourceWithChildren||/^A05\.(?:0\.00\.000|1\.00\.001|1\.03\.007|3\.01\.003|6\.01\.001|7\.(?:01\.00[146]|02\.00[17]|03\.00[12467]))$/.test(code)||
    (atlas.sex==='male'&&code==='A06.2.09.024')||code==='A06.4.01.002'||code==='A07.1.02.001'||code==='A08.0.00.000'||code==='A09.1.03.001'||
    code==='A11.0.00.000'||code==='A11.1.00.001'||code==='A11.1.00.006'||code==='A11.2.00.001'||
    ((code)==='A12.0.00.000'||(atlas.sex==='female'&&/^A12\.(?:2\.(?:09\.041|12\.(?:002|050))|3\.(?:05\.021|11\.019))$/.test(code)))||
    (code).startsWith('A14.')||(code).startsWith('A15.')||(code).startsWith('A16.')||
    /^A13\.(?:0\.00\.000|3\.(?:00\.(?:028|032)|01\.011|02\.(?:005|006|010)|03\.042|05\.007))$/.test(code)||
    /^A06\.(?:0\.00\.000|1\.01\.00[16]|[234]\.01\.001|5\.(?:01\.(?:00[123]|01[789]|020)|02\.(?:00[1269]|015|020)))$/.test(code))){
   if(bound.has(code)){
    assert.equal(code,'A04.1.05.001');
    assert.deepEqual(new Set(reviewed.elements),expected);
   }
   expected=new Set(reviewed.elements);
  }
  if((code==='A01.2.00.019'||code==='A02.5.06.020')&&atlas.sex==='male'&&concepts.has('TA98BODY:A01.2.01.000'))expected.clear();
  if(atlas.sex&&atlas.delivery?.sourceAtlasSha256===reviewedSources[atlas.sex].source&&code===(atlas.sex==='male'?'A06.2.02.013':'A06.2.09.022'))expected.clear()
  if(exact)expected=new Set(reviewed.elements)
  if(atlas.sex&&code.endsWith(atlas.sex==='female'?'M':'F'))expected.clear()
  const label=model+' '+code;
  assert.equal(n.directParts.length,expected.size,label+' unique direct members');
  assert.deepEqual(new Set(n.directParts.map(p=>p.id)),expected,label+' direct anatomy');
  const childIds=new Set(n.children.map(c=>c.id));
  // Keep the source edge checks above. In the reviewed whole-body trees
  // both plexuses must be peers of the laterality-specific veins.
  const displayed=new Set(g.childIds??[]);
  const reviewedBody=atlas.sex&&atlas.delivery?.sourceAtlasSha256===reviewedSources[atlas.sex].source;
  if(reviewedBody&&code==='A12.3.09.014F'){
   assert.ok(displayed.delete('A12.3.09.015'));
   assert.deepEqual(n.parts,n.directParts,label+' includes paired plexuses');
  }
  if(reviewedBody&&code==='A12.3.09.001'){
   displayed.add('A12.3.09.015');
   assert.equal(n.children.filter(c=>c.id==='A12.3.09.015').length,1,label);
  }
  for(const child of displayed)assert.ok(childIds.has(child),label+' missing '+child);
  for(const child of childIds)if(nodes.has(child))assert.ok(displayed.has(child),label+' unexpected '+child);
  const all=new Set([...expected,...(exact?[]:n.children.flatMap(c=>c.parts.map(p=>p.id)))]);
  if(code==='A05.8.01.001'){
   const liver=api.liverCompletionRegistry(atlas);
   if(liver)for(const id of [...liver.functionalPartIds,...liver.microscopicPartIds])all.delete(id);
  }
  assert.equal(n.parts.length,all.size,label+' unique members');
  assert.deepEqual(new Set(n.parts.map(p=>p.id)),all,label+' descendant selection');
  assert.ok(n.parts.every(p=>p.system!=='attachments'&&parts.has(p.id)),label+' unselectable member');
 }
 for(const occurrence of [sphincterOccurrence.id,bladder]){
  const canonical=nodes.get(occurrence).matchFrom;
  assert.deepEqual(resolved.get(occurrence).directParts,resolved.get(canonical).directParts,occurrence);
 }
 for(const code of codes)assert.ok(resolved.has(code),model+' missing '+code);
 if(!coverage)console.log(model+': verified all '+codes.length+' direct and descendant selections');
 // Record exactly what is selectable in the two installed trees. A descendant
 // selection is useful but cannot establish a direct carrier for its parent.
 if(coverage&&(model==='male-ta98'||model==='female-ta98')){
  coverage[source.sex]=new Map(codes.map(code=>{
   const {directParts,parts}=resolved.get(code);
   return [code,{direct:directParts.map(p=>p.id),selected:parts.length}];
  }));
 }
}

if(coverage){
 const chapters=raw.roots.map(id=>{
  const prefix='A'+id.slice(-2);
  const terms=codes.filter(code=>code.startsWith(prefix+'.')).sort().map(code=>({
   code,name:metadata.byCode[code].name,parent:parents.parents[code]??null,
   male:coverage.male.get(code),female:coverage.female.get(code),
  }));
  function counts(sex){
   const direct=terms.filter(t=>t[sex].direct.length).length;
   const descendantsOnly=terms.filter(t=>!t[sex].direct.length&&t[sex].selected).length;
   return {direct,descendantsOnly,empty:terms.length-direct-descendantsOnly};
  }
  return {prefix,name:nodes.get(id).name,total:terms.length,male:counts('male'),female:counts('female'),terms};
 });
 assert.equal(chapters.reduce((n,c)=>n+c.total,0),codes.length);
 console.log(JSON.stringify({hierarchy:parents.hierarchySha256,chapters}));
}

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
assert.equal(nodes.size,codes.length+16+expectedScoped+colonIds.size+contextOccurrences.length+1);
assert.equal(tree.roots.length,16);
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
 for(const [code,n] of resolved){
  if(!/^A\d\d\./.test(code))continue
  const g=nodes.get(code),reviewed=concepts.get('TA98BODY:'+code)
  const exact=reviewed&&(/^(A0[1-4]\.|A16\.0\.01\.00[19])/.test(code)||atlas.sex==='female'&&code==='A05.3.01.103')
  let expected=new Set((g.matches??[]).flatMap(id=>concepts.get(id)?.elements??(parts.has(id)?[id]:byName.get(id.toLowerCase())??byName.get(api.guestAnatomyAlias(id))??[])).filter(id=>parts.has(id)))
  if(bound.has(code))expected=new Set(bound.get(code).map(p=>p.id))
  if(!expected.size)expected=new Set((terms.get(code)??[]).map(p=>p.id))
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
  // These reviewed sets own direct membership, while their descendants
  // still contribute to the full selection.
  if(reviewed&&(/^A05\.(?:0\.00\.000|1\.00\.001|1\.03\.007|3\.01\.003|6\.01\.001|7\.(?:01\.00[146]|02\.00[17]|03\.00[12467]))$/.test(code)||
    (atlas.sex==='male'&&code==='A06.2.09.024'))){
   if(bound.has(code))assert.deepEqual(new Set(reviewed.elements),expected);
   expected=new Set(reviewed.elements);
  }
  if(exact)expected=new Set(reviewed.elements)
  if(atlas.sex&&code.endsWith(atlas.sex==='female'?'M':'F'))expected.clear()
  const label=model+' '+code;
  assert.equal(n.directParts.length,expected.size,label+' unique direct members');
  assert.deepEqual(new Set(n.directParts.map(p=>p.id)),expected,label+' direct anatomy');
  const childIds=new Set(n.children.map(c=>c.id));
  for(const child of g.childIds??[])assert.ok(childIds.has(child),label+' missing '+child);
  for(const child of childIds)if(nodes.has(child))assert.ok(g.childIds?.includes(child),label+' unexpected '+child);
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
 console.log(model+': verified all '+codes.length+' direct and descendant selections');
}

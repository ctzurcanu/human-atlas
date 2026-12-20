import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {test} from 'node:test';
import {build} from 'esbuild';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const stage=process.env.EYE_TA98_STAGE;
const catalogue=model=>stage?`${stage}/${model}.json`:`.local-models/${model}-ta98/atlas.json`;
const targets={
 'A15.2.05.017':['eye','EYE:zonular-spaces','H3.11.08.4.00015','A15.2.05.015'],
 'A15.2.06.013':['retina','EYE:retina-block-vitreous-stroma','H3.11.08.5.00009','A15.2.06.008'],
 'A15.2.07.043':['eye','EYE:ciliary-sweat-glands','H3.11.08.6.01008','A15.2.07.024'],
 'A15.2.07.044':['eye','EYE:ciliary-sebaceous-glands','H3.11.08.6.01005','A15.2.07.024'],
};
const bundle=await build({
 stdin:{contents:`export * from './app/guest-hierarchy.ts';
 export * from './app/viewer-state.ts';
 export * from './app/requested-selection-choice.ts';
 export * from './app/anatomy-hierarchy.ts';`,resolveDir:process.cwd()},
 plugins:stage?[{name:'staged-terms',setup(b){b.onLoad({filter:/th-eye-terms\.json$/},()=>({contents:readFileSync(stage+'/th-eye-terms.json','utf8'),loader:'json'}));}}]:[],
 bundle:true,platform:'node',format:'esm',write:false,
});
const {resolveGuestHierarchy,parseGuestHierarchy,resolveSelection,requestedSelectionChoice,hierarchyEntries,majorSystemFor}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const tree=parseGuestHierarchy(read('public/assets/ta98.json'));
const codes=tree.nodes.map(n=>n.id).filter(id=>id.startsWith('A15.2.'));
test('only a complete, unambiguous TA selection can be restored from an eye code',()=>{
 const term='A15.2.05.017',id='TA:'+term;
 const c={id,ta98Kind:'exact',ta98Term:term,name:'Zonular spaces',elements:['a','b']};
 const atlas={parts:[{id:'a'},{id:'b'}],concepts:[c],hierarchyAliases:{[term]:[id]}};
 assert.deepEqual(resolveSelection(atlas,[term]),['a','b']);
 assert.equal(requestedSelectionChoice(atlas,[term],['a']),null);
 assert.deepEqual(resolveSelection({...atlas,concepts:[{...c,ta98Kind:'parent'}]},[term]),[]);
 assert.deepEqual(resolveSelection({...atlas,hierarchyAliases:{}},[term]),[]);
 assert.deepEqual(resolveSelection(atlas,['A15.2.06.007']),[]);
});

test('local eye and retinal tissue resolve their curated TA98 selections without borrowing missing terms',{
 skip:!stage&&!existsSync(catalogue('eye'))&&!existsSync(catalogue('retina'))?'local eye assets unavailable':false,
},()=>{
 assert.equal(codes.length,221);
 const union=new Set();
 for(const model of ['eye','retina']){
  const atlas=read(catalogue(model)),nodes=new Map();
  function visit(node){if(nodes.has(node.id))return;nodes.set(node.id,node);node.children.forEach(visit);}
  resolveGuestHierarchy(atlas,tree).forEach(visit);
  const concepts=new Map(atlas.concepts.map(c=>[c.id,c]));
  const entries=hierarchyEntries(atlas);
  let count=0;
  for(const code of codes){
   const c=concepts.get('TA:'+code),node=nodes.get(code);
   assert.deepEqual(new Set(node.directParts.map(p=>p.id)),new Set(c?.elements??[]),code);
   for(const term of [code,'TA98:'+code,'TA:'+code]){
    const ids=resolveSelection(atlas,[term]);
    assert.deepEqual(new Set(ids),new Set(c?.elements??[]),term);
    assert.equal(requestedSelectionChoice(atlas,[term],ids),c??null,term);
   }
   if(!c)continue;
   assert.equal(c.ta98Kind,'exact');
   assert.equal(c.ta98Term,code);
   assert.ok(c.elements.length);
   count++;union.add(code);
  }
  assert.equal(count,model==='eye'?208:19);
  if(model==='eye'){
   const missing=codes.filter(code=>!concepts.has('TA:'+code)).sort();
   assert.deepEqual(missing,[
    '03.033','03.036','04.025','04.039','04.040','04.046','04.047',
    '06.007','06.009','07.009','07.023','07.028','07.071',
   ].map(suffix=>'A15.2.'+suffix));
   const samples=atlas.parts.filter(p=>p.id.startsWith('EYE:study-'));
   assert.equal(samples.length,15);
   const neural=concepts.get('TA:A15.2.04.009');
   assert.deepEqual(neural.elements,Array.from({length:9},(_,i)=>'EYE:study-04.0'+(10+i)));
   assert.equal(concepts.get('EYE:chorioretinal-study').elements.length,12);
   for(const p of samples){
    assert.ok(atlas.defaultHidden.includes(p.id));
    assert.ok(concepts.get('TA:A15.2.00.001').elements.includes(p.id));
    const entry=entries.find(e=>e.id===p.conceptId);
    assert.equal(entry.terminology.ta98,p.ta98Term);
    assert.equal(entry.parts[0].id,p.id);
    assert.equal(majorSystemFor(entry)==='virtual',p.id==='EYE:study-05.014');
    assert.equal(p.sectionSolid,!p.referenceOnly);
    for(const g of p.tissueDrawGroups.filter(g=>g.neighbor)){
     const peer=samples.find(q=>q.id===g.neighbor);
     assert.ok(peer.tissueDrawGroups.some(h=>h.neighbor===p.id&&h.count===g.count));
     assert.equal(p.chunk,peer.chunk);
     assert.equal(p.positions,peer.positions);
     assert.equal(p.normals,peer.normals);
    }
   }
  }
  for(const [code,[owner,part,th,assembly]] of Object.entries(targets)){
   const node=nodes.get(code);
   if(model==='eye'&&code==='A15.2.06.013'){
    assert.deepEqual(node.directParts.map(p=>p.id),['EYE:study-06.013']);
    assert.ok(concepts.get('TA:'+assembly).elements.includes('EYE:study-06.013'));
    continue;
   }
   if(owner!==model){assert.equal(node.directParts.length,0);continue;}
   assert.deepEqual(node.parts.map(p=>p.id),[part]);
   assert.match(node.description,/schematic/i);
   assert.ok(concepts.get('TA:'+assembly).elements.includes(part));
   const entry=entries.find(e=>e.id==='TA:'+code);
   assert.equal(entry.terminology.ta98,code);
   assert.equal(entry.terminology.th,th);
   assert.equal(entry.parts[0].ta98Term,code);
   if(part==='EYE:zonular-spaces')assert.equal(majorSystemFor(entry),'virtual');
  }
 }
 assert.equal(union.size,208);
});

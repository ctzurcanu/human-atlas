import assert from 'node:assert/strict';

// Retain the original part identifiers for saved views. The old accessory
// concept has a reviewed lookup, so the hepatic tree needs its own ID.
const hepatic='BILIARY:female:hepatic-tree';
const legacy='GAP:bile_duct:accessory_pancreatic_duct';
const regions=new Map([
 ['GAP:bile_duct:bile_duct',{
  name:'Bile duct',term:'A05.8.02.013',faces:116,
  note:'Descending bile duct and the common outlet. The margins of the ampulla and duodenal opening remain unresolved.'
 }],
 ['GAP:bile_duct:pancreatic_duct',{
  name:'Pancreatic duct',term:'A05.9.01.015',faces:656,
  note:'Main pancreatic duct and tributaries to the biliary junction. This source has no identifiable separate accessory course.'
 }],
 [legacy,{
  name:'Hepatic duct tree',term:'A05.8.01.061',faces:466,
  note:'Combined hepatic branches and gallbladder junction. This surface does not isolate the common hepatic or cystic duct.'
 }]
]);

export function biliaryMetadata(sex,id){
 const region=regions.get(id);
 if(sex!=='female'||!region)return;
 return {
  name:region.name,conceptId:id===legacy?hepatic:id,
  sectionSolid:false,reviewStatus:'provisional-biliary-surface',
  coverageLimitation:region.note+' Only the outer surface is represented. Regional boundaries and tissue contacts remain provisional.'
 };
}

export function bakeBiliaryConcepts(atlas){
 if(atlas.sex!=='female')return;
 for(const [id,region] of regions){
  const part=atlas.parts.find(p=>p.id===id);
  const metadata=biliaryMetadata(atlas.sex,id);
  assert.equal(part.indexCount,region.faces*3,id);
  assert.equal(part.conceptId,metadata.conceptId,id);
  const matches=atlas.concepts.filter(c=>c.id===id||c.id===part.conceptId);
  assert.equal(matches.length,1,id);
  assert.deepEqual(matches[0].elements,[id]);
  Object.assign(matches[0],{
   id:part.conceptId,name:metadata.name,ta98Term:region.term,
   ta98Kind:id===legacy?'parent':'exact',
   ta98Method:'reviewed native biliary surface partition',
   coverageLimitation:metadata.coverageLimitation
  });
 }
}

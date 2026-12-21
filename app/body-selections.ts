import {skullMembers,skullRegions} from './skull-regions';
import {hepaticConnectionRegistry} from './hepatic-connection-controls';
import type {Atlas,Concept} from './anatomy';
import reviewed from './data/body-ta98-selections.json';
import {catalogueTa98TermParts} from './ta98-term-bindings';
import metadata from './data/ta98-metadata.json';

type Selection={name:string;count:number;includes?:string[];concepts?:string[];parts?:string[];note?:string};
const names=metadata.byCode as Record<string,{name:string}>;

// Explicit source memberships for these two packages. A named collection can
// use a whole bone with all its surfaces without accepting individual surface
// partitions as landmarks. Never infer membership from a name or a subtree.
export function withBodySelections(atlas:Atlas):Atlas{
 if(!atlas.sex||atlas.delivery?.sourceAtlasSha256!==reviewed[atlas.sex].source)return atlas;
 const rules:Record<string,Selection>=reviewed[atlas.sex].selections;
 const hidden=new Set(atlas.defaultHidden);
 const available=new Set(atlas.parts.filter(p=>p.system!=='attachments'&&!p.suppressed&&!p.referenceOnly&&!p.defaultHidden&&!hidden.has(p.id)&&p.indexCount>0).map(p=>p.id));
 const existing=new Map(atlas.concepts.map(c=>[c.id,c]));
 const added:Concept[]=[];
 // Duct controls are hidden until selected. The source gate above and
 // the region partition checks distinguish them from hidden donors.
 const ducts=atlas.sex==='male'?hepaticConnectionRegistry(atlas):null;
 if(ducts?.marker.wholePartIds.length===1){
  for(const group of ducts.marker.termGroups){
   const concept=existing.get(group.conceptId);
   if(!concept||existing.has('TA98BODY:'+group.term))continue;
   const note=group.term==='A05.8.01.061'
    ?'Hilar surface and retained lower duct. Branch boundaries and lumen continuity remain provisional.'
    :'Named surface region of the hepatic junction network. Branch boundaries remain provisional.';
   const name=group.term==='A05.8.01.061'?'Common hepatic duct':concept.name;
   added.push({id:'TA98BODY:'+group.term,name,elements:[...group.parts],ta98Term:group.term,
    ta98Kind:'exact',description:note,coverageLimitation:note});
  }
 }
 function add(term:string,name:string,elements:string[],note?:string){
  const id='TA98BODY:'+term;
  if(!names[term]||existing.has(id)||!elements.length||elements.some(e=>!available.has(e))||
   term.endsWith(atlas.sex==='female'?'M':'F'))return;
  const coverageLimitation=note??'Selection of the named source geometry. Tissue boundaries and anatomical fit remain unverified.';
  added.push({id,name,elements,ta98Term:term,ta98Kind:'exact',coverageLimitation,description:coverageLimitation});
 }
 const skull=skullRegions(atlas);
 const limits:Record<string,string>={
  source:'Selected source surface. ',
  reconstruction:'Reconstructed surface. ',
  section:'Boundary traced on this model. ',
  attachment:'Estimated extent from adjacent anatomy. ',
 };
 for(const [code,region] of skull){
  const name=names[code].name;
  const scope=region.whole||region.variant?'':limits[region.method??'']??'Regional limits are provisional. ';
  add(code,name[0].toUpperCase()+name.slice(1)+(region.variant?' (variant)':''),skullMembers(skull,code),scope+region.note);
 }
 if(atlas.sex==='male'&&skull.has('A02.1.07.001')){
  for(const [i,name] of ['Anterior','Middle','Posterior'].entries()){
   const code='A02.1.07.'+String(8+i).padStart(3,'0');
   add(code,name+' ethmoidal cells',['l','r'].map(side=>'ZA:'+name+' cells of ethmoid bone.'+side),
    'Paired native air-cell surfaces. Their drainage paths are unverified.');
  }
 }
 // References are explicit reviewed sets, independent of the hierarchy.
 // A missing member or a cycle invalidates the entire dependent selection.
 const resolved=new Map<string,string[]|undefined>();
 function members(term:string):string[]|undefined{
  if(resolved.has(term))return resolved.get(term);
  resolved.set(term,undefined);
  const rule=rules[term];if(!rule)return;
  const groups=[...(rule.includes??[]).map(members),...(rule.concepts??[]).map(id=>existing.get(id)?.elements)];
  if(groups.some(ids=>!ids?.length))return;
  const elements=[...(rule.parts??[]),...groups.flatMap(ids=>ids??[])];
  if(elements.length!==rule.count||new Set(elements).size!==rule.count)return;
  resolved.set(term,elements);
  return elements;
 }
 for(const [term,rule] of Object.entries(rules)){
  const elements=members(term);
  if(elements)add(term,rule.name,elements,rule.note);
 }
 if(atlas.sex==='male'){
  // Only expose the validated vascular memberships that were previously
  // unreachable. These bindings retain their source and parent checks.
  const bindings=catalogueTa98TermParts(atlas);
  for(const [term,rule] of Object.entries(reviewed.male.vascular)){
   const members=bindings.get(term);if(members?.length!==rule.count)continue;
   const source=atlas.ta98TermBindings?.find(b=>b.term===term);
   const concept=source&&existing.get(source.conceptId);
   add(term,rule.name,members.map(p=>p.id),concept?.coverageLimitation);
  }
 }
 if(!added.length)return atlas;
 // Preserve stable source IDs for saved views. Only the reviewed records
 // in this package get corrected display names and parent assignments.
 const labels=new Map<string,string>(Object.entries(reviewed[atlas.sex].sourceLabels));
 const parts=atlas.parts.map(p=>{
  const name=labels.get(p.conceptId);
  return name?{...p,name}:p;
 });
 // In this male package the remaining members of these historical groups
 // are only the thymus, external anal sphincter or meso-appendix. None
 // defines a whole compartment or a sheet of peritoneum. Retain the
 // actual organs and their identities, including the meso-appendix.
 const stale=/^TA98GROUP:(?:A07\.1\.02\.10[1-4]|A09\.5\.00\.001|A10\.1\.02\.00[26])$/;
 // Seeded subdivisions reuse the host surface. Keep componentElements
 // for inspecting them individually, without drawing both copies on
 // selection of the whole. A subdivision-only source has no substitute.
 const componentOnly=new Set<string>();
 const native=new Set(parts.filter(p=>available.has(p.id)&&!p.surfaceOnly&&p.representationClass!=='surface').map(p=>p.id));
 const concepts=atlas.concepts.filter(c=>atlas.sex!=='male'||!stale.test(c.id)).map(c=>{
  if(atlas.sex==='male'&&c.id.startsWith('ZA:')&&c.componentElements?.length&&
   c.elements.some(id=>native.has(id)&&(id===c.id||id.startsWith(c.id+':')))){
   const elements=c.elements.filter(id=>{
    if(!id.startsWith('DMTA:'+c.id+':')&&!id.startsWith('DMTM:'+c.id+':'))return true;
    componentOnly.add(id);
    return false;
   });
   if(elements.length!==c.elements.length)c={...c,elements};
  }
  // Unqualified names such as “deep part” matched unrelated regions
  // of the leg. Use the source-qualified parent and reviewed identity.
  if(atlas.sex==='male'){
   if(c.id.startsWith('ZA:collection:')&&c.ta98Term&&/^A04\.7\.01\.00[234]$/.test(c.ta98Term)){
    const selection=added.find(a=>a.ta98Term===c.ta98Term);
    if(selection)return {...c,elements:selection.elements};
   }
   if(c.id==='TA98MASSETER:A04.1.04.003'||c.id==='TA98MASSETER:A04.1.04.004'){
    const superficial=c.id.endsWith('.003');
    return {...c,name:(superficial?'Superficial':'Deep')+' part of masseter',
     ta98Term:superficial?'A04.1.04.003':'A04.1.04.004',ta98Kind:'exact' as const};
   }
   if(c.id==='TA98URETER:A08.2.01.002')
    return {...c,name:'Abdominal part of ureter',ta98Term:'A08.2.01.002',ta98Kind:'exact' as const};
   if(c.id==='TA98DUODENUM:A05.6.02.005'||c.id==='TA98DUODENUM:A05.6.02.008')
    return {...c,name:(c.id.endsWith('.005')?'Descending':'Ascending')+' part of duodenum',
     ta98Term:c.id.slice(c.id.lastIndexOf(':')+1),ta98Kind:'parent' as const};
  }
  // Whole-body source collections cannot identify lower-limb structures.
  if(c.id==='ZA:collection:Muscles'&&c.ta98Term==='A04.7.02.001')
   return {...c,ta98Term:'A04.0.00.000',ta98Kind:'parent' as const};
  if(c.id==='ZA:collection:Fascia'&&c.ta98Term==='A04.7.03.001')
   return {...c,ta98Term:'A04.0.00.031',ta98Kind:'parent' as const};
  const name=labels.get(c.id);
  if(!name)return c;
  if(c.ta98Term==='A03.2.02.003'&&c.id.startsWith('LOCAL:female:cervical_disc_c1_'))
   return {...c,name,ta98Term:'A03.2.05.001',ta98Kind:'parent' as const,
    coverageLimitation:'Unverified source surface in the lateral C1–C2 region.'};
  return {...c,name};
 });
 // The old skull seeds include misplaced landmarks and intersecting
 // extruded caps. Preserve IDs and source records for audit, but never
 // present them as anatomy or silently substitute a whole bone.
 const indexed=componentOnly.size?parts.map(p=>{
  if(!componentOnly.has(p.id))return p;
  if(p.id.startsWith('DMTA:ZA:Ethmoid bone:')||p.id.startsWith('DMTA:ZA:Mandible:')){
   return {...p,componentOnly:true,suppressed:true,
    coverageLimitation:'Retired seed partition. Landmark placement and cap geometry failed review.'};
  }
  return {...p,componentOnly:true};
 }):parts;
 return {...atlas,parts:indexed,concepts:[...concepts,...added]};
}

export function bodySelection(atlas:Atlas,term:string){
 if(atlas.sex==='male'&&/^DMTA:ZA:(?:Ethmoid bone:A02\.1\.07|Mandible:A02\.1\.15)\.\d{3}$/.test(term)){
  term=term.slice(term.lastIndexOf(':')+1);
 }
 const code=/^(?:TA98:)?(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/i.exec(term)?.[1].toUpperCase();
 if(code)return atlas.concepts.find(c=>c.id==='TA98BODY:'+code&&c.ta98Term===code&&c.ta98Kind==='exact');
}

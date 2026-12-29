import {infraglotticParts,registeredInfraglottis} from './laryngeal-relations';
import {permanentTeeth} from './permanent-teeth';
import {tongueRegistry,tongueTermParts} from './tongue-controls';
import {liverTermParts} from './liver-controls';
import {liverSurfaceTermParts} from './liver-surface-features';
import {liverCompletionRegistry,liverCompletionTermParts} from './liver-completion-controls';
import authority from './data/ta98-parents.json';
import {bodyTermParts} from './body-ta98';
import {skullMembers,skullRegions} from './skull-regions';
import {hepaticConnectionRegistry} from './hepatic-connection-controls';
import type {Atlas,Concept} from './anatomy';
import reviewed from './data/body-ta98-selections.json';
import {catalogueTa98TermParts} from './ta98-term-bindings';
import metadata from './data/ta98-metadata.json';

type Selection={name:string;count:number;withRepeats?:number;includes?:string[];concepts?:string[];parts?:string[];note?:string};
const names=metadata.byCode as Record<string,{name:string}>;

// These three published IDs also identify the complete selections in MCP.
const maleDigestiveIds:Record<string,string>={
 'A05.5.01.001':'ZA:Stomach',
 'A05.9.01.015':'ZA:Pancreatic duct',
 'A05.9.01.017':'ZA:Accessory pancreatic duct',
};

// Explicit source memberships for these two packages. A named collection can
// use a whole bone with all its surfaces without accepting individual surface
// partitions as landmarks. Never infer membership from a name or a subtree.
export function withBodySelections(atlas:Atlas):Atlas{
 if(!atlas.sex||atlas.delivery?.sourceAtlasSha256!==reviewed[atlas.sex].source)return atlas;
 // The tongue marker and physical part both carry the lingual identity.
 // Only this concept inherited the general A04 aponeurosis code. Keep
 // that general selection separate while restoring the validated marker.
 if(atlas.sex==='male'){
  const id='TA98TONGUE:male:aponeurosis';
  const c=atlas.concepts.find(q=>q.id===id);
  if(c?.ta98Term==='A04.0.00.047'&&c.ta98Kind==='exact'&&c.elements.length===1&&c.elements[0]===id&&
     atlas.parts.some(q=>q.id===id&&q.ta98Term==='A05.1.04.025')){
   const corrected={...atlas,concepts:atlas.concepts.map(q=>q===c?{...q,ta98Term:'A05.1.04.025',name:'Lingual aponeurosis'}:q)};
   if(tongueRegistry(corrected))atlas=corrected;
  }
 }
 if(!atlas.sex)return atlas;
 let rules:Record<string,Selection>=reviewed[atlas.sex].selections;
 const hidden=new Set(atlas.defaultHidden);
 const available=new Set(atlas.parts.filter(p=>p.system!=='attachments'&&!p.suppressed&&!p.referenceOnly&&!p.defaultHidden&&!hidden.has(p.id)&&p.indexCount>0).map(p=>p.id));
 // Previously delivered banks lack the registered cuneiforms. Keep
 // the smaller original larynx selections available on those packages.
 if(atlas.sex==='male'&&(!available.has('FJ2773')||!available.has('FJ2795'))){
  const frame=rules['A06.2.02.001'];
  rules={...rules,'A06.2.02.001':{...frame,count:18,parts:frame.parts?.filter(id=>id!=='FJ2773'&&id!=='FJ2795'),
   note:'Laryngeal framework without the unregistered cuneiforms. Joint spaces are excluded.'},
   'A06.2.01.001':{...rules['A06.2.01.001'],count:21},
   'A06.0.00.000':{...rules['A06.0.00.000'],count:rules['A06.0.00.000'].count-2}};
 }
 if(registeredInfraglottis(atlas,available)){
  const {lining,membrane,vocal}=infraglotticParts;
  const larynx=rules['A06.2.01.001'],respiratory=rules['A06.0.00.000'];
  const note='Reconstructed bilateral surfaces. Attachment contours, thickness and the upper ligament border remain provisional.';
  rules={...rules,
   'A06.2.09.025':{name:'Vocal ligament',count:2,parts:vocal,note},
   'A06.2.09.024':{name:'Conus elasticus',count:4,parts:membrane,includes:['A06.2.09.025'],note},
   'A06.2.09.021':{name:'Fibro-elastic membrane of larynx',count:6,parts:rules['A06.2.09.021'].parts,includes:['A06.2.09.024'],note},
   'A06.2.01.001':{...larynx,count:larynx.count+5,parts:[...(larynx.parts??[]),lining],
    note:atlas.parts.some(p=>p.id===lining&&p.laryngealInlet)
     ? 'Framework, epiglottis, membranes, ligaments and lining from the trachea to the inlet. Fold shapes and attachment contours are provisional.'
     : 'Framework, epiglottis, membranes, ligaments and infraglottic lining. The opening and attachments are provisional. The upper lining remains incomplete.'},
   'A06.0.00.000':{...respiratory,count:respiratory.count+5}
  };
 }
 // Only the bilateral bank supplies this reconstruction. Older atlases
 // still have just the right side and retain their original description.
 const pharynxIds=['ZA:Nasopharynx','ZA:Oropharynx','ZA:Laryngopharynx'];
 const pharynxNote=atlas.sex==='male'&&pharynxIds.every(id=>available.has(id)&&
  atlas.parts.some(p=>p.id===id&&p.sectionSolid===false&&p.bounds[0][0]<-.01&&p.bounds[1][0]>.01&&
   p.coverageLimitation?.includes('Left side reconstructed')))
  ?'The left side was reconstructed from the right. The lining is an open surface. Its fit with nearby tissues remains provisional.':undefined;
 const outletId=atlas.sex==='male'?pharynxIds[2]:'GAP:pharynx:laryngopharynx';
 const outlet=atlas.parts.find(p=>p.id===outletId)?.coverageLimitation;
 const junctionNote=outlet?.includes('joins the oesophagus')?
  (atlas.sex==='male'?'The left side was reconstructed from the right. ':'')+
  'The lower pharynx joins the oesophagus behind the cricoid cartilage. The outlet shape and contacts with nearby tissues remain provisional.':undefined;
 const existing=new Map(atlas.concepts.map(c=>[c.id,c]));
 const added:Concept[]=[];
 // Duct controls are hidden until selected. The source gate above and
 // the region partition checks distinguish them from hidden donors.
 const ducts=atlas.sex==='male'?hepaticConnectionRegistry(atlas):null;
 const liver=atlas.sex==='male'?liverCompletionRegistry(atlas):null;
 const hiddenControls=new Set([...(liver?.partIds??[]),...(ducts?.marker.regionPartIds??[])]);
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
  if(!names[term]||existing.has(id)||!elements.length||elements.some(e=>!available.has(e)&&!(term.startsWith('A05.')&&hiddenControls.has(e)))||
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
 const bindings=atlas.sex==='male'?catalogueTa98TermParts(atlas):undefined;
 const registered=bodyTermParts(atlas);
 rules={...rules};
 // The old female source mixed hepatic segments into an accessory
 // pancreatic label. Only the repartitioned source has this context.
 const hepaticTree=existing.get('BILIARY:female:hepatic-tree');
 if(atlas.sex==='female'&&hepaticTree?.ta98Kind==='parent'&&hepaticTree.ta98Term==='A05.8.01.061'){
  const root=rules['A05.0.00.000'];
  rules['A05.0.00.000']={...root,includes:root.includes?.filter(code=>code!=='A05.9.01.017'),
   concepts:[...(root.concepts??[]),hepaticTree.id]};
 }
 // Keep named tissue, shared carriers and optional liver views tied to
 // their validated assemblies. A malformed marker supplies no fallback.
 if(bindings){
  for(const group of added)if(group.ta98Term?.startsWith('A05.8.01.'))
   rules[group.ta98Term]={name:group.name,count:group.elements.length,parts:group.elements};
  const digestive=new Map([...tongueTermParts(atlas),...liverTermParts(atlas),
   ...liverSurfaceTermParts(atlas),...liverCompletionTermParts(atlas),...bindings]);
  for(const [term,pieces] of digestive){
   if(!term.startsWith('A05.')||!names[term])continue;
   const short=names[term].name;
   const organ=term.startsWith('A05.1.')?'tongue':term.startsWith('A05.8.')?'liver':'';
   const name=short[0].toUpperCase()+short.slice(1)+(organ&&!short.includes(organ)?' ('+organ+')':'');
   const note=term.startsWith('A05.1.')
    ?'Registered tongue tissue or a feature on its carrier. The transverse and vertical fibres share one envelope.'
    :pieces.some(p=>p.id.startsWith('TA98LIVER:micro:'))
    ?'Illustrative microscopic reference. Use the separate liver unit to inspect the detail.'
    :'Registered anatomy or reference on the shared liver surface. Regional boundaries and interfaces remain provisional.';
   rules[term]={name,count:pieces.length,parts:pieces.map(p=>p.id),note};
  }
 }
 for(const [term,source] of Object.entries(reviewed[atlas.sex].alimentary)){
  const parts=typeof source==='number'?registered.get(term)?.map(p=>p.id):source;
  if(!parts?.length||(typeof source==='number'&&parts.length!==source)||!names[term])continue;
  if(term.startsWith('A05.')||term.startsWith('A04.')){
   const short=names[term].name,parent=names[(authority.parents as Record<string,string>)[term]]?.name;
   const name=short[0].toUpperCase()+short.slice(1)+(parent&&parent!==short&&!short.includes(parent)?' ('+parent+')':'');
   const note=term.startsWith('A04.')
    ?'Available named sources. Regional boundaries and attachment contours remain provisional.'
    :atlas.sex==='male'&&/^A05[.]6[.]02[.]00[2578]$/.test(term)
    ?'Uses the shared duodenal wall. The named subdivision is not a separate tissue shell.'
    :'Available alimentary sources. Exact margins, wall layers and lumen continuity are only partially represented.';
   rules[term]={name,count:parts.length,parts,note};
   continue;
  }
 }
 const resolved=new Map<string,string[]|undefined>();
 function members(term:string):string[]|undefined{
  if(resolved.has(term))return resolved.get(term);
  resolved.set(term,undefined);
  const rule=rules[term];if(!rule)return;
  const groups=[...(rule.includes??[]).map(members),...(rule.concepts??[]).map(id=>existing.get(id)?.elements)];
  if(groups.some(ids=>!ids?.length))return;
  const elements=[...(rule.parts??[]),...groups.flatMap(ids=>ids??[])];
  // Several pathways and accessory structures share carriers. Verify the
  // input count as well as the distinct count before using it once.
  if(elements.length!==(rule.withRepeats??rule.count))return;
  const unique=new Set(elements);if(unique.size!==rule.count)return;
  const result=rule.withRepeats?[...unique]:elements;
  resolved.set(term,result);
  return result;
 }
 for(const [term,rule] of Object.entries(rules)){
  if(atlas.sex==='male'&&(maleDigestiveIds[term]||term.startsWith('A05.8.01.')&&ducts?.marker.termGroups.some(g=>g.term===term)))continue;
  const elements=members(term);
  if(elements){
   const pharynx=pharynxNote&&elements.every(id=>pharynxIds.includes(id));
   const junction=junctionNote&&elements.includes(outletId)&&(term==='A05.3.01.001'||term==='A05.3.01.023');
   add(term,rule.name,elements,junction?junctionNote:pharynx?pharynxNote:rule.note);
  }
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
 const dental=permanentTeeth(atlas.sex,existing,added);
 const parts=atlas.parts.map(p=>{
  const toothPart=dental.parts.get(p.id);
  if(toothPart&&dental.teeth.get(p.conceptId)?.elements.includes(p.id))return {...p,name:toothPart};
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
 const colon=atlas.sex==='female'?added.find(a=>a.ta98Term==='A05.7.03.001'):undefined;
 const smallBowel=atlas.sex==='male'?added.find(a=>a.ta98Term==='A05.6.01.001'):undefined;
 const systemGroups=new Map(added.map(c=>[c.ta98Term,c]));
 const concepts=atlas.concepts.filter(c=>atlas.sex!=='male'||!stale.test(c.id)).map(c=>{
  const tooth=dental.teeth.get(c.id);
  if(tooth)return tooth;
  // Legacy groups mixed jaw bone or arterial controls into the tract.
  // Keep the original stand-alone surfaces addressable for inspection.
  if(junctionNote&&c.id===outletId)
   return {...c,description:junctionNote,coverageLimitation:junctionNote};
  if(atlas.sex==='male'){
   if(c.id==='TA98DUODENUM:A05.6.02.005'||c.id==='TA98DUODENUM:A05.6.02.008')
    return {...c,name:(c.id.endsWith('.005')?'Descending':'Ascending')+' part of duodenum',
     ta98Term:c.id.slice(c.id.lastIndexOf(':')+1),ta98Kind:'parent' as const};
   if(pharynxNote&&pharynxIds.includes(c.id))
    return {...c,description:pharynxNote,coverageLimitation:pharynxNote};
   if(c.id==='LOCAL:male:mouth'||c.id==='LOCAL:male:pharynx')
    return {...c,name:c.name+' (alternate source)',ta98Kind:'parent' as const,
     coverageLimitation:'Alternate source retained for inspection. The TA98 selection uses the registered regional anatomy.'};
   const code=c.id==='ZA:collection:Mouth'?'A05.1.00.001':
    c.id==='ZA:collection:Digestive system'||c.id==='TA98GROUP:A05.0.00.000'?'A05.0.00.000':undefined;
   const group=code&&systemGroups.get(code);
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }else{
   if(c.id==='TA98FEMALE:A05.3.01.003'){
    const group=systemGroups.get('A05.3.01.003');
    if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
   }
   if(c.id==='LOCAL:female:nasopharynx'||c.id==='LOCAL:female:mouth')
    return {...c,name:c.name+' (alternate source)',ta98Kind:'parent' as const,
     coverageLimitation:'Alternate open source retained for inspection. It crosses the reviewed anatomy.'};
   if(c.id==='TAGROUP:A05.2.01.003'&&c.elements.length===1&&c.elements[0]==='LOCAL:female:uvula:1088')
    return {...c,name:'Soft palate (uvula only)',ta98Kind:'parent' as const};
  }
  if(colon&&(c.id==='TA98FEMALE:A05.7.03.001'||c.id==='HRA:VH_F_colon')&&
     c.elements.length===8&&c.elements.every(id=>id.startsWith('LOCAL:female:CAECOWALL:rectum:')))
   return {...c,elements:colon.elements,coverageLimitation:colon.coverageLimitation};
  if(smallBowel&&c.id==='HA:small-intestine'&&c.elements.length===1&&c.elements[0]==='GASTRIC:male:pyloric-connection')
   return {...c,elements:smallBowel.elements,coverageLimitation:smallBowel.coverageLimitation};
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
   if(c.id==='TA98DUODENUM:A05.6.02.005'||c.id==='TA98DUODENUM:A05.6.02.008')
    return {...c,name:(c.id.endsWith('.005')?'Descending':'Ascending')+' part of duodenum',
     ta98Term:c.id.slice(c.id.lastIndexOf(':')+1),ta98Kind:'parent' as const};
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

const bodySelectionsByCatalogue=new WeakMap<Atlas,Map<string,Concept>>();
export function bodySelection(atlas:Atlas,term:string){
 if(atlas.sex==='male'&&/^DMTA:ZA:(?:Ethmoid bone:A02\.1\.07|Mandible:A02\.1\.15)\.\d{3}$/.test(term)){
  term=term.slice(term.lastIndexOf(':')+1);
 }
 const code=/^(?:TA98:)?(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/i.exec(term)?.[1].toUpperCase();
 if(!code)return;
 let index=bodySelectionsByCatalogue.get(atlas);
 if(!index){
  index=new Map();
  for(const c of atlas.concepts){
   const term=c.ta98Term;
   if(!term)continue;
   if(c.ta98Kind==='exact'&&c.id==='TA98BODY:'+term){
    if(index.get(term)?.ta98Kind!=='exact')index.set(term,c);
   }else if(c.ta98Kind==='parent'&&c.id==='TA98CONTEXT:'+term&&!index.has(term))index.set(term,c);
  }
  if(atlas.sex==='male'&&atlas.delivery?.sourceAtlasSha256===reviewed.male.source){
   const bindings=catalogueTa98TermParts(atlas);
   for(const [term,id] of Object.entries(maleDigestiveIds)){
    const native=atlas.concepts.find(c=>c.id===id);
    const count=term==='A05.5.01.001'?reviewed.male.alimentary['A05.5.01.001']:1;
    const parts=count===1?bindings.get(term):bodyTermParts(atlas).get(term);
    if(!native||native.elements.length!==count||parts?.length!==count)continue;
    if(!parts.every(p=>native.elements.includes(p.id)))continue;
    if(count!==1&&!parts.every(p=>p.id.startsWith('GASTRIC:male:')))continue;
    index.set(term,native);
   }
  }
  bodySelectionsByCatalogue.set(atlas,index);
 }
 return index.get(code);
}

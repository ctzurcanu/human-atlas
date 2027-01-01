import {infraglotticParts,registeredInfraglottis} from './laryngeal-relations';
import {renalWallRegistry} from './renal-wall';
import {cricoidPartitionTermParts} from './cricoid-partition';
import {permanentTeeth} from './permanent-teeth';
import {tongueRegistry,tongueTermParts} from './tongue-controls';
import {liverTermParts} from './liver-controls';
import {liverSurfaceTermParts} from './liver-surface-features';
import {liverCompletionRegistry,liverCompletionTermParts} from './liver-completion-controls';
import {diaphragmControlRegistry} from './diaphragm-controls';
import authority from './data/ta98-parents.json';
import {bodyTermParts} from './body-ta98';
import {skullMembers,skullRegions} from './skull-regions';
import {hepaticConnectionRegistry} from './hepatic-connection-controls';
import type {Atlas,Concept} from './anatomy';
import reviewed from './data/body-ta98-selections.json';
import {thyroidWallRegistry} from './thyroid-wall';
import {suprarenalWallRegistry} from './suprarenal-wall';
import {urinaryWallRegistry} from './urinary-wall';
import {catalogueTa98TermParts} from './ta98-term-bindings';
import metadata from './data/ta98-metadata.json';

type Selection={name:string;count:number;withRepeats?:number;includes?:string[];concepts?:string[];parts?:string[];note?:string};
const nerveCollections=new Set<string>(Object.values(reviewed.male.nerveCollections));
const names=metadata.byCode as Record<string,{name:string}>;

// These three published IDs also identify the complete selections in MCP.
const maleDigestiveIds:Record<string,string>={
 'A05.5.01.001':'ZA:Stomach',
 'A05.9.01.015':'ZA:Pancreatic duct',
 'A05.9.01.017':'ZA:Accessory pancreatic duct',
};

// These A12 parents offer descendant selections. Preserve the original
// context IDs for saved links alongside the new direct selections.
// Counts are distinct parts in male, female order.
// A zero reserves the code for a direct selection or an empty branch.
const cardiovascularContexts:Record<string,[number,number]>={
 'A12.1.06.001':[3,0],
 'A12.2.02.001':[800,810], 'A12.2.10.001':[426,429],
 'A12.2.03.001':[11,11], 'A12.2.06.015':[98,92],
 'A12.2.07.033':[0,20], 'A12.2.07.047':[4,4], 'A12.2.07.080':[1,1],
 'A12.2.07.088':[0,4], 'A12.2.07.094':[4,4],
 'A12.2.08.004':[0,3], 'A12.2.08.005':[0,3], 'A12.2.08.010':[7,7],
 'A12.2.12.078':[8,8], 'A12.2.12.083':[2,2],
 'A12.2.15.021':[4,2], 'A12.2.16.068':[2,2],
 'A12.3.02.206':[1,1], 'A12.3.02.406':[1,1], 'A12.3.06.108':[0,2],
 'A12.3.12.006':[1,1], 'A12.3.12.008':[3,3],
};

// Show only the represented children for a descendant selection.
// Keep these controls out of the direct geometry index.
function descendantContexts(sex:'male'|'female',added:Concept[]):Concept[]{
 const direct=new Map(added.filter(c=>c.ta98Kind==='exact').map(c=>[c.ta98Term,c.elements]));
 const result:Concept[]=[];
 const context=(term:string,elements:string[],note:string,branch=false)=>{
  const label=names[term]?.name;
  if(!label||(!branch&&direct.has(term)))return;
  result.push({id:'TA98CONTEXT:'+term,name:label+' (available descendants)',elements,
   ta98Term:term,ta98Kind:'parent',description:note,coverageLimitation:note});
 };
 const male=sex==='male';
 const children=(term:string,codes:string[],size:number,note:string)=>{
  const groups=codes.map(code=>direct.get(code));
  if(groups.some(group=>!group?.length))return;
  const ids=[...new Set(groups.flatMap(group=>group??[]))];
  if(ids.length===size)context(term,ids,note);
 };
 if(male){
  children('A08.1.01.026',['A08.1.01.027'],22,'Only the papillae are available. The inner zone has no separate boundary.');
 }else{
  children('A09.2.02.003',['A09.2.02.004'],1,'Only the glans is available. The body has no separate surface.');
  children('A09.5.00.006',['A09.5.00.007'],1,'Only the membranous layer is available.');
  const pouch='Only the represented contents are shown. The pouch has no separate boundary or volume.';
  children('A09.5.02.001',['A09.5.02.002','A09.5.02.003','A09.5.02.004','A09.5.02.005'],8,pouch);
  children('A09.5.03.001',['A09.5.03.002','A09.2.03.006F'],3,pouch);
  children('A09.5.04.001',['A09.5.04.003'],2,'Only the two pudendal canal references are shown. The fossa has no separate surface.');
 }
 children('A10.1.00.000',['A10.1.02.002'],male?4:20,
  'The available peritoneal surfaces provide context. The cavity has no separate volume.');
 if(!male){
  const falciform=['A10.1.02.303'];
  children('A10.1.02.301',falciform,1,'Only the falciform ligament is available among the peritoneal attachments of the liver.');
  children('A10.1.02.302',falciform,1,'The falciform ligament is a child in TA98. The coronary ligament has no separate surface.');
 }
 // Walk the authority once per direct code. Never use donor aliases,
 // context groups or labels as evidence of a represented descendant.
 const parents=authority.parents as Record<string,string>;
 const vascular=new Map<string,Set<string>>();
 for(const [code,parts] of direct){
  if(!code?.startsWith('A12.'))continue;
  for(let term=parents[code];term?.startsWith('A12.');term=parents[term]){
   if(!cardiovascularContexts[term]?.[male?0:1])continue;
   let members=vascular.get(term);
   if(!members)vascular.set(term,members=new Set());
   for(const part of parts)members.add(part);
  }
 }
 for(const [term,parts] of vascular){
  if(parts.size!==cardiovascularContexts[term][male?0:1])continue;
  if(term==='A12.2.02.001'||term==='A12.2.10.001'){
   context(term,[...parts],'Includes all represented branches. Select the aortic course alone using its TA98 code.',true);
  }else if(term==='A12.2.07.080'){
   context(term,[...parts],'Anterior communicating artery only. Use the cerebral arterial circle code for the available ring segments.',true);
  }else context(term,[...parts],'Only represented descendants are shown. The parent has no separate surface.');
 }
 const cardiac=male?['A12.1.07.001','A12.1.07.002']:['A12.1.08.001'];
 const groups=cardiac.map(code=>direct.get(code));
 if(groups.some(g=>!g?.length))return result;
 const heart=[...new Set(groups.flatMap(g=>g??[]))];
 if(male){
  if(groups.some(g=>g?.length!==1)||heart.length!==1||heart[0]!=='BDH:male:human_20_male_cardiovascular_system-right_atrium_ID')return result;
 }else if(heart.length!==3)return result;
 const note=male?'The right atrium is a location reference shared by the two pericardial sinuses. Neither sinus has a separate surface.':
  'Only the three available pericardial surfaces are shown. Their boundaries are incomplete.';
 const limit=' No volume or boundary is available for this space.';
 if(male)context('A07.1.03.001',heart,note+limit);
 for(const code of ['A07.1.02.105','A07.1.02.103','A07.1.02.101'])context(code,heart,note+limit);
 const pleura=direct.get('A07.1.02.001');
 if(pleura?.length===(male?1:12))context('A07.0.00.000',[...pleura,...heart],
  'Includes the reviewed pleural surfaces. '+(male?note:'The three pericardial surfaces have incomplete boundaries.')+limit);
 return result;
}

// Use the corrected catalogue here. The installed bladder and ureter
// controls validate their own carriers, seams and reciprocal interfaces.
function urinarySelections(atlas:Atlas,registered:ReturnType<typeof bodyTermParts>,bound:ReturnType<typeof bodyTermParts>,
 add:(term:string,name:string,elements:string[],note:string)=>void){
 const male=atlas.sex==='male';
 const sources=(code:string)=>bound.get(code)??registered.get(code);
 const select=(code:string,ids:string[]|undefined,count:number,note:string,organ='')=>{
  const label=names[code]?.name;
  if(!label||ids?.length!==count||new Set(ids).size!==count)return;
  const suffix=organ&&!label.includes(organ)?' ('+organ+')':'';
  add(code,label[0].toUpperCase()+label.slice(1)+suffix,ids,note);
 };
 for(const branch of ['03','04'])for(const number of [2,3,4]){
  const term='A08.1.'+branch+'.00'+number;
  select(term,bound.get(term)?.map(p=>p.id),2,
   'Paired intrarenal vessel sources. Their positions, wall thickness and lumen continuity remain provisional.','kidney');
 }
 if(!male){
  for(const [term,count] of Object.entries({'A08.1.01.001':2,'A08.1.01.011':2,'A08.1.01.012':2,
    'A08.2.01.001':2,'A08.3.01.001':1,'A08.4.01.001F':1}))
   select(term,registered.get(term)?.map(p=>p.id),count,
    'Whole source surfaces. Separate wall layers, internal boundaries and tissue fit remain unverified.');
  return;
 }
 const wall=urinaryWallRegistry(atlas);
 if(!wall)return;
 for(const g of wall.marker.termGroups){
  if(!g.term.startsWith('A08.'))continue;
  const note=g.pointReference?'Apex landmark on the registered bladder surface. The selected tissue carries the point.':
   g.openingBoundaries?'The clinical rim is marked on its tissue carrier. The opening has no solid volume.':
   'Registered urinary tissue. Regional boundaries and layer thickness remain provisional.';
  select(g.term,g.partIds,g.partIds.length,note,g.term.startsWith('A08.2.')?'ureter':'bladder');
 }
 const urethra=atlas.concepts.find(c=>c.id==='TA98URETHRA:whole'&&c.ta98Term==='A08.5.01.001M');
 if(urethra?.elements.every(id=>wall.byId.has(id)&&id.startsWith('URETHRA:male:')))
  select('A08.5.01.001M',urethra.elements,9,'Available urethral wall regions. The full course and tissue fit remain provisional.');
 const renal=renalWallRegistry(atlas);
 if(renal?.marker.schema!=='renal-local-layers-v2')return;
 const members=new Set(renal.marker.partIds);
 const kidney=(code:string,ids:string[]|undefined,count:number)=>{
  if(ids?.every(id=>members.has(id)))select(code,ids,count,
   'Registered paired renal tissue. Fine internal boundaries and the collecting system remain provisional.',
   code.startsWith('A08.1.05.')?'renal pelvis':'kidney');
 };
 for(const [term,count] of Object.entries({'A08.1.01.001':48,'A08.1.01.013':2,'A08.1.01.015':2,
   'A08.1.01.020':44,'A08.1.01.027':22,'A08.1.01.029':22,'A08.1.05.009':4,'A08.1.05.010':4,'A08.1.05.011':4}))
  kidney(term,sources(term)?.map(p=>p.id),count);
 const pelvis=renal.assemblies.flatMap(a=>a.definition.sources.filter(s=>s.wholeConceptId.startsWith('ZA:Renal pelvis.')).flatMap(s=>s.partIds));
 kidney('A08.1.05.001',pelvis,12);
}

// TA98 general terms select examples from the reviewed courses. The chapter
// trees also contain structures that are neither arteries nor veins.
function vascularClasses(sex:'male'|'female',members:(code:string)=>string[]|undefined,
 available:Set<string>):Record<string,Selection>{
 const male=sex==='male',out:Record<string,Selection>={};
 const prefix=male?'BDM:male:human_20_male_cardiovascular_system-':'BDF:female:human_20_female_cardiovascular_system-';
 const arterial=members('A12.2.00.001'),venous=members('A12.3.00.001');
 const note=' Selected courses can share geometry. Boundaries and lumen continuity remain provisional.';
 function courses(tree:string[]|undefined,exclude:string[],count:number){
  if(!tree?.every(id=>available.has(id))||exclude.some(id=>!tree.includes(id)))return;
  const skip=new Set(exclude),parts=tree.filter(id=>!skip.has(id));
  if(parts.length===count&&parts.every(id=>id.startsWith(prefix)))return parts;
 }
 const arteries=courses(arterial,[
  prefix+'ligamentum_arteriosum_ID',prefix+'left_medial_umbilical_ligament_ID',prefix+'right_medial_umbilical_ligament_ID',
  ...(male?[]:['BDF:female:human_20_female_nervous_system-left_carotid_body_ID',
   'BDF:female:human_20_female_nervous_system-right_carotid_body_ID'])
 ],male?865:871);
 const sinuses=members('A12.3.05.101');
 const valve=prefix+'vieussens_valve_of_coronary_sinus_ID';
 const veins=sinuses?.length===20?courses(venous,[...sinuses,prefix+'coronary_sinus_ID',valve,
  ...(male?[]:['HRA:VH_F_schlemms_canal_R','HRA:VH_F_schlemms_canal_L'])
 ],male?585:586):undefined;
 if(arteries)out['A12.0.00.003']={name:'Artery',count:arteries.length,parts:arteries,
  note:'Available arterial courses, including branches and arches.'+note};
 if(veins)out['A12.0.00.030']={name:'Vein',count:veins.length,parts:veins,
  note:'Available veins and networks of veins. Sinuses are selected separately.'+note};
 if(arteries&&veins)out['A12.0.00.001']={name:'Blood vessel',count:arteries.length+veins.length,
  includes:['A12.0.00.003','A12.0.00.030'],note:'Represented arteries and veins. Microvasculature is incomplete.'+note};
 // Keep Plexus venosus and Rete venosum separate despite the English synonym.
 function group(code:string,name:string,count:number,terms:string[],scope:string){
  out['A12.0.00.'+code]={name,count,includes:terms.map(t=>'A12.'+t),note:scope+note};
 }
 // The source labelled arch also carries the ascending course up from
 // the coronary origins. Keep the full TA98 branch tree for checkboxes.
 const main=['aortic_arch','thoracic_aorta','abdominal_aorta'];
 const regions=['A12.2.04.001','A12.2.11.001','A12.2.12.001'];
 if(arteries&&regions.every((term,i)=>{
  const ids=members(term),id=prefix+main[i]+'_ID';
  return ids?.length===1&&ids[0]===id&&arteries.includes(id);
 })){
  out['A12.2.10.001']={name:'Descending aorta',count:2,includes:regions.slice(1),
   note:'Thoracic and abdominal courses. The interface at the diaphragm remains provisional.'};
  out['A12.2.02.001']={name:'Aorta',count:3,includes:[regions[0],'A12.2.10.001'],
   note:'The ascending course shares the arch surface. The descending course includes the thoracic and abdominal parts. Lumen continuity remains unverified.'};
 }
 // The hierarchy puts only the anterior communicating artery under the
 // circle. Use the proximal cerebral segments only where independently
 // partitioned. Whole cerebral arteries would include distal territory.
 const circle=['A12.2.07.029','A12.2.06.018',...(male?['A12.2.07.023','A12.2.07.083']:[])];
 if(arteries&&circle.every(code=>members(code)?.every(id=>arteries.includes(id)))){
  out['A12.2.07.080']={name:'Cerebral arterial circle (circle of Willis)',count:male?7:3,includes:circle,
   note:male
    ?'Anterior and paired posterior communicating arteries with both A1 and P1 segments. The segment boundaries are provisional. Folds and open junctions remain.'
    :'Partial circle. Only the anterior and paired posterior communicating arteries are shown. The A1 and P1 segments lack separate surfaces.'};
  // Both general classes use this named example and inherit its limitations.
  const example=out['A12.2.07.080'];
  for(const [code,name] of [['006','Arterial circle'],['007','Vascular circle']]){
   out['A12.0.00.'+code]={name,count:example.count,includes:['A12.2.07.080'],
    note:'Cerebral arterial circle only. '+example.note};
  }
 }
 // A12.1.01.016 is the separate valve at the mouth of the coronary sinus.
 if(available.has(valve)&&members('A12.3.01.001')?.includes(valve)){
  out['A12.0.00.023']={name:'Venous valve',count:1,parts:[valve],
   note:'Valve of Vieussens only, at the junction of the great cardiac vein and coronary sinus. Attachment and leaflet fit remain provisional.'};
 }
 group('004','Nutrient artery',4,['2.16.060','2.16.077'],'Tibial and fibular nutrient arteries only.');
 if(!male)group('008','Cistern',1,['4.01.012'],'Cisterna chyli only.');
 group('010','Vascular plexus',male?18:20,['0.00.011'],'Named venous plexuses only. Arterial networks are selected separately.');
 group('011','Venous plexus (plexus venosus)',male?18:20,[
  '3.04.016','3.05.036','3.05.106','3.05.306','3.07.018','3.09.015','3.10.010','3.10.012',
  ...(male?['3.10.013M']:['3.10.016F','3.10.017F'])
 ],'Available cranial, vertebral, pelvic and pampiniform venous plexuses.');
 group('012','Arterial plexus (rete arteriosum)',2,['2.09.033'],
  'Paired dorsal carpal networks. Smaller connections are incomplete.');
 group('015','Venous plexus (rete venosum)',4,['3.08.023','3.11.011'],'Dorsal venous networks of the hands and feet.');
 group('016','Venous sinus (sinus venosus)',21,['3.05.101','3.01.002'],
  'Dural venous sinuses and coronary sinus in the adult model.');
 // Valva selects complete valve groups. Valvula and cuspis refer to
 // different sets of leaflets although both are translated as cusp.
 out['A12.0.00.020']={name:'Valve',count:male?8:11,
  includes:['A12.1.02.003','A12.1.02.010','A12.1.04.003','A12.1.04.012'],
  note:'Four cardiac valves. The male mitral and tricuspid valves use whole valve surfaces.'};
 out['A12.0.00.021']={name:'Cusp (valvula)',count:6,
  includes:['A12.1.02.011','A12.1.02.012','A12.1.02.013','A12.1.04.013','A12.1.04.014','A12.1.04.015'],
  note:'The three aortic and three pulmonary semilunar cusps. Attachment margins remain provisional.'};
 if(!male)out['A12.0.00.022']={name:'Cusp (cuspis)',count:5,
  includes:['A12.1.02.004','A12.1.02.005','A12.1.02.006','A12.1.04.004','A12.1.04.005'],
  note:'Three tricuspid and two mitral leaflets. Commissural cusps are missing.'};
 group('024','Anastomotic vessel',4,['3.06.010','3.06.012'],'Superior and inferior cerebral anastomotic veins only.');
 group('026','Collateral vessel',8,['2.09.023','2.09.024','2.09.025','2.09.026'],
  'Paired upper limb collateral arteries of the profunda brachii and brachial arteries.');
 group('031','Vena comitans',2,['3.05.011'],'Accompanying veins of the hypoglossal nerves only.');
 // The male emissary parent includes both hypoglossal plexuses, while the
 // female parent supplies only the two sphenoidal veins.
 const sphenoidal=['left','right'].map(side=>prefix+side+'_sphenoidal_emissary_vein_ID');
 if(sphenoidal.every(id=>members('A12.3.05.301')?.includes(id))){
  group('033','Emissary vein',9,['3.05.302','3.05.303','3.05.304','3.05.305'],
   'Parietal, mastoid, condylar, occipital and sphenoidal veins.');
  out['A12.0.00.033'].parts=sphenoidal;
 }
 group('035','Deep vein',89,['3.06.017','3.08.028','3.11.022'],'Represented deep groups of the brain and limbs.');
 group('036','Superficial vein',46,['3.06.002','3.08.014','3.11.002'],'Represented superficial groups of the brain and limbs.');
 return out;
}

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
 // Each system has a reviewed list of direct identities and cardinalities.
 // Use validated source bindings first. Explicit parent placements and
 // unreviewed TAGROUP collections never create new leaf controls.
 const {cardiovascular,lymphoid,nervous,sensory}=reviewed[atlas.sex];
 const vessels=reviewed[atlas.sex].cardiovascularGroups;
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
 // Diaphragm opening controls require the registered rim samples and their
 // finite carriers. Do not promote an arbitrary matching source by count.
 if(atlas.sex==='male')for(const group of diaphragmControlRegistry(atlas)?.marker.termGroups??[]){
  const term=group.term,label=names[term]?.name;
  if(!label)continue;
  const note=group.representation==='boundary-reference'
   ?'Reference on the diaphragm margin. The surrounding tissue provides context. There is no added solid.'
   :'Registered diaphragm tissue. The attachment boundaries remain provisional.';
  rules[term]={name:label[0].toUpperCase()+label.slice(1)+(term==='A04.4.02.001'?'':' (diaphragm)'),count:group.partIds.length,parts:group.partIds,note};
 }
 // Keep a lobe or a lobar bronchus in labels shared between the two sides.
 function respiratory(term:string,parts:string[]){
  const short=term==='A06.2.04.001'?'arytenoid cartilage':term==='A06.1.02.017'?'nasal mucosa':names[term].name;
  const parent=names[(authority.parents as Record<string,string>)[term]]?.name;
  const context=parent&&(/\[S |\[B /.test(short)||/^A06\.(?:2\.08\.00[23]|1\.02\.00[67])$/.test(term))?parent:'';
  const name=short[0].toUpperCase()+short.slice(1)+(context&&!short.includes(context)?' ('+context+')':'');
  const note=term.startsWith('A06.5.')
   ?'Lung segment surface. The boundaries and bronchial territory remain provisional.'
   :term.startsWith('A06.4.')
   ?'Available bronchial surfaces. Branch junctions and airway continuity remain provisional.'
   :term==='A06.3.01.004'?'Only the first tracheal cartilage is represented.'
   :term==='A06.1.02.017'?(atlas.sex==='male'
    ?'Partial nasal lining on the right. The opposite lining and microscopic layers remain missing.'
    :'Fragmented nasal lining. Mucosal zones and microscopic layers remain unresolved.')
   :term==='A06.1.02.007'?'Vomer only. Other bony contributions to the septum remain incomplete.'
   :term==='A06.2.03.004'||term==='A06.2.03.005'
   ?'Surface on the cricoid lamina. Facet boundaries are provisional. No joint space is shown.'
   :'Named respiratory sources. Fine boundaries and contacts with adjacent structures remain provisional.';
  rules[term]={name,count:parts.length,parts,note};
 }
 // Use the validated partition and source bindings, including the male
 // lung segments. Never recover a rejected binding by matching its name.
 if(bindings){
  for(const [term,pieces] of cricoidPartitionTermParts(atlas)??[])respiratory(term,pieces.map(p=>p.id));
  for(const [term,pieces] of bindings)if(term.startsWith('A06.')&&names[term])respiratory(term,pieces.map(p=>p.id));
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
 // Use the registered count for a unique source identity. Pin the exact
 // members when a donor group would include overlays or alternate surfaces.
 const {skeletal,articular,muscular,alimentary,respiratory:airways}=reviewed[atlas.sex];
 for(const [term,source] of Object.entries({...skeletal,...articular,...muscular,...alimentary,...airways})){
  const parts=typeof source==='number'?registered.get(term)?.map(p=>p.id):source;
  if(!parts?.length||(typeof source==='number'&&parts.length!==source)||!names[term])continue;
  if(term.startsWith('A06.')){respiratory(term,parts);continue;}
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
  if(term.startsWith('A03.')){
   const short=names[term].name;
   const region=term.startsWith('A03.5.11.')?'hand':term.startsWith('A03.6.10.')?'foot':
    term.endsWith('.001')?'':names[term.slice(0,-3)+'001']?.name;
   const name=short[0].toUpperCase()+short.slice(1)+(region&&!short.includes(region)?' ('+region+')':'');
   const note=term.startsWith('A03.1.02.')
    ?'Named sutural strip. The contact margins and microscopic structure remain provisional.'
    :term==='A03.3.04.006'&&atlas.sex==='female'
    ?'Ribs I to X only. Ribs XI and XII lack a costotransverse joint.'
    :'Available source structures. Boundaries and attachments remain provisional.';
   rules[term]={name,count:parts.length,parts,note};
   continue;
  }
  const short=names[term].name,group=term.slice(0,-3)+'001';
  const parent=group===term?'':names[group]?.name;
  const region=term.startsWith('A02.4.10.')?'hand':term.startsWith('A02.5.18.')?'foot':parent;
  const name=short[0].toUpperCase()+short.slice(1)+(region&&!short.includes(region)?' ('+region+')':'');
  const note=parts.some(id=>id.startsWith('SKULL:cut:'))||term==='A02.1.03.029'||term==='A02.1.05.016'
   ?'Spatial reference. Boundaries are provisional and do not represent a separate tissue layer.'
   :term==='A02.3.02.005'||term==='A02.3.02.008'
   ?'Paired regions on ribs I to X. Ribs XI and XII lack this feature. Surface margins remain provisional.'
   :term==='A02.3.02.010'||term==='A02.3.02.011'
   ?'Paired rib regions excluding rib XII. The costal groove also excludes rib I. Surface margins remain provisional.'
   :/^A02[.]1[.]07[.]0(?:08|09|10)$/.test(term)
   ?'Available air cell surfaces. Their boundaries and drainage paths remain provisional.'
   :'Available named skeletal surfaces. Regional coverage and exact boundaries remain provisional.';
  rules[term]={name,count:parts.length,parts,note};
 }
 for(const [term,count] of Object.entries({...cardiovascular,...lymphoid,...nervous,...sensory})){
  const parts=bindings?.get(term)??registered.get(term);
  if(parts?.length!==count||!names[term])continue;
  const name=names[term].name;
  const note=term.startsWith('A15.')
   ?'Named sensory structure or surface reference. Layer boundaries, junctions and anatomical fit remain provisional.'
   :term.startsWith('A14.')
   ?'Named nervous system source. Regional boundaries and the continuity of individual nerve courses remain unverified.'
   :term.startsWith('A13.')
   ?'Available lymphoid tissue or nodal group. A surface can contain several nodes. Internal boundaries and drainage territories remain unverified.'
   :term.startsWith('A12.1.')
   ?'Available cardiac surface or landmark carrier. Shared carriers do not establish an independent boundary, layer or opening.'
   :'Registered source course or collection. Tissue interfaces and lumen continuity remain unverified.';
  rules[term]={name:name[0].toUpperCase()+name.slice(1),count,parts:parts.map(p=>p.id),note};
 }
 if(bindings){
  for(const [term,rule] of Object.entries(reviewed.male.vascular)){
   const parts=bindings.get(term);if(parts?.length!==rule.count)continue;
   const source=atlas.ta98TermBindings?.find(b=>b.term===term);
   const concept=source&&existing.get(source.conceptId);
   rules[term]={name:rule.name,count:rule.count,parts:parts.map(p=>p.id),note:concept?.coverageLimitation};
  }
 }
 const resolved=new Map<string,string[]|undefined>();
 function members(term:string):string[]|undefined{
  if(resolved.has(term))return resolved.get(term);
  resolved.set(term,undefined);
  const rule=rules[term];if(!rule)return;
  // Keep the finite tissue controls dependent on their registered assemblies.
  if(bindings){
   if(term.startsWith('A11.3.')&&!thyroidWallRegistry(atlas))return;
   if(term.startsWith('A11.5.')){
    if(!suprarenalWallRegistry(atlas))return;
    if(term!=='A11.5.00.001'){
     const bound=bindings.get(term);
     if(bound?.length!==rule.count||!bound.every(p=>rule.parts?.includes(p.id)))return;
    }
   }
  }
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
 // A branch can share a part with its parent. Count the registered
 // identities and the distinct members separately before exposing a tree.
 for(const [term,expected] of Object.entries(vessels)){
  const children=Object.keys(rules).filter(k=>k.startsWith(term.slice(0,6)));
  if(children.length!==expected.terms)continue;
  const sets=children.map(members);if(sets.some(g=>!g))continue;
  const parts=[...new Set(sets.flatMap(g=>g??[]))];
  if(parts.length!==expected.parts)continue;
  rules[term]={name:term==='A12.2.00.001'?'Arteries':'Veins',count:expected.parts,parts,
   note:'Available vascular tree with associated structures. Named branches can share a source. Lumen continuity remains unverified.'};
 }
 Object.assign(rules,vascularClasses(atlas.sex,members,available));
 for(const [term,rule] of Object.entries(rules)){
  if(atlas.sex==='male'&&(maleDigestiveIds[term]||term.startsWith('A05.8.01.')&&ducts?.marker.termGroups.some(g=>g.term===term)))continue;
  const elements=members(term);
  if(elements){
   const pharynx=pharynxNote&&elements.every(id=>pharynxIds.includes(id));
   const junction=junctionNote&&elements.includes(outletId)&&(term==='A05.3.01.001'||term==='A05.3.01.023');
   add(term,rule.name,elements,junction?junctionNote:pharynx?pharynxNote:rule.note);
  }
 }
 if(!added.length)return atlas;
 // Preserve stable source IDs for saved views. Only the reviewed records
 // in this package get corrected display names and parent assignments.
 const labels=new Map<string,string>(Object.entries(reviewed[atlas.sex].sourceLabels));
 const dental=permanentTeeth(atlas.sex,existing,added);
 // These three alternate surfaces inherited unrelated labels. Resolve
 // legacy IDs to their same-side controls without drawing either pair twice.
 const alternatives=new Map<string,{name:string;ta98Term:string;replacement:string}>();
 if(atlas.sex==='female'){
  const prefix='BDF:female:human_20_female_connective_tissue-';
  function match(stem:string,group:string,oldTerm:string,ta98Term:string,name:string,replacement:string){
   const id=prefix+stem+'_ID',part=atlas.parts.find(p=>p.id===id);
   if(part?.conceptId===id&&part.system==='connective'&&part.ta98Term===oldTerm&&
      part.sourceGroups?.includes(prefix+group+'_ID')&&available.has(replacement))
    alternatives.set(id,{name,ta98Term,replacement});
  }
  match('right_trochlea','ligaments_of_eye','A02.4.04.023','A15.2.07.017',
   'Trochlea of superior oblique (right)','LOCAL:female:r_trochlea:582');
  for(const [side,target] of [['left','l_flexor_retinaculum_foot:1429'],['right','r_flexor_retinaculum_foot:1361']])
   match(side+'_flexor_retinaculum_of_ankle','ligaments_of_'+side+'_foot','A04.6.03.013','A04.7.03.026',
    'Flexor retinaculum of foot ('+side+')','LOCAL:female:'+target);
 }
 // TA98 qualifies the transverse perineal ligament and deep transverse
 // muscle as male. Keep the three female donor references in their region
 // without assigning them a male code or claiming another female muscle.
 const perinealSources=new Set(atlas.sex==='female'?[
  'BDF:female:human_20_female_connective_tissue-transverse_perineal_ligament_ID',
  ...['left','right'].map(side=>'BDF:female:human_20_female_muscular_system-'+side+'_deep_transverse_perineal_muscle_ID')
 ]:[]);
 const sourceNote='Deep perineal source reference. Its precise identity and fit remain unverified.';
 const sheet=added.find(a=>a.ta98Term==='A09.5.00.007');
 // The named hepato-oesophageal sheet was filed under the lesser
 // omentum before its own A10 term was matched. Reuse that exact member.
 const hepatoOesophageal=atlas.sex==='female'?added.find(c=>c.ta98Term==='A10.1.02.103'):undefined;
 // The three named superior diaphragmatic sources were also tagged
 // as pericardial nodes. Their original station names are retained.
 const diaphragmaticNodes=atlas.sex==='female'?added.find(c=>c.ta98Term==='A13.3.02.005'):undefined;
 const nodeLabel=(id:string,term?:string)=>diaphragmaticNodes&&
  (term==='A13.3.02.006'||term==='A13.3.02.010')&&diaphragmaticNodes.elements.includes(id)?labels.get(id):undefined;
 // Qualified digital branches share their short TA98 names across
 // parent nerves. Only the reviewed source IDs move, with an explicit
 // exception for T1 branches placed at the intercostal group level.
 const nerveSources=new Map<string,{from:string;to:string;parent?:boolean}>(Object.entries(reviewed[atlas.sex].nerveSources));
 const nerveAliases=new Map<string,string>(Object.entries(reviewed[atlas.sex].nerveAliases));
 // The female donor calls the tube cartilage a subdivision without
 // a term. TA98 distinguishes the cartilage from the tube and laminae.
 const auditoryCartilage=atlas.sex==='female'?added.find(a=>a.ta98Term==='A15.3.02.079'):undefined;
 const lacrimalGlands=atlas.sex==='female'?added.find(a=>a.ta98Term==='A15.2.07.057'):undefined;
 const medialSource=(id:string)=>lacrimalGlands&&(id==='LOCAL:female:l_lacrimal_gland'||id==='LOCAL:female:r_lacrimal_gland')&&
  existing.get(id)?.ta98Term==='A15.2.07.057'
  ?'Medial lacrimal source, unverified ('+(id.includes(':l_')?'left':'right')+')':undefined;
 const tubeName=(id:string)=>'Cartilage of pharyngotympanic tube ('+(id.includes('_left_')?'left':'right')+')';
 const sensoryIds=new Set(atlas.sex==='female'?added.find(a=>a.ta98Term==='A15.0.00.000')?.elements:[]);
 const sensorySides=new Map<string,string>();
 const sensoryAliases=new Set(['A15.0.00.000','A15.2.00.001','A15.2.01.001','A15.2.04.002','A15.2.07.001',
  'A15.2.07.056','A15.2.07.057','A15.3.00.001','A15.3.01.001','A15.3.02.001']);
 // The two LOCAL duct networks cross the HRA ducts used in the gland.
 // Preserve the original source IDs for inspection outside the TA98 sets.
 const mammaryDucts=atlas.sex==='female'?added.find(c=>c.ta98Term==='A16.0.02.010'):undefined;
 const alternateDuct=(id:string)=>mammaryDucts&&(id==='LOCAL:female:l_lactiferous_duct'||id==='LOCAL:female:r_lactiferous_duct')&&
  existing.get(id)?.ta98Term==='A16.0.02.010'
  ?'Alternate lactiferous duct, LOCAL ('+(id.includes(':l_')?'left':'right')+')':undefined;
 // Ribs XI and XII have no costotransverse articulation. Preserve
 // these four sources as unverified regional ligaments.
 const floatingRib=(id:string,term?:string)=>atlas.sex==='female'&&term==='A03.3.04.006'&&labels.has(id);
 const ribNote='Regional ligament near a floating rib. The attachment sites are unverified.';
 const jointMembers=new Map<string,Set<string>>();
 const orbitalSource=(id:string)=>atlas.sex==='female'&&/^BDF:female:human_20_female_connective_tissue-(?:left|right)_superior_transverse_ligament_ID$/.test(id);
 const orbitalName=(id:string)=>'Superior transverse ligament of orbit ('+(id.includes('-left_')?'left':'right')+')';
 const kneeSource=(id:string)=>atlas.sex==='female'&&/^LOCAL:female:[lr]_transverse_ligament$/.test(id);
 const kneeName=(id:string)=>'Transverse ligament of knee, alternative ('+(id.includes(':l_')?'left':'right')+')';
 const parts=atlas.parts.map(p=>{
  const toothPart=dental.parts.get(p.id);
  if(toothPart&&dental.teeth.get(p.conceptId)?.elements.includes(p.id))return {...p,name:toothPart};
  if(orbitalSource(p.id))return {...p,name:orbitalName(p.id),ta98Term:'A15.2.07.001'};
  if(kneeSource(p.conceptId))return {...p,name:kneeName(p.conceptId)};
  if(floatingRib(p.id,p.ta98Term))return {...p,name:labels.get(p.id)!,ta98Term:'A03.3.00.001',coverageLimitation:ribNote};
  const duct=alternateDuct(p.conceptId);
  if(duct)return {...p,name:duct,coverageLimitation:mammaryDucts?.coverageLimitation};
  // Retain a side alias only when the reviewed set splits completely.
  if(sensoryIds.has(p.id)){
   if(p.bounds[0][0]>0)sensorySides.set(p.id,'left');
   if(p.bounds[1][0]<0)sensorySides.set(p.id,'right');
  }
  const medial=medialSource(p.conceptId);
  if(medial)return {...p,name:medial,coverageLimitation:lacrimalGlands?.coverageLimitation};
  if(auditoryCartilage?.elements.includes(p.id)&&p.id===p.conceptId&&existing.get(p.id)?.ta98Term==='A15.3.02.073'){
   const name=tubeName(p.id);
   return {...p,name,ta98Term:auditoryCartilage.ta98Term,description:name,coverageLimitation:auditoryCartilage.coverageLimitation};
  }
  const nerve=nerveSources.get(p.id);
  if(nerve&&p.conceptId===p.id&&existing.get(p.id)?.ta98Term===nerve.from)
   return {...p,name:labels.get(p.id)??p.name,ta98Term:nerve.to};
  const node=nodeLabel(p.id,p.ta98Term);
  if(node)return {...p,name:node,ta98Term:'A13.3.02.005'};
  if(hepatoOesophageal&&p.id===hepatoOesophageal.elements[0])return {...p,name:hepatoOesophageal.name,
   ta98Term:hepatoOesophageal.ta98Term,description:hepatoOesophageal.description,coverageLimitation:hepatoOesophageal.coverageLimitation};
  if(sheet&&p.id===sheet.elements[0])return {...p,name:sheet.name,description:sheet.description};
  if(perinealSources.has(p.id)&&/^A09\.5\.03\.00[34]M$/.test(p.ta98Term??''))
   return {...p,ta98Term:undefined,description:sourceNote};
  const alt=alternatives.get(p.id);
  if(alt)return {...p,name:alt.name,ta98Term:alt.ta98Term,description:alt.name,
   suppressed:true,replacementParts:[alt.replacement]};
  const name=labels.get(p.conceptId);
  return name?{...p,name}:p;
 });
 // In this male package the remaining members of these historical groups
 // are only the thymus, external anal sphincter or meso-appendix. None
 // defines a whole compartment or a sheet of peritoneum. Retain the
 // actual organs and their identities, including the meso-appendix.
 // A14.1.00.019 previously selected the abdominal linea alba alone.
 // The legacy cranial base was the isolated ethmoid.
 // The legacy orbit group only contained eye tissues, with no bony walls.
 // The former nasal root is the entire pair of nasal bones and their sutures.
 const stale=/^TA98GROUP:(?:A02\.1\.00\.(?:044|067)|A06\.1\.01\.002|A07\.1\.02\.10[1-4]|A09\.5\.00\.001|A10\.1\.02\.00[26]|A14\.(?:1\.00\.019|2\.00\.013))$/;
 // Seeded subdivisions reuse the host surface. Keep componentElements
 // for inspecting them individually, without drawing both copies on
 // selection of the whole. A subdivision-only source has no substitute.
 const componentOnly=new Set<string>();
 const native=new Set(parts.filter(p=>available.has(p.id)&&!p.surfaceOnly&&p.representationClass!=='surface').map(p=>p.id));
 // The named source collections mix a peripheral nerve and its branches
 // with muscles they innervate. Keep the source parts under their own terms.
 const neural=new Set(atlas.sex==='male'?parts.filter(p=>p.system==='nervous').map(p=>p.id):[]);
 // The original arm regions include aggregate hand muscles and separate
 // deltoid portions. Replace only this collection's members so a regional
 // selection uses the same whole muscles as the reviewed A04 selection.
 const arm=atlas.sex==='male'?added.find(a=>a.ta98Term==='A04.6.02.001'):undefined;
 const originalArm=new Set(existing.get('ZA:collection:Muscles of upper limb')?.elements);
 const colon=atlas.sex==='female'?added.find(a=>a.ta98Term==='A05.7.03.001'):undefined;
 const smallBowel=atlas.sex==='male'?added.find(a=>a.ta98Term==='A05.6.01.001'):undefined;
 // The two whole pleural envelopes cross the regional sheets. Keep each
 // LOCAL source addressable without adding both versions to one selection.
 const pleura=atlas.sex==='female'?added.find(a=>a.ta98Term==='A07.1.02.001'):undefined;
 const pleuralShells=new Set(['LOCAL:female:l_pleura:1046','LOCAL:female:r_pleura:1045']);
 // Use one donor per gland in the TA98 controls. The original LOCAL
 // concepts and their meshes remain addressable for source inspection.
 const endocrine=added.find(c=>c.ta98Term==='A11.0.00.000');
 const oldPituitary='LOCAL:female:pituitary_gland:64',oldPineal='LOCAL:female:pineal_gland:61';
 const systemGroups=new Map(added.map(c=>[c.ta98Term,c]));
 // Use model coordinates for the mislabeled right psoas fascia. Leave
 // unlabeled midline sources in the unsided collection.
 const muscleSide=new Map<string,string>();
 if(atlas.sex==='female')for(const p of parts){
  const side=p.bounds[0][0]>0?'left':p.bounds[1][0]<0?'right':p.name.match(/\((left|right)\)/i)?.[1].toLowerCase();
  if(side)muscleSide.set(p.id,side);
 }
 // A legacy lumbar alias contained only the longissimus cervicis.
 const concepts=atlas.concepts.filter(c=>atlas.sex==='male'?!stale.test(c.id)&&c.id!=='ZA:collection:Internal capsule':c.id!=='TAGROUP:A06.5.01.004'&&c.id!=='TAGROUP:A03.2.01.009'&&c.id!=='TAGROUP:A04.3.02.012').map(c=>{
  const tooth=dental.teeth.get(c.id);
  if(tooth)return tooth;
  // Legacy groups mixed jaw bone or arterial controls into the tract.
  // Keep the original stand-alone surfaces addressable for inspection.
  if(junctionNote&&c.id===outletId)
   return {...c,description:junctionNote,coverageLimitation:junctionNote};
  if(atlas.sex==='male'){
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
  if(atlas.sex==='male'&&c.id.startsWith('ZA:collection:')&&c.ta98Term?.startsWith('A04.')&&c.ta98Kind==='exact'){
   // The entire head was mistakenly classified as a muscle head.
   if(c.id==='ZA:collection:Head')return {...c,ta98Term:'A01.1.00.001',ta98Kind:'parent' as const};
   const group=systemGroups.get(c.ta98Term);
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  // The two source aliases span all three regions of the spine.
  if(atlas.sex==='female'&&c.ta98Term==='A04.3.02.212'&&/^BDM:muscle:(left|right)_rotatores_thoracis$/.test(c.id))
   return {...c,name:c.name.replace(/ thoracis$/i,''),ta98Term:'A04.3.02.210',ta98Kind:'parent' as const,
    coverageLimitation:'Whole rotatores source. The thoracic portion is not isolated.'};
  if(c.ta98Term?.startsWith('A04.')&&c.id.startsWith('TAGROUP:'+c.ta98Term)){
   const group=systemGroups.get(c.ta98Term);
   if(group){
    const side=c.id.split(':')[2];
    const elements=side?group.elements.filter(id=>muscleSide.get(id)===side):group.elements;
    if(elements.length)return {...c,elements,coverageLimitation:group.coverageLimitation};
   }
  }
  if(orbitalSource(c.id)&&c.ta98Term==='A03.2.01.009')
   return {...c,name:orbitalName(c.id),ta98Term:'A15.2.07.001',ta98Kind:'parent' as const,
    coverageLimitation:'Orbital ligament source. Attachments remain provisional.'};
  if(kneeSource(c.id)&&c.ta98Term==='A03.2.01.009')
   return {...c,name:kneeName(c.id),ta98Term:'A03.6.08.006',ta98Kind:'parent' as const,
    coverageLimitation:'Alternate knee source. The corresponding spinal ligaments are unrepresented.'};
  if(floatingRib(c.id,c.ta98Term))return {...c,name:labels.get(c.id)!,ta98Term:'A03.3.00.001',
   ta98Kind:'parent' as const,coverageLimitation:ribNote};
  // The donated whole-joint aliases also carried the competing sources.
  // Retain sided aliases only for the original side's reviewed members.
  if(c.ta98Term?.startsWith('A03.')&&c.id.startsWith('TAGROUP:'+c.ta98Term)){
   const group=systemGroups.get(c.ta98Term);
   if(group){
    if(c.id==='TAGROUP:'+c.ta98Term)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
    const keep=jointMembers.get(c.ta98Term)??new Set(group.elements);
    jointMembers.set(c.ta98Term,keep);
    const elements=c.elements.filter(id=>keep.has(id));
    if(elements.length)return {...c,elements,coverageLimitation:group.coverageLimitation};
   }
  }
  // The partitioner applied the same landmarks to all twelve ribs.
  // Preserve each patch under its rib without assigning a missing feature.
  if(atlas.sex==='female'&&c.id.startsWith('BONE:LOCAL_female_')&&c.id.includes('_rib_')&&labels.has(c.id)
    &&c.elements.length===1&&c.elements[0]===c.id)
   return {...c,name:labels.get(c.id)!,ta98Term:'A02.3.02.001',ta98Kind:'parent' as const,
    coverageLimitation:'Rib surface only. The original generic landmark label does not apply to this rib.'};
  // The right condyle alias previously included an orbital ligament.
  if(atlas.sex==='female'&&c.ta98Term==='A02.4.04.021'&&c.id.startsWith('TAGROUP:'+c.ta98Term)){
   const group=systemGroups.get(c.ta98Term);
   if(group){
    const side=c.id.endsWith(':right')?'r':c.id.endsWith(':left')?'l':null;
    const elements=side?group.elements.filter(id=>id.startsWith('BONE:LOCAL_female_'+side+'_')):group.elements;
    if(!side||elements.length*2===group.elements.length)return {...c,elements,coverageLimitation:group.coverageLimitation};
   }
  }
  if(auditoryCartilage?.elements.includes(c.id)&&c.ta98Term==='A15.3.02.073'&&c.elements.length===1&&c.elements[0]===c.id){
   const name=tubeName(c.id);
   return {...c,name,ta98Term:auditoryCartilage.ta98Term,ta98Kind:'exact' as const,ta98Method:'reviewed source identity',
    coverageLimitation:auditoryCartilage.coverageLimitation};
  }
  // Keep source objects available for comparison. The old medial
  // gland donors must not reappear in an orbital or lacrimal group.
  const medial=medialSource(c.id);
  if(medial)return {...c,name:medial,ta98Term:'A15.2.07.056',ta98Kind:'parent' as const,
   ta98Method:'unverified lacrimal source',coverageLimitation:lacrimalGlands?.coverageLimitation};
  if(atlas.sex==='female'&&c.ta98Term&&sensoryAliases.has(c.ta98Term)){
   const group=systemGroups.get(c.ta98Term);
   const alias='TAGROUP:'+c.ta98Term;
   if(group&&(c.id===alias||c.id==='TA98FEMALE:A15.2.07.057'||c.id==='TA98FEMALE:A15.2.04.002'))
    return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
   if(group&&(c.id===alias+':left'||c.id===alias+':right')){
    const side=c.id.slice(alias.length+1);
    const elements=group.elements.filter(id=>sensorySides.get(id)===side);
    if(elements.length*2===group.elements.length)return {...c,elements,coverageLimitation:group.coverageLimitation};
   }
  }
  if(c.id==='ZA:collection:Sense organs'||c.id==='ZA:collection:Accessory visual structures'){
   const group=systemGroups.get(c.id==='ZA:collection:Sense organs'?'A15.0.00.000':'A15.2.07.001');
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  if(c.id==='ZA:collection:Hairs'||c.id==='ZA:collection:Nail'){
   const group=systemGroups.get(c.id==='ZA:collection:Hairs'?'A16.0.00.014':'A16.0.01.001');
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  if(atlas.sex==='female'&&c.ta98Term?.startsWith('A16.')){
   const duct=alternateDuct(c.id);
   if(duct)return {...c,name:duct,ta98Method:'alternate source',coverageLimitation:mammaryDucts?.coverageLimitation};
   const group=systemGroups.get(c.ta98Term),alias='TAGROUP:'+c.ta98Term;
   if(group&&(c.id===alias||c.id==='TA98FEMALE:'+c.ta98Term||c.id==='LOCAL:female:skin'))
    return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
   if(group&&(c.id===alias+':left'||c.id===alias+':right')){
    // Paired sources use three conventions. Exclude midline structures.
    const side=c.id.slice(alias.length+1),letter=side[0];
    const elements=group.elements.filter(id=>id.startsWith('LOCAL:female:'+letter+'_')||
     id.endsWith('_'+letter.toUpperCase())||id.includes('_'+side+'_abdominal_subcutaneous_tissue_'));
    if(elements.length)return {...c,elements,coverageLimitation:group.coverageLimitation};
   }
  }
  if(c.id==='TA98GROUP:A01.1.00.006'){
   const face=systemGroups.get('A01.1.00.006');
   if(face)return {...c,elements:face.elements,coverageLimitation:face.coverageLimitation};
  }
  const nerve=nerveSources.get(c.id);
  if(nerve&&c.ta98Term===nerve.from&&c.elements.length===1&&c.elements[0]===c.id)
   return {...c,name:labels.get(c.id)??c.name,ta98Term:nerve.to,ta98Kind:nerve.parent?'parent' as const:'exact' as const,
    ta98Method:nerve.parent?'reviewed parent-placement':'reviewed source identity'};
  const alias=nerveAliases.get(c.id)??(c.id==='TAGROUP:'+c.ta98Term&&c.ta98Term?.startsWith('A14.')?c.ta98Term:undefined);
  if(alias){
   const group=systemGroups.get(alias);
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  const node=nodeLabel(c.id,c.ta98Term);
  if(node)return {...c,name:node,ta98Term:'A13.3.02.005',ta98Kind:'parent' as const,
   ta98Method:'reviewed parent-placement',coverageLimitation:diaphragmaticNodes?.coverageLimitation};
  // Keep the old collection IDs. Use the same female pharyngeal
  // tonsil as A05 throughout the ring, secondary organs and root.
  if((atlas.sex==='male'&&c.id==='ZA:collection:Lymphoid system')||
     atlas.sex==='female'&&c.id==='TAGROUP:'+c.ta98Term&&c.ta98Term?.startsWith('A13.')){
   const group=systemGroups.get(atlas.sex==='male'?'A13.0.00.000':c.ta98Term);
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  // The old male cardiovascular collections resolve to three liver
  // fragments after donor retirement. Keep the original collection IDs.
  if(atlas.sex==='male'&&(c.id==='FMA7161'||c.id==='TA98GROUP:A12.0.00.000')){
   const group=systemGroups.get('A12.0.00.000');
   if(group)return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  if(atlas.sex==='female'&&c.id==='TAGROUP:'+c.ta98Term&&c.ta98Term?.startsWith('A12.')){
   const group=systemGroups.get(c.ta98Term);
   if(group&&['A12.0.00.000','A12.2.00.001','A12.3.00.001','A12.2.01.102','A12.2.01.203',
    'A12.2.07.001','A12.2.12.002','A12.3.05.101'].includes(c.ta98Term))
    return {...c,elements:group.elements,coverageLimitation:group.coverageLimitation};
  }
  if(endocrine&&atlas.sex==='male'&&c.id==='ZA:collection:Endocrine glands'&&
   c.elements.length===20&&c.elements.every(id=>endocrine.elements.includes(id)))
   return {...c,elements:endocrine.elements,coverageLimitation:endocrine.coverageLimitation};
  if(endocrine&&atlas.sex==='female'){
   if(c.id==='TAGROUP:A11.0.00.000'&&c.elements.length===16&&
    [...endocrine.elements,oldPituitary,oldPineal].every(id=>c.elements.includes(id)))
    return {...c,elements:endocrine.elements,coverageLimitation:endocrine.coverageLimitation};
   if(c.elements.length===1&&((c.id==='TA98FEMALE:A11.1.00.001'&&c.elements[0]===oldPituitary)||
      (c.id==='TA98FEMALE:A11.2.00.001'&&c.elements[0]===oldPineal))){
    const gland=added.find(a=>a.ta98Term===c.ta98Term);
    if(gland)return {...c,elements:gland.elements,coverageLimitation:gland.coverageLimitation};
   }
  }
  if(hepatoOesophageal&&c.id===hepatoOesophageal.elements[0]&&c.ta98Term==='A10.1.02.101')
   return {...c,name:hepatoOesophageal.name,ta98Term:hepatoOesophageal.ta98Term,ta98Kind:'exact' as const,
    ta98Method:'reviewed source identity',description:hepatoOesophageal.description,coverageLimitation:hepatoOesophageal.coverageLimitation};
  if(atlas.sex==='female'&&c.id==='TAGROUP:A10.1.00.000'&&c.ta98Term==='A10.1.00.000')
   return {...c,name:'Peritoneal structures of the abdominopelvic cavity',ta98Kind:'parent' as const,
    coverageLimitation:'Available peritoneal structures only. The cavity has no independent volume.'};
  if(sheet&&c.id===sheet.elements[0])return {...c,name:sheet.name,description:sheet.description,coverageLimitation:sheet.coverageLimitation};
  if(perinealSources.has(c.id)&&/^A09\.5\.03\.00[34]M$/.test(c.ta98Term??''))
   return {...c,ta98Term:'A09.5.03.001',ta98Kind:'parent' as const,description:sourceNote,coverageLimitation:sourceNote};
  if(sheet&&(c.id==='TAGROUP:A09.0.00.000'||c.id==='TA98FEMALE:A09.1.03.001')){
   const selection=added.find(a=>a.ta98Term===c.ta98Term);
   if(selection&&c.elements.every(id=>selection.elements.includes(id)))
    return {...c,elements:selection.elements,coverageLimitation:selection.coverageLimitation};
  }
  if(pleura&&c.id==='TA98FEMALE:A07.1.02.001'&&c.elements.length===2&&c.elements.every(id=>pleuralShells.has(id)))
   return {...c,elements:pleura.elements,coverageLimitation:pleura.coverageLimitation};
  if(pleura&&/^TAGROUP:A07\.0\.00\.000(?::left|:right)?$/.test(c.id)&&c.elements.some(id=>pleuralShells.has(id))){
   const elements=c.elements.filter(id=>!pleuralShells.has(id));
   // A partial or older package must keep its available whole side.
   const expected=c.id==='TAGROUP:A07.0.00.000'?12:6;
   if(pleura.elements.filter(id=>elements.includes(id)).length===expected)
    return {...c,elements,coverageLimitation:'Available thoracic membranes only. No separate cavity volume is represented.'};
  }
  // Keep saved collection IDs while naming the ligaments they actually contain.
  if(atlas.sex==='male'&&c.id==='ZA:collection:Thyrohyoid membrane'&&c.elements.length===3&&
     c.elements.every(id=>id.includes('thyrohyoid ligament')))
   return {...c,name:'Median and lateral thyrohyoid ligaments',ta98Term:'A06.2.02.013',ta98Kind:'parent' as const};
  if(atlas.sex==='female'&&c.id==='TAGROUP:A06.2.09.022'&&c.elements.length===2&&
     c.elements.every(id=>id.endsWith('_vestibular_ligament_ID')))
   return {...c,name:'Vestibular ligaments',ta98Term:'A06.2.09.023'};
  if(atlas.sex==='female'&&c.id==='GAP:group:lung:left'&&c.ta98Term==='A06.5.01.004')
   return {...c,ta98Term:'A06.5.01.003'};
  // Preserve the registered source for inspection. It extends over 90 mm
  // beyond the carina and cannot identify the trachealis muscle.
  if(atlas.sex==='female'&&c.id==='GAP:bd:trachealis'&&c.ta98Term==='A06.3.01.005')
   return {...c,name:labels.get(c.id)??c.name,ta98Term:'A06.0.00.000',ta98Kind:'parent' as const,
    coverageLimitation:'Unverified airway surface extending into the thorax below the tracheal bifurcation.'};
  // Two old whole-colon aliases contain only the eight rectal coats.
  if(colon&&(c.id==='TA98FEMALE:A05.7.03.001'||c.id==='HRA:VH_F_colon')&&
     c.elements.length===8&&c.elements.every(id=>id.startsWith('LOCAL:female:CAECOWALL:rectum:')))
   return {...c,elements:colon.elements,coverageLimitation:colon.coverageLimitation};
  if(smallBowel&&c.id==='HA:small-intestine'&&c.elements.length===1&&c.elements[0]==='GASTRIC:male:pyloric-connection')
   return {...c,elements:smallBowel.elements,coverageLimitation:smallBowel.coverageLimitation};
  if(alternatives.size){
   const alt=alternatives.get(c.id);
   if(alt)return {...c,name:alt.name,description:alt.name,ta98Term:alt.ta98Term,
    ta98Kind:'parent' as const,ta98Method:'reviewed parent-placement',elements:[alt.replacement]};
   if(c.elements.some(id=>alternatives.has(id))){
    // No part of the orbital pulley belongs to the skeleton. The ankle
    // controls remain in the corresponding general muscle collections.
    const general=c.ta98Term==='A04.0.00.000';
    const elements=c.elements.flatMap(id=>{
     const old=alternatives.get(id);
     if(!old)return [id];
     return general&&old.ta98Term==='A04.7.03.026'?[old.replacement]:[];
    });
    return {...c,elements:[...new Set(elements)]};
   }
  }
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
   if(arm&&originalArm.size){
    if(c.id==='ZA:collection:Left upper limb'||c.id==='ZA:collection:Right upper limb'){
     const side=c.id==='ZA:collection:Left upper limb'?/\.l(:|$)/:/\.r(:|$)/;
     const other=c.elements.filter(id=>!originalArm.has(id));
     return {...c,elements:[...new Set([...other,...arm.elements.filter(id=>side.test(id))])]};
    }
   }
   // Preserve the bilateral correction for older packages lacking the reviewed group.
   if(c.id==='ZA:collection:Left upper limb'&&!c.elements.includes('ZA:Teres major muscle.l')&&
      available.has('ZA:Teres major muscle.l')&&
      existing.get('ZA:collection:Right upper limb')?.elements.includes('ZA:Teres major muscle.r'))
    return {...c,elements:[...c.elements,'ZA:Teres major muscle.l']};
   if(nerveCollections.has(c.id))return {...c,elements:c.elements.filter(id=>neural.has(id))};
   if(c.id.startsWith('ZA:collection:')&&c.ta98Term&&/^A04\.7\.01\.00[234]$/.test(c.ta98Term)){
    const selection=added.find(a=>a.ta98Term===c.ta98Term);
    if(selection)return {...c,elements:selection.elements};
   }
   if(c.id==='TA98MASSETER:A04.1.04.003'||c.id==='TA98MASSETER:A04.1.04.004'){
    const superficial=c.id.endsWith('.003');
    return {...c,name:(superficial?'Superficial':'Deep')+' part of masseter',
     ta98Term:superficial?'A04.1.04.003':'A04.1.04.004',ta98Kind:'exact' as const};
   }
   // The bladder registry uses the A08 occurrence. The A04 muscle
   // entry still selects the same bilateral pubic attachments.
   if(c.id==='URINARY:male:bladder:A08.3.01.020'&&c.ta98Term==='A04.5.03.014')
    return {...c,ta98Term:'A08.3.01.020',ta98Kind:'exact' as const};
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
 // The source only supplied a right alias, and it selected iliac fascia.
 if(atlas.sex==='female'&&!existing.has('TAGROUP:A04.5.02.008:left')){
  const group=systemGroups.get('A04.5.02.008');
  const elements=group?.elements.filter(id=>muscleSide.get(id)==='left');
  if(group&&elements?.length===1)added.push({...group,id:'TAGROUP:A04.5.02.008:left',name:'Psoas fascia (left)',elements});
 }
 // The two male regional collections are corrected above. Reuse their
 // available members once, after whole-muscle and source replacements.
 if(atlas.sex==='male'){
  for(const [term,name,count] of [['A01.1.00.019','upper limb',809],['A01.1.00.031','lower limb',968]] as const){
   const items=concepts.filter(c=>c.id==='ZA:collection:Left '+name||c.id==='ZA:collection:Right '+name);
   const members=[...new Set(items.flatMap(c=>c.elements).filter(id=>available.has(id)))];
   if(items.length===2&&members.length===count)add(term,name[0].toUpperCase()+name.slice(1),members,
    'Paired regional collection. Includes whole attachments and available soft tissues. Regional limits remain provisional.');
  }
 }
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
 // Reuse the source indices. Only the male wall registries need the
 // corrected pubovesical and ureter identities before registration.
 const urinaryAtlas=atlas.sex==='male'?{...atlas,parts:indexed,concepts:[...concepts,...added]}:atlas;
 urinarySelections(urinaryAtlas,registered,bindings??registered,add);
 const contexts=descendantContexts(atlas.sex,added).filter(c=>!existing.has(c.id));
 return {...atlas,parts:indexed,concepts:[...concepts,...added,...contexts]};
}

const bodySelectionsByCatalogue=new WeakMap<Atlas,Map<string,Concept>>();
export function bodySelection(atlas:Atlas,term:string){
 if(atlas.sex==='male'&&/^DMTA:ZA:(?:Ethmoid bone:A02\.1\.07|Mandible:A02\.1\.15)\.\d{3}$/.test(term)){
  term=term.slice(term.lastIndexOf(':')+1);
 }
 const code=/^(?:TA98:)?(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/i.exec(term)?.[1].toUpperCase();
 // A09 urethral controls are owned by the urinary assembly. Resolve the
 // installed concept and keep its validated wall or rim membership.
 if(code?.startsWith('A09.4.02.')&&atlas.sex==='male'&&atlas.delivery?.sourceAtlasSha256===reviewed.male.source){
  const registry=urinaryWallRegistry(atlas);
  if(!registry)return;
  const group=registry.marker.termGroups.find(g=>g.term===code);
  const id=group?.conceptId??atlas.ta98TermBindings?.find(b=>b.term===code)?.conceptId;
  if(!id||(!group&&!catalogueTa98TermParts(atlas).has(code)))return;
  return atlas.concepts.find(c=>c.id===id&&c.ta98Term===code&&c.ta98Kind==='exact');
 }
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

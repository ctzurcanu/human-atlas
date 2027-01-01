import {transitionAssembly,transitionParts} from './duodenal-transition';
import reviewedSources from './data/body-ta98-selections.json';
import {bodyTermParts} from './body-ta98';
import {liverCompletionTermParts,liverWholePresentationParts} from './liver-completion-controls';
import {eyePresentationParts} from './eye-membership';
import {SYSTEMS,type Atlas,type Part,type SystemId} from './anatomy';
import {taHierarchyForConcept} from './anatomical-terminology';
import {anatomicalInnervationNames} from './anatomical-relations';
import {createDepthOrder} from './depth-sort';
import {gallbladderWholeSource} from './gallbladder-wall';
import {biliaryJunctionInterface} from './biliary-junction';
import {vascularWallIntegrations,vascularCoatKeys,vascularCoatTerms} from './vascular-wall';
import {cricoidPartitionTermParts} from './cricoid-partition';
import {structureLabelName} from './laterality';
import {catalogueTa98TermParts} from './ta98-term-bindings';
import {suprarenalWallRegistry} from './suprarenal-wall';
import {renalWallRegistry} from './renal-wall';
import {urinaryTermParts} from './urinary-wall';
import {diaphragmTermParts} from './diaphragm-controls';
import {liverTermParts} from './liver-controls';
import {cardiacLabeledTermParts} from './cardiac-label-sites';
import {liverSurfaceTermParts} from './liver-surface-features';
import {carotidSurfaceReferenceDescription,carotidSurfaceTermParts} from './carotid-surface-features';
import {liverLandmarkTermParts} from './liver-landmark';
import {hepaticConnectionTermParts} from './hepatic-connection-controls';
import {spinalCordTermParts,spinalCordSegments} from './spinal-cord-controls';
import {tongueTermParts} from './tongue-controls';

export type GuestLink={hierarchy:string;id:string;name:string};
export type GuestNode={id?:string;name:string;synonyms?:string[];description?:string;source?:string;extension?:string;links?:GuestLink[];childIds?:string[];matchFrom?:string;matches?:string[];partIds?:string[];matchBases?:string[];systems?:SystemId[];children?:GuestNode[];unmapped?:boolean};
export type GuestHierarchy={schema:'human-atlas-hierarchy/v1'|'human-atlas-hierarchy/v2';id:string;name:string;source?:string;version?:string;revision?:number;roots?:string[];views?:{id:string;name:string;roots:string[]}[];nodes:GuestNode[]};
export type ResolvedGuestNode={id:string;name:string;synonyms?:string[];description?:string;source?:string;extension?:string;links?:GuestLink[];parts:Part[];directParts:Part[];children:ResolvedGuestNode[];itemCount?:number;showAnatomyLeaves?:boolean};

const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const strings=(value:unknown,max=100):value is string[]=>Array.isArray(value)&&value.length<=max&&value.every(item=>typeof item==='string'&&item.trim().length>0&&item.length<=200);

/** Exact anatomical names, with only the bilateral suffix removed. */
/** Reference sets name anatomy as `REF:Left atrium`, `ZA:collection:Heart` or `LOCAL:male:right_atrium`; the bare name is what a model's parts carry. */
export const guestAnatomyAlias=(term:string)=>{const m=/^(?:REF|ZA):(?:collection:)?(.+)$/.exec(term)??/^LOCAL:(?:male|female):(.+)$/.exec(term);return m?m[1].replace(/_/g,' ').toLocaleLowerCase():'';};
export const guestAnatomyBase=(name:string)=>name.trim().replace(/\s*\((?:left|right)\)\s*$/i,'').trim().toLocaleLowerCase();

/** Treat remote hierarchy files as data: bounded plain text and exact anatomy names. */
export function parseGuestHierarchy(value:unknown):GuestHierarchy{
 if(object(value)&&value.schema==='human-atlas-hierarchy/v2')return parseGraphHierarchy(value);
 if(!object(value)||value.schema!=='human-atlas-hierarchy/v1'||typeof value.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(value.id)||typeof value.name!=='string'||!value.name.trim()||value.name.length>80||!Array.isArray(value.nodes)||value.nodes.length<1||value.nodes.length>100)throw new Error('Invalid hierarchy file.');
 if(value.source!==undefined){if(typeof value.source!=='string'||value.source.length>500)throw new Error('Invalid hierarchy source.');try{if(!['http:','https:'].includes(new URL(value.source).protocol))throw new Error();}catch{throw new Error('Invalid hierarchy source.');}}
 let count=0;
 const parseNode=(input:unknown,depth:number):GuestNode=>{
  if(!object(input)||depth>8||++count>500||typeof input.name!=='string'||!input.name.trim()||input.name.length>160)throw new Error('Invalid hierarchy node.');
  if(input.matches!==undefined&&!strings(input.matches))throw new Error('Invalid anatomy matches.');
  if(input.matchBases!==undefined&&!strings(input.matchBases,2000))throw new Error('Invalid bilateral anatomy matches.');
  if(input.systems!==undefined&&!strings(input.systems,30))throw new Error('Invalid system matches.');
  if(input.children!==undefined&&(!Array.isArray(input.children)||input.children.length>100))throw new Error('Invalid hierarchy children.');
  if(input.unmapped!==undefined&&input.unmapped!==true)throw new Error('Invalid unmapped branch.');
  if(input.unmapped&&(depth!==0||input.matches||input.matchBases||input.systems||input.children))throw new Error('The unmapped branch must be a top-level empty node.');
  return {name:input.name.trim(),...(input.matches?{matches:input.matches as string[]}:{}),...(input.matchBases?{matchBases:input.matchBases as string[]}:{}),...(input.systems?{systems:input.systems as SystemId[]}:{}),...(input.children?{children:(input.children as unknown[]).map(child=>parseNode(child,depth+1))}:{}),...(input.unmapped?{unmapped:true}:{})};
 };
 const nodes=value.nodes.map(node=>parseNode(node,0));
 if(nodes.filter(node=>node.unmapped).length>1)throw new Error('Only one unmapped branch is allowed.');
 return {schema:'human-atlas-hierarchy/v1',id:value.id,name:value.name.trim(),...(value.source?{source:value.source as string}:{}),nodes};
}

// A renal papilla is the apex of its pyramid. Keep the canonical papilla
// selection and parent unchanged. Pair only reciprocal interfaces in the
// same stored kidney. The letters identify source pieces, not TA98 segments.
function renalPyramidGroups(renal:NonNullable<ReturnType<typeof renalWallRegistry>>):ResolvedGuestNode[]{
 const groups:ResolvedGuestNode[]=[];
 for(const {definition,parts} of renal.assemblies){
  const side=definition.side,pairs:ResolvedGuestNode[]=[];
  const tips=new Map(parts.filter(p=>p.tissueWallLayer==='papilla'&&p.ta98Term==='A08.1.01.027').map(p=>[p.id,p]));
  for(const body of parts.filter(p=>p.tissueWallLayer==='pyramid'&&p.ta98Term==='A08.1.01.029')){
   const key=body.id.replace(':pyramid:',':papilla:'),tip=tips.get(key);
   const face=body.tissueDrawGroups?.find(g=>g.neighbor===key);
   if(!tip||!face?.count||!tip.tissueDrawGroups?.some(g=>g.neighbor===body.id&&g.count===face.count))return [];
   tips.delete(key);
   const members=[body,tip];
   pairs.push({id:body.id+':with-papilla',name:body.name,parts:members,directParts:members,children:[],
    description:'Includes the adjoining papillary tip. The source letter identifies a modeled pyramid. Its boundary remains provisional.'});
  }
  if(pairs.length!==11||tips.size)return [];
  const members=pairs.flatMap(c=>c.parts);
  groups.push({id:`RENALDETAIL:${renal.marker.sex}:${side}:pyramids`,name:`Renal pyramids (${side})`,
   parts:members,directParts:members,children:pairs,showAnatomyLeaves:false});
 }
 return groups;
}

const resolvedCache=new WeakMap<Atlas,WeakMap<GuestHierarchy,Map<string,ResolvedGuestNode[]>>>();
export function resolveGuestHierarchy(atlas:Atlas,hierarchy:GuestHierarchy,view=''):ResolvedGuestNode[]{
 let cache=resolvedCache.get(atlas);if(!cache){cache=new WeakMap();resolvedCache.set(atlas,cache);}
 let views=cache.get(hierarchy);if(!views){views=new Map();cache.set(hierarchy,views);}
 const cached=views.get(view);if(cached)return cached;
 const compareDepth=createDepthOrder(atlas);
 const availableParts=atlas.parts.filter(part=>!part.suppressed);
 const byName=new Map<string,Part[]>(),byBase=new Map<string,Part[]>(),byId=new Map(availableParts.map(part=>[part.id,part]));
 const concepts=new Map(atlas.concepts.map(concept=>[concept.id,concept]));
 const finiteTermParts=new Map<string,Part[]>();
 const replacementTermParts=new Map<string,Part[]>();
 const bodyTerms=hierarchy.id==='ta98'?bodyTermParts(atlas):undefined;
 const catalogueBindings=hierarchy.id==='ta98'?catalogueTa98TermParts(atlas):new Map<string,Part[]>();
 const urinaryTerms=hierarchy.id==='ta98'?urinaryTermParts(atlas):new Map<string,Part[]>();
  const diaphragmTerms=hierarchy.id==='ta98'?diaphragmTermParts(atlas):new Map<string,Part[]>();
 for(const [term,parts]of catalogueBindings)replacementTermParts.set(term,parts);
 const spinalTerms=hierarchy.id==='ta98'?spinalCordTermParts(atlas):new Map<string,Part[]>();
 for(const [term,parts]of spinalTerms)replacementTermParts.set(term,parts);
 for(const [term,parts]of urinaryTerms)replacementTermParts.set(term,parts);
  for(const [term,parts]of diaphragmTerms)replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?liverTermParts(atlas):[])replacementTermParts.set(term,parts);
 const cardiacTerms=hierarchy.id==='ta98'?cardiacLabeledTermParts(atlas):new Map<string,Part[]>();
 for(const [term,parts]of cardiacTerms)replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?tongueTermParts(atlas):[])replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?liverSurfaceTermParts(atlas):[])replacementTermParts.set(term,parts);
 const carotidSurfaceTerms=hierarchy.id==='ta98'?carotidSurfaceTermParts(atlas):new Map<string,Part[]>();
 for(const [term,parts]of carotidSurfaceTerms)replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?liverLandmarkTermParts(atlas):[])replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?hepaticConnectionTermParts(atlas):[])replacementTermParts.set(term,parts);
 for(const [term,parts]of hierarchy.id==='ta98'?liverCompletionTermParts(atlas):[])replacementTermParts.set(term,parts);
 const cricoidTerms=hierarchy.id==='ta98'?cricoidPartitionTermParts(atlas):null;
 if(cricoidTerms)for(const [term,parts] of cricoidTerms)replacementTermParts.set(term,parts);
 const vascular=hierarchy.id==='ta98'?vascularWallIntegrations(atlas):[];
 const suprarenal=hierarchy.id==='ta98'?suprarenalWallRegistry(atlas):null;
 const renal=hierarchy.id==='ta98'?renalWallRegistry(atlas):null;
 if(renal&&['renal-local-detail-v420','renal-local-layers-v1'].includes(renal.marker.schema)){
  // These are actual disjoint medullary bulk/papillary cells. The collective
  // control does not invent the still-missing outer/inner-zone subdivisions.
  finiteTermParts.set('A08.1.01.020',renal.assemblies.flatMap(g=>g.parts.filter(p=>['pyramid','papilla'].includes(p.tissueWallLayer??''))));
 }
 for(const r of vascular)for(let k=0;k<r.members.length;k++){const p=r.members[k];finiteTermParts.set(vascularCoatTerms[k],[...(finiteTermParts.get(vascularCoatTerms[k])??[]),p]);}
 if(hierarchy.id==='ta98'){
  // A verified finite candidate replaces the old donor selector only in the
  // catalogue that carries its literal communicating assembly.
  const id='LOCAL:female:BILIARY:A05.8.01.061',c=concepts.get(id),part=byId.get(id);
  const distal=byId.get('LOCAL:female:BILIARY:distal-assembly'),upper=byId.get('LOCAL:female:BILIARY:hepatic-tributaries');
  if(c?.ta98Kind==='exact'&&c.ta98Term==='A05.8.01.061'&&c.elements.length===1&&c.elements[0]===id&&part&&distal&&upper&&biliaryJunctionInterface(part,distal)&&biliaryJunctionInterface(part,upper))replacementTermParts.set(c.ta98Term,[part]);
 }
 if(hierarchy.id==='ta98'&&atlas.bowelWallPrototype){
  const allowed=new Set(atlas.bowelWallPrototype.partIds);
  for(const c of atlas.concepts){
   if(!c.ta98Term||c.ta98Kind!=='exact'||!c.elements.length||! /^(?:OESOPHWALL:|SIW:|CAECOWALL:|CW:|LOCAL:(?:female|male):BOWELWALL:)/.test(c.id))continue;
   const pieces=c.elements.map(id=>byId.get(id));
   if(pieces.some(p=>!p||!allowed.has(p.id)||!p.pairedTissue||!p.sectionSolid))continue;
   finiteTermParts.set(c.ta98Term,[...(finiteTermParts.get(c.ta98Term)??[]),...pieces as Part[]]);
  }
 }
 if(hierarchy.id==='ta98'&&atlas.gallbladderWallPreview){
  const allowed=new Set(atlas.gallbladderWallPreview.partIds),members=[...allowed].map(id=>byId.get(id)).filter((p):p is Part=>!!p);
  if(gallbladderWholeSource(members,atlas.parts))for(const c of atlas.concepts){
   const key=c.id.replace(`GALLWALL:${atlas.gallbladderWallPreview.sex}:`,'');
   const expected=c.id.startsWith(`GALLWALL:${atlas.gallbladderWallPreview.sex}:`)?({subserosa:'A05.8.02.007',muscular:'A05.8.02.008',mucosa:'A05.8.02.009',folds:'A05.8.02.010'} as Record<string,string>)[key]:undefined;
   if(!expected||c.ta98Kind!=='exact'||c.ta98Term!==expected||!c.elements.length)continue;
   const pieces=c.elements.map(id=>byId.get(id));if(pieces.some(p=>!p||!allowed.has(p.id)))continue;
   finiteTermParts.set(expected,[...(finiteTermParts.get(expected)??[]),...pieces as Part[]]);
  }
 }
 for(const concept of atlas.concepts){const key=concept.name.toLocaleLowerCase();const members=concept.elements.map(id=>byId.get(id)).filter((part):part is Part=>!!part);byName.set(key,[...(byName.get(key)??[]),...members]);const base=guestAnatomyBase(concept.name);byBase.set(base,[...(byBase.get(base)??[]),...members]);}
 // A model assembled from other sources (the detailed brain) lists where its parts sit: under a TA98 code, or under a
 // reference id that names the host body's part (atlas.hierarchyAliases, written by its build).
 const aliased=(key:string):Part[]=>(atlas.hierarchyAliases?.[key]??[]).flatMap(id=>{const c=concepts.get(id);return c?c.elements.flatMap(e=>byId.has(e)?[byId.get(e)!]:[]):byId.has(id)?[byId.get(id)!]:[];});
 const graph=new Map(hierarchy.nodes.map(node=>[node.id,node])),memo=new Map<string,ResolvedGuestNode>(),directCache=new Map<GuestNode,Part[]>();
 // The shared source graph puts the bilateral pampiniform plexus under
 // the right ovarian vein. Display the pair alongside the sex-specific
 // veins in the common branch, keeping the imported graph immutable.
 if(hierarchy.id==='ta98'&&atlas.sex&&atlas.delivery?.sourceAtlasSha256===reviewedSources[atlas.sex].source){
  const cava=graph.get('A12.3.09.001'),ovarian=graph.get('A12.3.09.014F'),plexus='A12.3.09.015';
  const sibling=cava?.childIds?.indexOf('A12.3.09.014M')??-1;
  if(cava?.childIds&&sibling>=0&&ovarian?.childIds?.includes(plexus)&&graph.has(plexus)&&!cava.childIds.includes(plexus)){
   const children=[...cava.childIds];
   children.splice(sibling+1,0,plexus);
   graph.set(cava.id,{...cava,childIds:children});
   graph.set(ovarian.id,{...ovarian,childIds:ovarian.childIds.filter(id=>id!==plexus)});
  }
 }
 const resolve=(node:GuestNode,path:string):ResolvedGuestNode=>{
  const cached=memo.get(path);if(cached)return cached;
  const children=hierarchy.schema==='human-atlas-hierarchy/v2'?(node.childIds??[]).map(id=>resolve(graph.get(id)!,id)):(node.children??[]).map((child,index)=>resolve(child,`${path}/${index}`));
  if(renal&&path==='A08.1.01.029'&&renal.marker.schema==='renal-local-layers-v2'){
   children.push(...renalPyramidGroups(renal));
  }
  if(suprarenal&&path==='A11.5.00.001'){
   const capsules=suprarenal.glands.map(g=>g.parts.find(p=>p.tissueWallLayer==='capsule')!);
   children.unshift({id:`SUPRARENAL:${suprarenal.marker.sex}:capsule-assembly`,name:'Fibrous capsule',parts:capsules,directParts:capsules,
    children:capsules.map(p=>({id:p.conceptId,name:structureLabelName(p.name),parts:[p],directParts:[p],children:[]}))});
  }
  if(hierarchy.id==='ta98'&&path==='A05.8.02.001'&&atlas.gallbladderWallPreview){
   const members=atlas.gallbladderWallPreview.partIds.map(id=>byId.get(id)).filter((p):p is Part=>!!p);
   if(gallbladderWholeSource(members,atlas.parts))children.push({id:`GALLWALL:${atlas.gallbladderWallPreview.sex}:wall-assembly`,name:'Wall layers',parts:members,directParts:members,
    children:['covering','subserosa','muscular','mucosa'].map(key=>{const parts=members.filter(p=>p.tissueWallLayer===key),id=`GALLWALL:${atlas.gallbladderWallPreview!.sex}:${key}`;return {id,name:concepts.get(id)?.name??key,parts,directParts:parts,children:[],description:parts[0]?.coverageLimitation};}),description:members[0].coverageLimitation});
  }
  if(hierarchy.id==='ta98'&&path==='A05.4.01.001'&&atlas.bowelWallPrototype){
   for(const sex of ['male','female']){
    const prefix=`OESOPHWALL:${sex}:`,allowed=new Set(atlas.bowelWallPrototype.partIds);
    const makeCoat=(key:string,childKeys:string[]=[]):ResolvedGuestNode|undefined=>{
     const c=concepts.get(prefix+key);if(!c)return;
     const parts=c.elements.map(id=>byId.get(id)).filter((p):p is Part=>!!p&&allowed.has(p.id)&&p.tissueWallAssembly===`oesophageal:${sex}`&&!!p.pairedTissue&&!!p.sectionSolid);
     if(!parts.length||parts.length!==c.elements.length)return;
     return {id:c.id,name:key==='wall-assembly'?'Wall layers':c.name,parts,directParts:parts,description:c.coverageLimitation,synonyms:c.ta98Term?[`TA98:${c.ta98Term}`]:[],children:childKeys.map(k=>makeCoat(k)).filter((n):n is ResolvedGuestNode=>!!n)};
    };
    const wall=makeCoat('wall-assembly');if(!wall)continue;
    wall.children=[makeCoat('external-connective-coat'),makeCoat('muscularis',['longitudinal-muscle','circular-muscle']),makeCoat('submucosa'),makeCoat('mucosa',['muscularis-mucosae','lamina-propria','epithelium'])].filter((n):n is ResolvedGuestNode=>!!n);
    children.push(wall);
   }
  }
  // An organ's TA98 subtree can also contain regional donor representations or
  // an adjoining connector. Keep them inspectable, but expose the stored wall
  // as its own complete assembly so peeling never removes those other tissues.
  const wallOrgan=hierarchy.id==='ta98'?({'A05.6.02.001':'duodenum','A05.6.03.001':'jejunum','A05.6.04.001':'ileum'} as Record<string,string>)[path]:undefined;
  if(wallOrgan&&atlas.bowelWallPrototype){
   const wallIds=new Set(atlas.bowelWallPrototype.partIds);
   const wallParts=availableParts.filter(part=>wallIds.has(part.id)&&part.id.includes(`:BOWELWALL:${wallOrgan}:`));
   if(wallParts.length){
    const wallChildren=children.filter(child=>child.id.startsWith(`SIW:${wallOrgan}:`)&&child.parts.length);
    children.push({id:`SIW:${wallOrgan}:wall-assembly`,name:'Wall layers',parts:wallParts,directParts:wallParts,children:wallChildren,description:'Stored finite wall assembly, separately selectable and peelable. Regional organ representations and adjoining connectors remain outside this assembly. Local prototype: thickness, morphology and anatomy remain under review.'+(wallOrgan==='duodenum'?' External covering intervals have no established serosa/adventitia distribution.':'')});
   }
  }
  if(wallOrgan==='duodenum'){
   const cells=transitionParts(availableParts);
   if(cells.length)children.push({id:transitionAssembly,name:'Pyloric transition layers',parts:cells,directParts:cells,
    description:cells[0].coverageLimitation,children:cells.map(p=>({id:transitionAssembly+':'+p.tissueWallLayer,
     name:p.name,parts:[p],directParts:[p],children:[],description:p.coverageLimitation}))});
  }
  const caecocolicRegion=hierarchy.id==='ta98'?({'A05.7.02.001':'caecum','A05.7.02.007':'appendix','A05.7.03.002':'ascending','A05.7.03.004':'transverse','A05.7.03.006':'descending','A05.7.03.007':'sigmoid','A05.7.04.001':'rectum'} as Record<string,string>)[path]:undefined;
  if(caecocolicRegion){
   for(const sex of ['female','male']){
    const prefix=`CAECOWALL:${sex}:${caecocolicRegion}:`;
    const makeWallNode=(key:string,childKeys:string[]=[]):ResolvedGuestNode|undefined=>{
     const concept=concepts.get(prefix+key);if(!concept)return;
     if(!childKeys.length&&key==='longitudinal-muscle')childKeys=['longitudinal-muscle:interband','taeniae'];
     if(!childKeys.length&&key==='taeniae')childKeys=['longitudinal-muscle:free-taenia','longitudinal-muscle:mesocolic-taenia','longitudinal-muscle:omental-taenia'];
     const parts=concept.elements.map(id=>byId.get(id)).filter((p):p is Part=>!!p);
     if(!parts.length)return;
     return {id:concept.id,name:key==='wall-assembly'?'Wall layers':concept.name,parts,directParts:parts,
      synonyms:concept.ta98Term?[`TA98:${concept.ta98Term}`]:[],description:concept.coverageLimitation,
      children:childKeys.map(k=>makeWallNode(k)).filter((n):n is ResolvedGuestNode=>!!n)};
    };
    const wall=makeWallNode('wall-assembly');if(!wall)continue;
    wall.children=[makeWallNode('mucosa',['epithelium','lamina-propria','muscularis-mucosae']),makeWallNode('submucosa'),makeWallNode('muscularis',['circular-muscle','longitudinal-muscle']),makeWallNode('subserosa'),makeWallNode('serosa')].filter((n):n is ResolvedGuestNode=>!!n);
    children.push(wall);
   }
  }
  const intestinalWallGroup=hierarchy.id==='ta98'?({'A05.6.01.001':'small-intestine','A05.7.01.001':'large-intestine'} as Record<string,string>)[path]:undefined;
  if(intestinalWallGroup&&atlas.bowelWallPrototype){
   const bank=intestinalWallGroup==='small-intestine'?':BOWELWALL:':':CAECOWALL:';
   const allowed=new Set(atlas.bowelWallPrototype.partIds);
   const parts=availableParts.filter(p=>allowed.has(p.id)&&p.id.includes(bank)&&p.pairedTissue&&p.sectionSolid);
   if(parts.length){
    const regionIds=intestinalWallGroup==='small-intestine'?['A05.6.02.001','A05.6.03.001','A05.6.04.001']:['A05.7.02.001','A05.7.03.001','A05.7.04.001'];
    const findWalls=(node:ResolvedGuestNode):ResolvedGuestNode[]=>node.id.endsWith(':wall-assembly')?[node]:node.children.flatMap(findWalls);
    const organWalls=children.filter(n=>regionIds.includes(n.id)).flatMap(findWalls).map(wall=>({...wall,name:wall.parts[0]?.name.split(' of ').at(-1)??wall.name}));
    children.push({id:`ALIMENTARY:${intestinalWallGroup}:wall-assembly`,name:'Wall layers',parts,directParts:parts,children:organWalls,
     description:'Select and peel the stored intestinal tissue layers together. This control covers only the currently modeled wall cells; absent rectal layers, microscopic features and unjoined lumens are not represented by this selection.'});
   }
  }
  for(const r of vascular)if(path===r.configuration.wholeTerm)children.push({id:`${r.configuration.prefix}:wall-assembly`,name:'Wall layers',parts:r.members,directParts:r.members,children:r.members.map((p,k)=>({id:p.conceptId,name:`Tunica ${vascularCoatKeys[k]}`,parts:[p],directParts:[p],children:[],synonyms:[`TA98:${vascularCoatTerms[k]}`],description:p.coverageLimitation}))});
  if(hierarchy.id==='ta98'&&/^A14\.1\.02\.01[4-8]$/.test(path)){
   for(const segment of spinalCordSegments(atlas).filter(s=>s.parentTerm===path)){
    const parts=segment.partIds.map(id=>byId.get(id)!);
    children.push({id:segment.conceptId,name:`${segment.name} spinal cord segment`,parts,directParts:parts,children:[],
     showAnatomyLeaves:false,itemCount:0,description:concepts.get(segment.conceptId)?.coverageLimitation});
   }
  }
  const selectors=node.matchFrom?graph.get(node.matchFrom)!:node;
  // Reviewed A01–A04 and nail sets own their membership. Re-expanding children
  // would put the duplicate landmark overlays and unrelated matches back.
  const reviewedBody=hierarchy.id==='ta98'?concepts.get('TA98BODY:'+selectors.id):undefined;
  // A direct skeletal, joint or muscle source can be one surface among its descendants.
  // Preserve those child selections separately from the direct code.
  const sourceWithChildren=reviewedBody&&atlas.sex&&(
   Object.hasOwn(reviewedSources[atlas.sex].skeletal,selectors.id??'')||
   Object.hasOwn(reviewedSources[atlas.sex].articular,selectors.id??'')||
   Object.hasOwn(reviewedSources[atlas.sex].muscular,selectors.id??'')
  );
  const explicit=!sourceWithChildren&&reviewedBody?.ta98Kind==='exact'&&reviewedBody.ta98Term===selectors.id&&
   (/^(?:A0[1-4]\.|A16\.0\.01\.00[19]$)/.test(selectors.id??'')||
    atlas.sex==='female'&&selectors.id==='A05.3.01.103')
   &&!replacementTermParts.has(selectors.id??'')&&!finiteTermParts.has(selectors.id??'')
   &&reviewedBody.elements.every(id=>byId.has(id));
  // Keep the reviewed organ subtrees. A reviewed group may
  // extend a finite selection only if it includes every stored member and
  // does not supersede a binding.
  const reviewedGroup=reviewedBody?.ta98Kind==='exact'&&reviewedBody.ta98Term===selectors.id&&
   (sourceWithChildren||/^A05\.(?:0\.00\.000|1\.00\.001|1\.03\.007|3\.01\.003|6\.01\.001|7\.(?:01\.00[146]|02\.00[17]|03\.00[12467]))$/.test(selectors.id??'')||
    (atlas.sex==='male'&&(selectors.id==='A05.6.02.001'||selectors.id==='A06.2.09.024'))||selectors.id==='A06.4.01.002'||selectors.id==='A07.1.02.001'||selectors.id==='A08.0.00.000'||
    selectors.id==='A09.1.03.001'||
    selectors.id==='A11.0.00.000'||selectors.id==='A11.1.00.001'||selectors.id==='A11.1.00.006'||selectors.id==='A11.2.00.001'||
    ((selectors.id??'')==='A12.0.00.000'||(atlas.sex==='female'&&/^A12\.(?:2\.(?:09\.041|12\.(?:002|050))|3\.(?:05\.021|11\.019))$/.test(selectors.id??'')))||
    (selectors.id??'').startsWith('A14.')||(selectors.id??'').startsWith('A15.')||(selectors.id??'').startsWith('A16.')||
    /^A13\.(?:0\.00\.000|3\.(?:00\.(?:028|032)|01\.011|02\.(?:005|006|010)|03\.042|05\.007))$/.test(selectors.id??'')||
    /^A06\.(?:0\.00\.000|1\.01\.00[16]|[234]\.01\.001|5\.(?:01\.(?:00[123]|01[789]|020)|02\.(?:00[1269]|015|020)))$/.test(selectors.id??''))&&
   !replacementTermParts.has(selectors.id??'')&&reviewedBody.elements.every(id=>byId.has(id))&&
   (finiteTermParts.get(selectors.id??'')??[]).every(p=>reviewedBody.elements.includes(p.id));
  // A generic alias such as “urethra” must never override a sex-specific
  // TA98 entity, even if the opposite source is the only name match.
  const incompatible=hierarchy.id==='ta98'&&atlas.sex&&/^A\d{2}\.\d\.\d{2}\.\d{3}[FM]$/.test(selectors.id??'')&&
   selectors.id?.endsWith(atlas.sex==='male'?'F':'M');
  // The male source stores two short line markers as skin-coloured
  // triangles. Keep the named source IDs available outside the TA98 tree.
  const virtualLine=hierarchy.id==='ta98'&&selectors.id==='A01.2.00.019'&&atlas.sex==='male'&&
   concepts.has('TA98BODY:A01.2.01.000');
  // The male medial malleolus markers are skin patches, retained in
  // the ankle region. Neither patch defines a separate tibial surface.
  const skinMarker=hierarchy.id==='ta98'&&selectors.id==='A02.5.06.020'&&atlas.sex==='male'&&
   concepts.has('TA98BODY:A01.2.01.000');
  // The imported membrane collections only contain child ligaments.
  // Keep the children selectable without claiming a complete sheet.
  const ligamentOnly=hierarchy.id==='ta98'&&atlas.sex&&atlas.delivery?.sourceAtlasSha256===reviewedSources[atlas.sex].source&&
   (atlas.sex==='male'&&selectors.id==='A06.2.02.013'||atlas.sex==='female'&&selectors.id==='A06.2.09.022');
  let directParts=incompatible||virtualLine||skinMarker||ligamentOnly?[]:directCache.get(selectors);
  if(!directParts&&(explicit||reviewedGroup)){
   directParts=reviewedBody.elements.map(id=>byId.get(id)!);
   directCache.set(selectors,directParts);
  }
  if(!directParts){
   const matched=replacementTermParts.get(selectors.id??'')??[...(finiteTermParts.get(selectors.id??'')??[]),...(hierarchy.id==='ta98'?aliased(selectors.id??''):[]),...[...(selectors.partIds??[]),...(selectors.matches??[])].flatMap(aliased),...(selectors.partIds??[]).flatMap(id=>byId.has(id)?[byId.get(id)!]:byName.get(guestAnatomyAlias(id))??[]),...(selectors.matchBases??[]).flatMap(term=>byBase.get(guestAnatomyBase(term))??[]),...(selectors.matches??[]).flatMap(term=>{
    const concept=concepts.get(term);return concept?concept.elements.map(id=>byId.get(id)).filter((part):part is Part=>!!part):byId.has(term)?[byId.get(term)!]:byName.get(term.toLocaleLowerCase())??byName.get(guestAnatomyAlias(term))??[];
   })];
   const systems=new Set(selectors.systems??[]);
   directParts=[...new Map([...matched,...(systems.size?availableParts.filter(part=>systems.has(part.system)):[])].map(part=>[part.id,part])).values()];
   // Curated replacements, explicit bindings and existing tree matches take precedence.
   if(!directParts.length&&selectors.id&&!replacementTermParts.has(selectors.id)){
    directParts=bodyTerms?.get(selectors.id)??directParts;
   }
   directCache.set(selectors,directParts);
  }
  const parts=eyePresentationParts(atlas,liverWholePresentationParts(atlas,selectors.id??'',explicit||children.every(child=>child.parts===directParts)?directParts:[...new Map([...directParts,...children.flatMap(child=>child.parts)].map(part=>[part.id,part])).values()]),{id:selectors.id,name:node.name,term:hierarchy.id==='ta98'?selectors.id:undefined});
  const prototypeRepresented=!!atlas.bowelWallPrototype&&path.startsWith('SIW:')&&parts.some(p=>atlas.bowelWallPrototype!.partIds.includes(p.id));
  const foldCore=prototypeRepresented&&path.endsWith(':mucosa')&&parts.some(p=>p.id.endsWith(':circular-folds:submucosa'));
  const finiteColon=hierarchy.id==='ta98'&&path.startsWith('CW:colon:')&&parts.length>0&&parts.every(p=>p.caecocolicWallAssembly&&p.pairedTissue&&atlas.bowelWallPrototype?.partIds.includes(p.id));
  const namedColonSource=hierarchy.id==='ta98'&&path.startsWith('CW:colon:')&&directParts.length>0&&/Named native source references:/.test(node.description??'');
  const namedColonUnion=hierarchy.id==='ta98'&&path==='CW:colon:taeniae'&&['ZA:Free taenia','ZA:Mesocolic taenia','ZA:Omental taenia'].every(id=>parts.some(part=>part.id===id));
  const description=finiteColon?(node.description??'').replace(/Missing separate representation[^\n]*\n/,'').replace(/Named native source references:[^\n]*\n?/,'')+'\nStored finite colonic tissue union with shared inner/outer interfaces. Clinical thickness, band widths and local thickening, terminal convergence and peritoneal coverage remain provisional; anatomy is not accepted.':namedColonUnion?(node.description??'').replace(/Missing separate representation[^\n]*\n/,'')+'\nAll three named native open band references are available. Their union remains unaccepted; finite muscle thickness and complete regional tissue attachment are unverified.':namedColonSource?(node.description??'').replace(/Missing separate representation[^\n]*\n/,'')+'\nNamed native source present in this model; this reference does not establish a closed wall interval or anatomical acceptance.':prototypeRepresented?(node.description??'').replace(/Missing separate representation[^\n]*\n/,'')+'\nLocal finite-wall prototype. Thickness, fold morphology, source geometry and organ junctions remain unverified; not anatomically accepted.'+(foldCore?' This feature subtree also includes the submucosal core of circular folds; the mucosal tissue coat itself comprises only its three mucosal intervals.':''):node.description;
  const replacement=replacementTermParts.get(selectors.id??'');
  const cricoidReplacement=cricoidTerms?.has(selectors.id??'');
  const sourceCourseBinding=catalogueBindings.has(selectors.id??'')?atlas.ta98TermBindings?.find(b=>b.term===selectors.id&&b.representation==='source-course-identity'):undefined;
  const sourceCourseConcept=sourceCourseBinding?concepts.get(sourceCourseBinding.conceptId):undefined;
  const eyeTerm=hierarchy.id==='ta98'&&selectors.id?.startsWith('A15.2.')&&atlas.hierarchyAliases?.['A15.2.00.001']?.[0]==='TA:A15.2.00.001';
  const eyeDescription=eyeTerm&&directParts.length===1?directParts[0].description:undefined;
  const fromBody=directParts.length&&directParts===bodyTerms?.get(selectors.id??'');
  const currentDescription=ligamentOnly?[(node.description??'').split('\n')[0],
   'Only the child ligaments are shown. The membrane sheet remains unverified.'].filter(Boolean).join('\n')
   :reviewedBody&&directParts.length&&!cricoidReplacement?[(node.description??'').split('\n')[0],reviewedBody.coverageLimitation].filter(Boolean).join('\n'):fromBody?[(node.description??'').split('\n')[0],
   `Mapped by TA98 catalogue identity to ${directParts.length} selectable ${directParts.length===1?'part':'parts'}.`,
   ...new Set(directParts.map(p=>p.coverageLimitation).filter(Boolean))].filter(Boolean).join('\n')
   :eyeTerm?[(node.description??'').split('\n')[0],
   eyeDescription?.startsWith('Schematic:')?eyeDescription
    :directParts.length===1?'One part is mapped directly to this term.'
    :directParts.length?`${directParts.length} parts are mapped directly to this term.`
    :parts.length?'Only descendant structures are mapped in this model.':'This model has no direct representation.',
   directParts.length&&parts.length>directParts.length?'Selection also includes mapped descendants.':undefined].filter(Boolean).join('\n')
   :carotidSurfaceTerms.has(selectors.id??'')?[(node.description??'').split('\n')[0],carotidSurfaceReferenceDescription].filter(Boolean).join('\n')
   :urinaryTerms.has(selectors.id??'')?[(node.description??'').split('\n')[0],...new Set(replacement!.map(p=>p.coverageLimitation))].filter(Boolean).join('\n')
   :diaphragmTerms.has(selectors.id??'')?[(node.description??'').split('\n')[0],...new Set(replacement!.map(p=>p.coverageLimitation))].filter(Boolean).join('\n')
   :sourceCourseConcept?[(node.description??'').split('\n')[0],sourceCourseConcept.coverageLimitation,'Reviewed source-course identity using its existing canonical mesh; no additional tissue geometry.'].filter(Boolean).join('\n')
   :catalogueBindings.has(selectors.id??'')?[(node.description??'').split('\n')[0],...new Set(replacement!.map(p=>p.coverageLimitation)),atlas.ta98TermBindings?.some(b=>b.term===selectors.id&&b.representation==='source-parent-placement')?'Named source structures include supplementary subdivisions placed under this broader TA98 term. Their parent placement does not identify each subdivision as the whole term or establish its exact TA98 identity.':atlas.ta98TermBindings?.some(b=>b.term===selectors.id&&(b.representation==='source-identity'||b.representation==='source-collection-identity'))?'Named source anatomy; identity is established separately from body fit, vessel-wall completeness and lumen continuity.':atlas.ta98TermBindings?.some(b=>b.term===selectors.id&&b.representation==='source-surface-reference')?'Named original source-surface reference; vessel walls, lumen continuity and anatomical completion remain unverified.':selectors.id==='A12.0.00.009'?'Stored blood volume within the modeled vessel; adjoining flow continuity remains unverified.':'Stored finite tissue; anatomical acceptance is separate from this catalogue binding.'].filter(Boolean).join('\n')
   :cricoidReplacement?[(node.description??'').split('\n')[0],'Native cricoid source partition; regional boundaries and joint apposition remain provisional.',replacement?.[0].coverageLimitation,
   `Source entity type: ${['A06.2.03.004','A06.2.03.005'].includes(selectors.id??'')?'immaterial':'material'} entity.`].filter(Boolean).join('\n')
   :replacement?[(node.description??'').split('\n')[0],'This local review selects the communicating finite wall candidate instead of the older supplemental duct.',replacement[0].coverageLimitation,'Source entity type: material entity.'].filter(Boolean).join('\n'):description;
  const cardiacConcept=cardiacTerms.has(selectors.id??'')?atlas.concepts.find(c=>c.ta98Term===selectors.id&&/^TA98HEART:(male|female):label-site:/.test(c.id)):undefined;
  const cardiacDescription=cardiacTerms.has(selectors.id??'')?[(node.description??'').split('\n')[0],cardiacConcept?.coverageLimitation??[...new Set(replacement?.map(p=>p.coverageLimitation).filter(Boolean))].join(' ')].filter(Boolean).join('\n'):currentDescription;
  let itemCount:number|undefined;
  if(path.startsWith('A12.1.')&&cardiacTerms.has(path)){
   const terms=new Set<string>(),pending=[{id:path,children}];
   while(pending.length){const row=pending.pop()!;if(cardiacTerms.has(row.id))terms.add(row.id);pending.push(...row.children);}
   itemCount=terms.size;
  }
  if(spinalTerms.size&&/^A14\.1\.02\.\d{3}$/.test(path)){
   const terms=new Set<string>(),pending=[{id:path,children}];
   while(pending.length){const row=pending.pop()!;if(/^A14\.1\.02\.\d{3}$/.test(row.id))terms.add(row.id);pending.push(...row.children);}
   itemCount=terms.size;
  }
  // The named TA98 choice already selects the complete tissue region. Its
  // segment fragments are storage/sectioning pieces, not more anatomy rows.
  const skullFeature=reviewedBody&&/^A02\.1\.(07|15)\./.test(selectors.id??'');
  const pairedPyramids=path==='A08.1.01.029'&&children.some(c=>c.id.startsWith('RENALDETAIL:'));
  const showAnatomyLeaves=pairedPyramids||skullFeature||spinalTerms.has(selectors.id??'')?false:undefined;
  const result={id:path,name:node.name,synonyms:node.synonyms,description:cardiacDescription,source:node.source,extension:node.extension,links:node.links,parts,directParts,children,itemCount,showAnatomyLeaves};memo.set(path,result);return result;
 };
 if(hierarchy.schema==='human-atlas-hierarchy/v2'){
  const roots=hierarchy.views?.find(item=>item.id===view)?.roots??hierarchy.roots!;
  const result=roots.map(id=>resolve(graph.get(id)!,id));
  if(hierarchy.id==='dermatomes-myotomes'){
   const makeNode=(id:string,name:string,parts:Part[],children:ResolvedGuestNode[]=[],description?:string):ResolvedGuestNode=>({id,name,parts,directParts:children.length?[]:parts,children,description});
   const conceptNodes=(prefix:string,parts:Part[])=>{const grouped=new Map<string,Part[]>();for(const part of parts){const members=grouped.get(part.conceptId)??[];members.push(part);grouped.set(part.conceptId,members);}return [...grouped].map(([id,members])=>makeNode(`${prefix}:${id}`,structureLabelName(concepts.get(id)?.name??members[0].name),members)).sort((a,b)=>a.name.localeCompare(b.name));};
   // Full catalogue access is distinct from a claim that every tissue has a known root assignment.
   const systems=SYSTEMS.flatMap(system=>{const parts=availableParts.filter(part=>part.system===system.id);return parts.length?[makeNode(`ANATOMY:${system.id}`,system.name,parts,conceptNodes(`ANATOMY:${system.id}`,parts))]:[];});
   result.push(makeNode('ANATOMY','All anatomy · by system',availableParts,systems,'Every available modeled structure. System membership does not assert a spinal root or innervation.'));
   const supply=new Map<string,Part[]>(),unresolved:Part[]=[];
   for(const part of availableParts){const names=anatomicalInnervationNames(part);if(!names.length)unresolved.push(part);for(const name of names){const members=supply.get(name)??[];members.push(part);supply.set(name,members);}}
   const nerves=[...supply].sort(([a],[b])=>a.localeCompare(b)).map(([name,parts])=>makeNode(`INNERVATION:${name}`,name,parts,conceptNodes(`INNERVATION:${name}`,parts),'Existing named innervation association. Several nerves may supply the same structure; no exclusive spinal level is inferred.'));
   const categorized=[['CRANIAL','Cranial nerve supply',/vagus|vagal|trigeminal|facial|oculomotor|trochlear|abducens|glossopharyngeal|hypoglossal|accessory|optic|olfactory|vestibulocochlear/i],['AUTONOMIC','Autonomic plexus supply',/sympathetic|splanchnic|(?:celiac|coeliac|mesenteric|hypogastric|uterovaginal|prostatic|vesical|cardiac|pulmonary|enteric|gastric) plexus/i]] as const;
   const used=new Set<string>(),groups:ResolvedGuestNode[]=[];
   for(const [id,name,pattern] of categorized){const children=nerves.filter(node=>!used.has(node.id)&&pattern.test(node.name));children.forEach(node=>used.add(node.id));if(children.length)groups.push(makeNode(`INNERVATION:${id}`,name,[...new Map(children.flatMap(node=>node.parts).map(part=>[part.id,part])).values()],children));}
   const peripheral=nerves.filter(node=>!used.has(node.id));if(peripheral.length)groups.push(makeNode('INNERVATION:PERIPHERAL','Peripheral nerve supply',[...new Map(peripheral.flatMap(node=>node.parts).map(part=>[part.id,part])).values()],peripheral));
   if(unresolved.length)groups.push(makeNode('INNERVATION:UNRESOLVED','Innervation mapping not established',unresolved,conceptNodes('INNERVATION:UNRESOLVED',unresolved),'No curated supply mapping is recorded for these source structures. This includes terms without direct tissue innervation; no spinal root is fabricated.'));
   result.push(makeNode('INNERVATION','Innervation · named nerves and unresolved anatomy',availableParts,groups));
   const nerveParts=availableParts.filter(part=>part.system==='nervous'),nerveText=new Map(nerveParts.map(part=>[part.id,[part.name,...(part.groups??[]),...taHierarchyForConcept(part.conceptId).map(entry=>entry.name)].join(' ')]));
   const cranialDefs:[string,string,RegExp][]=[['I','Olfactory',/olfactory nerve/i],['II','Optic',/optic nerve/i],['III','Oculomotor',/oculomotor nerve/i],['IV','Trochlear',/trochlear nerve/i],['V','Trigeminal',/trigeminal|ophthalmic nerve|mandibular nerve|maxillary nerve/i],['VI','Abducens',/abducens nerve/i],['VII','Facial',/facial nerve|chorda tympani/i],['VIII','Vestibulocochlear',/vestibulocochlear|cochlear nerve|vestibular nerve/i],['IX','Glossopharyngeal',/glossopharyngeal/i],['X','Vagus',/vagus|vagal|laryngeal nerve|laryngeal branch/i],['XI','Accessory',/accessory nerve/i],['XII','Hypoglossal',/hypoglossal nerve/i]];
   const cranialChildren=cranialDefs.map(([roman,name,pattern])=>{const anatomy=nerveParts.filter(part=>pattern.test(nerveText.get(part.id)!)),targets=nerves.filter(node=>pattern.test(node.name)),children=[...conceptNodes(`CRANIAL:${roman}:ANATOMY`,anatomy),...targets],members=[...new Map(children.flatMap(child=>child.parts).map(part=>[part.id,part])).values()];return makeNode(`CRANIAL:${roman}`,`${roman} · ${name} nerve`,members,children,'Named cranial nerve anatomy and existing supply relationships. Missing modeled branches remain absent; root-specific spinal innervation is not inferred.');});
   result.push(makeNode('CRANIAL','Cranial nerves',[...new Map(cranialChildren.flatMap(child=>child.parts).map(part=>[part.id,part])).values()],cranialChildren));
   const autonomousDefs:[string,string,RegExp][]=[['PARASYMPATHETIC','Parasympathetic pathways',/parasympathetic|pelvic splanchnic|vagus|vagal|oculomotor nerve|facial nerve|glossopharyngeal nerve|ciliary ganglion|pterygopalatine ganglion|submandibular ganglion|otic ganglion/i],['SYMPATHETIC','Sympathetic pathways',/\bsympathetic|(?:greater|lesser|least|thoracic|lumbar) splanchnic|sympathetic trunk|rami communicantes/i],['ENTERIC','Enteric pathways',/enteric|myenteric|submucosal (?:nerve )?plexus/i],['MIXED','Mixed autonomic plexuses',/(?:celiac|coeliac|mesenteric|hypogastric|uterovaginal|prostatic|vesical|cardiac|pulmonary|gastric|renal) (?:nerve |nervous )?plexus|hypogastric nerve|cavernous nerve/i]];
   const autonomousChildren=autonomousDefs.map(([id,name,pattern])=>{const anatomy=nerveParts.filter(part=>pattern.test(nerveText.get(part.id)!)),targets=nerves.filter(node=>pattern.test(node.name)),children=[...conceptNodes(`AUTONOMIC:${id}:ANATOMY`,anatomy),...targets],members=[...new Map(children.flatMap(child=>child.parts).map(part=>[part.id,part])).values()];return makeNode(`AUTONOMIC:${id}`,name,members,children,'Whole named source nerves and curated supply links. Mixed nerves can contain sensory and somatic fibers as well as autonomic fibers; this view does not isolate their autonomic fascicles.');});
   result.push(makeNode('AUTONOMIC','Autonomic nervous system',[...new Map(autonomousChildren.flatMap(child=>child.parts).map(part=>[part.id,part])).values()],autonomousChildren));

  }
  views.set(view,result);return result;
 }
 const mapped=hierarchy.nodes.flatMap((node,index)=>node.unmapped?[]:[resolve(node,String(index))]);
 const assigned=new Set(mapped.flatMap(node=>node.parts.map(part=>part.id)));
 const result=hierarchy.nodes.map((node,index)=>{
  if(!node.unmapped)return mapped.find(item=>item.id===String(index))!;
  const parts=availableParts.filter(part=>!assigned.has(part.id));
  const children=SYSTEMS.flatMap(system=>{
   const members=parts.filter(part=>part.system===system.id).sort((a,b)=>compareDepth({name:a.name,parts:[a]},{name:b.name,parts:[b]}));
   if(!members.length)return [];
   const named=new Map<string,Part[]>();for(const part of members){const group=named.get(part.conceptId)??[];group.push(part);named.set(part.conceptId,group);}
   return [{id:`${index}/${system.id}`,name:system.name,parts:members,directParts:[],children:[...named].map(([id,group])=>({id:`${index}/${system.id}/${id}`,name:atlas.concepts.find(c=>c.id===id)?.name??structureLabelName(group[0].name),parts:group,directParts:group,children:[]}))}];
  });
  return {id:String(index),name:node.name,parts,directParts:[],children};
 });
 views.set(view,result);return result;
}


/** Flat DAGs preserve all source parentage without expanding repeated paths. */
function parseGraphHierarchy(value:Record<string,unknown>):GuestHierarchy{
 if(typeof value.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(value.id)||typeof value.name!=='string'||!value.name.trim()||value.name.length>80||!Array.isArray(value.nodes)||!value.nodes.length||value.nodes.length>200_000||!strings(value.roots,10_000)||!value.roots.length)throw new Error('Invalid graph hierarchy.');
 const url=(input:unknown):string|undefined=>{if(input===undefined)return;try{if(typeof input!=='string'||input.length>500||!['http:','https:'].includes(new URL(input).protocol))throw new Error();return input;}catch{throw new Error('Invalid hierarchy source.');}};
 const nodes:GuestNode[]=value.nodes.map(input=>{
  if(!object(input)||typeof input.id!=='string'||!input.id||input.id.length>200||typeof input.name!=='string'||!input.name.trim()||input.name.length>500)throw new Error('Invalid graph node.');
  for(const key of ['childIds','matches','partIds','matchBases'])if(input[key]!==undefined&&!strings(input[key],20_000))throw new Error(`Invalid ${key}.`);
  if(input.synonyms!==undefined&&!strings(input.synonyms,300))throw new Error('Invalid synonyms.');
  if(input.matchFrom!==undefined&&(typeof input.matchFrom!=='string'||!input.matchFrom||input.matchFrom.length>200||input.matches||input.partIds||input.matchBases))throw new Error('Invalid inherited anatomy reference.');
  if(input.extension!==undefined&&(typeof input.extension!=='string'||!/^\/assets\/biology\/genes\/\d+\.json$/.test(input.extension)))throw new Error('Invalid gene extension.');
  if(input.description!==undefined&&(typeof input.description!=='string'||input.description.length>5000))throw new Error('Invalid node description.');
  if(input.links!==undefined&&(!Array.isArray(input.links)||input.links.length>5000||input.links.some(link=>!object(link)||typeof link.hierarchy!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(link.hierarchy)||!strings([link.id,link.name],2))))throw new Error('Invalid biology links.');
  return {id:input.id,name:input.name.trim(),...(input.synonyms?{synonyms:input.synonyms as string[]}:{}),...(input.matchFrom?{matchFrom:input.matchFrom as string}:{}),...(input.extension?{extension:input.extension as string}:{}),...(input.childIds?{childIds:input.childIds as string[]}:{}),...(input.matches?{matches:input.matches as string[]}:{}),...(input.partIds?{partIds:input.partIds as string[]}:{}),...(input.matchBases?{matchBases:input.matchBases as string[]}:{}),...(input.description?{description:input.description as string}:{}),...(input.links?{links:input.links as GuestLink[]}:{}),...(input.source?{source:url(input.source)}:{})};
 });
 const byId=new Map(nodes.map(node=>[node.id!,node]));if(byId.size!==nodes.length)throw new Error('Duplicate graph node ID.');
 const views:GuestHierarchy['views']=value.views===undefined?undefined:(()=>{
  if(!Array.isArray(value.views)||!value.views.length||value.views.length>10)throw new Error('Invalid hierarchy views.');
  return value.views.map(item=>{if(!object(item)||!strings([item.id,item.name],2)||!strings(item.roots,10_000)||!item.roots.length)throw new Error('Invalid hierarchy view.');return {id:item.id as string,name:item.name as string,roots:item.roots as string[]};});
 })();
 for(const node of nodes)if(node.matchFrom&&(!byId.has(node.matchFrom)||byId.get(node.matchFrom)!.matchFrom))throw new Error('Unknown or chained anatomy reference.');
 const state=new Map<string,number>();
 const visit=(id:string,depth:number)=>{if(!byId.has(id))throw new Error('Unknown graph node reference.');if(depth>64)throw new Error('Graph hierarchy is too deep.');if(state.get(id)===1)throw new Error('Hierarchy contains a cycle.');if(state.get(id)===2)return;state.set(id,1);for(const child of byId.get(id)!.childIds??[])visit(child,depth+1);state.set(id,2);};
 for(const id of [...value.roots,...(views??[]).flatMap(item=>item.roots)])visit(id,0);
 if(state.size!==nodes.length)throw new Error('Hierarchy has unreachable nodes.');
 return {schema:'human-atlas-hierarchy/v2',id:value.id,name:value.name,source:url(value.source),...(typeof value.version==='string'?{version:value.version.slice(0,200)}:{}),roots:value.roots,views,nodes};
}

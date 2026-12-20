import type {Atlas,Concept} from './anatomy';
import reviewed from './data/body-ta98-selections.json';
import {catalogueTa98TermParts} from './ta98-term-bindings';
import metadata from './data/ta98-metadata.json';

type Selection={name:string;count:number;concepts?:string[];parts?:string[];note?:string};
const names=metadata.byCode as Record<string,{name:string}>;

// Explicit source memberships for these two packages. A named collection can
// use a whole bone with all its surfaces without accepting individual surface
// partitions as landmarks. Never infer membership from a name or a subtree.
export function withBodySelections(atlas:Atlas):Atlas{
 if(!atlas.sex||atlas.delivery?.sourceAtlasSha256!==reviewed[atlas.sex].source)return atlas;
 const rules:Record<string,Selection>=reviewed[atlas.sex].selections;
 const hidden=new Set(atlas.defaultHidden);
 const available=new Set(atlas.parts.filter(p=>!p.suppressed&&!p.referenceOnly&&!p.defaultHidden&&!hidden.has(p.id)&&p.indexCount>0).map(p=>p.id));
 const existing=new Map(atlas.concepts.map(c=>[c.id,c]));
 const added:Concept[]=[];
 function add(term:string,name:string,elements:string[],note?:string){
  const id='TA98BODY:'+term;
  if(!names[term]||existing.has(id)||!elements.length||elements.some(e=>!available.has(e))||
   term.endsWith(atlas.sex==='female'?'M':'F'))return;
  const coverageLimitation=note??'Selection of the named source geometry. Tissue boundaries and anatomical fit remain unverified.';
  added.push({id,name,elements,ta98Term:term,ta98Kind:'exact',coverageLimitation,description:coverageLimitation});
 }
 for(const [term,rule] of Object.entries(rules)){
  const groups=(rule.concepts??[]).map(id=>existing.get(id)?.elements);
  if(groups.some(ids=>!ids?.length))continue;
  const elements=[...(rule.parts??[]),...groups.flatMap(ids=>ids??[])];
  if(elements.length===rule.count&&new Set(elements).size===rule.count)add(term,rule.name,elements,rule.note);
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
 // The legacy generic muscle collection includes the diaphragm and head.
 // It cannot serve as a lower-limb control.
 const concepts=atlas.concepts.map(c=>c.id==='ZA:collection:Muscles'&&c.ta98Term==='A04.7.02.001'
  ?{...c,ta98Term:'A04.0.00.000',ta98Kind:'parent' as const}:c);
 return {...atlas,concepts:[...concepts,...added]};
}

export function bodySelection(atlas:Atlas,term:string){
 const code=/^(?:TA98:)?(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/i.exec(term)?.[1].toUpperCase();
 if(code)return atlas.concepts.find(c=>c.id==='TA98BODY:'+code&&c.ta98Term===code&&c.ta98Kind==='exact');
}

import metadata from './data/ta98-metadata.json';
import parentIndex from './data/ta98-parents.json';
import thCellTerms from './data/th-cell-terms.json';
import thEyeTerms from './data/th-eye-terms.json';

export type Terminology={ta98:string|null;tha:string|null;fma:string|null;latin:string|null;ontology?:string|null;th?:string|null};
export type IdentifierKind='La'|'TA98'|'TH'|'THA'|'FMA'|'UBERON'|'Atlas'|'HA-G';
const empty:Terminology={ta98:null,tha:null,fma:null,latin:null};
/** Terminologia Histologica (H1.00 Cytologia) terms for the cell model; Latin names follow TH. */
const thCell=thCellTerms as Record<string,{latin:string;th:string}>;
/** Terminologia Histologica (H3.11.08 eye and related structures) terms of the eye and retinal tissue models, by concept id. */
const thEye=thEyeTerms as Record<string,{latin:string;th:string}>;
const THA_CHAPTER='https://ifaa.unifr.ch/Public/EntryPage/TH08Ch100.html';
const concepts=metadata.byConcept as Record<string,Terminology>;
const groups=metadata.byGroup as Record<string,Terminology>;
const groupsLower=new Map(Object.entries(groups).map(([name,term])=>[name.toLowerCase(),term]));
const paths=metadata.byConceptPath as Record<string,string[]>;
const codes=metadata.byCode as Record<string,Terminology&{name:string}>;
const matches=metadata.byConceptMatch as Record<string,{term:string;kind:'exact'|'parent';method:string}>;

export function taChapterForConcept(id:string):string|undefined{
 return taEntityForConcept(id)?.slice(0,3);
}

export function taEntityForConcept(id:string):string|undefined{
 return matches[id]?.term;
}

/** Parent-placement mappings cannot establish a part's exact identity. */
export function taExactEntityForConcept(id:string):string|undefined{
 const explicit=/^TA98(?:REGION|RECOVERED|FEMALE)?:(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/.exec(id)?.[1];
 return explicit??(matches[id]?.kind==='exact'?matches[id].term:undefined);
}

export function terminologyForConcept(id:string,ta98Term?:string,ta98Kind?:'exact'|'parent'):Terminology{
 const term=baseTerminology(id,ta98Term,ta98Kind),eye=thEye[id];
 return eye&&!term.th?{...term,th:eye.th,latin:term.latin??eye.latin}:term;
}

function baseTerminology(id:string,ta98Term?:string,ta98Kind?:'exact'|'parent'):Terminology{
 if(thCell[id])return {...empty,latin:thCell[id].latin,th:thCell[id].th};
 if(ta98Kind==='parent')return empty;
 const code=ta98Term??/^TA98(?:RECOVERED|REGION|FEMALE)?:(A\d{2}\.\d\.\d{2}\.\d{3}[FM]?)$/.exec(id)?.[1];
 if(code){
  const term=codes[code];if(!term)return empty;
  const source=concepts[id];
  // Preserve source-specific FMA/UBERON identifiers only when the source
  // mapping agrees with this exact catalogue identity. A conflicting name
  // match (for example dental versus uterine cervix) must not leak its IDs.
  return matches[id]?.kind==='exact'&&matches[id].term===code&&source
   ?{...term,fma:source.fma??term.fma,...(source.ontology?{ontology:source.ontology}:{})}:term;
 }
 return concepts[id]??(/^FMA:?\d+$/.test(id)?{...empty,fma:`FMA:${id.replace(/^FMA:?/,'')}`}:empty);
}

export function terminologyForGroup(name:string):Terminology{
 if(groups[name])return groups[name];
 const side=/^(?:Left|Right) (.+)$/.exec(name)?.[1];
 return groupsLower.get((side??name).toLowerCase())??empty;
}

export function taHierarchyForConcept(id:string,ta98Term?:string,ta98Kind?:'exact'|'parent'):{name:string;terminology:Terminology}[]{
 let lineage=paths[id]??[];
 if(ta98Term){
  if(!codes[ta98Term])return [];
  const parents=parentIndex.parents as Record<string,string>,seen=new Set<string>([ta98Term]);
  lineage=ta98Kind==='parent'?[ta98Term]:[];
  let parent=parents[ta98Term];
  while(parent&&codes[parent]&&!seen.has(parent)){seen.add(parent);lineage.unshift(parent);parent=parents[parent];}
 }
 return lineage.map(code=>codes[code]).filter((term):term is Terminology&{name:string}=>!!term).map(term=>({name:term.name.replace(/^./,letter=>letter.toUpperCase()),terminology:term}));
}

export function terminologyTitle(name:string,term:Terminology,id?:string):string{
 const lines=[name];
 if(term.latin)lines.push(`La:${term.latin}`);
 if(term.ta98)lines.push(`TA98:${term.ta98}`);
 if(term.th)lines.push(`TH:${term.th}`);
 if(term.tha)lines.push(term.tha);
 if(term.fma)lines.push(term.fma);
 if(term.ontology)lines.push(term.ontology);
 if(id){const local=atlasIdentifier(id);if(local)lines.push(local);}
 return lines.join('\n');
}

/** Registry records for published identifiers; atlas permalinks for local IDs. */
export function identifierReference(kind:IdentifierKind,term:Terminology,viewUrl:string):string{
 if(term.th&&!term.ta98&&(kind==='TH'||kind==='La'))return THA_CHAPTER;
 if(kind==='FMA'&&term.fma)return `https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=${encodeURIComponent(`http://purl.org/sig/ont/fma/fma${term.fma.replace(/^FMA:/,'')}`)}`;
 if(kind==='UBERON'&&term.ontology)return `https://www.ebi.ac.uk/ols4/ontologies/uberon/classes?obo_id=${encodeURIComponent(term.ontology)}`;
 if((kind==='TA98'||kind==='THA'||kind==='La')&&term.ta98){
  const code=term.ta98.replace(/^A/,'');
  return kind==='La'?`https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Latin%20TA98/${code}%20Latin%20TA98.htm`:`https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/${code}%20Entity%20TA98%20EN.htm`;
 }
 return viewUrl;
}

/** Stable local ID for a modeled leaf or a browser grouping without a TA98 code. */
export function atlasIdentifier(id:string):string|null{
 if(id==='selection-set')return null;
 if(!id.startsWith('hierarchy:')&&!id.startsWith('guest:'))return `Atlas:${id}`;
 let hash=2166136261;
 for(const character of id){hash^=character.charCodeAt(0);hash=Math.imul(hash,16777619);}
 return `HA-G:${(hash>>>0).toString(16).padStart(8,'0')}`;
}

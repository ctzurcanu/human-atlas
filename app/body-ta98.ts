import type {Atlas,Concept,Part} from './anatomy';
import {taExactEntityForConcept} from './anatomical-terminology';

const cache=new WeakMap<Atlas,Map<string,Part[]>>();

/** Explicit identities for the two system packages. Descendant unions,
 * hidden donors and parent placements cannot supply missing anatomy. */
export function bodyTermParts(atlas:Atlas){
 const cached=cache.get(atlas);if(cached)return cached;
 const result=new Map<string,Part[]>();
 cache.set(atlas,result);
 if(!atlas.sex||atlas.delivery?.mode!=='on-demand'||!(atlas as Atlas&{reviewOnly?:boolean}).reviewOnly)return result;
 const hidden=new Set(atlas.defaultHidden);
 const parts=new Map(atlas.parts.filter(p=>!p.suppressed&&!p.referenceOnly&&!hidden.has(p.id)&&p.indexCount>0).map(p=>[p.id,p]));
 const reserved=new Set(atlas.ta98TermBindings?.map(binding=>binding.term));
 const grouped=new Map<string,Set<Part>>();
 for(const c of atlas.concepts){
  if(c.ta98Kind==='parent'||c.id.startsWith('TAGROUP:')||/parent-placement|unreviewed/i.test((c as Concept&{ta98Method?:string}).ta98Method??''))continue;
  const code=c.ta98Kind==='exact'?c.ta98Term:taExactEntityForConcept(c.id);
  // An explicit reviewed source set can share a term with a legacy
  // parent placement (e.g. the left-only renal artery donor). Valid
  // catalogue bindings still take precedence in the hierarchy.
  if(!code||(reserved.has(code)&&c.id!=='TA98BODY:'+code)||code.endsWith(atlas.sex==='female'?'M':'F'))continue;
  const members=c.elements.map(id=>parts.get(id));
  if(!members.length||!members.every((p):p is Part=>!!p))continue;
  const group=grouped.get(code)??new Set<Part>();
  for(const part of members)group.add(part);
  grouped.set(code,group);
 }
 for(const [code,group] of grouped)result.set(code,[...group]);
 return result;
}

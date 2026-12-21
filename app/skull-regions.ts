import type {Atlas} from './anatomy';
import type {HierarchyChoice} from './hierarchy-choice';
import type {LabelSurfacePoint} from './anatomy-label-plan';
import review from './data/ta98-skull-regions.json';

type Region={
 faces:Record<string,number[]>;
 note:string;
 method?:string;
 whole:boolean;
 tracks?:{radius:number;paths:number[][][]};
 variant?:{xyz:number[];indices:number[]};
 anchor:{partId:string;point:number[]};
};
type Carrier={vertices:number;indices:number;bank:string;preview?:string};
type Registry={carriers:Record<string,Carrier>;regions:Record<string,Region>};
const cache=new WeakMap<Atlas,Map<string,Region>>();

export function skullMembers(registry:Map<string,Region>,code:string){
 // A carrier can be just one material island. Include the complete
 // bone for isolation, but only highlight the addressed triangles.
 const whole=registry.get(code.slice(0,-3)+'001');
 const region=registry.get(code);
 if(!whole||!region)return [];
 // Some female cranial surfaces are stored on adjacent bones. Isolate
 // their actual carriers, without adding them to the whole ethmoid.
 const carriers=Object.keys(region.faces);
 return carriers.some(id=>!(id in whole.faces))?carriers:Object.keys(whole.faces);
}

// Triangle numbers address a particular delivered bank. Source poses can
// have different offsets and the preview has its own packing.
export function skullRegions(atlas:Atlas){
 const known=cache.get(atlas);if(known)return known;
 const result=new Map<string,Region>();
 cache.set(atlas,result);
 if(!atlas.sex||!atlas.delivery)return result;
 const {carriers,regions}:Registry=review[atlas.sex];
 const ready=new Set<string>();
 for(const part of atlas.parts){
  const expected=carriers[part.id];
  if(!expected||part.suppressed||part.vertexCount!==expected.vertices||part.indexCount!==expected.indices)continue;
  const layout=atlas.systemGeometry?.parts.get(part.id)??part;
  const bank=(atlas.systemGeometry??atlas).chunks[layout.chunk] as {sha256?:string};
  if(bank?.sha256&&(bank.sha256===expected.bank||bank.sha256===expected.preview))ready.add(part.id);
 }
 for(const [code,region] of Object.entries(regions)){
  const whole=regions[code.slice(0,-3)+'001'];
  if(whole&&[...Object.keys(whole.faces),...Object.keys(region.faces)].every(id=>ready.has(id)))result.set(code,region);
 }
 return result;
}

// Many landmarks share one carrier. Never infer the requested feature from
// a bone ID alone, or from a partially selected assembly.
export function selectedSkullRegion(atlas:Atlas,choice?:HierarchyChoice){
 const code=choice?.ta98Term??choice?.terminology?.ta98;
 if(!choice||!code||!/^A02\.1\.(07|15)\./.test(code))return;
 const region=skullRegions(atlas).get(code);
 if(!region||region.whole)return;
 const ids=skullMembers(skullRegions(atlas),code);
 if(ids.length!==choice.elements.length||!ids.every(id=>choice.elements.includes(id)))return;
 return {code,region,anchor:region.anchor as LabelSurfacePoint};
}

export function skullSurfaceFeatures(atlas:Atlas,choice?:HierarchyChoice){
 const selected=selectedSkullRegion(atlas,choice);
 if(!selected)return;
 const {code,region}=selected;
 return Object.entries(region.faces).map(([partId,runs])=>{
  const faces:number[]=[];
  for(let i=0;i<runs.length;i+=2){
   const start=runs[i],end=start+runs[i+1];
   for(let face=start;face<end;face++)faces.push(face);
  }
  return {conceptId:'TA98SKULL:'+code, surface:{partId,faces},variant:region.variant,tracks:region.tracks};
 });
}

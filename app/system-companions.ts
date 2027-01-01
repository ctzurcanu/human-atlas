import type {Atlas,Part} from './anatomy';
import packaged from './system-companions-data.json';

type Layout=Pick<Part,'positions'|'normals'|'indices'|'normalSigns'|'tissueChart'|'gastricLumen'|'uvs'|'colors'>;
type Pack={source:string;url:string;bytes:number;layouts:Partial<Record<string,Layout>>};

// Partition the draw list once per scene. Every part has exactly one owner
// even after selecting more systems, changing sections or evicting buffers.
// Never substitute offsets in the source catalogue or TA98 identity checks.
export function sceneBanks(atlas:Atlas,visible:(part:Part)=>boolean,packs:Pack[]=packaged){
 const geometryChunks=[...(atlas.systemGeometry?.chunks??atlas.chunks)];
 const chunkParts=geometryChunks.map(()=>[] as number[]);
 const compact=new Map<number,{original:number;layouts:Partial<Record<string,Layout>>}>();
 atlas.parts.forEach((p,i)=>chunkParts[atlas.systemGeometry?.parts.get(p.id)?.chunk??p.chunk].push(i));
 if(atlas.sex==='female'&&!atlas.systemGeometry&&atlas.delivery?.mode==='on-demand'){
  for(const pack of packs){
   const original=geometryChunks.findIndex(c=>c.gzip===pack.source);
   if(original<0)continue;
   const all=chunkParts[original],small:number[]=[],rest:number[]=[];
   for(const i of all)(pack.layouts[atlas.parts[i].id]!==undefined?small:rest).push(i);
   if(small.length!==Object.keys(pack.layouts).length||rest.some(i=>visible(atlas.parts[i]))||!small.some(i=>visible(atlas.parts[i])))continue;
   compact.set(geometryChunks.length,{original,layouts:pack.layouts});
   geometryChunks.push({url:pack.url,gzip:pack.url,bytes:pack.bytes});
   chunkParts[original]=rest;chunkParts.push(small);
  }
 }
 return {geometryChunks,chunkParts,compact};
}

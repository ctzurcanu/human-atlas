import type {Atlas,Part} from './anatomy';

const pairs={
 male:['ZA:Eyelashes.l','ZA:Lateral temporomandibular ligament.l'],
 female:['BDF:female:human_20_female_cardiovascular_system-left_anterior_cerebral_vein_ID',
  'BDF:female:human_20_female_nervous_system-T2_anterior_pectoral_cutaneous_branch_of_anterior_ramus_of_left_spinal_nerve_ID'],
};

type Package=Atlas & {sourceGeometry?:{chunks:Atlas['chunks'];parts:Record<string,unknown>}};

/** These source labels were reversed. Keep the anatomical IDs and all vertices
 * fixed. Reassociate the complete source record, including its local origin and
 * both bank layouts, only while the pair is on the opposite sides of midline. */
export function withBodyLaterality<T extends Package>(atlas:T):T{
 if(!atlas.sex||atlas.delivery?.mode!=='on-demand')return atlas;
 const byId=new Map(atlas.parts.map(p=>[p.id,p]));
 const swaps=new Map<string,Part>();
 for(const id of pairs[atlas.sex]){
  const left=byId.get(id),right=byId.get(id.replace(/\.l$/,'.r').replace('left_','right_'));
  if(!left||!right||left.bounds[1][0]>=0||right.bounds[0][0]<=0||
     left.name.replace('(left)','(right)')!==right.name||left.system!==right.system||
     left.material!==right.material||left.ta98Term!==right.ta98Term||
     left.vertexCount!==right.vertexCount||left.indexCount!==right.indexCount)continue;
  swaps.set(left.id,right);swaps.set(right.id,left);
 }
 if(!swaps.size)return atlas;
 const source=atlas.sourceGeometry;
 const layouts=source?{...source.parts}:undefined;
 const parts=atlas.parts.map(p=>{
  const opposite=swaps.get(p.id);
  if(!opposite)return p;
  if(source&&layouts)layouts[p.id]=source.parts[opposite.id];
  return {...p,bounds:opposite.bounds,geometryOrigin:opposite.geometryOrigin,
   positions:opposite.positions,indices:opposite.indices,normals:opposite.normals,
   uvs:opposite.uvs,chunk:opposite.chunk,geometrySourceId:opposite.id};
 });
 return {...atlas,parts,...(source?{sourceGeometry:{...source,parts:layouts}}:{})};
}

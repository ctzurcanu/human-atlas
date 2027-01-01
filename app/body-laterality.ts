import type {Atlas,Part} from './anatomy';

// These paired courses can cross the midline. Pin
// their source sizes and check both extent centres before applying a swap.
const vesselPairs:Record<string,[number,number,number,number]>={
 'BDM:male:human_20_male_cardiovascular_system-left_middle_anorectal_veins_ID':[360,2100,360,2100],
 'BDF:female:human_20_female_cardiovascular_system-left_inferior_labial_artery_ID':[224,1296,224,1296],
 'BDF:female:human_20_female_lymphatic_system-left_superficial_anterior_lymphatic_vessels_of_neck_ID':[1373,7329,1370,7311],
 // Both epigastric courses end beside the opposite labelled nodes.
 // The right course crosses the midline along its upper portion.
 'BDF:female:human_20_female_lymphatic_system-left_inferior_epigastric_lymphatic_vessels_ID':[402,2232,402,2232],
 'BDF:female:human_20_female_lymphatic_system-left_superficial_inguinal_lymphatic_vessels_ID':[83667,497088,83667,497088],
};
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
 for(const id of [...pairs[atlas.sex],...Object.keys(vesselPairs)]){
  const left=byId.get(id),right=byId.get(id.replace(/\.l$/,'.r').replace('left_','right_'));
  if(!left||!right||left.name.replace('(left)','(right)').replace(/^Left /,'Right ')!==right.name||
     left.system!==right.system||left.material!==right.material||left.ta98Term!==right.ta98Term)continue;
  const sizes=vesselPairs[id];
  if(sizes){
   if(left.vertexCount!==sizes[0]||left.indexCount!==sizes[1]||right.vertexCount!==sizes[2]||right.indexCount!==sizes[3]||
      left.bounds[0][0]+left.bounds[1][0]>=-.02||right.bounds[0][0]+right.bounds[1][0]<=.02)continue;
  }else if(left.bounds[1][0]>=0||right.bounds[0][0]<=0||
     left.vertexCount!==right.vertexCount||left.indexCount!==right.indexCount)continue;
  swaps.set(left.id,right);swaps.set(right.id,left);
 }
 // A different source error gave both sides the same label. Keep the
 // stable source identifier, updating both the displayed part and concept.
 const renames=new Map<string,string>();
 const thoracic=byId.get('BDM:male:human_20_male_cardiovascular_system-right_internal_thoracic_veins1_ID');
 if(thoracic?.name==='Right internal thoracic veins'&&thoracic.bounds[0][0]>0)renames.set(thoracic.id,'Left internal thoracic veins');
 const fascia=byId.get('BDF:female:human_20_female_fascia-left_psoas_fascia2_ID');
 if(fascia?.name==='Psoas fascia (left)'&&fascia.bounds[1][0]<0)renames.set(fascia.id,'Psoas fascia (right)');
 if(!swaps.size&&!renames.size)return atlas;
 const concepts=atlas.concepts.map(c=>renames.has(c.id)?{...c,name:renames.get(c.id)!}:c);
 const source=atlas.sourceGeometry;
 const layouts=source?{...source.parts}:undefined;
 const parts=atlas.parts.map(p=>{
  const opposite=swaps.get(p.id);
  if(!opposite)return renames.has(p.id)?{...p,name:renames.get(p.id)!}:p;
  if(source&&layouts)layouts[p.id]=source.parts[opposite.id];
  return {...opposite,id:p.id,name:p.name,conceptId:p.conceptId,sourceId:p.sourceId,
   sourceGroups:p.sourceGroups,geometrySourceId:opposite.id};
 });
 return {...atlas,parts,concepts,...(source?{sourceGeometry:{...source,parts:layouts}}:{})};
}

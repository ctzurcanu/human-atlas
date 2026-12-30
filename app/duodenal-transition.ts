import type {Atlas,Part} from './anatomy';
import plan from './data/duodenal-transition.json';

export const transitionAssembly='SIW:duodenum:transition';
const source=plan.cells[0].id;
const ids=plan.cells.map(c=>c.id);
const note='Eight fitted wall intervals at the pyloric outlet. Thickness is interpolated between the gastric and duodenal rims.';

// The original index range is the closed aggregate for older readers. The new
// views replace it in the viewer. They never draw on top of the aggregate.
export function withDuodenalTransition(atlas:Atlas):Atlas {
 const bank=atlas.systemGeometry;
 if(atlas.sex!=='male'||!bank||bank.parts.has(ids[1]))return atlas;
 const carrier=bank.parts.get(source);
 if(!carrier||(bank.chunks[carrier.chunk] as {sha256?:string})?.sha256!==plan.bank)return atlas;
 const chunk=bank.chunks[carrier.chunk];
 if(!plan.cells.every(c=>bank.parts.has(c.wall)&&carrier.indices+c.offset+c.indexCount*4<=chunk.bytes))
  throw new Error('Incomplete duodenal wall geometry');
 const members=plan.cells.map(cell=>{
  const distal=bank.parts.get(cell.wall)!;
  const name=distal.name.split(' of duodenum')[0]+' · proximal duodenum';
  return {...carrier,id:cell.id,name,indices:carrier.indices+cell.offset,indexCount:cell.indexCount,
   bounds:cell.bounds as Part['bounds'],tissueDrawGroups:cell.tissueDrawGroups,
   tissueWallAssembly:transitionAssembly,tissueWallLayer:cell.layer,coverageLimitation:note,
   material:distal.material,tissueAppearance:distal.tissueAppearance};
 });
 const owners=new Map<string,string>();
 for(const p of members)for(const group of p.tissueDrawGroups){
  if(group.neighbor&&!ids.includes(group.neighbor))owners.set(group.neighbor,p.id);
 }
 function relink(p:Part):Part {
  if(p.id===source)return members[0];
  const owner=owners.get(p.id);
  if(!owner)return p;
  return {...p,tissueDrawGroups:p.tissueDrawGroups?.map(g=>g.neighbor===source?{...g,neighbor:owner}:g)};
 }
 const parts=atlas.parts.map(relink).concat(members.slice(1));
 const layouts=new Map(bank.parts);
 for(const id of owners.keys())layouts.set(id,relink(layouts.get(id)!));
 for(const p of members)layouts.set(p.id,p);
 const expand=(elements:string[])=>[...new Set(elements.flatMap(id=>id===source?ids:[id]))];
 const concepts=atlas.concepts.map(c=>{
  if(!c.elements.includes(source))return c;
  const describe=(value?:string)=>value?.replace('The connector has no distinct layers.',note);
  return {...c,elements:expand(c.elements),
   description:describe(c.description),coverageLimitation:describe(c.coverageLimitation),
   ...(c.componentElements?{componentElements:expand(c.componentElements)}:{})};
 });
 const triangles=members.reduce((sum,p)=>sum+p.indexCount,0)-carrier.indexCount;
 return {...atlas,parts,concepts,triangles:atlas.triangles+triangles/3,systemGeometry:{...bank,parts:layouts}};
}

export function transitionParts(parts:Part[]){
 const wall=parts.filter(p=>p.tissueWallAssembly===transitionAssembly);
 return wall.length===ids.length&&wall.every((p,i)=>p.id===ids[i])?wall:[];
}

import type {Atlas,Part} from './anatomy';

// The delivered tendon bank stores the costal and pubic ends first, then
// three intervening bands. Its source poses still identify the whole tendon.
const bank='7a08bcb2e5afa0f3d0ce8b93e11186ffe59be9ab0d2441d2af802daf8646ae32';
const ends=3363*3,bands=3248*3;

export function withRectusIntersections(atlas:Atlas):Atlas{
 const geometry=atlas.systemGeometry;
 if(atlas.sex!=='male'||!geometry)return atlas;
 const layouts=new Map<string,Part>(),views=new Map<string,Part>();
 const children=new Map<string,string>(),components=new Map<string,string>();
 for(const side of ['l','r']){
  const stem='ZA:Rectus abdominis muscle.'+side,id=stem+':Tendon';
  const part=atlas.parts.find(p=>p.id===id),layout=geometry.parts.get(id);
  if(!part||!layout||part.suppressed||part.indexCount!==ends+bands||layout.indexCount!==part.indexCount||
   layout.vertexCount!==3927||part.conceptId!==stem||layout.indices!==(side==='l'?563096:744532)||
   (geometry.chunks[layout.chunk] as {sha256?:string})?.sha256!==bank)return atlas;
  const left=side==='l',child=stem+':Intersections',belly=stem+':Flexion';
  const muscle=atlas.parts.find(p=>p.id===belly),body=geometry.parts.get(belly);
  if(!body||!muscle||muscle.suppressed||body.indexCount!==13993*3)return atlas;
  // Only the complete, coincident three-piece envelope can close a section.
  const closure={sectionAssembly:stem,sectionClosureParts:[belly,id,child],sectionSolid:true};
  views.set(belly,{...muscle,...closure});
  layouts.set(belly,{...body,...closure});
  const bounds:Part['bounds']=[[left ? .007716 : -.085536,1.081410,.084026],[left ? .085536 : -.007716,1.249212,.124907]];
  for(const [source,map] of [[part,views],[layout,layouts]] as const){
   map.set(id,{...source,indexCount:ends,...closure});
   map.set(child,{...source,id:child,name:'Tendinous intersections of rectus abdominis ('+(left?'left':'right')+')',
    bounds,indices:source.indices+4*ends,indexCount:bands,...closure});
  }
  children.set(id,child);
  components.set('DMTM:'+stem+':A04.5.01.002',child);
 }
 const parts=atlas.parts.map(p=>{
  const replacement=components.get(p.id);
  if(replacement)return {...p,suppressed:true,componentOnly:true,replacementParts:[replacement]};
  return views.get(p.id)??p;
 });
 const systemParts=new Map(geometry.parts);
 for(const [id,layout] of layouts)systemParts.set(id,layout);
 for(const child of children.values())parts.push(views.get(child)!);
 const expand=(ids:string[])=>[...new Set(ids.flatMap(id=>children.has(id)?[id,children.get(id)!]:[components.get(id)??id]))];
 const concepts=atlas.concepts.map(c=>{
  if(!c.elements.some(id=>children.has(id)||components.has(id)))return c;
  return {...c,elements:expand(c.elements),...(c.componentElements&&{componentElements:expand(c.componentElements)})};
 });
 return {...atlas,parts,concepts,systemGeometry:{...geometry,parts:systemParts}};
}

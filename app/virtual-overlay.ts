import * as T from 'three';
import type {Atlas} from './anatomy';
import {virtualGroups} from './virtual-anatomy';

const ink={transparent:true,depthWrite:false,depthTest:false,toneMapped:false};
const vec=(v:number[])=>new T.Vector3().fromArray(v);

// Labels are screen-aligned even when the anatomical frame rolls. Only
// active references own GPU resources, independent of anatomy chunk loads.
export function createVirtualOverlay(parent:T.Group,atlas:Atlas){
 let previous:string[]|undefined;
 const resources:{dispose:()=>void}[]=[];
 const group=new T.Group();
 const tips:{at:T.Vector3;from:T.Vector3;index:number}[]=[];
 let strokes:T.BufferGeometry|undefined;
 const labels:{sprite:T.Sprite;anchor:T.Vector3;leader:T.LineSegments;width:number;side:number;point:boolean}[]=[];
 const clear=()=>{
  group.removeFromParent();group.clear();labels.length=0;tips.length=0;strokes=undefined;
  for(const resource of resources)resource.dispose();
  resources.length=0;
 };
 function add(object:T.Mesh|T.LineSegments|T.Points|T.Sprite,order:number){
  object.renderOrder=order;object.frustumCulled=false;
  if(!(object instanceof T.Sprite))resources.push(object.geometry);
  resources.push(object.material as T.Material);group.add(object);
 }
 function label(text:string,color:string,at:T.Vector3,side:number,point=false){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
  const ctx=canvas.getContext('2d')!;
  ctx.scale(2,2);ctx.font='600 13px system-ui';
  const w=Math.ceil(ctx.measureText(text).width)+18;
  ctx.fillStyle='#112333';ctx.beginPath();ctx.roundRect(0,3,w,26,7);ctx.fill();
  ctx.fillStyle=color;ctx.fillRect(3,10,3,12);ctx.fillStyle='white';ctx.fillText(text,10,20.5);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.repeat.x=w/128;resources.push(texture);
  const sprite=new T.Sprite(new T.SpriteMaterial({...ink,map:texture,sizeAttenuation:false}));
  sprite.name=text;
  const leader=new T.LineSegments(new T.BufferGeometry().setFromPoints([at,at]),new T.LineBasicMaterial({...ink,color}));
  add(sprite,14);add(leader,10);labels.push({sprite,anchor:at,leader,width:w,side,point});
 }
 // Use the plane outline batch for shafts and arrowheads. Project the
 // latter in screen pixels so zoom, camera roll and crop never thicken them.
 function layout(camera:T.PerspectiveCamera,size:T.Vector2){
  if((!labels.length&&!tips.length)||!size.x||!size.y)return;
  camera.updateMatrixWorld();
  const used:{x:number;y:number;w:number}[]=[];
  const sx=size.x/2,sy=size.y/2,projection=camera.projectionMatrix.elements;
  if(tips.length&&strokes){
   const positions=strokes.getAttribute('position');
   const tip=new T.Vector3(),other=new T.Vector3(),wing=new T.Vector3();
   for(const {at,from,index} of tips){
    tip.copy(at).project(camera);other.copy(from).project(camera);
    const dx=(other.x-tip.x)*sx,dy=(other.y-tip.y)*sy,length=Math.hypot(dx,dy);
    const scale=length>1&&Number.isFinite(length)&&Math.abs(tip.z)<=1?Math.min(.28,9/length):0;
    for(const sign of [-1,1]){
     if(scale)wing.set(tip.x+(dx-sign*.45*dy)*scale/sx,tip.y+(dy+sign*.45*dx)*scale/sy,tip.z).unproject(camera);
     else wing.copy(at);
     positions.setXYZ(index+(sign<0?1:3),wing.x,wing.y,wing.z);
    }
   }
   positions.needsUpdate=true;
  }
  for(const {sprite,anchor,leader,width,side,point} of labels){
   const projected=anchor.clone().project(camera);
   sprite.visible=leader.visible=Math.abs(projected.z)<=1&&Math.abs(projected.x)<=1&&Math.abs(projected.y)<=1;
   if(!sprite.visible)continue;
   const ax=sx*(1+projected.x),ay=sy*(1-projected.y),offset=point?48:12;
   const sign=ax+side*(width+offset)>size.x-4?-1:ax+side*(width+offset)<4?1:side;
   const x=ax+sign*(offset+width/2);
   let y=ay;
   for(let i=0;i<=2*labels.length;i++){
    const candidate=ay+(i%2?1:-1)*Math.ceil(i/2)*30;
    if(!i&&(sprite.name==='Anterior'||sprite.name==='Posterior'))continue;
    if(candidate<16||candidate>size.y-16||used.some(r=>Math.abs(x-r.x)<(width+r.w)/2+4&&Math.abs(candidate-r.y)<29))continue;
    y=candidate;break;
   }
   used.push({x,y,w:width});
   sprite.position.set(x/sx-1,1-y/sy,projected.z).unproject(camera);
   sprite.scale.set(width/(sx*projection[0]),32/(sy*projection[5]),1);
   const tip=projected.set((x-sign*width/2)/sx-1,1-y/sy,projected.z).unproject(camera);
   const positions=leader.geometry.getAttribute('position');
   positions.setXYZ(1,tip.x,tip.y,tip.z);positions.needsUpdate=true;
  }
 }
 const update=(codes:string[]|undefined)=>{
  if(codes===previous)return false;
  previous=codes;clear();
  if(!codes?.length)return true;
  const h=atlas.sex==='male'?1.83:1.715;
  const lines:number[]=[],colors:number[]=[],fills:number[]=[],tints:number[]=[];
  for(const {code,color,name,marks} of virtualGroups(atlas).flatMap(g=>g.guides)){
   if(!codes.includes(code))continue;
   const rgb=new T.Color(color).toArray();
   const line=(a:T.Vector3,b:T.Vector3)=>{lines.push(...a.toArray(),...b.toArray());colors.push(...rgb,...rgb);};
   for(const mark of marks){
    if(mark.kind==='plane'){
     const {normal,at}=mark;
     const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const x=.24*h*u,y=(.5+.49*v)*h;
      return normal===0?new T.Vector3(at,y,.135*h*u):normal===1?new T.Vector3(x,at,.15*h*v):new T.Vector3(x,y,at);
     });
     for(let i=0;i<4;i++)line(corners[i],corners[(i+1)%4]);
     for(const i of [0,1,2,0,2,3]){fills.push(...corners[i].toArray());tints.push(...rgb);}
    }else if(mark.kind==='point'){
     const at=vec(mark.at);
     label(name,color,at,name==='Nasion'||name==='Bregma'?1:-1,true);
     for(const [size,tint] of [[11,'#ffffff'],[7,color]] as const){
      add(new T.Points(new T.BufferGeometry().setFromPoints([at]),new T.PointsMaterial({...ink,size,color:tint,sizeAttenuation:false})),size===11?12:13);
     }
    }else{
     const a=vec(mark.from),b=vec(mark.to),dir=b.clone().sub(a).normalize();
     line(a,b);
     const arrowhead=(at:T.Vector3,from:T.Vector3)=>{
      tips.push({at,from,index:lines.length/3});
      line(at,at);line(at,at);
     };
     if(mark.kind==='axis')arrowhead(a,b);
     if(mark.kind!=='line')arrowhead(b,a);
     if(mark.kind==='arrow')label(name,color,b,dir.x<0||dir.z>0?-1:1);
    }
   }
  }
  function geometry(xyz:number[],rgb:number[]){
   return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    .setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  }
  if(fills.length)add(new T.Mesh(geometry(fills,tints),new T.MeshBasicMaterial({...ink,vertexColors:true,side:T.DoubleSide,opacity:.16,forceSinglePass:true})),9);
  if(lines.length){
   strokes=geometry(lines,colors);
   if(tips.length)(strokes.getAttribute('position') as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
   add(new T.LineSegments(strokes,new T.LineBasicMaterial({...ink,vertexColors:true})),10);
  }
  if(group.children.length)parent.add(group);
  return true;
 };
 return {update,layout,dispose:clear};
}

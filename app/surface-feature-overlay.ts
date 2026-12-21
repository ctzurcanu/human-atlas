import * as T from 'three';
import type {Part} from './anatomy';
import {organGeometryPoint} from './organ-frame';
type Point=[number,number,number];
type SurfaceSelection={tracks?:SurfaceTracks;conceptId:string;variant?:{xyz:number[];indices:number[]};representation?:string;surface?:{partId:string;faces:number[]};anchor?:{partId:string;point:Point};curves?:{partId:string;points:Point[];closed:boolean}[]};
export const surfaceFeatureCarrier=(feature:SurfaceSelection|undefined)=>feature?.surface?.partId??feature?.anchor?.partId??feature?.curves?.[0]?.partId;

type SurfaceTracks={paths:number[][][];radius:number};

// Narrow highlights use a display-only tessellation. Interpolate on the
// actual host triangles, keeping openings clear and the picker unchanged.
function traceGeometry(p:T.BufferAttribute|T.InterleavedBufferAttribute,chosen:Uint32Array,tracks:SurfaceTracks,carrier?:Part){
 const samples=tracks.paths.flat().map(xyz=>{
  const q=new T.Vector3().fromArray(xyz);
  return carrier?organGeometryPoint(carrier,q):q;
 });
 const {radius}=tracks;
 const xyz:number[]=[],colors:number[]=[],indices:number[]=[];
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3();
 const box=new T.Box3();
 for(let t=0;t<chosen.length;t+=3){
  a.fromBufferAttribute(p,chosen[t]);b.fromBufferAttribute(p,chosen[t+1]);c.fromBufferAttribute(p,chosen[t+2]);
  box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).expandByScalar(radius);
  const local=samples.filter(s=>box.containsPoint(s));
  if(!local.length)continue;
  const extent=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));
  const n=Math.min(32,Math.max(2,Math.ceil(extent*2.5/radius)));
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
   q.copy(a).multiplyScalar(1-(i+j)/n).addScaledVector(b,i/n).addScaledVector(c,j/n);
   let d=radius*radius;
   for(const s of local)d=Math.min(d,q.distanceToSquared(s));
   const weight=Math.min(1,(1-d/(radius*radius))*1.6);
   const k=xyz.length/3,next=k+n-i+1;
   xyz.push(q.x,q.y,q.z);
   colors.push(255,255,255,Math.round(216*weight));
   if(j<n-i)indices.push(k,next,k+1);
   if(j<n-i-1)indices.push(k+1,next,next+1);
  }
 }
 return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  .setAttribute('color',new T.Uint8BufferAttribute(colors,4,true)).setIndex(indices);
}

/** Selection ink on existing facets. These display-only overlays are never
 * anatomical meshes, section counters, depth layers or explosion members. */
export function createSurfaceFeatureOverlay(parent:T.Group,planes:T.Plane[]){
 const fillMaterial=new T.MeshBasicMaterial({color:0x77d1db,opacity:.3,transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,clippingPlanes:planes});
 const edgeMaterial=new T.LineBasicMaterial({color:0x9ae8ee,depthWrite:false,transparent:true,opacity:.95,clippingPlanes:planes});
 const pointMaterial=new T.PointsMaterial({color:0x9ae8ee,size:5,sizeAttenuation:false,depthWrite:false,clippingPlanes:planes});
 const fill=new T.Mesh(new T.BufferGeometry(),fillMaterial),outline=new T.LineSegments(new T.BufferGeometry(),edgeMaterial);
 const marker=new T.Points(new T.BufferGeometry(),pointMaterial);
 for(const object of [fill,outline,marker]){object.matrixAutoUpdate=false;object.frustumCulled=false;object.visible=false;object.renderOrder=3;parent.add(object);}
 let key='',source:T.BufferGeometry|undefined;
 const clear=()=>{if(fill.geometry.getAttribute('position')===source?.getAttribute('position'))fill.geometry.deleteAttribute('position');fill.geometry.dispose();outline.geometry.dispose();marker.geometry.dispose();};
 const update=(feature:SurfaceSelection|undefined,host:T.Mesh|undefined,carrier?:Part)=>{
  fill.visible=outline.visible=marker.visible=false;if(!feature||!host)return;
  fill.visible=!!feature.surface;outline.visible=!!feature.surface||!!feature.curves?.length;
  marker.visible=feature.representation==='point-landmark'&&!!feature.anchor;
  const skull=feature.conceptId.startsWith('TA98SKULL:');
  const tunnel=skull&&/15\.(007|028|030)$/.test(feature.conceptId);
  // For broad areas of relief fade to the boundary on the selected
  // facets themselves. Keep exact outlines on openings and narrow rims.
  const relief=!!feature.tracks||skull&&!feature.variant&&
   /(?:07\.(004|014)|15\.(00[35689]|01[01245]|02[125679]|033|038))$/.test(feature.conceptId);
  if(fillMaterial.vertexColors!==relief){
   fillMaterial.vertexColors=relief;
   fillMaterial.needsUpdate=true;
  }
  // The female orbital plate spans carriers. Their internal joins
  // are material boundaries and must not read as separate sutures.
  const orbital=skull&&feature.conceptId.endsWith('07.011');
  if(relief||orbital)outline.visible=false;
  fillMaterial.color.setHex(feature.variant?0xa75c1d:skull?0x008e97:0x77d1db);
  edgeMaterial.color.setHex(feature.variant?0x68390c:skull?0x004f61:0x9ae8ee);
  fillMaterial.opacity=tunnel ? .35 : skull||feature.conceptId.startsWith('TA98HEART:') ? .6 : .3;
  fillMaterial.depthTest=edgeMaterial.depthTest=!tunnel&&!feature.conceptId.includes(':label-site:');
  if(key!==feature.conceptId||source!==host.geometry){
   clear();key=feature.conceptId;source=host.geometry;
   const variant=feature.variant;
   const p=variant?new T.Float32BufferAttribute(variant.xyz,3):source.getAttribute('position');
   const index=source.getIndex()!;
   const chosen=variant?new Uint32Array(variant.indices):new Uint32Array((feature.surface?.faces.length??0)*3);
   feature.surface?.faces.forEach((face,j)=>{
    for(let i=0;i<3;i++)chosen[j*3+i]=index.getX(face*3+i);
   });
   const lines:number[]=[];
   if(feature.tracks){
    fill.geometry=traceGeometry(p,chosen,feature.tracks,carrier);
   }else{
    const edges=new Map<number,{a:number;b:number;uses:number}>();
    // Weld positions for the boundary calculation only. UV and normal
    // copies remain separate in the source geometry and selection.
    const welded=new Map<string,number>(),ids=new Map<number,number>();
    const vertexKey=(i:number)=>{
     const known=ids.get(i);if(known!==undefined)return known;
     const pos=`${p.getX(i)},${p.getY(i)},${p.getZ(i)}`;
     let id=welded.get(pos);
     if(id===undefined){id=welded.size;welded.set(pos,id);}
     ids.set(i,id);return id;
    };
    for(let j=0;j<chosen.length;j+=3){
     for(let i=0;i<3;i++){
      const a=chosen[j+i],b=chosen[j+(i+1)%3],u=vertexKey(a),v=vertexKey(b);
      const edgeKey=Math.min(u,v)*p.count+Math.max(u,v);
      const edge=edges.get(edgeKey);
      if(edge)edge.uses++;else edges.set(edgeKey,{a,b,uses:1});
     }
    }
    fill.geometry=new T.BufferGeometry().setAttribute('position',p).setIndex(new T.BufferAttribute(chosen,1));
    const boundary=new Set<number>();
    for(const edge of edges.values())if(edge.uses===1)for(const i of [edge.a,edge.b]){
     if(relief)boundary.add(vertexKey(i));
     else lines.push(p.getX(i),p.getY(i),p.getZ(i));
    }
    if(relief){
     // Thin strips with only perimeter vertices must remain visible.
     const pairedSpines=/15\.01[01]$/.test(feature.conceptId);
     const interior=new Set<number>();
     for(const {a,b} of edges.values()){
      if(!boundary.has(vertexKey(a)))interior.add(vertexKey(b));
      if(!boundary.has(vertexKey(b)))interior.add(vertexKey(a));
     }
     const colors=new Uint8Array(p.count*4).fill(255);
     for(const [i,id] of ids){
      colors[4*i+3]=boundary.has(id)?(pairedSpines?0:interior.has(id)?12:132):196;
     }
     fill.geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,4,true));
    }
   }
   const local=(point:Point)=>carrier?organGeometryPoint(carrier,new T.Vector3(...point)).toArray():point;
   for(const curve of feature.curves??[])for(let i=0;i<curve.points.length-(curve.closed?0:1);i++)for(const point of [curve.points[i],curve.points[(i+1)%curve.points.length]])lines.push(...local(point));
   outline.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lines,3));
   marker.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(feature.anchor?local(feature.anchor.point):[],3));
  }
  for(const object of [fill,outline,marker]){object.matrix.copy(host.matrixWorld);object.matrixWorldNeedsUpdate=true;}
 };
 const dispose=()=>{clear();fill.removeFromParent();outline.removeFromParent();marker.removeFromParent();fillMaterial.dispose();edgeMaterial.dispose();pointMaterial.dispose();};
 return {update,dispose};
}

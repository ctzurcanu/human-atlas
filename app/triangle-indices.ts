type FaceList=Uint32Array|Uint16Array;

// Only these independent source records contain repeated oriented triangles.
// Limit the extra set allocation to those meshes and verify every repeat.
const repeated=new Set(['ZA:Ethmoid bone','ZA:Mandible:Bone',
 'DMTA:ZA:Ethmoid bone:A02.1.07.003','DMTA:ZA:Mandible:A02.1.15.002']);

/** Keep tiny anatomy at any scale. Never weld by position. Retain the first
 * occurrence, orientation and source order, including all UV/normal seams.
 * Only for independent index lists without face-range metadata. */
export function drawableTriangles(xyz:Float32Array,indices:FaceList,id?:string):FaceList{
 // The female cranial suture guides are zero-thickness ribbons. Their
 // second half is the exact reverse of the first, cancelling all normals.
 // The viewer, picker and section preview already draw both sides. Keep
 // the original bank and every seam. Never apply this to bone or walls.
 if(id?.startsWith('BDX:suture:')&&indices.length%6===0){
  const half=indices.length/2;
  let i=0;
  for(;i<half;i+=3){
   if(indices[i]!==indices[half+i+2]||indices[i+1]!==indices[half+i+1]||indices[i+2]!==indices[half+i])break;
  }
  if(i===half)indices=indices.subarray(0,half);
 }
 const n=xyz.length/3;
 // n^3 must fit exactly in a JS integer. Index 65535 is reserved in WebGL.
 const seen=id&&repeated.has(id)&&n<=200000?new Set<number>():undefined;
 let output:FaceList|undefined,write=0;
 for(let i=0;i<indices.length;i+=3){
  const ia=indices[i],ib=indices[i+1],ic=indices[i+2];
  const a=3*ia,b=3*ib,c=3*ic;
  const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
  const u=xyz[c]-xyz[a],v=xyz[c+1]-xyz[a+1],w=xyz[c+2]-xyz[a+2];
  let skip=y*w===z*v&&z*u===x*w&&x*v===y*u;
  if(!skip&&seen){
   const key=ia<ib&&ia<ic?(ia*n+ib)*n+ic:ib<ic?(ib*n+ic)*n+ia:(ic*n+ia)*n+ib;
   skip=seen.has(key);if(!skip)seen.add(key);
  }
  if(skip){
   if(!output){
    output=n<=65535?new Uint16Array(indices.length-3):new Uint32Array(indices.length-3);
    output.set(indices.subarray(0,i));
    write=i;
   }
  }else if(output){
   output[write++]=ia;output[write++]=ib;output[write++]=ic;
  }
 }
 return output?output.subarray(0,write):indices;
}

/** Some exported normals are exactly (0,0,0). Repair only referenced
 * vertices using the area-weighted normal of their own indexed face fan.
 * Do not smooth across a split, invent a direction for an opposing fan or
 * touch the shared bank. The shader fallback remains for ambiguous cases. */
export function drawableNormals(xyz:Float32Array,faces:FaceList,normals:Int16Array){
 const missing=new Map<number,number[]>();
 for(let i=0;i<normals.length;i+=3){
  if(!(normals[i]|normals[i+1]|normals[i+2]))missing.set(i,[0,0,0]);
 }
 if(!missing.size)return normals;
 for(let i=0;i<faces.length;i+=3){
  const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2];
  if(!missing.has(a)&&!missing.has(b)&&!missing.has(c))continue;
  const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
  const u=xyz[c]-xyz[a],v=xyz[c+1]-xyz[a+1],w=xyz[c+2]-xyz[a+2];
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
  for(const j of [a,b,c]){
   const fan=missing.get(j);if(!fan)continue;
   fan[0]+=nx;fan[1]+=ny;fan[2]+=nz;fan.push(nx,ny,nz);
  }
 }
 let result=normals;
 for(const [i,fan] of missing){
  const [x,y,z]=fan,length=Math.hypot(x,y,z);
  if(!length)continue;
  let coherent=true;
  for(let k=3;k<fan.length;k+=3){
   if(x*fan[k]+y*fan[k+1]+z*fan[k+2]<=0){coherent=false;break;}
  }
  if(!coherent)continue;
  if(result===normals)result=normals.slice();
  result[i]=Math.round(32767*x/length);
  result[i+1]=Math.round(32767*y/length);
  result[i+2]=Math.round(32767*z/length);
 }
 return result;
}

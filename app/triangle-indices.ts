/** Keep tiny anatomy at any scale. Discard only triangles with exactly zero
 * cross product. Shared catalogue buffers and surviving face order stay intact.
 * Call only for independent index lists without face-range metadata. */
export function drawableTriangles(xyz:Float32Array,indices:Uint32Array):Uint32Array{
 let output:Uint32Array|undefined,write=0;
 for(let i=0;i<indices.length;i+=3){
  const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2];
  const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
  const u=xyz[c]-xyz[a],v=xyz[c+1]-xyz[a+1],w=xyz[c+2]-xyz[a+2];
  if(y*w===z*v&&z*u===x*w&&x*v===y*u){
   if(!output){
    output=new Uint32Array(indices.length);
    output.set(indices.subarray(0,i));
    write=i;
   }
  }else if(output){
   output[write++]=indices[i];output[write++]=indices[i+1];output[write++]=indices[i+2];
  }
 }
 return output?output.subarray(0,write):indices;
}

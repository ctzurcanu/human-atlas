import * as T from 'three';

/** The canvas size in CSS pixels, kept current by the scene before each frame. */
export const screenLineResolution=new T.Vector2(1,1);

/**
 * A path (a fibre tract) drawn as a band of constant screen width, the same along its whole length at any zoom.
 * Its geometry lies on the centreline: each point twice, the normal attribute carrying the path's direction at full
 * length on one side of the band and reversed at half length on the other (scripts/brain_tracts.py). The band is
 * widened in clip space and lit as if facing the viewer, shaded across its width like a thin cord.
 */
export function applyScreenLine(material:T.Material,width:number){
 const base=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.customProgramCacheKey=()=>key.call(material)+`:screen-line-${width}`;
 material.onBeforeCompile=(shader,renderer)=>{
  base.call(material,shader,renderer);
  shader.uniforms.lineResolution={value:screenLineResolution};shader.uniforms.lineWidth={value:width};
  shader.vertexShader='uniform vec2 lineResolution; uniform float lineWidth; varying float lineSide;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {float side=length(objectNormal)>.75?1.:-1.;lineSide=side;
    vec4 ahead=projectionMatrix*modelViewMatrix*vec4(transformed+normalize(objectNormal)*side*.001,1.);
    vec2 d=(ahead.xy/ahead.w-gl_Position.xy/gl_Position.w)*lineResolution;d=dot(d,d)>1e-12?normalize(d):vec2(1.,0.);
    gl_Position.xy+=vec2(-d.y,d.x)*side*lineWidth/lineResolution*gl_Position.w;}`);
  shader.fragmentShader='varying float lineSide;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=vec3(0.,0.,1.);')
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.7+.3*sqrt(max(0.,1.-lineSide*lineSide));');
 };
}

/** A picker for such a path: the ray tested against its centreline segments, within `reach` (world units). */
export function screenLinePicker(pick:T.Mesh,reach=.0015){
 const geometry=pick.geometry,index=geometry.getIndex()!,segments:number[]=[];
 for(let q=0;q+2<index.count;q+=6)segments.push(index.getX(q),index.getX(q+2));
 const centreline=new T.BufferGeometry();centreline.setAttribute('position',geometry.getAttribute('position'));centreline.setIndex(segments);
 const line=new T.LineSegments(centreline);
 pick.raycast=(raycaster,intersects)=>{
  line.matrixWorld.copy(pick.matrixWorld);const threshold=raycaster.params.Line.threshold,found:T.Intersection[]=[];
  raycaster.params.Line.threshold=reach;
  try{line.raycast(raycaster,found);}finally{raycaster.params.Line.threshold=threshold;}
  for(const hit of found)intersects.push({...hit,object:pick});
 };
 return centreline;
}

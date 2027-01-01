import type {Atlas,SceneState} from './anatomy';
import type {Point3} from './section-plane';
import landmarks from './data/ta98-virtual-landmarks.json';

type Mark =
 | {kind:'point';at:Point3}
 | {kind:'plane';normal:0|1|2;at:number}
 | {kind:'line'|'arrow'|'axis';from:Point3;to:Point3};
export type Guide={code:string;name:string;color:string;marks:Mark[]};
export type GuideGroup={name:string;note:string;guides:Guide[]};
const cache=new WeakMap<Atlas,GuideGroup[]>();
const teal='#008478',blue='#3479d6',orange='#d65a25',purple='#9354cb';

// All positions are in assembled atlas metres. +X is the subject's left.
// TA98 supplies adjectives for the axes and names for the section planes.
export function virtualGroups(atlas:Atlas):GuideGroup[]{
 const hit=cache.get(atlas);if(hit)return hit;
 if(!atlas.sex||atlas.delivery?.sourceAtlasSha256!==landmarks[atlas.sex].source)return [];
 const frame=landmarks[atlas.sex],h=atlas.sex==='male'?1.83:1.715;
 const y=.63*h;
 // Paired model landmarks in assembled metres. Elbow and wrist are the
 // centres of the subject's left elbow capsule group and carpal bones.
 const male=atlas.sex==='male';
 const elbow:Point3=male?[.236,1.179,-.039]:[.183,1.090,-.055];
 const wrist:Point3=male?[.284,.907,.025]:[.227,.846,.021];
 const forearm:Point3=[(elbow[0]+wrist[0])/2,(elbow[1]+wrist[1])/2,(elbow[2]+wrist[2])/2];
 const shin:Point3=male?[.092,.270,-.032]:[.091,.296,-.022];
 const hand:Point3=male?[.296,.864,.035]:[.232,.808,.035];
 const foot:Point3=male?[.106,.039,.038]:[.090,.035,.028];
 const guide=(code:string,name:string,color:string,...marks:Mark[]):Guide=>({code,name,color,marks});
 const axis=(code:string,name:string,color:string,from:Point3,to:Point3)=>
  guide(code,name,color,{kind:'axis',from,to});
 const arrow=(code:string,name:string,color:string,from:Point3,to:Point3)=>
  guide(code,name,color,{kind:'arrow',from,to});
 const plane=(code:string,name:string,color:string,normal:0|1|2,...values:number[])=>
  guide(code,name,color,...values.map(at=>({kind:'plane' as const,at,normal})));
 const line=(code:string,name:string,color:string,z:number,xx:number[])=>
  guide(code,name,color,...xx.map((x):Mark=>({kind:'line',from:[x,h*.55,z],to:[x,h*.82,z]})));
 const point=(code:keyof typeof frame.points,name:string,color:string)=>
  guide(code,name,color,{kind:'point',at:frame.points[code] as Point3});
 const groups:GuideGroup[]=[
  {name:'Axes',note:'Double arrows show orientations in anatomical position.',guides:[
   axis('A01.0.00.001','Vertical axis',teal,[0,.02*h,0],[0,.99*h,0]),
   axis('A01.0.00.026','Transverse axis',blue,[-.25*h,y,0],[.25*h,y,0]),
   axis('A01.0.00.005','Sagittal axis',orange,[0,y,-.19*h],[0,y,.19*h]),
  ]},
  {name:'Section planes',note:'Examples in the intact body. Use Sections to cut the model.',guides:[
   plane('A01.2.00.001','Frontal (coronal)',blue,2,0),
   plane('A01.2.00.002','Horizontal',teal,1,h*.75),
   plane('A01.2.00.003','Sagittal',orange,0,h*.047),
   plane('A01.2.00.004','Median',purple,0,0),
   plane('A01.2.00.005','Paramedian',orange,0,-h*.016,h*.016),
   plane('A01.2.00.006','Transverse (axial)',teal,1,.51*h),
   plane('A01.2.00.008','Subcostal',orange,1,frame.subcostal),
   plane('A01.2.00.009','Supracristal',blue,1,frame.supracristal),
  ]},
  {name:'Directions',note:'Left and right belong to the subject. Arrows illustrate directions on the trunk.',guides:[
   arrow('A01.0.00.006','Right',blue,[0,y,0],[-.23*h,y,0]),
   arrow('A01.0.00.007','Left',teal,[0,y,0],[.23*h,y,0]),
   arrow('A01.0.00.011','Anterior',orange,[0,y,0],[0,y,.2*h]),
   arrow('A01.0.00.012','Posterior',purple,[0,y,0],[0,y,-.2*h]),
   arrow('A01.0.00.017','Superior',teal,[0,y,0],[0,h*.84,0]),
   arrow('A01.0.00.018','Inferior',blue,[0,y,0],[0,h*.41,0]),
   arrow('A01.0.00.009','Medial',purple,[-.14*h,.72*h,0],[-.015*h,.72*h,0]),
   arrow('A01.0.00.010','Lateral',orange,[.015*h,.72*h,0],[.14*h,.72*h,0]),
  ]},
  {name:'Trunk directions',note:'Examples on the trunk in anatomical position. Cranial and caudal refer to the head and tail ends.',guides:[
   arrow('A01.0.00.013','Ventral',orange,[0,.68*h,0],[0,.68*h,.15*h]),
   arrow('A01.0.00.014','Dorsal',purple,[0,.68*h,0],[0,.68*h,-.15*h]),
   arrow('A01.0.00.019','Cranial',teal,[-.05*h,y,0],[-.05*h,.85*h,0]),
   arrow('A01.0.00.020','Caudal',blue,[-.05*h,y,0],[-.05*h,.43*h,0]),
  ]},
  {name:'Limb directions',note:'Examples on the left limbs. Proximal points toward the elbow from the forearm, distal toward the wrist.',guides:[
   arrow('A01.0.00.035','Proximal',teal,forearm,elbow),
   arrow('A01.0.00.036','Distal',blue,forearm,wrist),
   arrow('A01.0.00.039','Radial',orange,forearm,[forearm[0]+.095,forearm[1]+.018,forearm[2]]),
   arrow('A01.0.00.040','Ulnar',purple,forearm,[forearm[0]-.095,forearm[1]-.018,forearm[2]]),
   arrow('A01.0.00.041','Fibular',orange,shin,[shin[0]+.085,shin[1],shin[2]]),
   arrow('A01.0.00.042','Tibial',purple,shin,[shin[0]-.085,shin[1],shin[2]]),
   arrow('A01.0.00.043','Palmar',teal,hand,[hand[0],hand[1],hand[2]+.105]),
   arrow('A01.0.00.044','Plantar',blue,foot,[foot[0],foot[1]-.095,foot[2]]),
  ]},
  {name:'Reference lines',note:'Vertical projections in front of or behind the trunk. Approximate, independent of skin depth.',guides:[
   line('A01.2.00.012','Anterior median',teal,.1*h,[0]),
   line('A01.2.00.015','Midclavicular',blue,.1*h,frame.midclavicular),
   guide('A01.2.00.019','Posterior axillary',purple,...[-1,1].map((sign):Mark=>{
    // Posterior fold projections at the trunk skin on each body.
    const x=sign*(male ? .176 : .126),z=male ? -.065 : -.054;
    return {kind:'line',from:[x,.55*h,z],to:[x,male ? 1.346 : 1.2691,z]};
   })),
   line('A01.2.00.020','Scapular',orange,-.1*h,frame.scapular),
   line('A01.2.00.022','Posterior median',purple,-.1*h,[0]),
  ]},
  {name:'Cranial points',note:'Estimated from skull surfaces.'+(atlas.sex==='female'?' Bregma and vertex coincide at this resolution.':''),guides:[
   point('A02.1.00.015','Nasion',orange),point('A02.1.00.016','Bregma',blue),
   point('A02.1.00.017','Lambda',teal),point('A02.1.00.033','Vertex',purple),
  ]},
 ];
 cache.set(atlas,groups);return groups;
}

export function virtualSelection(atlas:Atlas,value?:string|null){
 if(!value)return;
 const requested=new Set(value.split(','));
 const codes=virtualGroups(atlas).flatMap(g=>g.guides.map(a=>a.code)).filter(code=>requested.has(code));
 return codes.length?codes:undefined;
}

export function guideCheck(active:readonly string[],codes:readonly string[]){
 const count=codes.filter(code=>active.includes(code)).length;
 return !count?'false':count===codes.length?'true':'mixed';
}

export function toggleGuides(state:SceneState,codes:readonly string[],tree:'systems'|'ta98'):SceneState{
 const active=state.virtual??[];
 const status=guideCheck(active,codes);
 // Systems hides a partial branch. TA98 completes a partial branch.
 const hide=status==='true'||(status==='mixed'&&tree==='systems');
 const next=hide?active.filter(code=>!codes.includes(code)):[...new Set([...active,...codes])];
 return {...state,virtual:next.length?next:undefined};
}

export function toggleGuide(state:SceneState,code:string):SceneState{
 return toggleGuides(state,[code],'ta98');
}

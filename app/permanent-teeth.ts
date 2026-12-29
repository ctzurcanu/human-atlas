import type {Concept} from './anatomy';

// FDI quadrants follow the patient's right and left. The female source IDs
// use Universal numbers. The male source has no third molars.
const quadrants=[
 [1,'Upper','right',[8,7,6,5,4,3,2,1]],
 [2,'Upper','left', [9,10,11,12,13,14,15,16]],
 [3,'Lower','left', [24,23,22,21,20,19,18,17]],
 [4,'Lower','right',[25,26,27,28,29,30,31,32]],
] as const;
const positions=[
 ['central incisor','medial incisor','004'],
 ['lateral incisor','lateral incisor','004'],
 ['canine','canine','005'],
 ['first premolar','first premolar','006'],
 ['second premolar','second premolar','006'],
 ['first molar','first molar tooth','007'],
 ['second molar','second molar tooth','007'],
 ['third molar',null,'008'],
] as const;

/** Name only whole teeth in the reviewed permanent, arcade and class selections. */
export function permanentTeeth(sex:'male'|'female',source:Map<string,Concept>,groups:Concept[]){
 const members=new Map(groups.filter(c=>c.ta98Kind==='exact'&&c.ta98Term?.startsWith('A05.1.03.'))
  .map(c=>[c.ta98Term!.slice(-3),new Set(c.elements)]));
 const teeth=new Map<string,Concept>(),parts=new Map<string,string>();
 for(const [quadrant,jaw,side,universal] of quadrants){
  const upper=jaw==='Upper';
  for(const [index,[position,maleSource,term]] of positions.entries()){
   if(sex==='male'&&!maleSource)continue;
   const id=sex==='male'?'ZA:'+jaw+' '+maleSource+'.'+side[0]:'LOCAL:female:tooth_'+universal[index];
   const c=source.get(id);
   if(!c||c.ta98Term!=='A05.1.03.'+term)continue;
   const fdi=quadrant*10+index+1;
   const name=jaw+' '+position+' tooth [FDI '+fdi+'] ('+side+')';
   if(!['001','077',upper?'002':'003',term].every(code=>c.elements.every(e=>members.get(code)?.has(e))))continue;
   if(sex==='female'){
    if(c.elements.length!==1||!c.elements[0].startsWith(id+':')||!c.name.includes('[FDI '+fdi+']'))continue;
    parts.set(c.elements[0],name);
   }else{
    const roles=[['Teeth','009','Crown'],['Teeth-roots','031','Root']];
    if(!upper&&position==='first molar')roles.push(['Dentine','055','Dentine']);
    if(c.elements.length!==roles.length||!roles.every(([suffix,code])=>
     c.elements.includes(id+':'+suffix)&&members.get(code)?.has(id+':'+suffix)))continue;
    for(const [suffix,,role] of roles)parts.set(id+':'+suffix,name+' · '+role);
   }
   const aliases=[...(c.aliases??[]),c.name,'FDI '+fdi,jaw+' '+side+' '+position,
    (upper?'Maxillary':'Mandibular')+' '+side+' '+position];
   teeth.set(id,{...c,name,aliases:[...new Set(aliases)]});
  }
 }
 return {teeth,parts};
}

// Older links used the source label, including the female quadrant in parentheses.
export function permanentToothAlias(concepts:Concept[],query:string){
 if(!/\b(?:FDI|incisor|canine|premolar|molar)\b/i.test(query))return;
 const key=query.toLowerCase();
 return concepts.find(c=>c.ta98Term?.startsWith('A05.1.03.')&&c.name.includes('[FDI ')&&
  c.aliases?.some(alias=>alias.toLowerCase()===key));
}

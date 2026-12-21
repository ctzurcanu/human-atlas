import {useState,type CSSProperties} from 'react';
import {Check,ChevronDown,ChevronRight,Layers,Minus} from 'lucide-react';
import type {Atlas,SceneState} from './anatomy';
import {terminologyForConcept} from './anatomical-terminology';
import {guideCheck,toggleGuide,toggleGuides,virtualGroups} from './virtual-anatomy';

type Props={tree:'systems'|'ta98';atlas:Atlas;state:SceneState;setState:(update:(s:SceneState)=>SceneState)=>void};
const depth=(n:number)=>({'--tree-depth':n} as CSSProperties);

export default function VirtualTree({tree,atlas,state,setState}:Props){
 const groups=virtualGroups(atlas),active=state.virtual??[];
 const [expanded,setExpanded]=useState<string[]>([]);
 if(!groups.length)return null;
 const toggle=(code:string)=>setState(s=>toggleGuide(s,code));
 const check=(name:string,codes:string[])=>{
  const status=guideCheck(active,codes);
  const hide=status==='true'||(status==='mixed'&&tree==='systems');
  return <button type="button" className="tree-check" role="checkbox" aria-label={'Show '+name} aria-checked={status} data-state={status}
   title={(hide?'Hide ':'Show ')+name} onClick={()=>setState(s=>toggleGuides(s,codes,tree))}>
   {status==='true'?<Check size={12}/>:status==='mixed'?<Minus size={12}/>:null}
  </button>;
 };
 const branch=(name:string,n:number,codes:string[])=>{
  const open=expanded.includes(name);
  const expand=()=>setExpanded(old=>old.includes(name)?old.filter(k=>k!==name):[...old,name]);
  return <div className={'tree-row '+(n?'tree-system':'tree-root')} style={depth(n)}>
   <button type="button" className="tree-expander" aria-label={(open?'Collapse ':'Expand ')+name} aria-expanded={open} data-connect-key={'virtual:'+name} onClick={expand}>{open?<ChevronDown size={13}/>:<ChevronRight size={13}/>}</button>
   <button type="button" className="tree-label" aria-label={name} aria-expanded={open} onClick={expand}>{!n&&<Layers size={13}/>}<span className="tree-name">{name}</span><span className="tree-count">{codes.length}</span></button>
   {check(name,codes)}
  </div>;
 };
 return <section aria-label="Virtual" className="virtual-tree">
  {branch('Virtual',0,groups.flatMap(g=>g.guides.map(guide=>guide.code)))}
  {expanded.includes('Virtual')&&<>
   <p className="virtual-note">Guides use the assembled body position. {active.length} shown.</p>
   {groups.map(group=><div key={group.name}>
    {branch(group.name,1,group.guides.map(guide=>guide.code))}
    {expanded.includes(group.name)&&<>
     <p className="virtual-note">{group.note}</p>
     {group.guides.map(({code,name,color})=>{
      const checked=active.includes(code),term=terminologyForConcept('',code);
      return <div key={code} className="tree-row tree-leaf" style={depth(2)}>
       <button type="button" className="tree-label" aria-label={name} title={code+' · '+term.latin} aria-pressed={checked} onClick={()=>toggle(code)}>
        <span className="tree-dot" style={{background:color}}/><span className="tree-name">{name}</span>
       </button>
       {check(name,[code])}
      </div>;
     })}
    </>}
   </div>)}
  </>}
 </section>;
}

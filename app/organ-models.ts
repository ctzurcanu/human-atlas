import type {Atlas,Part} from './anatomy';

export type SeparateOrganModel={id:string;name:string;model:string;meshCount:number;parentConceptId:string;parentName:string;parentTerm:string;overviewPartIds:string[];inPlace?:boolean;partMap?:Record<string,string[]>};
export type OrganOverview={wholeConceptId:string;partIds:string[];systemPath:string[]};
export type OrganModelCatalogue=Atlas&{hostPartMap?:Record<string,string[]>;separateOrganModels?:SeparateOrganModel[];organOverviews?:OrganOverview[]};

/** Count actual meshes in this catalogue once, regardless of term aliases. */
export function meshCount(parts:readonly Part[]):number{
 return new Set(parts.filter(p=>!p.suppressed&&p.indexCount>0).map(p=>p.id)).size;
}
export function separateOrganModels(atlas:Atlas,item:{id?:string;name:string;term?:string}):SeparateOrganModel[]{
 return (atlas as OrganModelCatalogue).separateOrganModels?.filter(model=>model.parentConceptId===item.id||model.parentTerm===item.term||model.parentName.toLowerCase()===item.name.toLowerCase())??[];
}
export function separateOrganModelUrl(model:SeparateOrganModel):string{
 return `?model=${encodeURIComponent(model.model)}&tree=systems`;
}
/** A model placed on this body's own organ opens with the same camera and selection, so it replaces the organ in place. */
export const OPEN_IN_PLACE='atlas-open-in-place';
export function openInPlace(model:SeparateOrganModel){window.dispatchEvent(new CustomEvent(OPEN_IN_PLACE,{detail:{model:model.model}}));}
/** Part ids of this catalogue as the ids of the model being opened in place (the host body's ids map to the organ model's and back). */
export function inPlacePartIds(atlas:Atlas|null|undefined,target:string,ids:readonly string[]):string[]{
 const catalogue=atlas as OrganModelCatalogue|null|undefined;
 const map=catalogue?.separateOrganModels?.find(model=>model.model===target&&model.inPlace)?.partMap??catalogue?.hostPartMap;
 return map?[...new Set(ids.flatMap(id=>map[id]??[id]))]:[...ids];
}

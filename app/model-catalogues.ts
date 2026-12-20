import {localTa98LayerCatalogue} from './local-ta98-layer-catalogue';

const published = [
 {value:'male-ta98',label:'Male TA98'},
 {value:'sliced-vk',label:'Male · Visible Korean sliced'},
 {value:'female-ta98',label:'Female · TA98'},
 {value:'brain-ta98',label:'Brain · TA98 detailed'},
 {value:'embryo',label:'Embryo 3month'},
 {value:'cell',label:'Human eukaryotic cell'},
 {value:'eye-ta98',label:'Left Eye'},
 {value:'retina-ta98',label:'Retinal Tissue'},
] as const;
export const legacyMaleModels = [
 {value:'male-full',label:'Male · full resolution + skin'},
 {value:'male-detail',label:'Male · detailed'},
 {value:'male',label:'Male · standard'},
] as const;
const local = [
 {value:'local-eye-ta98',label:'Left eye · TA98 detailed'},
 {value:'local-retina-ta98',label:'Retinal tissue · TA98 detailed'},
 {value:'liver-unit',label:'Liver · microscopic unit (1000×)'},
 {value:'local-spinal-cord',label:'Spinal cord · detailed'},
 {value:'local-ta98',label:'Male · TA98 combined review'},
 {value:'local-female-ta98',label:'Female · TA98 review'},
 {value:'local-reference',label:'Male · reference GLBs'},
 {value:'local-male',label:'Male · local source model'},
 {value:'local-female',label:'Female · local source model'},
] as const;
export type Model = (typeof published | typeof legacyMaleModels | typeof local)[number]['value'];
export function availableModels(dev:boolean, maleTa98:boolean) {
 return [...published.filter(c=>maleTa98 || c.value!=='male-ta98'), ...(dev ? [...legacyMaleModels,...local] : [])];
}
export const combinedTa98 = (model:string) => ['female-ta98','male-ta98','local-ta98','local-female-ta98'].includes(model);
export const maleTa98Path = '/models/male-ta98/atlas.json';
export function modelCataloguePath(model:Model, query:URLSearchParams, dev:boolean, embryo?:string):string {
 const review = localTa98LayerCatalogue(model,query,dev);
 if (review) return review;
 switch (model) {
  case 'male-ta98': return maleTa98Path;
  case 'brain-ta98': return query.get('host')==='male-ta98' ? '/models/brain-ta98/atlas-male.json' : '/models/brain-ta98/atlas.json';
  case 'female-ta98': return dev ? '/local-models/female-ta98-pages-by-system-preview/atlas-local.json' : '/models/female-ta98/atlas.json';
  case 'eye-ta98': return '/models/eye-ta98/atlas.json';
  case 'retina-ta98': return '/models/retina-ta98/atlas.json';
  case 'local-eye-ta98': return '/local-models/eye-ta98/atlas.json';
  case 'local-retina-ta98': return '/local-models/retina-ta98/atlas.json';
  case 'local-spinal-cord': return '/local-models/organ-models/spinal-cord/atlas.json';
  case 'liver-unit': return '/local-models/geometry-workbench/liver-completion/completion-v155/microscopic-atlas.json';
  case 'local-female-ta98': return query.get('delivery')==='0' ? '/local-models/ta98-female.json' : '/local-models/ta98-female-runtime.json';
  case 'local-ta98': return query.get('delivery')==='1' ? '/local-models/ta98-runtime.json' : '/local-models/ta98-male.json';
  case 'local-reference': return '/local-models/reference.json';
  case 'local-male': return '/local-models/male.json';
  case 'local-female': return '/local-models/female.json';
  case 'sliced-vk': return '/models/sliced-vk/atlas.json';
  case 'male-full': case 'male-detail': return '/models/atlas-male-complete.json';
  case 'embryo': return embryo || '/models/embryo-3month/atlas.json';
  case 'cell': return '/models/atlas-cell.json';
  case 'male': return '/models/atlas.json';
 }
}

export type ItemCount = {selectable:number; total:number};
export function modelMenuLabel(label:string, count:ItemCount|undefined) {
 if (!count) return label + ' · unavailable';
 const n = count.selectable.toLocaleString();
 return label + ' · ' + (count.selectable===count.total ? n + ' items' : n + ' selectable / ' + count.total.toLocaleString() + ' total');
}

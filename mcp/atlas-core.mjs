let terminology={byConcept:{}};
let loadCatalogue;
let catalogueRevision;
export function configureAtlasData(loader, terms, revisionOf){loadCatalogue=loader;terminology=terms;catalogueRevision=revisionOf;catalogues.clear();}
export function conceptTerminology(concept, terms=terminology){
  if(concept.ta98Kind==='parent')return null;
  const id=concept.id, indexed=terms.byConcept[id];
  if(concept.ta98Term){
    if(indexed?.ta98===concept.ta98Term)return indexed;
    return terms.byCode?.[concept.ta98Term]??{ta98:concept.ta98Term};
  }
  return indexed??(/^FMA:?\d+$/.test(id)?{ta98:null,tha:null,fma:'FMA:'+id.replace(/^FMA:?/,''),latin:null}:null);
}


export const VIEWER_URL = 'https://ctzurcanu.github.io/human-atlas/';
export const MODELS = {
  'male-ta98': 'male-ta98/atlas.json',
  'sliced-vk': 'sliced-vk/atlas.json',
  'eye-ta98': 'eye-ta98/atlas.json',
  'retina-ta98': 'retina-ta98/atlas.json',
  'male-detail': 'atlas-male-complete.json',
  'male-full': 'atlas-male-complete.json',
  male: 'atlas.json',
  'female-ta98': 'female-ta98/atlas.json',
  'brain-ta98': 'brain-ta98/atlas.json',
  embryo: 'embryo-3month/atlas.json',
  cell: 'atlas-cell.json',
  'local-reference': 'reference.json',
  'local-male': 'male.json',
  'local-female': 'female.json',
};
// The models the MCP offers unless every model is asked for (createServer({allModels:true})).
export const DEFAULT_MODELS = ['male-ta98', 'sliced-vk', 'female-ta98', 'brain-ta98', 'embryo', 'cell', 'eye-ta98', 'retina-ta98'];
export const VIEWS = ['three-quarter', 'front', 'back', 'side', 'right', 'superior', 'inferior'];
export const HIERARCHIES = ['systems', 'regions', 'depth', 'guest:ta98','guest:genes','guest:cell-types','guest:physiology','guest:dermatomes-myotomes','guest:drugs','guest:physical-exercise','guest:chakras'];
export const REGIONS = ['all', 'head-neck', 'torso', 'upper-right', 'upper-left', 'lower-right', 'lower-left'];
export const DEPTH_LAYERS = ['skin', 'superficial-veins', 'investing-fascia', 'superficial-muscles', 'second-muscles', 'intermediate-muscles', 'deep-muscles', 'deepest-muscles', 'visceral-coverings', 'anterior-organs', 'deep-organs', 'deep-vessels', 'lymphatic', 'deep-nerves', 'ligaments', 'other', 'thoracic-bones', 'limb-bones', 'other-bones', 'spine', 'skull'];
export const SECTION_AXES = ['axial', 'sagittal', 'coronal', 'oblique'];
export const EMBED_CONTROLS = ['model', 'search', 'study', 'sections', 'systems', 'camera', 'explode', 'details', 'open', 'download'];
export const DEFAULT_LAYERS = [
  'cardiac', 'sensory', 'skeletal', 'muscular', 'arterial', 'venous', 'nervous',
  'respiratory', 'digestive', 'urinary', 'lymphatic', 'endocrine', 'reproductive', 'connective',
];

const catalogues = new Map();
export function catalogue(model = 'male-ta98') {
  const filename = MODELS[model];
  if (!filename) throw new Error(`Unknown model: ${model}`);
  const revision=catalogueRevision?.(model,filename);
  const cached=catalogues.get(model);
  if (!cached || cached.revision!==revision) {
    const atlas=loadCatalogue(model,filename);
    catalogues.set(model,{revision,atlas});
    return atlas;
  }
  return cached.atlas;
}
export function anatomyOptions(model = 'male-ta98') {
  const atlas = catalogue(model);
  const counts = new Map();
  for (const part of atlas.parts) counts.set(part.system, (counts.get(part.system) ?? 0) + 1);
  return {model, models:DEFAULT_MODELS, systems:[...counts].map(([id,pieces])=>({id,pieces})), hierarchies:model==='cell'?HIERARCHIES.filter(id=>id!=='depth'):HIERARCHIES, regions:model==='cell'?['all']:REGIONS, depthLayers:model==='cell'?[]:DEPTH_LAYERS, views:VIEWS, controls:EMBED_CONTROLS};
}

const normalize = value => value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
const plainName = value => normalize(value.replace(/\s*\((?:left|right)\)$/i, ''));
const termsFor = value => {
  const term = normalize(value).replace(/^atlas:/, '');
  const side = /^(left|right)\s+(.+)$/.exec(term);
  const suffix = /^(.+) \((left|right)\)$/.exec(term);
  if(side)return [term,`${side[2]} (${side[1]})`];
  return suffix?[`${suffix[2]} ${suffix[1]}`,term]:[term];
};
export const terminologyValues = (concept,terms=terminology) => {const term=conceptTerminology(concept,terms);return term?[term.ta98,term.ta98&&`TA98:${term.ta98}`,term.tha,term.fma,term.ontology,term.latin,term.latin&&`La:${term.latin}`].filter(Boolean):[];};

export function searchAnatomy(query, model = 'male-ta98', limit = 20) {
  const terms = termsFor(query);
  const term = terms.at(-1);
  if (!term) throw new Error('Enter an anatomical structure or atlas ID.');
  const atlas = catalogue(model);
  return atlas.concepts
    .filter(concept => concept.searchText?terms.some(t=>concept.searchText.includes(t)):terms.some(t=>normalize(concept.name).includes(t)) || normalize(concept.id).includes(term) || [...terminologyValues(concept),...(concept.aliases??[])].some(value=>normalize(value).includes(term)))
    .map(concept=>({concept,score:normalize(concept.id)===term||terms.includes(normalize(concept.name))||concept.aliases?.some(a=>normalize(a)===term)?0:plainName(concept.name)===term?1:normalize(concept.name).startsWith(term)?2:3}))
    .sort((a, b) => {
      return a.score-b.score || a.concept.name.length-b.concept.name.length || a.concept.name.localeCompare(b.concept.name) || a.concept.id.localeCompare(b.concept.id);
    })
    .slice(0, limit)
    .map(({concept}) => ({id: concept.id, name: concept.name, pieces: concept.elements.length, terminology:conceptTerminology(concept)}));
}

export function resolveAnatomy(structure, model = 'male-ta98') {
  const terms = termsFor(structure), term = terms.at(-1);
  if (!term) throw new Error('Enter an anatomical structure or atlas ID.');
  const atlas = catalogue(model);
  const code=/^(?:ta98:)?(a\d{2}\.\d\.\d{2}\.\d{3}[fm]?)$/.exec(term)?.[1].toUpperCase();
  if(code&&(model==='male-ta98'||model==='female-ta98')){
    // Index only code lookups. Keep literal IDs ahead of reviewed groups
    // and retain the first matching concept when imported IDs repeat.
    // The catalogue cache entry is replaced on revision or loader change.
    const entry=catalogues.get(model);
    if(!entry.codes){
      const ids=new Map(),groups=new Map(),contexts=new Map();
      for(const c of atlas.concepts){
        const key=normalize(c.id);
        if(/^(?:ta98:)?a\d{2}\./.test(key)&&!ids.has(key))ids.set(key,c);
        if(c.ta98Kind==='parent'&&c.ta98Term&&c.id==='TA98CONTEXT:'+c.ta98Term&&!contexts.has(c.ta98Term))contexts.set(c.ta98Term,c);
        if(c.ta98Kind==='exact'&&c.ta98Term&&c.id==='TA98BODY:'+c.ta98Term&&!groups.has(c.ta98Term))groups.set(c.ta98Term,c);
      }
      entry.codes={ids,groups,contexts};
    }
    const selection=entry.codes.ids.get(term)??entry.codes.groups.get(code)??entry.codes.contexts.get(code);
    if(selection)return [selection];
  }else{
    const byId=atlas.concepts.find(concept=>terms.includes(normalize(concept.id)));
    if(byId)return [byId];
  }
  // A detailed ocular model can tag both the whole TA selection and its
  // individual constituent parts with the same code. Use the authored set.
  if(model==='eye-ta98'||model==='retina-ta98'){
    const code=/^(?:ta98:)?(a\d{2}\.\d\.\d{2}\.\d{3}[fm]?)$/.exec(term)?.[1].toUpperCase();
    if(code){
      const whole=atlas.concepts.find(c=>c.id==='TA:'+code&&c.ta98Term===code&&c.ta98Kind==='exact');
      if(whole)return [whole];
    }
  }
  const exact = atlas.concepts.filter(concept => terms.includes(normalize(concept.name)));
  if (exact.length === 1) return exact;
  if (exact.length > 1) {
    // one structure drawn by several sources (no two TA98 terms among them): the concept that holds all the others'
    // pieces, else all of them together
    const codes = new Set(exact.map(c => c.ta98Kind === 'parent' ? null : c.ta98Term).filter(Boolean));
    if (codes.size <= 1) {
      const whole = exact.find(c => {const own = new Set(c.elements); return exact.every(o => o.elements.every(e => own.has(e)));});
      return whole ? [whole] : exact;
    }
    throw new Error(`Several structures have that name. Use an exact atlas ID: ${exact.slice(0, 8).map(c => c.id).join(', ')}`);
  }
  const bilateral = atlas.concepts.filter(concept => plainName(concept.name) === term);
  if (bilateral.length === 2 && bilateral.some(c => /\(left\)$/i.test(c.name)) && bilateral.some(c => /\(right\)$/i.test(c.name))) return bilateral;
  const byTerminology = atlas.concepts.filter(concept=>terminologyValues(concept).some(value=>normalize(value)===term));
  if(byTerminology.length===1)return byTerminology;
  if(byTerminology.length>1)throw new Error(`Several structures share that terminology ID or Latin name. Use an exact atlas ID: ${byTerminology.slice(0,8).map(c=>c.id).join(', ')}`);
  const suggestions = searchAnatomy(structure, model, 8);
  throw new Error(suggestions.length
    ? `No exact structure match for "${structure}". Search results: ${suggestions.map(c => `${c.name} [${c.id}]`).join('; ')}`
    : `No modeled structure matches "${structure}" in ${model}.`);
}

function resolvePieces(terms, model) {
  const atlas = catalogue(model);
  return [...new Set(terms.flatMap(term => {
    const part = atlas.parts.find(part => part.id === term);
    return part ? [part.id] : resolveAnatomy(term, model).flatMap(concept => concept.elements);
  }))];
}
function fraction(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) throw new Error(`${name} must be between 0 and 1.`);
}
export function anatomyView({structure, structures = [], model = 'male-ta98', view = 'three-quarter', context = 0.18, controls, hierarchy = 'systems', guestUrls = [], systems, depthHidden = [], hidden = [], region = 'all', explode = 0, skinOpacity, labels = true, isolate = false, section, sections, activeSection = 0, camera, focus, rotate},viewerUrl=VIEWER_URL) {
  if (!VIEWS.includes(view)) throw new Error(`Unknown view: ${view}`);
  fraction(context, 'Context');
  fraction(explode, 'Explode');
  if (rotate && explode > .04) throw new Error('Auto rotation is available only when the model is assembled.');
  if (isolate && explode > 0) throw new Error('Isolation and Explode cannot be active together.');
  if (skinOpacity !== undefined) fraction(skinOpacity, 'Skin opacity');
  if ((!HIERARCHIES.includes(hierarchy) && !/^guest:[a-z0-9][a-z0-9-]{0,63}$/.test(hierarchy)) || hierarchy === 'depth' && model === 'cell') throw new Error(`Unknown hierarchy for ${model}: ${hierarchy}`);
  if (!Array.isArray(guestUrls) || guestUrls.some(value => {try{return typeof value!=='string'||!['http:','https:'].includes(new URL(value).protocol);}catch{return true;}})) throw new Error('Guest hierarchies require HTTP or HTTPS JSON URLs.');
  if (hierarchy.startsWith('guest:') && !HIERARCHIES.includes(hierarchy) && !guestUrls.length) throw new Error('A custom guest hierarchy needs a guest URL.');
  if (!REGIONS.includes(region) || region !== 'all' && model === 'cell') throw new Error(`Unknown region for ${model}: ${region}`);
  if (!Array.isArray(structures) || structures.some(item => typeof item !== 'string')) throw new Error('Structures must be a list of names or IDs.');
  if (!Array.isArray(hidden) || hidden.some(item => typeof item !== 'string')) throw new Error('Hidden pieces must be a list of names or IDs.');
  if (!Array.isArray(depthHidden) || depthHidden.some(id => !DEPTH_LAYERS.includes(id)) || depthHidden.length && model === 'cell') throw new Error('Unknown or unavailable depth layer.');
  if (sections!==undefined&&(!Array.isArray(sections)||sections.length<1||sections.length>2))throw new Error('Sections must contain one or two cuts.');
  const cuts=sections??(section?[section]:[]);
  if(!Number.isInteger(activeSection)||activeSection<0||activeSection>=Math.max(1,cuts.length))throw new Error('Invalid active section.');
  for(const cut of cuts){if(cut===null)continue;if(!cut||!SECTION_AXES.includes(cut.axis)||typeof cut.position!=='number'||typeof cut.flip!=='boolean'||cut.azimuth!==undefined&&(!Number.isFinite(cut.azimuth)||cut.azimuth< -180||cut.azimuth>180)||cut.elevation!==undefined&&(!Number.isFinite(cut.elevation)||cut.elevation< -90||cut.elevation>90))throw new Error('Invalid cross-section.');fraction(cut.position,'Section position');}
  if (camera && (!Array.isArray(camera) || ![6, 8].includes(camera.length) || camera.some(n => typeof n !== 'number' || !Number.isFinite(n) || Math.abs(n) >= 1000) || Math.hypot(camera[0]-camera[3],camera[1]-camera[4],camera[2]-camera[5]) <= .001)) throw new Error('Camera must contain a valid position and target (six or eight numbers).');
  if (controls !== undefined && (!Array.isArray(controls) || controls.some(control => !EMBED_CONTROLS.includes(control)))) throw new Error('Unknown embed control.');
  const atlas = catalogue(model);
  const terms = [...(structure ? [structure] : []), ...structures];
  const matches = terms.flatMap(term => {
    const part = atlas.parts.find(part => part.id === term);
    const concept=atlas.concepts.find(item=>item.id===term);
    return concept ? [concept] : part ? [{...part,elements:[part.id]}] : resolveAnatomy(term, model);
  });
  const selected = [...new Set(matches.flatMap(concept => concept.elements))];
  if (isolate && !selected.length) throw new Error('Isolation requires a selected structure.');
  const parts = new Map(atlas.parts.map(part => [part.id, part]));
  const availableSystems = new Set(atlas.parts.map(part => part.system));
  const visibleSystems = systems ?? (['cell','embryo','brain-ta98','eye-ta98','retina-ta98','sliced-vk'].includes(model)?[...availableSystems]:model==='male-ta98'||model==='local-reference'?[...DEFAULT_LAYERS,'integumentary']:DEFAULT_LAYERS);
  if (!Array.isArray(visibleSystems) || visibleSystems.some(id => !availableSystems.has(id))) throw new Error('Unknown system for this model.');
  const hiddenPieces = resolvePieces(hidden, model);
  const url = new URL(model.startsWith('local-')?'http://localhost:3016/':viewerUrl);
  const params = url.searchParams;
  params.set('model', model);
  params.set('view', view);
  matches.forEach(concept => params.append('select', concept.id));
  params.set('layers', [...new Set(visibleSystems)].join(','));
  params.set('context', String(context));
  params.set('skin', String(skinOpacity ?? (model==='cell'?.18:model==='male-full'||model==='local-reference'?1:model==='male-ta98'||model==='eye-ta98'||model==='retina-ta98'||model.startsWith('local-')?0:.1)));
  params.set('region', region);
  if (hierarchy !== 'systems') params.set('tree', hierarchy);
  guestUrls.forEach(source=>params.append('guest',source));
  if (depthHidden.length) params.set('depth', [...new Set(depthHidden)].join(','));
  hiddenPieces.forEach(id => params.append('hide', id));
  if (explode) params.set('explode', String(explode));
  if (rotate) params.set('rotate', '1');
  if (!labels) params.set('labels', '0');
  if (isolate) params.set('isolate', '1');
  const writeSection=(cut,suffix)=>{if(!cut)return;params.set('cut'+suffix,cut.axis);params.set('slice'+suffix,String(cut.position));if(cut.flip)params.set('flip'+suffix,'1');if(cut.axis==='oblique'){params.set('azimuth'+suffix,String(cut.azimuth??35));params.set('elevation'+suffix,String(cut.elevation??30));}};
  writeSection(cuts[0],'');if(cuts.length===2){params.set('sections','2');writeSection(cuts[1],'2');if(activeSection===1)params.set('sectionTab','2');}
  if (camera) params.set('camera', camera.join(','));
  if (focus ?? selected.length > 0) params.set('focus', '1');
  params.set('embed', '1');
  if (controls !== undefined) params.set('ui', [...new Set(controls)].join(','));
  const iframe = `<iframe src="${url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}" title="Atlas interactive anatomy viewer" loading="lazy" style="width:100%;height:600px;border:0" allowfullscreen></iframe>`;
  return {
    model,
    structures: matches.map(concept => ({id: concept.id, name: concept.name, pieces: concept.elements.length, terminology:conceptTerminology(concept)})),
    systems: [...new Set(selected.map(id => parts.get(id)?.system).filter(Boolean))],
    selectedPieces: selected,
    hiddenPieces,
    url: url.href,
    iframe,
  };
}

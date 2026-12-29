import {SYSTEMS,structureName,type Atlas,type Part,type SystemId} from './anatomy';
import {displayLaterality,structureLabelName} from './laterality';
import {taChapterForConcept,taEntityForConcept,taHierarchyForConcept,terminologyForConcept,terminologyForGroup,type Terminology} from './anatomical-terminology';
import {isSkinPart} from './depth-layers';
import {vascularWallIntegrations} from './vascular-wall';
import {diaphragmControlRegistry} from './diaphragm-controls';
import {liverControlRegistry} from './liver-controls';
import {liverCompletionRegistry} from './liver-completion-controls';
import {hepaticConnectionRegistry,hepaticConnectionRole} from './hepatic-connection-controls';
import {spinalCordRegistry} from './spinal-cord-controls';
import {tongueRegistry} from './tongue-controls';
import {carotidSurfaceReferenceEntries} from './carotid-surface-features';
import {catalogueTa98TermParts,type Ta98TermBinding} from './ta98-term-bindings';
import {reviewedPancreaticVenousPair} from './pancreatic-venous-relations';

export type AnatomyEntry={regionPrefix?:string[];regionAncestry?:string[];id:string;name:string;system:SystemId;region:string;location:string[];ancestry:string[];ancestryTerms?:Record<string,Terminology>;taParentConcept?:string;ta98Term?:string;ta98Kind?:'exact'|'parent';parts:Part[];terminology:Terminology;assemblySystemPath?:string[];assemblyMajorSystem?:MajorSystemId;selectionOnly?:true};
export type AnatomyNode=
 | {kind:'group';id:string;name:string;nodes:AnatomyNode[];parts:Part[];terminology:Terminology;itemCount?:number}
 | {kind:'bilateral';id:string;name:string;entries:AnatomyEntry[];parts:Part[];terminology:Terminology}
 | {kind:'entry';id:string;name:string;entry:AnatomyEntry;parts:Part[]};
export const REGION_ORDER=['Laterality','Head & neck','Torso & pelvis','Upper limbs','Lower limbs','Whole body & spanning'];
/** The top Regions branch of an entry: its body region, or Laterality in an organ model divided by side. */
export const regionCategory=(entry:Pick<AnatomyEntry,'region'|'regionPrefix'>)=>entry.regionPrefix?.[0]??entry.region;
const CELL_COMPARTMENTS=['Cell boundary','Nucleus','Cytoplasm'];
export const displaySystemFor=(system:SystemId):SystemId=>system==='regions'?'integumentary':system;
export const MAJOR_SYSTEMS=[
 {id:'respiratory',name:'Respiratory system',source:'respiratory'},
 {id:'digestive',name:'Digestive system',source:'digestive'},
 {id:'circulatory',name:'Circulatory system',source:'cardiac'},
 {id:'urinary',name:'Urinary system',source:'urinary'},
 {id:'integumentary',name:'Integumentary system',source:'integumentary'},
 {id:'skeletal',name:'Skeletal system',source:'skeletal'},
 {id:'muscular',name:'Muscular system',source:'muscular'},
 {id:'endocrine',name:'Endocrine system',source:'endocrine'},
 {id:'exocrine',name:'Exocrine system',source:'digestive'},
 {id:'lymphatic',name:'Lymphatic system',source:'lymphatic'},
 {id:'nervous',name:'Nervous system',source:'nervous'},
 {id:'reproductive',name:'Reproductive system',source:'reproductive'},
 {id:'virtual',name:'Virtual',source:'regions'},
] as const;
export type MajorSystemId=typeof MAJOR_SYSTEMS[number]['id'];
const isSkin=(entry:AnatomyEntry)=>entry.parts.every(isSkinPart);
const skinSourceRegions=(entry:AnatomyEntry)=>entry.system==='regions'||entry.parts.some(part=>(part.groups??[]).some(group=>/^9: regions of human body$/i.test(group)));
function integumentaryBranch(entry:AnatomyEntry){
 const name=entry.name.toLowerCase();
 return /mammar|breast|lactifer/.test(name)?'Mammary gland':/lacrimal/.test(name)?'Lacrimal glands':/adipose/.test(name)?'Subcutaneous tissue':'';
}
export function majorSystemFor(entry:Pick<AnatomyEntry,'name'|'system'|'parts'>&Partial<Pick<AnatomyEntry,'terminology'|'ta98Term'|'assemblyMajorSystem'>>):MajorSystemId{
 if(entry.assemblyMajorSystem)return entry.assemblyMajorSystem;
 // Organ chapters also name blood vessels. Their TA98 ancestry stays intact,
 // while an explicitly typed artery or vein belongs to blood circulation.
 if(entry.system==='arterial'||entry.system==='venous')return 'circulatory';
 const name=entry.name.toLowerCase();
 if(entry.parts.every(isSkinPart))return 'integumentary';
 if(/(?:salivary|parotid|submandibular|sublingual|lacrimal|sebaceous|sweat|ceruminous) gland|gland of (?:skin|eyelid)|mammary (?:gland|lobe)|lactiferous/.test(name))return 'exocrine';
 if(entry.system==='cardiac'&&/^(?:third|fourth|lateral) ventricle|interventricular foramen/.test(name))return 'nervous';
 if(entry.system==='skeletal'&&/\b(?:teeth|tooth|gingiva)\b/.test(name))return 'digestive';
 if(entry.system==='digestive'&&/articular disc|articular disk|acromioclavicular|sternoclavicular/.test(name))return 'skeletal';
 const taCode=entry.terminology?.ta98??entry.ta98Term??taEntityForConcept(entry.parts[0]?.conceptId??'');
 // TA98 cross-lists this oral structure in the pharyngeal lymphoid ring.
 // Systems follows tissue identity; the TA98 hierarchy retains oral ancestry.
 if(taCode==='A05.2.01.011')return 'lymphatic';
 const chapter=taCode?.slice(0,3)??taChapterForConcept(entry.parts[0]?.conceptId??'');
 // TA98 files lymphatic trunks and ducts (A12.4) in its cardiovascular chapter, but they belong to the lymphatic system.
 // Lymph vessels and nodes may be placed under a TA98 cardiovascular parent (A12.0.*); they are still lymphatic, not heart.
 if(entry.system==='lymphatic'||taCode?.startsWith('A12.4.'))return 'lymphatic';
 const taSystem:Record<string,MajorSystemId>={A02:'skeletal',A03:'skeletal',A04:'muscular',A05:'digestive',A06:'respiratory',A08:'urinary',A09:'reproductive',A11:'endocrine',A12:'circulatory',A13:'lymphatic',A14:'nervous',A15:'nervous',A16:'integumentary'};
 if(chapter&&taSystem[chapter]&&entry.system!=='attachments')return taSystem[chapter];
 // Adipose tissue is hypodermis/fat pads (TA98 files subcutaneous tissue under the integument) and the meninges belong to the nervous system: neither is a skeletal structure.
 // Epicardial/paracardial fat belongs to the heart, not the subcutaneous fat layer.
 if(entry.system==='connective'&&/\b(?:epicardial|paracardial)\b/.test(name))return 'circulatory';
 if(entry.system==='connective'&&/\b(?:fat|fatty|adipose)\b|subcutaneous tissue|hypodermis|membranous layer/.test(name))return 'integumentary';
 if(entry.system==='connective'&&/\bpleura\b|\bpleural\b/.test(name))return 'respiratory';
 if(entry.system==='connective'&&/peritone|omentum|mesenter|mesocolon|falciform|coronary ligament of liver|triangular ligament of liver/.test(name))return 'digestive';
 if(entry.system==='connective'&&/pericardi/.test(name))return 'circulatory';
 if(entry.system==='connective'&&/\b(?:dura|arachnoid|pia mater|meninges|meningeal)\b/.test(name))return 'nervous';
 // Source fascia-category sheets (popliteal fossa, intermuscular septa, sheaths, aponeuroses) are muscular-system fascia even when the name lacks the word; a name alone must not file them under Bones.
 if(entry.system==='connective'&&/^BDM:male:human_20_male_fascia-/.test(entry.parts[0]?.id??'')&&!/eyeball|(?:lateral|medial) rectus|superior oblique|\blens\b/.test(name))return 'muscular';
 if(entry.system==='connective')return /eyeball|(?:lateral|medial) rectus|superior oblique|\blens\b/.test(name)?'nervous':/\bfascia\b/.test(name)?'muscular':'skeletal';
 if(entry.system==='fascia'||entry.system==='attachments'||entry.system==='muscular')return 'muscular';
 if(entry.system==='cardiac')return 'circulatory';
 if(entry.system==='sensory'||entry.system==='nervous'||entry.system==='schematic')return 'nervous';
 if(entry.system==='regions'||entry.system==='integumentary')return 'integumentary';
 if(entry.system==='pregnancy')return 'reproductive';
 return entry.system as MajorSystemId;
}
function systemBranchFor(entry:AnatomyEntry):string{
 const name=entry.name.toLowerCase(),system=majorSystemFor(entry);
 if(system==='integumentary')return isSkin(entry)?'Skin':integumentaryBranch(entry)||(/adipose|fat/.test(name)?'Subcutaneous tissue':/\bhair|nail\b/.test(name)?'Hair & nails':'');
 if(system==='skeletal')return /cartilage|labrum|meniscus|\bdisc\b|\bdisk\b/.test(name)?'Cartilage':/\btendon\b/.test(name)?'Tendons':/ligament|capsule|joint|suture|fat pad|interosseous membrane|syndesmosis/.test(name)?'Joints and ligaments':'Bones';
 if(system==='muscular')return entry.system==='attachments'?'Muscle attachments':entry.system==='fascia'||/\bfascia\b/.test(name)?'Fascia':'Muscles';
 if(system==='circulatory'){
  return entry.system==='arterial'||/\b(?:artery|aorta|celiac trunk)\b/.test(name)?'Arteries':entry.system==='venous'||/\b(?:vein|venous)\b/.test(name)?'Veins':'Heart';
 }
 if(system==='nervous'){
  const taCode=entry.terminology.ta98??entry.ta98Term??taEntityForConcept(entry.id);
  if(taCode?.startsWith('A15.'))return 'Sensory organs';
  if(taCode?.startsWith('A14.'))return taCode.startsWith('A14.1.')?'Central nervous system':'Peripheral nervous system';
  return entry.system==='sensory'||entry.system==='connective'||/\b(?:eye|eyeball|retina|sclera|cornea|choroid|pupil|lens|ear|cochlea|macula lutea|conjunctiva|vitreous|lacrimal)\b/.test(name)?'Sensory organs':/^(?:allen )|\b(?:brain|cerebr|cerebell|spinal cord|spinocerebellar|vestibulospinal|tectospinal|rubrospinal|gracile fasciculus|white matter|ventricle|interventricular foramen|thalam|medulla|caudate|putamen|pallid|insula|cortex|accumbens)\b/.test(name)?'Central nervous system':'Peripheral nervous system';
 }
 if(system==='exocrine')return /lacrimal/.test(name)?'Lacrimal glands':/mammary|lactiferous|breast/.test(name)?'Mammary gland':/sebaceous|sweat|ceruminous/.test(name)?'Skin glands':'Salivary glands';
 if(system==='digestive')return /liver|hepatic|hepatis|pancrea|gallbladder|biliar|bile duct/.test(name)?'Accessory digestive organs':'Digestive tract';
 if(system==='respiratory')return /\blung|pulmonary|pleura/.test(name)?'Lungs':'Airways';
 if(system==='urinary')return /kidney|renal|perinephric|paranephric|pararenal|perirenal/.test(name)?'Kidneys':'Urinary tract';
 if(system==='lymphatic'){const code=entry.terminology?.ta98??entry.ta98Term??taEntityForConcept(entry.id);return /\bnode|nodule\b/.test(name)?'Lymph nodes':code?.startsWith('A12.4.')?'Lymphatic trunks and ducts':'Lymphatic organs and vessels';}
 if(system==='endocrine')return 'Endocrine glands';
 if(system==='reproductive'){
  if(entry.system==='pregnancy')return 'Placenta & pregnancy';
  const code=entry.terminology.ta98??entry.ta98Term??taEntityForConcept(entry.id);
  if(code?.startsWith('A09.1.'))return 'Female genital system';
  if(code?.startsWith('A09.2.'))return 'Male genital system';
  return /uter|ovar|vagin|cervix|clitor|vulva|female/.test(name)?'Female genital system':'Male genital system';
 }
 return '';
}
export function systemPathFor(entry:AnatomyEntry,scope?:string):string[]{
 if(scope==='cell')return [];
 if(scope==='embryo')return entry.parts[0].groups??[];
 if(entry.assemblySystemPath)return entry.assemblySystemPath;
 const branch=systemBranchFor(entry);
 if(branch==='Skin')return ['Skin',skinSourceRegions(entry)?'Named skin regions':'Body surface',entry.region,...entry.location,...entry.ancestry];
 return [...(branch?[branch]:[]),entry.region,...entry.location,...entry.ancestry];
}
export function regionPathFor(entry:AnatomyEntry):string[]{if(entry.regionPrefix)return [...entry.regionPrefix.slice(1),...(entry.regionAncestry??entry.ancestry)];return [...entry.location,isSkin(entry)?'Skin':integumentaryBranch(entry)||systemName(entry.system),...entry.ancestry];}
export function depthPathFor(entry:AnatomyEntry,layerName:string):string[]{
 const coelom=entry.parts.length>0&&entry.parts.every(part=>part.id.startsWith('CS23:')&&part.groups?.includes('Coelom'));
 return [...(coelom?['Coelom']:[]),entry.region,...entry.location.filter(name=>name.toLowerCase()!==layerName.toLowerCase()),...entry.ancestry];
}
const normalized=(parts:Part[])=>structureName(parts[0].name).toLowerCase();
const groupsFor=(parts:Part[])=>new Set(parts.flatMap(part=>part.groups??[]).map(group=>group.toLowerCase()));
const has=(groups:Set<string>,pattern:RegExp)=>[...groups].some(group=>pattern.test(group));
const boundsFor=(parts:Part[])=>({
 minX:Math.min(...parts.map(part=>part.bounds[0][0])),
 maxX:Math.max(...parts.map(part=>part.bounds[1][0])),
 minY:Math.min(...parts.map(part=>part.bounds[0][1])),
 maxY:Math.max(...parts.map(part=>part.bounds[1][1])),
});

function regionFor(parts:Part[],scope?:string){
 if(scope==='cell')return parts[0].groups?.find(group=>CELL_COMPARTMENTS.includes(group))??'Cytoplasm';
 const {minX,maxX,minY,maxY}=boundsFor(parts);
 if(maxY-minY>1.05)return 'Whole body & spanning';
 const groups=groupsFor(parts);
 const name=normalized(parts);
 if(parts.every(part=>part.system==='arterial')&&/\bintercostal\b/.test(name))return 'Torso & pelvis';
 if(parts.every(part=>part.system==='arterial')&&/^(?:(?:left|right) )?(?:brachiocephalic trunk|aortic arch|arch of aorta|proximal segment of subclavian artery)(?: \((?:left|right)\))?$/.test(name))return 'Torso & pelvis';
 if(parts.every(part=>part.system==='lymphatic')&&/\b(cubital|axillary|deltopectoral)\b/.test(name))return 'Upper limbs';
 if(parts.every(part=>part.system==='lymphatic')&&/\b(inguinal|popliteal)\b/.test(name))return 'Lower limbs';
 if(/\b(?:acromioclavicular|sternoclavicular|clavicle|scapula|shoulder|deltoid)\b/.test(name)||has(groups,/pectoral girdle/))return 'Upper limbs';
 if(/\b(?:costotransverse|costovertebral|sternocostal|sternochondral|interchondral|costoxiphoid|intercostal|rib|thoracic|t\d+-t\d+ vertebrae)\b/.test(name))return 'Torso & pelvis';
 if(has(groups,/^(head|neck|brain|face|skull|cranium|cerebrum|cerebellum|left head|right head|head and neck)$/))return 'Head & neck';
 if(has(groups,/^(left |right )?(upper limb|arm|forearm|hand|wrist|shoulder)( region)?$/))return 'Upper limbs';
 if(has(groups,/^(left |right )?(lower limb|leg|thigh|foot|ankle|talocrural region)( region)?$/))return 'Lower limbs';
 if(has(groups,/^(trunk|torso|thorax|chest|abdomen|pelvis|pelvic region)$/))return 'Torso & pelvis';
 if(/^(skin of body|whole body|body surface)$/.test(name))return 'Whole body & spanning';
 const x=(minX+maxX)/2,y=(minY+maxY)/2;
 return y<.73?'Lower limbs':Math.abs(x)>.19&&y>.7&&y<1.55?'Upper limbs':y>1.4?'Head & neck':'Torso & pelvis';
}

function sideFor(parts:Part[],groups:Set<string>){
 const name=normalized(parts);
 const explicit=/\b(left|right)\b/.exec(name)?.[1];
 if(explicit)return explicit==='left'?'Left':'Right';
 const left=has(groups,/^left (?:upper limb|lower limb|arm|hand|foot|leg|head)$/);
 const right=has(groups,/^right (?:upper limb|lower limb|arm|hand|foot|leg|head)$/);
 if(left!==right)return left?'Left':'Right';
 const {minX,maxX}=boundsFor(parts);
 return minX>.025?'Left':maxX<-.025?'Right':'';
}

function locationFor(parts:Part[],region:string):string[]{
 const groups=groupsFor(parts),name=normalized(parts),side=sideFor(parts,groups);
 const {minY,maxY}=boundsFor(parts),y=(minY+maxY)/2;
 if(region==='Lower limbs'){
  const area=/\b(foot|toe|tars|metatars|calcane|talus|ankle|malleol|plantar|dorsum of foot)\b/.test(name)||has(groups,/^(left |right )?foot$/)?'Foot'
   :/\b(thigh|femur|patella|knee|inguinal|hip|glute|buttock)\b/.test(name)||has(groups,/^thigh$/)?'Thigh & hip'
   :/\b(leg|tibia|fibula|calf|popliteal)\b/.test(name)?'Lower leg':y<.22?'Foot':y<.44?'Lower leg':'Thigh & hip';
  return side?[`${side} leg`,area]:[];
 }
 if(region==='Upper limbs'){
  const area=/\b(hand|finger|thumb|digit|metacarp|carpal|wrist|palm|palmar|distal radio-ulnar joint)\b/.test(name)||has(groups,/^(?:(left |right )?hand|distal radio-ulnar joint)$/)?'Hand & wrist'
   :/\b(forearm|radius|ulna|radial|ulnar|elbow|cubital)\b/.test(name)?'Forearm & elbow'
   :/\b(shoulder|scapula|clavicle|clavicular|acromioclavicular|pectoral girdle|axilla|axillary|deltopectoral)\b/.test(name)?'Shoulder'
   :/\b(arm|humerus|brachial|biceps|triceps)\b/.test(name)?'Upper arm':y<.94?'Hand & wrist':y<1.12?'Forearm & elbow':y<1.4?'Upper arm':'Shoulder';
  return side?[`${side} arm`,area]:[];
 }
 if(region==='Head & neck'){
  if(parts.every(part=>part.system==='connective')&&/^(?:(?:anterior|posterior) atlanto-occipital membrane|tectorial membrane of atlanto-axial joint|alar ligaments)$/.test(name))return ['Neck'];
  if(parts.every(part=>part.system==='arterial')&&/^(?:(?:left|right) )?common carotid artery(?: \((?:left|right)\))?$/.test(name))return ['Neck'];
  if(/\b(neck|cervical|larynx|pharynx|thyroid|parathyroid|trachea)\b/.test(name)||has(groups,/^neck$/))return ['Neck'];
  const cns=parts.every(part=>part.system==='nervous')&&/\b(gyr\w*|lobule|lobe|cuneus|precuneus|operculum|pole|planum|ventricle|colliculus|peduncle|amygdal\w*|hippocamp\w*|claustrum|pallidus|putamen|caudate|accumbens|zona incerta|substantia nigra|vermis|olive|pons|tegmentum|fornix|septal|hypothalam\w*|forebrain|myelencephalon|mesencephalon|subthalamic|pulvinar)\b/.test(name)&&!/\bnerve\b|\bbranch/.test(name);
  const area=cns||/\b(brain|cerebr|cerebell|telencephal|ventric|thalam|hypothalam|pons|medulla|pineal|pituitary|caudate|putamen|pallid|insula|cortex|nucleus accumbens)\b/.test(name)||/^allen /.test(name)||has(groups,/^(brain|cerebrum|telencephalon)$/)?'Brain'
   :/\b(skull|crani|parietal|occipital|frontal bone|temporal bone|sphenoid|ethmoid|mandib|maxill|zygomat|vomer)\b/.test(name)||has(groups,/^cranium$/)?'Skull'
   :/\b(scalp|epicran|mastoid|temporal region|hairs of head)\b/.test(name)||has(groups,/^regions of epicranium$/)?'Scalp & epicranium'
   :/\b(eye|eyebrow|eyelash|auricul\w*|antihelix|antitragus|tragus|helix|concha|conchae|scapha|fossa antihelica|ear|nose|nasal|mouth|oral|labial|philtrum|mentolabial|mental region|parotideomasseteric|buccal|zygomatic region|frontal region|tongue|tooth|teeth|facial|face|orbit|cheek|lip|chin)\b/.test(name)||has(groups,/^(face|regions of face|auricular region|oral region|orbital region|frontal region|hairs)$/)?'Face & senses':'';
  return area?['Head',area]:['Head'];
 }
 if(region==='Torso & pelvis'){
  if(parts.every(part=>part.system==='arterial')&&/^(?:(?:left|right) )?(?:brachiocephalic trunk|aortic arch|arch of aorta|proximal segment of subclavian artery)(?: \((?:left|right)\))?$/.test(name))return ['Chest'];
  const area=/\b(back|vertebr\w*|spine|spinal|lumbar|dorsal|scapular|infrascapular|interscapular|sacral region|triangle of auscultation|erector spinae)\b/.test(name)||has(groups,/^back$/)?'Back & spine'
   :/\b(pelvi\w*|sacrum|coccyx|bladder|uterus|ovary|prostate|rectum|perine\w*|genital\w*|urethra|vagina|testis|penis|pubic|anal region|urogenital)\b/.test(name)||has(groups,/^(pelvis|pelvic region)$/)?'Pelvis'
   :/\b(abdom\w*|epigastric|hypochondriac|hypogastric|umbilic\w*|inguinal|kidney|renal|liver|stomach|intestin\w*|colon|spleen|pancreas|duodenum|jejunum|ileum)\b/.test(name)||has(groups,/^(abdomen|regions of abdomen)$/)?'Abdomen'
   :/\b(chest|thorax|thorac\w*|rib|stern\w*|lung|heart|bronch\w*|mammar\w*|inframammary|pectoral|presternal|infraclavicular|deltopectoral|intercost\w*)\b/.test(name)||has(groups,/^(thorax|chest|regions of thorax|pectoral region|anterior region of thorax)$/)?'Chest':'';
  return area?[area]:[];
 }
 return [];
}

// The reference GLBs retain source region groups. Map their anatomical names
// into shared, optional skin branches; models without these groups stop earlier.
const SKIN_DETAIL_GROUPS:[RegExp,string[]][]=[
 [/^concha of auricle$/,['Auricular region','Concha of auricle']],
 [/^auricular region$/,['Auricular region']],
 [/^oral region$/,['Oral region']],
 [/^orbital region$/,['Orbital region']],
 [/^nasal region$/,['Nasal region']],
 [/^frontal region$/,['Frontal region']],
 [/^regions of face$/,['Facial regions']],
 [/^regions of epicranium$/,['Epicranial regions']],
 [/^hairs$/,['Hair']],
 [/^sternocleidomastoid region$/,['Sternocleidomastoid region']],
 [/^lateral region of neck$/,['Lateral neck']],
 [/^suprahyoid region$/,['Suprahyoid region']],
 [/^infrahyoid region$/,['Infrahyoid region']],
 [/^pectoral region$/,['Pectoral region']],
 [/^anterior region of thorax$/,['Anterior thorax']],
 [/^umbilical region$/,['Umbilical region']],
 [/^epigastric region$/,['Epigastric region']],
 [/^anal region$/,['Anal region']],
 [/^regions of perineum$/,['Perineal regions']],
 [/^gluteal region$/,['Gluteal region']],
 [/^anterior region of arm$/,['Anterior arm']],
 [/^brachial region$/,['Brachial region']],
 [/^anterior region of elbow$/,['Anterior elbow']],
 [/^cubital region$/,['Cubital region']],
 [/^antebrachial region$/,['Antebrachial region']],
 [/^carpal region$/,['Carpal region']],
 [/^region of digits of hand$/,['Digits of hand']],
 [/^palm$/,['Palm']],
 [/^region of hand$/,['Hand regions']],
 [/^anterior region of thigh$/,['Anterior thigh']],
 [/^femoral region$/,['Femoral region']],
 [/^posterior region of knee$/,['Posterior knee']],
 [/^knee region$/,['Knee region']],
 [/^posterior region of leg$/,['Posterior leg']],
 [/^leg region$/,['Leg regions']],
 [/^posterior region of ankle$/,['Posterior ankle']],
 [/^talocrural region$/,['Talocrural region']],
 [/^longitudinal arch of foot$/,['Longitudinal arch']],
 [/^metatarsal region$/,['Metatarsal region']],
 [/^region of digits of foot$/,['Digits of foot']],
 [/^sole$/,['Sole']],
 [/^regions of foot$/,['Foot regions']],
];
export const SKIN_DETAIL_NAMES=[...new Set(SKIN_DETAIL_GROUPS.flatMap(([,path])=>path))];
function skinDetailFor(parts:Part[]):string[]{
 const groups=groupsFor(parts);
 return SKIN_DETAIL_GROUPS.find(([pattern])=>has(groups,pattern))?.[1]??[];
}

const GENERIC_TA_PARENTS=new Set(['human body','the integument','alimentary system','muscles','bones','joints','arteries','veins','nerves','regions of human body','lymphatic system','nervous system','peripheral nervous system','central nervous system','respiratory system','digestive system','circulatory system','urinary system','integumentary system','skeletal system','muscular system','endocrine system','exocrine system','reproductive system']);
const GROUP_CHAPTERS:Record<MajorSystemId,string[]>={virtual:[],respiratory:['A06'],digestive:['A05'],circulatory:['A12'],urinary:['A08'],integumentary:['A01','A16'],skeletal:['A02','A03'],muscular:['A04'],endocrine:['A11'],exocrine:['A05','A15','A16'],lymphatic:['A13'],nervous:['A14','A15'],reproductive:['A09']};
const normalizedGroup=(name:string)=>name.toLowerCase().replace(/\bmuscle\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function ancestryFor(entry:AnatomyEntry,groupCounts:Map<string,number>):string[]{
 // The reference skin uses the same named region source objects as ZA.
 // Reuse only their region hierarchy. Preserve the actual source identity.
 if(!entry.ta98Term&&entry.id.startsWith('REF:')&&isSkin(entry)&&skinSourceRegions(entry)){
  const id='ZA:'+entry.id.slice(4);
  if(taChapterForConcept(id)==='A01'||taChapterForConcept(id)==='A16')return ancestryFor({...entry,id,terminology:terminologyForConcept(id)},groupCounts);
 }
 const chapter=(entry.terminology.ta98??entry.ta98Term)?.slice(0,3)??taChapterForConcept(entry.id);
 const allowed=chapter?[chapter]:GROUP_CHAPTERS[majorSystemFor(entry)];
 const used=new Set([entry.name,...entry.location,entry.region,systemBranchFor(entry),systemName(entry.system),MAJOR_SYSTEMS.find(system=>system.id===majorSystemFor(entry))?.name??''].map(normalizedGroup));
 const usedCodes=new Set<string>();
 const result:string[]=[];
 const append=(name:string,code:string|null)=>{
  const key=normalizedGroup(name);
  if(!key||used.has(key)||code&&usedCodes.has(code))return;
  used.add(key);if(code)usedCodes.add(code);result.push(name);
 };
 for(const {name,terminology} of taHierarchyForConcept(entry.id,entry.ta98Term,entry.ta98Kind)){
  if(GENERIC_TA_PARENTS.has(name.toLowerCase())||!allowed.includes((terminology.ta98??'').slice(0,3)))continue;
  append(name,terminology.ta98);
 }
 // A known TA98 lineage already determines anatomical containment. Source
 // collection folders can describe a different grouping, not a deeper parent.
 if(chapter)return result;
 const source=[...new Set(entry.parts.flatMap(part=>part.groups??[]))]
  .filter(name=>!/^\d+:\s/.test(name)&&!GENERIC_TA_PARENTS.has(name.toLowerCase())&&!/^(?:left|right) (?:upper|lower) limb$/i.test(name))
  .map(name=>({name,term:terminologyForGroup(name)}))
  .filter(({term})=>!!term.ta98&&allowed.includes(term.ta98.slice(0,3))&&term.ta98!==entry.terminology.ta98)
  .sort((a,b)=>(groupCounts.get(b.name)??0)-(groupCounts.get(a.name)??0)||a.name.localeCompare(b.name));
 for(const {name,term} of source)append(name,term.ta98);
 return result;
}

export function hierarchyEntries(atlas:Atlas):AnatomyEntry[]{
 const concepts=new Map(atlas.concepts.map(concept=>[concept.id,concept]));
 const byConcept=new Map<string,Part[]>();
 const groupCounts=new Map<string,number>();
 for(const part of atlas.parts){if(part.suppressed||part.componentOnly||part.conceptId.startsWith('TA98COURSE:'))continue;const parts=byConcept.get(part.conceptId)??[];parts.push(part);byConcept.set(part.conceptId,parts);for(const group of new Set(part.groups??[]))groupCounts.set(group,(groupCounts.get(group)??0)+1);}
 const entries=[...byConcept].map(([id,parts])=>{
  const region=regionFor(parts,atlas.scope);
  const location=atlas.scope==='cell'?[]:locationFor(parts,region);
  if(parts.every(isSkinPart))location.push(...skinDetailFor(parts));
  const concept=concepts.get(id);
  const entry={id,name:concept?.name??structureLabelName(parts[0].name),system:parts[0].system,region,location,ancestry:[],parts,ta98Term:concept?.ta98Term,ta98Kind:concept?.ta98Kind,terminology:terminologyForConcept(id,concept?.ta98Term,concept?.ta98Kind)} as AnatomyEntry;
  entry.ancestry=atlas.scope==='cell'||atlas.scope==='embryo'?[]:ancestryFor(entry,groupCounts);
  return entry;
 });
 // Logical source collections and singular courses retain canonical physical ownership.
 const entryIds=new Set(entries.map(entry=>entry.id));
 const identities=new Map<Ta98TermBinding,Part[]>();
 const bindings=atlas.ta98TermBindings?.filter(b=>b?.representation==='source-collection-identity'||b?.representation==='source-course-identity')??[];
 if(bindings.length)catalogueTa98TermParts({...atlas,ta98TermBindings:bindings},identities);
 for(const binding of bindings){
  if(entryIds.has(binding.conceptId))continue;
  const parts=identities.get(binding);
  const concept=concepts.get(binding.conceptId);
  if(!parts?.length||!concept)continue;
  const region=regionFor(parts,atlas.scope),location=atlas.scope==='cell'?[]:locationFor(parts,region);
  const entry:AnatomyEntry={id:concept.id,name:concept.name,system:parts[0].system,region,location,ancestry:[],parts,ta98Term:concept.ta98Term,ta98Kind:concept.ta98Kind,terminology:terminologyForConcept(concept.id,concept.ta98Term,concept.ta98Kind),selectionOnly:true};
  if(binding.representation==='source-course-identity')entry.taParentConcept=concept.partOf;
  if(binding.representation==='source-collection-identity'&&atlas.sourceCollectionIdentities?.some(manifest=>manifest.id===binding.sourceCollectionId&&manifest.taParentConceptId===concept.partOf))entry.taParentConcept=concept.partOf;
  entry.ancestry=atlas.scope==='cell'||atlas.scope==='embryo'?[]:ancestryFor(entry,groupCounts);
  entries.push(entry);entryIds.add(entry.id);
 }
 const muscleKey=(name:string)=>name.toLowerCase().replace(/\s*\((?:left|right)\)\s*$/,'').replace(/^\((.*)\)$/,'$1').trim();
 // Surface references keep the existing physical ICA carrier, but have their
 // own TA98 ancestry and selectable Systems entry. They add no model mesh.
 entries.push(...carotidSurfaceReferenceEntries(atlas,entries).map(entry=>({...entry,ancestry:ancestryFor(entry,groupCounts)})));
 const muscles=new Map<string,AnatomyEntry>();
 for(const entry of entries)if(entry.system==='muscular'){
  const side=/\((left|right)\)\s*$/i.exec(entry.name)?.[1].toLowerCase();
  if(side)muscles.set(`${muscleKey(entry.name)}:${side}`,entry);
 }
 const vascular=vascularWallIntegrations(atlas);
 for(const r of vascular)for(const entry of entries){if(!entry.parts.every(p=>r.ids.includes(p.id)))continue;entry.ancestry=[r.source.name];entry.ancestryTerms={[r.source.name]:terminologyForConcept(r.source.conceptId)};entry.taParentConcept=r.source.conceptId;}
  const diaphragm=diaphragmControlRegistry(atlas);
  if(diaphragm){
   const ids=new Set(diaphragm.marker.partIds),whole=diaphragm.marker.termGroups.find(g=>g.term==='A04.4.02.001')!;
   const wholeName=structureLabelName(concepts.get(whole.conceptId)!.name).replace(/^./,letter=>letter.toUpperCase());
   for(const entry of entries){
    if(!entry.parts.every(p=>ids.has(p.id)))continue;
    // Bounds/name heuristics put lumbar and sternal tissue into different
    // body locations, and fascia into another branch. Those are parts of one
    // explicitly stored organ, not three partial organs named Diaphragm.
    const parent=entry.ancestry.findIndex(name=>name.toLowerCase()===wholeName.toLowerCase());
    entry.assemblySystemPath=['Muscles','Torso & pelvis','Muscles of thorax',wholeName,...(parent<0?[]:entry.ancestry.slice(parent+1))];
    entry.ancestryTerms={...entry.ancestryTerms,[wholeName]:terminologyForConcept(whole.conceptId,whole.term,'exact')};
   }
  }
 const spinal=spinalCordRegistry(atlas);
 if(spinal)for(const entry of entries){
  if(!entry.parts.every(p=>spinal.parts.some(q=>q.id===p.id)))continue;
  const root=entry.ancestry.findIndex(name=>name.toLowerCase()==='spinal cord');
  entry.assemblySystemPath=['Central nervous system','Torso & pelvis','Spinal cord',...(root<0?[]:entry.ancestry.slice(root+1))];
  entry.ancestryTerms={...entry.ancestryTerms,'Spinal cord':terminologyForConcept(spinal.marker.wholeConceptId,'A14.1.02.001','exact')};
 }
 for(const overview of (atlas as import('./organ-models').OrganModelCatalogue).organOverviews??[]){
  const ids=new Set(overview.partIds);
  for(const entry of entries)if(entry.parts.length&&entry.parts.every(p=>ids.has(p.id))){
   entry.assemblySystemPath=[...overview.systemPath];
   entry.ancestry=overview.systemPath.at(-1)==='Spinal cord'?['Spinal cord']:[];
   entry.ancestryTerms={...entry.ancestryTerms,'Spinal cord':terminologyForConcept(overview.wholeConceptId,'A14.1.02.001','exact')};
  }
 }
 // Model-declared branches (the brain's Tracts: Brain > Tracts > group > subgroup) place their members in the Systems tree.
 for(const placement of (atlas as Atlas&{assemblyPaths?:{path:string[];partIds:string[];majorSystem?:MajorSystemId}[]}).assemblyPaths??[]){
  const ids=new Set(placement.partIds);
  for(const entry of entries)if(entry.parts.length&&entry.parts.every(p=>ids.has(p.id))){entry.assemblySystemPath=[...placement.path];if(placement.majorSystem)entry.assemblyMajorSystem=placement.majorSystem;}
 }
 const liver=liverControlRegistry(atlas);
 const tongue=tongueRegistry(atlas);
 if(tongue)for(const entry of entries){
  if(!entry.parts.every(p=>tongue.marker.partIds.includes(p.id)))continue;
  entry.assemblyMajorSystem='digestive';
  entry.assemblySystemPath=['Digestive tract','Head & neck','Mouth','Tongue'];
  entry.ancestryTerms={...entry.ancestryTerms,Tongue:terminologyForConcept(tongue.marker.wholeConceptId,'A05.1.04.001','exact')};
  entry.taParentConcept=tongue.marker.wholeConceptId;
 }
 const liverCompletion=liverCompletionRegistry(atlas);
 const liverAssemblyIds=new Set([...(liver?.marker.partIds??[]),...(liverCompletion?.partIds??[])]);
 if(liver)for(const entry of entries){
  if(!entry.parts.every(p=>liverAssemblyIds.has(p.id)))continue;
  entry.assemblySystemPath=['Accessory digestive organs','Torso & pelvis','Liver'];
  entry.ancestryTerms={...entry.ancestryTerms,Liver:terminologyForConcept(liver.marker.wholeConceptId,'A05.8.01.001','exact')};
  entry.taParentConcept=liver.marker.wholeConceptId;
 }
 const hepatic=hepaticConnectionRegistry(atlas);
 if(hepatic)for(const entry of entries){
  if(!entry.parts.every(p=>hepatic.marker.wholePartIds.includes(p.id)||hepatic.marker.regionPartIds.includes(p.id)))continue;
  const role=hepaticConnectionRole(entry.parts[0]),name=role==='artery'?'Hepatic arteries':role==='portal'?'Portal vein':role==='hepatic_vein'?'Hepatic veins and cava':'Hepatic ducts';
  entry.assemblyMajorSystem='digestive';
  entry.assemblySystemPath=['Accessory digestive organs','Torso & pelvis','Liver',name];
  entry.ancestryTerms={...entry.ancestryTerms,Liver:terminologyForConcept('ZA:Liver','A05.8.01.001','exact')};
 }
 for(const entry of entries)if(entry.system==='attachments'){
  const marker=/^(.+)\.[eo]\d*([lr])$/i.exec(entry.name);
  if(!marker)continue;
  const parent=muscles.get(`${muscleKey(marker[1])}:${marker[2].toLowerCase()==='l'?'left':'right'}`);
  if(!parent)continue;
  const parentName=parent.name.replace(/\s*\((?:left|right)\)\s*$/i,'').replace(/^\((.*)\)$/,'$1').trim();
  entry.region=parent.region;entry.location=[...parent.location];
  entry.taParentConcept=parent.id;
  entry.ancestry=[...parent.ancestry,parentName];
  entry.ancestryTerms={[parentName]:parent.terminology};
 }
 // Put an explicitly recorded same-name carrier and its siblings under the
 // side-specific assembly, retaining one physical entry per mesh.
 const assemblyParents=new Set(atlas.concepts.flatMap(concept=>concept.partOf?[concept.partOf]:[]));
 for(const parentId of assemblyParents){
  const parent=concepts.get(parentId);if(!parent)continue;
  const carrier=entries.find(entry=>entry.name===parent.name&&concepts.get(entry.id)?.partOf===parent.id);
  if(!carrier||parent.elements.length<2)continue;
  const members=entries.filter(entry=>concepts.get(entry.id)?.partOf===parent.id&&entry.parts.every(p=>parent.elements.includes(p.id)));
  if(members.length<2||!members.includes(carrier))continue;
  const path=[...systemPathFor(carrier,atlas.scope),parent.name];
  for(const entry of members){entry.assemblySystemPath=path;entry.region=carrier.region;entry.location=[...carrier.location];entry.ancestryTerms={...entry.ancestryTerms,[parent.name]:carrier.terminology};}
 }
 const pancreatic=reviewedPancreaticVenousPair(atlas.parts);
 if(pancreatic){
  const [source,recipient]=pancreatic,child=entries.find(entry=>entry.id===source.conceptId),parent=entries.find(entry=>entry.id===recipient.conceptId);
  if(child&&parent&&concepts.get(child.id)?.partOf===parent.id){
   const parentName=entryLabel(parent),path=[...systemPathFor(parent,atlas.scope),parentName];
   parent.assemblySystemPath=path;child.assemblySystemPath=[...path];
   parent.ancestryTerms={...parent.ancestryTerms,[parentName]:parent.terminology};
   child.region=parent.region;child.location=[...parent.location];child.taParentConcept=parent.id;
   child.ancestry=[...parent.ancestry,parentName];
   child.ancestryTerms={...parent.ancestryTerms,[parentName]:parent.terminology};
  }
 }
 addSharedTermNodes(entries);
 // An organ model (the detailed brain) is divided in Regions by side: its left, right and midline structures.
 if((atlas as Atlas&{regionsByLaterality?:boolean}).regionsByLaterality)for(const entry of entries){entry.regionPrefix=['Laterality',entryLaterality(entry)];
  // The whole TA98 lineage below the generic system names: no body region stands between a side and the brain.
  const lineage=taHierarchyForConcept(entry.id,entry.ta98Term,entry.ta98Kind).map(item=>item.name).filter(name=>!GENERIC_TA_PARENTS.has(name.toLowerCase())&&name.toLowerCase()!==entry.name.toLowerCase());
  entry.regionAncestry=lineage.length?lineage:entry.ancestry;}
 return entries;
}

/** Several qualified entries on one exact TA98 term ("Orbital gyri, medial", "Orbital gyri, lateral") are
 * grouped under a node named after that term, so the tree keeps the TA98 level between them and their parent. */
function addSharedTermNodes(entries:AnatomyEntry[]){
 const bare=(name:string)=>name.replace(/\s*\((?:left|right)\)\s*$/i,'').trim();
 const byTerm=new Map<string,Set<string>>();
 for(const entry of entries){
  if(entry.ta98Kind!=='exact'||!entry.ta98Term||entry.assemblySystemPath)continue;
  const names=byTerm.get(entry.ta98Term)??new Set<string>();names.add(bare(entry.name).toLowerCase());byTerm.set(entry.ta98Term,names);
 }
 for(const entry of entries){
  if(entry.ta98Kind!=='exact'||!entry.ta98Term||entry.assemblySystemPath||(byTerm.get(entry.ta98Term)?.size??0)<2)continue;
  const term=taHierarchyForConcept(entry.id,entry.ta98Term,'parent').at(-1)?.name;
  if(!term)continue;
  const node=term.replace(/^./,letter=>letter.toUpperCase());
  if(bare(entry.name).toLowerCase()===node.toLowerCase()||entry.ancestry.at(-1)?.toLowerCase()===node.toLowerCase())continue;
  entry.ancestry=[...entry.ancestry,node];
  entry.ancestryTerms={...entry.ancestryTerms,[node]:entry.terminology};
 }
}

export function entryLabel(entry:AnatomyEntry){
 const side=/^(left|right) deferent duct$/i.exec(entry.name);
 const name=side?`Ductus deferens (${side[1].toLowerCase()})`:entry.name;
 return name.replace(/^./,letter=>letter.toUpperCase());
}
function bilateral(name:string){
 const suffix=/^(.*) \((left|right)\)$/i.exec(name);
 // FDI codes identify individual teeth, so keep them on the leaves only.
 if(suffix)return {base:suffix[1].replace(/ \[FDI [1-4][1-8]\]$/,''),side:suffix[2].toLowerCase()};
 const prefix=/^(left|right) (.+)$/i.exec(name);
 return prefix?{base:prefix[2].replace(/^./,letter=>letter.toUpperCase()),side:prefix[1].toLowerCase()}:null;
}
function leafNodes(entries:AnatomyEntry[],compare?:(a:AnatomyEntry,b:AnatomyEntry)=>number):AnatomyNode[]{
 const pairs=new Map<string,AnatomyEntry[]>();
 for(const entry of entries){const parsed=bilateral(entryLabel(entry));if(parsed){const list=pairs.get(parsed.base)??[];list.push(entry);pairs.set(parsed.base,list);}}
 const grouped=new Set<string>(),nodes:AnatomyNode[]=[];
 for(const entry of entries){
  if(grouped.has(entry.id))continue;
  const parsed=bilateral(entryLabel(entry)),siblings=parsed?pairs.get(parsed.base)??[]:[];
  if(parsed&&siblings.some(sibling=>bilateral(entryLabel(sibling))?.side==='left')&&siblings.some(sibling=>bilateral(entryLabel(sibling))?.side==='right')){
   siblings.forEach(sibling=>grouped.add(sibling.id));
   const term=siblings[0].terminology;
   nodes.push({kind:'bilateral',id:`pair:${parsed.base}`,name:parsed.base,entries:siblings.sort((a,b)=>entryLabel(a).localeCompare(entryLabel(b))),parts:siblings.flatMap(sibling=>sibling.parts),terminology:siblings.every(sibling=>sibling.terminology.ta98===term.ta98&&sibling.terminology.latin===term.latin)?term:terminologyForGroup(parsed.base)});
  }else nodes.push({kind:'entry',id:`entry:${entry.id}`,name:entryLabel(entry),entry,parts:entry.parts});
 }
 return nodes.sort((a,b)=>Number(b.kind==='bilateral')-Number(a.kind==='bilateral')||(compare&&a.kind==='entry'&&b.kind==='entry'?compare(a.entry,b.entry):0)||a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'}));
}

/** Every entry has one path. Leaves without another named parent stay at this level. */
export function buildAnatomyNodes(entries:AnatomyEntry[],path:(entry:AnatomyEntry)=>string[],compare?:(a:AnatomyEntry,b:AnatomyEntry)=>number):AnatomyNode[]{
 const paths=new Map(entries.map(entry=>[entry,path(entry)]));
 const groupKey=(name:string)=>name.toLowerCase().replace(/\s*\((?:left|right)\)\s*$/,'').trim();
 const descend=(items:AnatomyEntry[],depth:number,parent?:string):AnatomyNode[]=>{
  const byGroup=new Map<string,AnatomyEntry[]>(),leaves:AnatomyEntry[]=[];
  for(const entry of items){
   const name=paths.get(entry)?.[depth];
   if(!name){if(parent===undefined||groupKey(entry.name)!==groupKey(parent))leaves.push(entry);continue;}   // a whole merged into the group of its name is that group, not a child of it
   const group=byGroup.get(name)??[];group.push(entry);byGroup.set(name,group);
  }
  // A structure modelled as a whole and also as the parent of finer parts is one node: its own mesh goes inside the group
  // of its name, and a selection-only union of the same name is the group itself.
  const named=new Map([...byGroup.keys()].map(name=>[groupKey(name),name]));
  for(let i=leaves.length-1;i>=0;i--){const target=named.get(groupKey(leaves[i].name));if(!target)continue;const [entry]=leaves.splice(i,1);if(!entry.selectionOnly)byGroup.get(target)!.push(entry);}
  const groups:AnatomyNode[]=[];
  for(const [name,members] of byGroup){
   // A lone whole with no finer subdivisions is already a leaf.
   const nodes=descend(members,depth+1,name);
   if(!nodes.length){leaves.push(...members);continue;}
   const parents=members.map(entry=>entry.ancestryTerms?.[name]??taHierarchyForConcept(entry.id,entry.ta98Term,entry.ta98Kind).find(parent=>parent.name.toLowerCase()===name.toLowerCase())?.terminology);
   const common=parents[0]?.ta98&&parents.every(parent=>parent?.ta98===parents[0]?.ta98)?parents[0]:null;
   groups.push({kind:'group',id:`group:${depth}:${name}`,name,nodes,parts:members.flatMap(entry=>entry.parts),terminology:common??terminologyForGroup(name)});
  }
  groups.sort((a,b)=>{
   const ai=REGION_ORDER.indexOf(a.name),bi=REGION_ORDER.indexOf(b.name);
   return ai>=0&&bi>=0?ai-bi:a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'});
  });
  return [...groups,...leafNodes(leaves,compare)];
 };
 return descend(entries,0);
}

export const systemName=(id:SystemId)=>SYSTEMS.find(system=>system.id===id)?.name??id;

/** Left, Right or Middle: the side a structure's name states, else whether its meshes lie on one side of the midline (+X is left). */
export function entryLaterality(entry:Pick<AnatomyEntry,'name'|'parts'>):'Left'|'Right'|'Middle'{
 const named=displayLaterality(entry.name).side??(()=>{const sides=new Set(entry.parts.map(part=>displayLaterality(part.name).side));return sides.size===1?[...sides][0]:null;})();
 if(named)return named==='left'?'Left':'Right';
 let min=Infinity,max=-Infinity;for(const part of entry.parts){min=Math.min(min,part.bounds[0][0]);max=Math.max(max,part.bounds[1][0]);}
 const margin=.002;
 return min>margin?'Left':max< -margin?'Right':'Middle';
}

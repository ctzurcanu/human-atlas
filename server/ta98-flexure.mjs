import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const load=name=>readFileSync(new URL('../geometry/'+name,import.meta.url));

const hash=b=>createHash('sha256').update(b).digest('hex');
const widths={positions:12,uvs:8,normals:6,indices:4,normalSigns:1,tissueChart:6};
function fieldRepair(recipe,sex='male'){
 const fields=new Map();
 let delta;
 function applyField(key,original){
  const [from,to]=key.split(':');
  assert.equal(hash(original),from);
  if(fields.has(key))return fields.get(key);
  if(!delta){
   delta=gunzipSync(load('ta98-muscles/'+recipe.delta+'.bin.gz'));
   assert.equal(hash(delta),recipe.delta);
  }
  const [length,ranges]=recipe.blocks[key];
  const result=Buffer.alloc(length);
  original.copy(result);
  for(const [offset,start,count] of ranges)delta.copy(result,offset,start,start+count);
  assert.equal(hash(result),to);
  fields.set(key,result);
  return result;
 }
 const sourceField=(p,data,key)=>data.subarray(p[key],p[key]+widths[key]*(key==='indices'?p.indexCount:p.vertexCount));
 const flexureMetadata=id=>recipe.parts[id]?.metadata??{};
 function flexureArrays(p,data,prior){
  const update=recipe.parts[p.id];
  if(!update||!Object.keys(update.fields).length)return prior;
  const result={...prior};
  for(const [key,block] of Object.entries(update.fields)){
   const raw=prior?.[key]?Buffer.from(prior[key].buffer,prior[key].byteOffset,prior[key].byteLength):sourceField(p,data,key);
   const bytes=applyField(block,raw);
   const Type={positions:Float32Array,uvs:Float32Array,normals:Int16Array,normalSigns:Int8Array,indices:Uint32Array,tissueChart:Int16Array}[key];
   result[key]=new Type(bytes.buffer);
  }
  if(!result.positions)result.positions=new Float32Array(Uint8Array.from(sourceField(p,data,'positions')).buffer);
  return result;
 }

 function restoreFlexure(atlas){
  if(atlas.sex!==sex||!recipe.previous)return;
  const old=recipe.previous;
  if(!old.banks.some(b=>atlas.chunks[b.index].sha256===b.installed))return;
  for(const {index,bank,installed} of old.banks){
   assert.equal(atlas.chunks[index].sha256,installed);
   atlas.chunks[index]=structuredClone(bank);
  }
  for(const part of atlas.parts){
   const row=old.parts[part.id];
   if(row){
    for(const key of Object.keys(recipe.parts[part.id].metadata)){
     if(!Object.hasOwn(row,key))delete part[key];
    }
    Object.assign(part,structuredClone(row));
   }
  }
  atlas.triangles-=old.addedTriangles;
 }

 async function bakeFlexure(atlas,read,store){
  const parts=atlas.parts.filter(p=>recipe.parts[p.id]);
  assert.equal(parts.length,Object.keys(recipe.parts).length);
  const previous={banks:[],parts:{},addedTriangles:0};
  for(const index of new Set(parts.map(p=>p.chunk))){
   const bank=atlas.chunks[index];
   const prior=gunzipSync(await read(bank.gzip));
   assert.equal(hash(prior),bank.sha256);
   const buffers=[Buffer.from(prior)],offsets=new Map();
   let length=prior.length;
   for(const part of parts.filter(p=>p.chunk===index)){
    const {metadata,fields}=recipe.parts[part.id];
    const keys=new Set([...Object.keys(metadata),...Object.keys(fields)]);
    previous.parts[part.id]=Object.fromEntries([...keys].filter(k=>Object.hasOwn(part,k)).map(k=>[k,part[k]]));
    for(const [key,block] of Object.entries(fields)){
     const input=sourceField(part,prior,key);
     const data=applyField(block,input);
     if(data.length<=input.length){
      data.copy(buffers[0],part[key]);
     }else{
      if(!offsets.has(block)){
       const pad=(4-length%4)%4;
       buffers.push(Buffer.alloc(pad),data);
       offsets.set(block,length+pad);
       length+=pad+data.length;
      }
      part[key]=offsets.get(block);
     }
    }
    if(metadata.indexCount)previous.addedTriangles+=(metadata.indexCount-part.indexCount)/3;
    Object.assign(part,structuredClone(metadata));
   }
   if(!offsets.size && buffers[0].equals(prior))continue;
   const data=Buffer.concat(buffers);
   const installed=hash(data);
   const packed=gzipSync(data,{level:6});
   // Female release banks use the first sixteen hex digits in their URL.
   const width=bank.gzip.includes(bank.sha256)?64:16;
   const url=bank.gzip.replace(bank.sha256.slice(0,width),installed.slice(0,width));
   assert.notEqual(url,bank.gzip);
   previous.banks.push({index,bank:structuredClone(bank),installed});
   await store(url,packed);
   Object.assign(bank,{url,gzip:url,bytes:data.length,gzipBytes:packed.length,sha256:installed});
  }
  atlas.triangles+=previous.addedTriangles;
  if(recipe.previous)assert.deepEqual(previous,recipe.previous);
  return previous;
 }

 return {flexureMetadata,flexureArrays,restoreFlexure,bakeFlexure};
}
const passage=fieldRepair(JSON.parse(load('ta98-flexure.json')));
const caval=fieldRepair(JSON.parse(load('ta98-caval-fit.json')));
const pancreas=fieldRepair(JSON.parse(load('ta98-pancreatic-fit.json')));
const walls={
 male:fieldRepair(JSON.parse(load('ta98-walls-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-walls-female.json')),'female'),
};
const outlet=fieldRepair(JSON.parse(load('ta98-outlet.json')));
const transition={
 male:fieldRepair(JSON.parse(load('ta98-transition-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-transition-female.json')),'female'),
};
// Keep the left superficial venous fork after the digestive repair. Both
// stages change distinct arrays in the same male venous bank.
const forearm=fieldRepair(JSON.parse(load('ta98-forearm-fork.json')));
// The abdominal fit changed the oesophageal coordinate frame. Re-express
// the matching upper rim after the wall arrays have reached their final pose.
const throat=fieldRepair(JSON.parse(load('ta98-throat-rim.json')));
// One female tongue-root facet is split after the earlier wall repairs.
const glossal=fieldRepair(JSON.parse(load('ta98-glossopharyngeal-fold.json')),'female');
// The lateral return and tongue-root fits touch separate muscles in one bank.
const middle=fieldRepair(JSON.parse(load('ta98-middle-return.json')),'female');
// The superior panels share the previously repaired tongue-root bank.
const panels=fieldRepair(JSON.parse(load('ta98-superior-panels.json')),'female');
// Keep the inferior bend separate from prior repairs in the same muscle bank.
const bend=fieldRepair(JSON.parse(load('ta98-inferior-bend.json')),'female');
// The paired medial arm septa retain their original face and UV ranges.
const septum=fieldRepair(JSON.parse(load('ta98-septal-margin.json')));
// The distal glossopharyngeal sheet shares a bank with the inferior constrictor.
const tip=fieldRepair(JSON.parse(load('ta98-glossal-tip.json')),'female');
// Integrate the two subscapular openings after the earlier arterial wall corrections.
const mouths=fieldRepair(JSON.parse(load('ta98-subscapular-mouths.json')));
// The paired basilic lips share the outer axillary rim in the viewer.
const lips=fieldRepair(JSON.parse(load('ta98-basilic-lips.json')));
// Reconnect the vertical longus colli panels after the other cervical changes.
const longus=fieldRepair(JSON.parse(load('ta98-longus-edge.json')),'female');
// Two patent circumflex outlets on the left distal axillary artery.
const circumflex=fieldRepair(JSON.parse(load('ta98-circumflex-origins.json')));
// Right inferior constrictor at the lower crossing of the vertebral plexus.
const span=fieldRepair(JSON.parse(load('ta98-inferior-span.json')),'female');
// Distal communication of the right female circumflex humeral arteries.
const arch=fieldRepair(JSON.parse(load('ta98-humeral-arch.json')),'female');
// Rejoin the buccal margins on the two female buccopharyngeal sheets.
const cheek=fieldRepair(JSON.parse(load('ta98-cheek-fascia.json')),'female');
// Two patent circumflex outlets on the right distal axillary artery.
const rightOrigins=fieldRepair(JSON.parse(load('ta98-right-circumflex.json')));
// Preserve the radial branch rims and clear the axillary and subscapular arteries.
const radial=fieldRepair(JSON.parse(load('ta98-radial-course.json')),'female');
// Transport the male radial cord past the profunda while preserving its two end rings.
const interval=fieldRepair(JSON.parse(load('ta98-radial-interval.json')));
// Join each female axillary end wall and basilic margin with its local nerve and lymphatic fit.
const confluence=fieldRepair(JSON.parse(load('ta98-female-confluence.json')),'female');
// Recontour the right medial triceps at the basilic vein, preserving both tendon rims.
const triceps=fieldRepair(JSON.parse(load('ta98-triceps-margin.json')));
// Match the medial edges of the female left superior constrictor.
const medial=fieldRepair(JSON.parse(load('ta98-medial-return.json')),'female');
// Right middle constrictor contact with the vertebral plexus.
const curve=fieldRepair(JSON.parse(load('ta98-middle-curve.json')),'female');
// Open the thoracoacromial communications on the paired axillary trunks.
const ports=fieldRepair(JSON.parse(load('ta98-thoracoacromial-origins.json')));
// Continuous lateral thoracic origins on the male axillary walls.
const lateral=fieldRepair(JSON.parse(load('ta98-lateral-origins.json')));
// Continuous superior thoracic origins on the male axillary walls.
const superior=fieldRepair(JSON.parse(load('ta98-superior-origins.json')));
// Medial cutaneous nerves of the arm beside the basilic veins.
const cutaneous=fieldRepair(JSON.parse(load('ta98-medial-brachial.json')));
// Left buccopharyngeal fascia, posterior fold.
const sheet=fieldRepair(JSON.parse(load('ta98-pharyngeal-sheet.json')),'female');
// Vertical longus colli at the inferior constrictor and vertebral plexus.
const prevertebral=fieldRepair(JSON.parse(load('ta98-prevertebral-panels.json')),'female');
// Right profunda brachii between the latissimus fold and radial interval.
const deepCurve=fieldRepair(JSON.parse(load('ta98-profunda-curve.json')));
// Local female brachial and basilic walls beside coracobrachialis.
const coraco=fieldRepair(JSON.parse(load('ta98-coracobrachial-clearance.json')),'female');
// Right fourth intercostal tributary at the basilic vein.
const thoracicTurn=fieldRepair(JSON.parse(load('ta98-intercostal-bend.json')));
// Right basilic contour at the posterior axillary fold.
const basilicContour=fieldRepair(JSON.parse(load('ta98-basilic-contour.json')));
// Left latissimus at the posterior axillary fold.
const basilicRecess=fieldRepair(JSON.parse(load('ta98-basilic-recess.json')));
// Rigid displacements of five isolated right longus colli panels.
const longusFolds=fieldRepair(JSON.parse(load('ta98-longus-folds.json')),'female');
// Anterior C2-C3 disc contour below the communicating vertebral vein.
const cervicalDisc=fieldRepair(JSON.parse(load('ta98-cervical-disc.json')),'female');
// Posterior laryngeal surface at the anterior longitudinal ligament.
const laryngealRecess=fieldRepair(JSON.parse(load('ta98-laryngeal-recess.json')),'female');
// Separate the right glossopharyngeal sheet from the left inferior constrictor.
const rapheSlip=fieldRepair(JSON.parse(load('ta98-raphe-slip.json')),'female');
// Follow the anterior surfaces of C2 and C3.
const cervicalBand=fieldRepair(JSON.parse(load('ta98-cervical-band.json')),'female');
// Lateral margins of the anterior longitudinal ligament at C2.
const axisBand=fieldRepair(JSON.parse(load('ta98-axis-band.json')));
// Long heads bordering the deep brachial arteries.
const tricepsInterval=fieldRepair(JSON.parse(load('ta98-triangular-interval.json')));
// Right posterior fold at the deep brachial artery.
const profundaBed=fieldRepair(JSON.parse(load('ta98-profunda-bed.json')));
// Superior constrictors below the occipital base.
const clivalMargin=fieldRepair(JSON.parse(load('ta98-clival-margin.json')));
// Male superior and middle pharyngeal wall contours.
const constrictorGlide=fieldRepair(JSON.parse(load('ta98-constrictor-glide.json')));
const maleArmReturn=fieldRepair(JSON.parse(load('ta98-arm-return-male.json')),'male');
// Preserve both walls of the left inferior constrictor at longus colli.
const relief=fieldRepair(JSON.parse(load('ta98-constrictor-relief.json')),'female');
// Preserve the isolated right longus colli sheet and rotate its normals with it.
const longusTurn=fieldRepair(JSON.parse(load('ta98-longus-turn.json')),'female');
// Close detached posterior facets of the female long heads.
const tricepsSeam=fieldRepair(JSON.parse(load('ta98-triceps-seam.json')),'female');
// Left superior constrictor along the middle wall.
const lateralWall=fieldRepair(JSON.parse(load('ta98-lateral-wall.json')),'female');
// Female vestibular space, open at inlet and folds.
const vestibule=fieldRepair(JSON.parse(load('ta98-vestibule.json')),'female');
// Right superior and middle constrictor lateral margins.
const rightSheet=fieldRepair(JSON.parse(load('ta98-right-sheet.json')),'female');
// Preserve both panels of the right glossopharyngeal slip.
const lingualBend=fieldRepair(JSON.parse(load('ta98-lingual-bend.json')),'female');
// Relieve the prevertebral fold without changing the vein.
const verticalFold=fieldRepair(JSON.parse(load('ta98-vertical-fold.json')),'female');
const femaleArmReturn=fieldRepair(JSON.parse(load('ta98-arm-return-female.json')),'female');
const femaleRadialPassage=fieldRepair(JSON.parse(load('ta98-radial-passage-female.json')),'female');
const femaleRightPassage=fieldRepair(JSON.parse(load('ta98-right-passage-female.json')),'female');
const duodenalFit={
 male:fieldRepair(JSON.parse(load('ta98-duodenal-fit-male.json'))),
 female:fieldRepair(JSON.parse(load('ta98-duodenal-fit-female.json')),'female'),
};
export const transitionMetadata=(sex,id)=>({
 ...transition[sex].flexureMetadata(id),
 ...duodenalFit[sex].flexureMetadata(id),
 ...(sex==='male'&&forearm.flexureMetadata(id)),
 ...(sex==='male'&&throat.flexureMetadata(id)),
 ...(sex==='male'&&septum.flexureMetadata(id)),
 ...(sex==='male'&&mouths.flexureMetadata(id)),
 ...(sex==='male'&&lips.flexureMetadata(id)),
 ...(sex==='male'&&circumflex.flexureMetadata(id)),
 ...(sex==='male'&&rightOrigins.flexureMetadata(id)),
 ...(sex==='male'&&interval.flexureMetadata(id)),
 ...(sex==='male'&&ports.flexureMetadata(id)),
 ...(sex==='male'&&lateral.flexureMetadata(id)),
 ...(sex==='male'&&superior.flexureMetadata(id)),
 ...(sex==='male'&&cutaneous.flexureMetadata(id)),
 ...(sex==='male'&&deepCurve.flexureMetadata(id)),
 ...(sex==='male'&&thoracicTurn.flexureMetadata(id)),
 ...(sex==='male'&&basilicContour.flexureMetadata(id)),
 ...(sex==='male'&&basilicRecess.flexureMetadata(id)),
 ...(sex==='male'&&axisBand.flexureMetadata(id)),
 ...(sex==='male'&&tricepsInterval.flexureMetadata(id)),
 ...(sex==='male'&&profundaBed.flexureMetadata(id)),
 ...(sex==='male'&&clivalMargin.flexureMetadata(id)),
 ...(sex==='male'&&constrictorGlide.flexureMetadata(id)),
 ...(sex==='male'&&maleArmReturn.flexureMetadata(id)),
 ...(sex==='female'&&glossal.flexureMetadata(id)),
 ...(sex==='female'&&panels.flexureMetadata(id)),
 ...(sex==='female'&&arch.flexureMetadata(id)),
 ...(sex==='female'&&confluence.flexureMetadata(id)),
 ...(sex==='female'&&medial.flexureMetadata(id)),
 ...(sex==='female'&&sheet.flexureMetadata(id)),
 ...(sex==='female'&&coraco.flexureMetadata(id)),
 ...(sex==='female'&&cervicalDisc.flexureMetadata(id)),
 ...(sex==='female'&&rapheSlip.flexureMetadata(id)),
 ...(sex==='female'&&cervicalBand.flexureMetadata(id)),
 ...(sex==='female'&&relief.flexureMetadata(id)),
 ...(sex==='female'&&longusTurn.flexureMetadata(id)),
 ...(sex==='female'&&tricepsSeam.flexureMetadata(id)),
 ...(sex==='female'&&lateralWall.flexureMetadata(id)),
 ...(sex==='female'&&vestibule.flexureMetadata(id)),
 ...(sex==='female'&&rightSheet.flexureMetadata(id)),
 ...(sex==='female'&&lingualBend.flexureMetadata(id)),
 ...(sex==='female'&&verticalFold.flexureMetadata(id)),
 ...(sex==='female'&&femaleArmReturn.flexureMetadata(id)),
 ...(sex==='female'&&femaleRadialPassage.flexureMetadata(id)),
 ...(sex==='female'&&femaleRightPassage.flexureMetadata(id)),
});
export const outletMetadata=outlet.flexureMetadata;
export async function bakeWalls(atlas,read,store){
 await walls[atlas.sex].bakeFlexure(atlas,read,store);
 if(atlas.sex==='male')await outlet.bakeFlexure(atlas,read,store);
 await transition[atlas.sex].bakeFlexure(atlas,read,store);
 await duodenalFit[atlas.sex].bakeFlexure(atlas,read,store);
 if(atlas.sex==='male'){
  await forearm.bakeFlexure(atlas,read,store);
  await throat.bakeFlexure(atlas,read,store);
  await septum.bakeFlexure(atlas,read,store);
  await mouths.bakeFlexure(atlas,read,store);
  await lips.bakeFlexure(atlas,read,store);
  await circumflex.bakeFlexure(atlas,read,store);
  await rightOrigins.bakeFlexure(atlas,read,store);
  await interval.bakeFlexure(atlas,read,store);
  await triceps.bakeFlexure(atlas,read,store);
  await ports.bakeFlexure(atlas,read,store);
  await lateral.bakeFlexure(atlas,read,store);
  await superior.bakeFlexure(atlas,read,store);
  await cutaneous.bakeFlexure(atlas,read,store);
  await deepCurve.bakeFlexure(atlas,read,store);
  await thoracicTurn.bakeFlexure(atlas,read,store);
  await basilicContour.bakeFlexure(atlas,read,store);
  await basilicRecess.bakeFlexure(atlas,read,store);
  await axisBand.bakeFlexure(atlas,read,store);
  await tricepsInterval.bakeFlexure(atlas,read,store);
  await profundaBed.bakeFlexure(atlas,read,store);
  await clivalMargin.bakeFlexure(atlas,read,store);
  await constrictorGlide.bakeFlexure(atlas,read,store);
  await maleArmReturn.bakeFlexure(atlas,read,store);
 }else{
  await glossal.bakeFlexure(atlas,read,store);
  await middle.bakeFlexure(atlas,read,store);
  await panels.bakeFlexure(atlas,read,store);
  await bend.bakeFlexure(atlas,read,store);
  await tip.bakeFlexure(atlas,read,store);
  await longus.bakeFlexure(atlas,read,store);
  await span.bakeFlexure(atlas,read,store);
  await arch.bakeFlexure(atlas,read,store);
  await cheek.bakeFlexure(atlas,read,store);
  await radial.bakeFlexure(atlas,read,store);
  await confluence.bakeFlexure(atlas,read,store);
  await medial.bakeFlexure(atlas,read,store);
  await curve.bakeFlexure(atlas,read,store);
  await sheet.bakeFlexure(atlas,read,store);
  await prevertebral.bakeFlexure(atlas,read,store);
  await coraco.bakeFlexure(atlas,read,store);
  await longusFolds.bakeFlexure(atlas,read,store);
  await cervicalDisc.bakeFlexure(atlas,read,store);
  await laryngealRecess.bakeFlexure(atlas,read,store);
  await rapheSlip.bakeFlexure(atlas,read,store);
  await cervicalBand.bakeFlexure(atlas,read,store);
  await relief.bakeFlexure(atlas,read,store);
  await longusTurn.bakeFlexure(atlas,read,store);
  await tricepsSeam.bakeFlexure(atlas,read,store);
  await lateralWall.bakeFlexure(atlas,read,store);
  await vestibule.bakeFlexure(atlas,read,store);
  await rightSheet.bakeFlexure(atlas,read,store);
  await lingualBend.bakeFlexure(atlas,read,store);
  await verticalFold.bakeFlexure(atlas,read,store);
  await femaleArmReturn.bakeFlexure(atlas,read,store);
  await femaleRadialPassage.bakeFlexure(atlas,read,store);
  await femaleRightPassage.bakeFlexure(atlas,read,store);
 }
}
export const flexureMetadata=id=>({...passage.flexureMetadata(id),...caval.flexureMetadata(id),...pancreas.flexureMetadata(id)});
export function flexureArrays(sex,p,data,prior){
 if(sex==='male'){
  prior=passage.flexureArrays(p,data,prior);
  prior=caval.flexureArrays(p,data,prior);
  prior=pancreas.flexureArrays(p,data,prior);
 }
 prior=walls[sex].flexureArrays(p,data,prior);
 if(sex==='male')prior=outlet.flexureArrays(p,data,prior);
 prior=transition[sex].flexureArrays(p,data,prior);
 // Large bowel regions share the coordinate and normal buffers. Replay
 // the carrier fields once per chart, retaining each region's own indices.
 const carrier=sex==='male'&&p.id.startsWith('LOCAL:male:CAECOWALL:')&&p.vertexCount===94392
  ? {...p,id:'LOCAL:male:CAECOWALL:transverse:serosa'} : p;
 prior=duodenalFit[sex].flexureArrays(carrier,data,prior);
 if(sex==='female'){
  prior=glossal.flexureArrays(p,data,prior);
  prior=middle.flexureArrays(p,data,prior);
  prior=tip.flexureArrays(p,data,bend.flexureArrays(p,data,panels.flexureArrays(p,data,prior)));
  prior=span.flexureArrays(p,data,longus.flexureArrays(p,data,prior));
  prior=confluence.flexureArrays(p,data,radial.flexureArrays(p,data,cheek.flexureArrays(p,data,arch.flexureArrays(p,data,prior))));
  prior=longusFolds.flexureArrays(p,data,coraco.flexureArrays(p,data,prevertebral.flexureArrays(p,data,sheet.flexureArrays(p,data,curve.flexureArrays(p,data,medial.flexureArrays(p,data,prior))))));
  return femaleRightPassage.flexureArrays(p,data,femaleRadialPassage.flexureArrays(p,data,femaleArmReturn.flexureArrays(p,data,verticalFold.flexureArrays(p,data,lingualBend.flexureArrays(p,data,rightSheet.flexureArrays(p,data,vestibule.flexureArrays(p,data,lateralWall.flexureArrays(p,data,tricepsSeam.flexureArrays(p,data,longusTurn.flexureArrays(p,data,relief.flexureArrays(p,data,cervicalBand.flexureArrays(p,data,rapheSlip.flexureArrays(p,data,laryngealRecess.flexureArrays(p,data,cervicalDisc.flexureArrays(p,data,prior)))))))))))))));
 }
 prior=throat.flexureArrays(p,data,forearm.flexureArrays(p,data,prior));
 prior=mouths.flexureArrays(p,data,septum.flexureArrays(p,data,prior));
 prior=rightOrigins.flexureArrays(p,data,circumflex.flexureArrays(p,data,lips.flexureArrays(p,data,prior)));
 prior=basilicRecess.flexureArrays(p,data,basilicContour.flexureArrays(p,data,thoracicTurn.flexureArrays(p,data,deepCurve.flexureArrays(p,data,cutaneous.flexureArrays(p,data,superior.flexureArrays(p,data,lateral.flexureArrays(p,data,ports.flexureArrays(p,data,triceps.flexureArrays(p,data,interval.flexureArrays(p,data,prior))))))))));
 return maleArmReturn.flexureArrays(p,data,constrictorGlide.flexureArrays(p,data,clivalMargin.flexureArrays(p,data,profundaBed.flexureArrays(p,data,tricepsInterval.flexureArrays(p,data,axisBand.flexureArrays(p,data,prior))))));
}
export function restoreFlexure(atlas){
 femaleRightPassage.restoreFlexure(atlas);
 femaleRadialPassage.restoreFlexure(atlas);
 femaleArmReturn.restoreFlexure(atlas);
 verticalFold.restoreFlexure(atlas);
 lingualBend.restoreFlexure(atlas);
 rightSheet.restoreFlexure(atlas);
 vestibule.restoreFlexure(atlas);
 lateralWall.restoreFlexure(atlas);
 tricepsSeam.restoreFlexure(atlas);
 longusTurn.restoreFlexure(atlas);
 relief.restoreFlexure(atlas);
 cervicalBand.restoreFlexure(atlas);
 rapheSlip.restoreFlexure(atlas);
 laryngealRecess.restoreFlexure(atlas);
 cervicalDisc.restoreFlexure(atlas);
 longusFolds.restoreFlexure(atlas);
 coraco.restoreFlexure(atlas);
 prevertebral.restoreFlexure(atlas);
 sheet.restoreFlexure(atlas);
 curve.restoreFlexure(atlas);
 medial.restoreFlexure(atlas);
 confluence.restoreFlexure(atlas);
 radial.restoreFlexure(atlas);
 cheek.restoreFlexure(atlas);
 arch.restoreFlexure(atlas);
 span.restoreFlexure(atlas);
 longus.restoreFlexure(atlas);
 tip.restoreFlexure(atlas);
 bend.restoreFlexure(atlas);
 panels.restoreFlexure(atlas);
 middle.restoreFlexure(atlas);
 glossal.restoreFlexure(atlas);
 maleArmReturn.restoreFlexure(atlas);
 constrictorGlide.restoreFlexure(atlas);
 clivalMargin.restoreFlexure(atlas);
 profundaBed.restoreFlexure(atlas);
 tricepsInterval.restoreFlexure(atlas);
 axisBand.restoreFlexure(atlas);
 basilicRecess.restoreFlexure(atlas);
 basilicContour.restoreFlexure(atlas);
 thoracicTurn.restoreFlexure(atlas);
 deepCurve.restoreFlexure(atlas);
 cutaneous.restoreFlexure(atlas);
 superior.restoreFlexure(atlas);
 lateral.restoreFlexure(atlas);
 ports.restoreFlexure(atlas);
 triceps.restoreFlexure(atlas);
 interval.restoreFlexure(atlas);
 rightOrigins.restoreFlexure(atlas);
 circumflex.restoreFlexure(atlas);
 lips.restoreFlexure(atlas);
 mouths.restoreFlexure(atlas);
 septum.restoreFlexure(atlas);
 throat.restoreFlexure(atlas);
 forearm.restoreFlexure(atlas);
 duodenalFit[atlas.sex].restoreFlexure(atlas);
 transition[atlas.sex].restoreFlexure(atlas);
 outlet.restoreFlexure(atlas);
 walls[atlas.sex].restoreFlexure(atlas);
 pancreas.restoreFlexure(atlas);
 caval.restoreFlexure(atlas);
 passage.restoreFlexure(atlas);
}
export const bakePancreaticFit=pancreas.bakeFlexure;
export const bakeCavalFit=caval.bakeFlexure;
export async function bakeFlexure(atlas,read,store){
 await passage.bakeFlexure(atlas,read,store);
 await bakeCavalFit(atlas,read,store);
 await bakePancreaticFit(atlas,read,store);
}

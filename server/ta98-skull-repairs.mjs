import {transitionMetadata,outletMetadata,bakeWalls,bakeFlexure,restoreFlexure,flexureMetadata,flexureArrays} from './ta98-flexure.mjs';
import {bakeMalePyloricSeam,fitPyloricSeam,pyloricArrays} from './ta98-pyloric-seam.mjs';
import {bakeJejunalWall,jejunalArrays,ilealMetadata} from './ta98-jejunal-wall.mjs';
import {bakePancreaticInterfaces,pancreaticArrays} from './ta98-pancreatic-interfaces.mjs';
import {biliaryMetadata,bakeBiliaryConcepts} from './ta98-biliary-ducts.mjs';
import {supportArrays,supportMetadata,bakeTrachealSupports} from './ta98-tracheal-supports.mjs';
import {bakeCervicalWall,cervicalWallArrays,cervicalWallMetadata} from './ta98-cervical-wall.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';

const changes=JSON.parse(readFileSync(new URL('../geometry/ta98-skull-repairs.json',import.meta.url)));
const sha=b=>createHash('sha256').update(b).digest('hex');
const bankUrl=(url,hash)=>url.replace(/([a-f0-9]{16,64})\.bin\.gz$/,(_,old)=>hash.slice(0,old.length)+'.bin.gz');

// A full surface reconstruction has no stable correspondence to the old
// triangle numbers. Store its packed attributes once, outside the catalogue.
function reconstructedArrays(part,{sha256,vertices,triangles}){
 assert.match(sha256,/^[a-f0-9]{64}$/);
 const url=new URL('../geometry/ta98-muscles/'+sha256+'.bin.gz',import.meta.url);
 const data=gunzipSync(readFileSync(url));
 assert.equal(sha(data),sha256);
 let offset=0;
 function take(Type,count){
  const start=offset;
  offset+=Type.BYTES_PER_ELEMENT*count;
  assert.ok(offset<=data.length);
  return new Type(data.buffer.slice(data.byteOffset+start,data.byteOffset+offset));
 }
 const positions=take(Float32Array,vertices*3);
 const normals=take(Int16Array,vertices*3);
 const indices=take(Uint32Array,triangles*3);
 assert.ok(positions.every(Number.isFinite)&&indices.every(i=>i<vertices));
 const arrays={positions,normals,indices};
 if(part.uvs!=null){
  arrays.uvs=take(Float32Array,vertices*2);
  assert.ok(arrays.uvs.every(Number.isFinite));
 }
 assert.equal(offset,data.length);
 return arrays;
}

// The edits are in original bank vertex and triangle numbers. The source
// layout remains the audit trail. Changes are baked into the delivered bank.
export function repairArrays(part,bytes,patch){
 const arrays=sourceRepairArrays(part,bytes,patch);
 for(const fit of [patch.interfaceFit,patch.contactFit,patch.clearanceFit,patch.contourFit]){
  if(fit)applyContactFit(part,arrays,fit);
 }
 if(patch.contourFit?.junction)refineJunction(part,arrays,patch.contourFit.junction);
 if(patch.surfaceFit){
  if(patch.surfaceFit.refinement)refineEdges(arrays,patch.surfaceFit.refinement);
  applyContactFit(part,arrays,patch.surfaceFit);
 }
 for(const fit of [patch.reliefFit,patch.seatingFit,patch.appositionFit,patch.contactRefinement,patch.distalFit,patch.extensorFit,patch.originFit,patch.attachmentFit,patch.firstRayFit,patch.courseFit,patch.shaftBed,patch.bedFit,patch.passageFit,patch.outletFit,patch.interfaceRefit,patch.cervicalFit,patch.scapularFit,patch.pairedFit,patch.basilicFit,patch.contourRefit,patch.passageRepair,patch.corridorFit,patch.branchFit,patch.outletRefit,patch.passageContour,patch.regionalFit,patch.passageRelease,patch.vesselContour,patch.bendFit,patch.bendNormals,patch.pharyngealContour,patch.axillaryFold,patch.wallWithdrawal,patch.venousRelief,patch.deepBrachialContour,
                   patch.venousTurn,patch.transverseClearance,patch.foldRetreat,patch.lungSeam,
                   patch.upperWall,patch.axillaryRecess,patch.branchRelease,
                   patch.sideBranch,patch.axillaryWithdrawal,patch.middleWall,
                   patch.cervicalChannel,patch.axillaryRelief,patch.inferiorRelease,
                   patch.lateralRing,patch.axillaryRelease,patch.middlePassage,
                   patch.cervicalRing,patch.axillaryRing,patch.inferiorLip,
                   patch.transverseSpan,patch.axillaryChannel,patch.cervicalPassage,
                   patch.medialPassage,patch.axillaryCorridor,patch.terminalPassage,
                   patch.cervicalExit,patch.axillaryEdge,patch.pharyngealEdge]){
  if(fit?.spans){
   assert.equal(fit.spans.length,3);
   for(const span of fit.spans)refineVesselSpan(part,arrays,span);
  }
  if(fit?.span)refineVesselSpan(part,arrays,fit.span);
  if(fit?.refinement)refineEdges(arrays,fit.refinement);
  if(fit)applyContactFit(part,arrays,fit);
 }
 // The cervical arc refines the plexus without removing any vertices.
 // Its adjoining wall, the axillary fold and the middle constrictor
 // retain their indices and any existing texture coordinates.
 if(patch.pharyngealMargin149){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-right_inferior_pharyngeal_constrictor_ID');
  assert.equal(patch.pharyngealEdge.result,patch.pharyngealMargin149.source);
  applyContactFit(part,arrays,patch.pharyngealMargin149);
 }
 if(patch.cervicalArc){
  const fit=patch.cervicalArc;
  if(part.id==='BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID'){
   assert.deepEqual(fit.drop,[]);
   assert.equal(fit.append,48);
   assert.equal(fit.remove.length,24);
   assert.equal(fit.add.length,120);
   assert.equal(arrays.positions.length,5168*3);
   assert.equal(arrays.indices.length,10328*3);
   rebuildVesselPatch(part,arrays,fit);
  }else{
   assert.equal(part.id,'ZA:Inferior pharyngeal constrictor.r');
   applyContactFit(part,arrays,fit);
  }
 }
 if(patch.axillaryPassage70){
  assert.equal(part.id,'O3M:Latissimus dorsi.r');
  applyContactFit(part,arrays,patch.axillaryPassage70);
 }
 if(patch.pharyngealTurn){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-right_middle_pharyngeal_constrictor_ID');
  applyContactFit(part,arrays,patch.pharyngealTurn);
 }
 if(patch.cervicalFork){
  assert.equal(part.id,'ZA:Inferior pharyngeal constrictor.l');
  refineEdges(arrays,patch.cervicalFork.refinement);
  applyContactFit(part,arrays,patch.cervicalFork);
 }
 if(patch.axillaryBranch){
  assert.equal(part.id,'O3M:Latissimus dorsi.l');
  applyContactFit(part,arrays,patch.axillaryBranch);
 }
 if(patch.pharyngealBranch){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-left_inferior_pharyngeal_constrictor_ID');
  applyContactFit(part,arrays,patch.pharyngealBranch);
 }
 if(patch.cervicalBypass){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  // Preserve the two end rings and every native plexus outlet.
  const fit=patch.cervicalBypass;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,126);
  assert.equal(fit.remove.length,24);
  assert.equal(fit.add.length,276);
  assert.equal(arrays.positions.length,5216*3);
  assert.equal(arrays.indices.length,10424*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.axillaryWall){
  assert.equal(part.id,'O3M:Latissimus dorsi.l');
  applyContactFit(part,arrays,patch.axillaryWall);
 }
 if(patch.pharyngealFold){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-left_inferior_pharyngeal_constrictor_ID');
  applyContactFit(part,arrays,patch.pharyngealFold);
 }
 if(patch.cervicalConfluence){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  const fit=patch.cervicalConfluence;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,120);
  assert.equal(fit.remove.length,90);
  assert.equal(fit.add.length,330);
  assert.equal(arrays.positions.length,5342*3);
  assert.equal(arrays.indices.length,10676*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.axillarySleeve){
  assert.equal(part.id,'O3M:Latissimus dorsi.r');
  applyContactFit(part,arrays,patch.axillarySleeve);
 }
 if(patch.pharyngealBridge){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  const fit=patch.pharyngealBridge;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,96);
  assert.equal(fit.remove.length,24);
  assert.equal(fit.add.length,216);
  assert.equal(arrays.positions.length,5076*3);
  assert.equal(arrays.indices.length,10196*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.cervicalSheet){
  assert.equal(part.id,'ZA:Anterior longitudinal ligament');
  // Two adjacent patches in an open sheet, with interpolated projection UVs.
  assert.equal(arrays.positions.length,348*3);
  assert.equal(arrays.indices.length,582*3);
  assert.equal(identity(arrays),patch.cervicalSheet.result);
  assert.equal(sha(arrays.uvs),patch.cervicalSheet.uvSha256);
 }
 if(patch.cervicalArch){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  const fit=patch.cervicalArch;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,204);
  assert.equal(fit.remove.length,108);
  assert.equal(fit.add.length,516);
  assert.equal(arrays.positions.length,5462*3);
  assert.equal(arrays.indices.length,10916*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.axillaryCrest){
  assert.equal(part.id,'O3M:Latissimus dorsi.l');
  applyContactFit(part,arrays,patch.axillaryCrest);
 }
 if(patch.axillaryGlide145){
  assert.ok(part.id==='O3M:Latissimus dorsi.l'||part.id==='ZA:Medial brachial cutaneous nerve.l');
  assert.ok(arrays.uvs);
  applyContactFit(part,arrays,patch.axillaryGlide145);
 }
 if(patch.pharyngealSaddle){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  applyContactFit(part,arrays,patch.pharyngealSaddle);
 }
 if(patch.cervicalRelief){
  assert.equal(part.id,'ZA:Anterior longitudinal ligament');
  // Refine the left ligament surface after the right fork. Keep the
  // original sheet boundary and project the three new sites in the same UV chart.
  const fit=patch.cervicalRelief;
  assert.equal(identity(arrays),fit.source);
  assert.equal(fit.vertices,348);
  assert.equal(fit.triangles,582);
  assert.equal(arrays.positions.length,3*fit.vertices);
  assert.equal(arrays.indices.length,3*fit.triangles);
  assert.deepEqual(fit.remove,[309,410]);
  assert.equal(fit.add.length,8);
  assert.equal(fit.appendUVs.length,3);
  assert.deepEqual(fit.positions.map(row=>row[0]),[348,349,350]);
  assert.deepEqual(fit.normals.map(row=>row[0]),[111,244,245,246,348,349,350]);
  const positions=new Float32Array(351*3),normals=new Int16Array(351*3);
  positions.set(arrays.positions);
  normals.set(arrays.normals);
  for(const [i,x,y,z] of fit.positions)positions.set([x,y,z],3*i);
  for(const [i,x,y,z] of fit.normals)normals.set([x,y,z],3*i);
  const uvs=new Float32Array([...arrays.uvs,...fit.appendUVs.flat()]);
  const kept=arrays.indices.filter((_,i)=>!fit.remove.includes(Math.floor(i/3)));
  const indices=new Uint32Array([...kept,...fit.add.flat()]);
  Object.assign(arrays,{positions,normals,indices,uvs});
  assert.equal(identity(arrays),fit.result);
  assert.equal(sha(uvs),fit.uvSha256);
 }
 if(patch.cervicalBridge){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  const fit=patch.cervicalBridge;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,234);
  assert.equal(fit.remove.length,72);
  assert.equal(fit.add.length,540);
  assert.equal(arrays.positions.length,5666*3);
  assert.equal(arrays.indices.length,11324*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.axillaryTurn){
  assert.equal(part.id,'O3M:Latissimus dorsi.r');
  applyContactFit(part,arrays,patch.axillaryTurn);
 }
 if(patch.pharyngealTurn75){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  const fit=patch.pharyngealTurn75;
  assert.deepEqual(fit.drop,[]);
  assert.equal(fit.append,12);
  assert.equal(fit.remove.length,12);
  assert.equal(fit.add.length,36);
  assert.equal(arrays.positions.length,5172*3);
  assert.equal(arrays.indices.length,10388*3);
  rebuildVesselPatch(part,arrays,fit);
 }
 if(patch.pharyngealContour76){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  applyContactFit(part,arrays,patch.pharyngealContour76);
 }
 if(patch.pharyngealFork78){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  applyContactFit(part,arrays,patch.pharyngealFork78);
 }
 if(patch.middlePassage97)refineMiddlePassage(part,arrays,patch.middlePassage97);
 if(patch.vertebralCollar138){
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  assert.equal(patch.middlePassage97.result,patch.vertebralCollar138.source);
  applyContactFit(part,arrays,patch.vertebralCollar138);
 }
 if(patch.fasciaSeam140){
  assert.match(part.id,/^BDF:female:human_20_female_fascia-(left|right)_buccopharyngeal_fascia_ID$/);
  assert.equal(patch.middlePassage97.result,patch.fasciaSeam140.source);
  applyContactFit(part,arrays,patch.fasciaSeam140);
 }
 if(patch.fasciaReturn146){
  assert.match(part.id,/^BDF:female:human_20_female_fascia-(left|right)_buccopharyngeal_fascia_ID$/);
  assert.equal(patch.fasciaSeam140.result,patch.fasciaReturn146.source);
  applyContactFit(part,arrays,patch.fasciaReturn146);
 }
 if(patch.fasciaMedial190){
  assert.match(part.id,/^BDF:female:human_20_female_fascia-(left|right)_buccopharyngeal_fascia_ID$/);
  assert.equal(patch.fasciaReturn146.result,patch.fasciaMedial190.source);
  applyContactFit(part,arrays,patch.fasciaMedial190);
 }
 if(patch.upperPassage110){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-right_middle_pharyngeal_constrictor_ID');
  assert.ok(patch.middlePassage97);
  applyContactFit(part,arrays,patch.upperPassage110);
 }
 if(patch.middleEdge153){
  assert.equal(part.id,'BDF:female:human_20_female_muscular_system-right_middle_pharyngeal_constrictor_ID');
  assert.equal(patch.upperPassage110.result,patch.middleEdge153.source);
  refineMiddlePassage(part,arrays,patch.middleEdge153);
 }
 if(patch.axillarySlope){
  assert.equal(part.id,'O3M:Latissimus dorsi.r');
  applyContactFit(part,arrays,patch.axillarySlope);
 }
 // The proximal outlet precedes the two ulnar collateral outlets and
 // terminal bifurcation. Each fit authenticates its own input and result.
 for(const fit of [patch.brachialOutlet,patch.distalOutlets]){
  if(fit)joinBrachialOutlet(part,arrays,fit);
 }
 if(patch.brachialMargin79){
  assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-right_(deep_)?brachial_artery_ID$/);
  applyContactFit(part,arrays,patch.brachialMargin79);
 }
 if(patch.profundaBend){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_deep_brachial_artery_ID');
  applyContactFit(part,arrays,patch.profundaBend);
  applyContactFit(part,arrays,patch.profundaClearance);
 }
 if(patch.profundaOutlet){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_deep_brachial_artery_ID');
  applyContactFit(part,arrays,patch.profundaOutlet);
 }
 if(patch.basilicTurn){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-left_basilic_vein_ID');
  applyContactFit(part,arrays,patch.basilicTurn);
 }
 if(patch.basilicReturn){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_basilic_vein_ID');
  applyContactFit(part,arrays,patch.basilicReturn);
 }
 if(patch.basilicRelease144){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-left_basilic_vein_ID');
  assert.ok(patch.basilicTurn);
  applyContactFit(part,arrays,patch.basilicRelease144);
 }
 if(patch.brachialMargin81){
  assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-left_(deep_)?brachial_artery_ID$/);
  applyContactFit(part,arrays,patch.brachialMargin81);
 }
 // Fit the opposing rims after the original arm margin repairs, preserving
 // independent coordinate frames, index order and the prior source hashes.
 if(patch.axillaryVein){
  const fit=patch.axillaryVein;
  if(part.id.startsWith('BDF:')){
   joinAxillaryTributaries(part,arrays,fit);
  }else if(part.id==='BDM:male:human_20_male_cardiovascular_system-left_axillary_vein_ID'){
   assert.equal(fit.append,26);
   assert.deepEqual(fit.drop,[]);
   assert.equal(fit.remove.length,10);
   assert.equal(fit.add.length,46);
   rebuildVesselPatch(part,arrays,fit);
  }else{
   assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_axillary_vein_ID');
   applyContactFit(part,arrays,fit);
  }
 }
 if(patch.axillaryTributary){
  assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-(left|right)_(axillary|cephalic|subscapular|lateral_thoracic|(anterior|posterior)_circumflex_humeral)_vein_ID$/);
  assert.ok(arrays.normalSigns.every(s=>s===1));
  applyContactFit(part,arrays,patch.axillaryTributary);
 }
 if(patch.brachialCollar){
  assert.match(part.id,/^BD[MF]:(male|female):human_20_(male|female)_cardiovascular_system-(left|right)_brachial_artery_ID$/);
  applyContactFit(part,arrays,patch.brachialCollar);
 }
 if(patch.axillaryRims){
  const fit=patch.axillaryRims;
  assert.match(part.id,/^BD[MF]:(male|female):human_20_(male|female)_cardiovascular_system-(left|right)_(axillary|subclavian|superior_thoracic|thoracoacromial|lateral_thoracic|subscapular|(anterior|posterior)_circumflex_humeral)_artery_ID$/);
  assert.equal(identity(arrays),fit.source,part.id);
  for(const field of ['positions','normals']){
   for(const [i,...value] of fit[field]){
    assert.ok(Number.isInteger(i)&&i>=0&&i<part.vertexCount);
    assert.ok(value.length===3&&value.every(Number.isFinite));
    arrays[field].set(value,3*i);
   }
  }
  assert.equal(identity(arrays),fit.result,part.id);
 }
 if(patch.interiorFold){
  // Local vessel wall changes follow the rim fit and retain every index.
  const prefix=part.id.startsWith('BDM:')?'BDM:male:human_20_male_':'BDF:female:human_20_female_';
  assert.ok(part.id.startsWith(prefix+'cardiovascular_system-'));
  applyContactFit(part,arrays,patch.interiorFold);
 }
 if(patch.humeralSpans)joinHumeralSpans(part,arrays,patch.humeralSpans);
 if(patch.humeralCourse){
  assert.match(part.id,/^BD[MF]:(male|female):human_20_(male|female)_cardiovascular_system-(left|right)_(anterior|posterior)_circumflex_humeral_artery_ID$/);
  // Apply only after restoring the compact posterior branch indices.
  assert.equal(arrays.positions.length/3,patch.humeralSpans?714:224);
  applyContactFit(part,arrays,patch.humeralCourse);
 }
 if(patch.humeralJoin){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_posterior_circumflex_humeral_artery_ID');
  assert.equal(patch.humeralCourse.result,patch.humeralJoin.source);
  applyContactFit(part,arrays,patch.humeralJoin);
 }
 if(patch.deltoidCourse){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-left_deep_brachial_artery_ID');
  assert.equal(patch.brachialMargin81.result,patch.deltoidCourse.source);
  applyContactFit(part,arrays,patch.deltoidCourse);
 }
 if(patch.humeralEdge)refineHumeralEdge(part,arrays,patch.humeralEdge);
 if(patch.arterialRecess){
  assert.equal(part.id,'ZA:Deltoid fascia.r');
  assert.equal(patch.humeralEdge.result,patch.arterialRecess.source);
  refineHumeralEdge(part,arrays,patch.arterialRecess);
 }
 if(patch.deltoidJoin){
  assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-left_(deep_brachial|posterior_circumflex_humeral)_artery_ID$/);
  assert.equal((patch.deltoidCourse??patch.humeralCourse).result,patch.deltoidJoin.source);
  applyContactFit(part,arrays,patch.deltoidJoin);
 }
 if(patch.scapularJoin141){
  assert.match(part.id,/^BD(M:male:human_20_male|F:female:human_20_female)_cardiovascular_system-(left|right)_(deep_brachial|circumflex_scapular)_artery_ID$/);
  assert.equal(!!patch.scapularJoin141.bounds,part.id.endsWith('_circumflex_scapular_artery_ID'));
  applyContactFit(part,arrays,patch.scapularJoin141);
 }
 if(patch.collateral142){
  assert.match(part.id,/^BD(M:male:human_20_male|F:female:human_20_female)_cardiovascular_system-(left|right)_(deep_brachial|radial_collateral|medial_collateral)_artery_ID$/);
  assert.equal(!!patch.collateral142.bounds,part.id.endsWith('_collateral_artery_ID'));
  applyContactFit(part,arrays,patch.collateral142);
 }
 if(patch.profundaFold147){
  assert.ok(part.id==='O3M:Latissimus dorsi.r'||part.id==='BDM:male:human_20_male_cardiovascular_system-right_deep_brachial_artery_ID');
  assert.ok(patch.axillarySlope||patch.collateral142);
  applyContactFit(part,arrays,patch.profundaFold147);
 }
 if(patch.profundaStation152){
  assert.ok(part.id==='BDM:male:human_20_male_cardiovascular_system-left_deep_brachial_artery_ID');
  assert.ok(patch.collateral142);
  applyContactFit(part,arrays,patch.profundaStation152);
 }
 if(patch.basilicBed159){
  assert.match(part.id,/^O3M:Latissimus dorsi\.[lr]$/);
  assert.equal(identity(arrays),(patch.axillaryGlide145??patch.profundaFold147).result);
  refineEdges(arrays,patch.basilicBed159);
  applyContactFit(part,arrays,patch.basilicBed159);
 }
 if(patch.profundaExit162){
  assert.equal(part.id,'O3M:Latissimus dorsi.r');
  assert.equal(identity(arrays),patch.basilicBed159.result);
  refineEdges(arrays,patch.profundaExit162);
  applyContactFit(part,arrays,patch.profundaExit162);
 }
 if(patch.basilicFold164){
  assert.match(part.id,/^O3M:Latissimus dorsi\.[lr]$/);
  assert.equal(patch.basilicFold164.source,(patch.profundaExit162??patch.basilicBed159).result);
  applyContactFit(part,arrays,patch.basilicFold164);
 }
 if(patch.profundaInlet157){
  assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-right_(deep_)?brachial_artery_ID$/);
  assert.equal((patch.profundaFold147??patch.brachialCollar).result,patch.profundaInlet157.source);
  applyContactFit(part,arrays,patch.profundaInlet157);
 }
 if(patch.collateralReturn143){
  assert.match(part.id,/^BDF:female:human_20_female_cardiovascular_system-left_(radial|medial)_collateral_artery_ID$/);
  assert.ok(patch.collateral142?.bounds && patch.collateralReturn143.bounds);
  applyContactFit(part,arrays,patch.collateralReturn143);
 }
 if(patch.brachialWall)joinBrachialVein(part,arrays,patch.brachialWall);
 if(patch.vertebralRims82){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID');
  applyContactFit(part,arrays,patch.vertebralRims82);
  if(patch.postcricoidCourse){
   assert.equal(patch.postcricoidCourse.source,patch.vertebralRims82.result);
   applyContactFit(part,arrays,patch.postcricoidCourse);
  }
 }
 return arrays;
}

// The plexus uses two twelve-point stations. At the scapular outlet
// two six-point sections approach a twelve-point cut through the original
// diagonals. Both refinements keep all original vertices and open rims.
function refineVesselSpan(part,arrays,{edges,replace,append,parents}){
 if(parents){
  assert.match(part.id,/-(right_circumflex_scapular|left_circumflex_scapular|left_deep_brachial)_artery_ID$/);
  assert.equal(parents.length,append.length);
  assert.ok(parents.every(i=>replace.some(([source])=>i===source)));
 }else assert.ok(part.id.endsWith('-anterior_external_vertebral_venous_plexus_ID'));
 const {positions,normals,indices,normalSigns}=arrays;
 const base=positions.length/3;
 assert.ok(!arrays.uvs&&normalSigns.length===base&&normalSigns.every(s=>s===1));
 assert.equal(edges.length,12);
 assert.equal(replace.length,12);
 assert.equal(new Set(replace.map(([i])=>i)).size,12);
 assert.ok(edges.every(pair=>pair.length===2&&pair.every(i=>Number.isInteger(i)&&i>=0&&i<base)));
 // The two left courses each use one intermediate station. Previously
 // refined right scapular and cervical spans have two stations.
 const count=part.id.endsWith('-left_circumflex_scapular_artery_ID')||
             part.id.endsWith('-left_deep_brachial_artery_ID')?1:2;
 assert.equal(append.length,2*count*edges.length);
 const vertices=base+count*edges.length;
 const faces=new Uint32Array(indices.length+3*append.length);
 faces.set(indices);
 const put=(i,triangle)=>{
  assert.ok(triangle.length===3&&triangle.every(k=>Number.isInteger(k)&&k>=0&&k<vertices));
  faces.set(triangle,3*i);
 };
 for(const [i,old,triangle] of replace){
  assert.ok(Number.isInteger(i)&&i>=0&&i<indices.length/3);
  assert.deepEqual([...indices.subarray(3*i,3*i+3)],old);
  put(i,triangle);
 }
 append.forEach((triangle,i)=>put(indices.length/3+i,triangle));
 arrays.positions=new Float32Array(vertices*3);
 arrays.positions.set(positions);
 arrays.normals=new Int16Array(vertices*3);
 arrays.normals.set(normals);
 arrays.normalSigns=new Int8Array(vertices).fill(1);
 arrays.indices=faces;
}

// Each edge is split on both incident triangles, in their original winding.
// Distinct UV edges get separate aliases at the same anatomical midpoint.
// Positions and normals are supplied by the reversible fit after expansion.
function refineEdges(arrays,{vertices,splits,uvHash,fractions}){
 if(fractions)assert.equal(fractions.length,splits.length/2);
 const {positions,normals,indices,uvs}=arrays;
 assert.ok(splits.length>0&&splits.length%2===0&&vertices>positions.length/3);
 const faces=new Uint32Array(indices.length+3*splits.length);
 const tex=new Float32Array(vertices*2);
 faces.set(indices);
 tex.set(uvs);
 let next=positions.length/3;
 let edge;
 for(const [i,[face,a,b,mid]] of splits.entries()){
  assert.ok(Number.isInteger(face)&&face>=0&&face<indices.length/3+i);
  assert.ok([0,1,2].includes(a)&&[0,1,2].includes(b)&&a!==b);
  const start=face*3,tail=indices.length+i*3;
  const u=faces[start+a],v=faces[start+b];
  assert.ok(u<next&&v<next&&u!==v);
  if(i%2&&u===edge[0]&&v===edge[1]){
   assert.equal(mid,next-1);
  }else{
   assert.equal(mid,next++);
   const t=fractions?.[Math.floor(i/2)]??.5;
   assert.ok(t>0&&t<1);
   for(let k=0;k<2;k++)tex[mid*2+k]=tex[u*2+k]*(1-t)+tex[v*2+k]*t;
  }
  edge=[u,v];
  faces.copyWithin(tail,start,start+3);
  faces[start+b]=faces[tail+a]=mid;
 }
 assert.equal(next,vertices);
 assert.equal(sha(tex),uvHash);
 arrays.positions=new Float32Array(vertices*3);
 arrays.positions.set(positions);
 arrays.normals=new Int16Array(vertices*3);
 arrays.normals.set(normals);
 arrays.indices=faces;
 arrays.uvs=tex;
}

// The old UV triangle spans the axillary outlet. Insert the detailed
// contour within its perimeter, keeping each original UV seam separate.
function refineJunction(part,arrays,j){
 assert.equal(part.id,'O3M:Latissimus dorsi.r');
 const {positions,indices,normals,uvs}=arrays;
 const offset=3*j.face;
 assert.deepEqual(Array.from(indices.subarray(offset,offset+3)),j.corners);
 assert.equal(j.faces.length,2*j.vertices.length+1);
 assert.equal(j.vertices.length,j.uvs.length);
 assert.equal(j.vertices.length,j.normals.length);
 for(const [i,id] of j.aliases.entries()){
  assert.deepEqual(Array.from(normals.subarray(id*3,id*3+3)),j.priorNormals[i]);
  normals.set(j.cornerNormals[i],id*3);
 }
 arrays.positions=Float32Array.from([...positions,...j.vertices.flat()]);
 arrays.normals=Int16Array.from([...normals,...j.normals.flat()]);
 arrays.uvs=Float32Array.from([...uvs,...j.uvs.flat()]);
 arrays.indices=Uint32Array.from([...indices.subarray(0,offset),...j.faces.flat(),...indices.subarray(offset+3)]);
 assert.ok(arrays.indices.every(i=>i<arrays.positions.length/3));
}

// Refine the open fascial border on both shoulders. Each new spoke point
// has one UV shared by the two adjoining faces. The arterial fit stays fixed.
function refineHumeralEdge(part,arrays,fit){
 assert.match(part.id,/^ZA:Deltoid fascia[.][lr]$/);
 assert.equal(identity(arrays),fit.source);
 const {positions,normals,indices,uvs}=arrays;
 const size=positions.length/3, count=size+fit.splits.length;
 const xyz=new Float32Array(3*count),ns=new Int16Array(3*count),tex=new Float32Array(2*count);
 xyz.set(positions);
 ns.set(normals);
 tex.set(uvs);
 for(const [i,[a,b,t]] of fit.splits.entries()){
  assert.ok(a<size&&b<size&&a!==b&&t>0&&t<1);
  for(let k=0;k<2;k++)tex[2*(size+i)+k]=uvs[2*a+k]+t*(uvs[2*b+k]-uvs[2*a+k]);
 }
 for(const [i,...point] of fit.positions)xyz.set(point,3*i);
 for(const [i,...normal] of fit.normals)ns.set(normal,3*i);
 const omit=new Set(fit.remove),faces=new Uint32Array(indices.length+6*fit.splits.length);
 let at=0;
 for(let i=0;i<indices.length;i+=3){
  if(omit.has(i/3))continue;
  faces.set(indices.subarray(i,i+3),at);
  at+=3;
 }
 assert.equal(at+3*fit.add.length,faces.length);
 faces.set(fit.add.flat(),at);
 assert.ok(faces.every(i=>i<count));
 Object.assign(arrays,{positions:xyz,normals:ns,indices:faces,uvs:tex});
 assert.equal(identity(arrays),fit.result);
}

function applyContactFit(part,arrays,fit){
 // A reversible difference of the Float32 positions followed by Int16
 // normals. The independent geometry check can recover the preceding fit
 // from the installed bank. Include the index order in both identities.
 assert.equal(identity(arrays),fit.source,part.id);
 applyDelta(arrays,fit.sha256);
 assert.equal(identity(arrays),fit.result,part.id);
}

// Split each listed edge on all incident faces, keeping the two child
// windings and the original vertex IDs. The position and shading delta
// covers the resulting vertex order, including the new edge samples.
function refineMiddlePassage(part,arrays,fit){
 assert.ok(!arrays.uvs&&!arrays.normalSigns);
 assert.equal(identity(arrays),fit.source,part.id);
 let mid=arrays.positions.length/3,tail=arrays.indices.length;
 const indices=new Uint32Array(tail+3*fit.splits.reduce((n,[,,faces])=>n+faces.length,0));
 indices.set(arrays.indices);
 for(const [a,b,faces] of fit.splits){
  assert.ok(a!==b&&a<mid&&b<mid&&(faces.length===1||faces.length===2));
  for(const face of faces){
   const start=face*3;
   assert.ok(start>=0&&start<tail);
   const tri=indices.subarray(start,start+3),i=tri.indexOf(a),j=tri.indexOf(b);
   assert.ok(i>=0&&j>=0);
   indices.copyWithin(tail,start,start+3);
   indices[start+j]=indices[tail+i]=mid;
   tail+=3;
  }
  mid++;
 }
 const positions=new Float32Array(3*mid),normals=new Int16Array(3*mid);
 positions.set(arrays.positions);
 normals.set(arrays.normals);
 Object.assign(arrays,{indices,positions,normals});
 applyDelta(arrays,fit.sha256);
 assert.equal(identity(arrays),fit.result,part.id);
}

// At each of 30 interior sites the source allocated four wall corners.
// Reuse one indexed position and normal, retaining every noncollapsed face.
function joinHumeralSpans(part,arrays,fit){
 assert.match(part.id,/^BD[MF]:(male|female):human_20_(male|female)_cardiovascular_system-(left|right)_posterior_circumflex_humeral_artery_ID$/);
 assert.equal(identity(arrays),fit.source,part.id);
 const female=part.id.startsWith('BDF:'), count=female?900:804;
 assert.equal(arrays.positions.length,3*count);
 assert.equal(arrays.indices.length,3*(female?1440:1392));
 assert.equal(!!arrays.normalSigns,!female);
 const positions=arrays.positions.slice(0,714*3);
 const normals=arrays.normals.slice(0,714*3);
 const indices=new Uint32Array(1392*3);
 const same=(i,j)=>[0,1,2].every(d=>arrays.positions[i*3+d]===arrays.positions[j*3+d]);
 let cursor=0,collapsed=0;
 for(let start=0;start<arrays.indices.length;start+=3){
  const face=arrays.indices.subarray(start,start+3);
  if(face.some(i=>i>=804)){
   // The extra strips repeat a point in every triangle, in both female banks.
   assert.ok(female&&face.every(i=>i>=804&&i<900));
   assert.ok(face.some((i,j)=>same(i,face[(j+1)%3])));
   collapsed++;
   continue;
  }
  for(const i of face)indices[cursor++]=i<684?i:684+Math.floor((i-684)/4);
 }
 assert.equal(collapsed,female?48:0);
 assert.equal(cursor,indices.length);
 assert.equal(new Set(indices).size,714);
 for(let site=0;site<30;site++){
  const start=684+site*4;
  if(!female)for(let j=1;j<4;j++)assert.ok(same(start,start+j));
  for(let d=0;d<3;d++){
   let sum=0;
   for(let j=0;j<4;j++)sum+=arrays.positions[(start+j)*3+d];
   positions[(684+site)*3+d]=sum/4;
  }
 }
 assert.ok(!female||!fit.positions.length);
 for(const [field,out] of [['positions',positions],['normals',normals]]){
  for(const [i,...row] of fit[field]){
   assert.ok(Number.isInteger(i)&&i>=0&&i<714&&row.length===3&&row.every(Number.isFinite));
   out.set(row,i*3);
  }
 }
 Object.assign(arrays,{positions,normals,indices});
 if(arrays.normalSigns)arrays.normalSigns=arrays.normalSigns.slice(0,714);
 assert.equal(identity(arrays),fit.result,part.id);
}

// Fit five open tributary mouths to each female axillary wall. The ring
// and the adjoining wall share coordinates but have different normals.
function joinAxillaryTributaries(part,arrays,fit){
 assert.match(part.id,/^BDF:female:human_20_female_cardiovascular_system-(left|right)_axillary_vein_ID$/);
 assert.equal(identity(arrays),fit.source,part.id);
 const {positions,normals,indices}=arrays;
 assert.equal(positions.length,506*3);
 assert.equal(indices.length,768*3);
 assert.ok(!arrays.normalSigns&&!arrays.uvs);
 applyDelta(arrays,fit.sha256);
 // Exchange the diagonal of the two triangles opposite the lateral
 // thoracic opening. The right wall has the opposite winding.
 const left=part.id.endsWith('-left_axillary_vein_ID');
 assert.deepEqual(Array.from(indices.slice(258*3,260*3)),
  left?[336,302,337,302,303,337]:[336,337,302,302,337,303]);
 indices.set(left?[336,302,303,336,303,337]:[336,337,303,336,303,302],258*3);
 const ring=new Set(indices.subarray(600*3,660*3));
 const seen=new Map(),keep=[],map=new Uint32Array(506);
 for(let i=0;i<map.length;i++){
  if(ring.has(i)){
   const start=3*i;
   const key=[...positions.subarray(start,start+3),...normals.subarray(start,start+3)].join(',');
   if(seen.has(key)){
    map[i]=seen.get(key);
    continue;
   }
   seen.set(key,keep.length);
  }
  map[i]=keep.length;
  keep.push(i);
 }
 assert.equal(seen.size,60);
 assert.equal(keep.length,458);
 const select=a=>a.constructor.from(keep.flatMap(i=>[a[3*i],a[3*i+1],a[3*i+2]]));
 arrays.positions=select(positions);
 arrays.normals=select(normals);
 arrays.indices=indices.map(i=>map[i]);
 assert.equal(identity(arrays),fit.result,part.id);
}

// Six detached quads link two brachial vein rings. The intact strips
// determine the endpoint order. On the left female turn two different
// sites are needed to follow the wall on either side of the humeral cut.
function joinBrachialVein(part,arrays,fit){
 assert.match(part.id,/^BD[MF]:(male|female):human_20_(male|female)_cardiovascular_system-(left|right)_brachial_veins_ID$/);
 assert.equal(identity(arrays),fit.source,part.id);
 const female=part.id.startsWith('BDF:'), leftTurn=female&&part.id.endsWith('-left_brachial_veins_ID');
 assert.equal(arrays.positions.length,3*(female?602:566));
 assert.equal(arrays.indices.length,3*(female?1080:1068));
 assert.equal(!!arrays.normalSigns,!female);
 const same=(i,j)=>[0,1,2].every(d=>arrays.positions[i*3+d]===arrays.positions[j*3+d]);
 const faces=[];
 for(let i=0;i<arrays.indices.length;i+=3){
  const [a,b,c]=arrays.indices.subarray(i,i+3);
  if(!same(a,b)&&!same(b,c)&&!same(c,a))faces.push(a,b,c);
 }
 assert.equal(faces.length,1068*3);
 const used=[...new Set(faces)].sort((a,b)=>a-b);
 assert.equal(used.length,566);
 const source=used.slice(0,533).concat(used[548],used[552],used[562]);
 const index=new Map(source.map((v,i)=>[v,i]));
 const endpoints=[153,153,155,155,152,152,154,154,150,150,151,151,
  255,255,255,533,533,533,533,534,534,534,534,256,256,256,257,257,257,535,535,535,535];
 for(const [offset,target] of endpoints.entries()){
  const corner=used[533+offset], point=source[target];
  if(!same(corner,point)){
   assert.ok(female);
   assert.ok(Math.hypot(...[0,1,2].map(d=>arrays.positions[corner*3+d]-arrays.positions[point*3+d]))<.00025);
  }
  index.set(corner,target);
 }
 if(leftTurn){
  // Split existing faces 417 and 460 at the two material coordinates
  // recorded in fit.split. The fitted points are shared across the bend.
  assert.ok(fit.split.length===2&&fit.split.every(t=>t>0&&t<1));
  source.push(used[562]);
 }
 assert.equal(source.length,leftTurn?537:536);
 assert.equal(index.size,566);
 const select=bytes=>bytes.constructor.from(source.flatMap(i=>[bytes[i*3],bytes[i*3+1],bytes[i*3+2]]));
 const positions=select(arrays.positions), normals=select(arrays.normals);
 const mapped=faces.map(i=>index.get(i));
 if(leftTurn){
  assert.deepEqual(mapped.slice(417*3,418*3),[255,535,399]);
  assert.deepEqual(mapped.slice(460*3,461*3),[535,155,257]);
  assert.deepEqual(mapped.slice(462*3,463*3),[535,255,155]);
  mapped[417*3+1]=536;
  mapped[462*3]=536;
  mapped.push(536,535,399,535,536,155);
 }
 const indices=Uint32Array.from(mapped);
 assert.equal(new Set(indices).size,source.length);
 // Only the exposed strips on the two female walls need fitting.
 assert.deepEqual(fit.positions.map(row=>row[0]),leftTurn?
  [150,151,152,153,154,155,256,257,533,534,535,536]:female?[150,535]:[]);
 for(const [i,...row] of fit.positions){
  assert.ok(row.length===3&&row.every(Number.isFinite));
  positions.set(row,i*3);
 }
 for(const [i,...row] of fit.normals){
  assert.ok(Number.isInteger(i)&&i>=0&&i<source.length&&row.length===3&&row.every(Number.isInteger));
  normals.set(row,i*3);
 }
 if(arrays.normalSigns)arrays.normalSigns=Int8Array.from(source,i=>arrays.normalSigns[i]);
 Object.assign(arrays,{positions,normals,indices});
 assert.equal(identity(arrays),fit.result,part.id);
}

function identity({positions,normals,indices}){
 return createHash('sha256').update(positions).update(normals).update(indices).digest('hex');
}

function applyDelta({positions,normals},sha256){
 assert.match(sha256,/^[a-f0-9]{64}$/);
 const path=new URL('../geometry/ta98-muscles/'+sha256+'.bin.gz',import.meta.url);
 const delta=gunzipSync(readFileSync(path));
 assert.equal(sha(delta),sha256);
 assert.equal(delta.length,positions.byteLength+normals.byteLength);
 let i=0;
 for(const array of [positions,normals]){
  const view=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
  for(let j=0;j<view.length;j++)view[j]^=delta[i++];
 }
 assert.ok(positions.every(Number.isFinite));
}

// A sealed branch stub and an unperforated trunk had overlapping internal
// walls. Reuse their exterior faces and share the exact split loop between
// them. All original outlet rims retain their positions and winding.
function joinBrachialOutlet(part,arrays,fit){
 assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-(left|right)_brachial_artery_ID$/);
 rebuildVesselPatch(part,arrays,fit);
}

function rebuildVesselPatch(part,arrays,fit){
 const {positions,normals,indices,normalSigns}=arrays;
 const {append,remove,add,drop,parents}=fit;
 const base=positions.length/3;
 const unsigned=part.id==='BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID';
 assert.ok(!arrays.uvs);
 if(unsigned)assert.ok(!normalSigns);
 else assert.ok(normalSigns.length===base&&normalSigns.every(s=>s===1));
 assert.ok(Number.isInteger(append)&&append===fit.world.length&&append>0&&append<base);
 assert.ok(fit.world.every(point=>point.length===3&&point.every(Number.isFinite)));
 assert.equal(parents.length,add.length);
 const removed=new Set();
 for(const [i,tri] of remove){
  assert.ok(Number.isInteger(i)&&i>=0&&i<indices.length/3&&!removed.has(i));
  assert.deepEqual(Array.from(indices.subarray(i*3,i*3+3)),tri);
  removed.add(i);
 }
 assert.ok(parents.every(i=>removed.has(i)));
 const deleted=new Set(drop);
 assert.ok(deleted.size===drop.length&&drop.every(i=>Number.isInteger(i)&&i>=0&&i<base));
 const count=base+append;
 const kept=Array.from({length:count},(_,i)=>i).filter(i=>!deleted.has(i));
 const remap=new Int32Array(count).fill(-1);
 kept.forEach((id,i)=>remap[id]=i);
 const faces=[];
 function emit(tri){
  assert.ok(tri.length===3&&tri.every(i=>Number.isInteger(i)&&remap[i]>=0));
  for(const i of tri)faces.push(remap[i]);
 }
 for(let i=0;i<indices.length/3;i++)if(!removed.has(i))emit(indices.subarray(i*3,i*3+3));
 for(const tri of add)emit(tri);
 assert.equal(new Set(faces).size,kept.length);
 const expanded={positions:new Float32Array(3*count),normals:new Int16Array(3*count)};
 expanded.positions.set(positions);
 expanded.normals.set(normals);
 assert.equal(identity(arrays),fit.source);
 applyDelta(expanded,fit.sha256);
 for(const field of ['positions','normals']){
  const data=expanded[field],output=new data.constructor(kept.length*3);
  for(const i of drop)assert.ok(data.subarray(i*3,i*3+3).every(n=>n===0));
  kept.forEach((id,i)=>output.set(data.subarray(id*3,id*3+3),i*3));
  arrays[field]=output;
 }
 arrays.indices=Uint32Array.from(faces);
 if(!unsigned)arrays.normalSigns=new Int8Array(kept.length).fill(1);
 assert.equal(identity(arrays),fit.result,part.id);
}

const isUpperArmCourse=id=>/^BDM:male:human_20_male_cardiovascular_system-(left|right)_(brachial_artery|basilic_vein)_ID$/.test(id);

// Three disjoint draws and their suppressed whole-valve source share
// attributes. Only the posterior leaflet references the edited sites.
const posteriorCusp='BDH:male:aortic-cusp:A12.1.04.015';
const wholeAorticValve='BDH:male:human_20_male_cardiovascular_system-aortic_valve_ID';
const cuspPeers=['BDH:male:aortic-cusp:A12.1.04.013','BDH:male:aortic-cusp:A12.1.04.014',wholeAorticValve];

function checkCuspStorage(parts,part,patch,bytes){
 const changed=new Set([...patch.positions,...patch.normals].map(([i])=>i));
 const peers=parts.filter(p=>p.chunk===part.chunk&&p!==part&&p.positions===part.positions);
 assert.deepEqual(peers.map(p=>p.id).sort(),cuspPeers.slice().sort());
 for(const peer of [part,...peers]){
  for(const field of ['positions','normals','normalSigns','geometryOrigin','vertexCount'])
   assert.deepEqual(peer[field],part[field]);
  const used=new Set(new Uint32Array(bytes.buffer,bytes.byteOffset+peer.indices,peer.indexCount));
  const whole=peer.id===wholeAorticValve;
  assert.equal(!!peer.suppressed,whole);
  for(const i of changed)assert.equal(used.has(i),whole||peer===part);
 }
}

function sourceRepairArrays(part,bytes,patch){
 const {vertices,triangles,remove,add,positions,normals,appendUVFrom}=patch;
 assert.equal(part.vertexCount,vertices);
 assert.equal(part.indexCount,triangles*3);
 // The male airway uses a signed field shared with unused source controls.
 // Keep the draw group, signs and index stream literal.
 const airway=patch.trachealFit&&part.id==='LOCAL:male:trachea:1035';
 if(airway){
  assert.deepEqual(part.tissueDrawGroups,[{start:0,count:part.indexCount}]);
  assert.ok(!remove.length&&!add.length&&!patch.reverseWinding&&!patch.replacement);
  assert.equal(vertices,8608);
  assert.equal(triangles,308);
  assert.ok(Number.isInteger(part.normalSigns));
 }
 assert.ok((!part.tissueDrawGroups||airway)&&!part.pairedTissue&&!part.colors);
 if(patch.suprahyoidBranch){
  // Retain the vessel's per-vertex signs and the original triangle order.
  assert.equal(patch.replacement.vertices,vertices);
  assert.equal(patch.replacement.triangles,triangles);
  assert.ok(Number.isInteger(part.normalSigns));
  const signs=bytes.subarray(part.normalSigns,part.normalSigns+vertices);
  assert.equal(signs.length,vertices);
  assert.ok(signs.every(sign=>sign===1));
  const arrays=reconstructedArrays(part,patch.replacement);
  const indices=bytes.subarray(part.indices,part.indices+triangles*12);
  assert.ok(Buffer.from(arrays.indices.buffer).equals(indices));
  return {...arrays,normalSigns:Int8Array.from(signs)};
 }
 const upperArm=patch.outletRefit&&isUpperArmCourse(part.id);
 const keepBranchOrder=patch.pancreaticoduodenal||patch.gastricVessel||upperArm||patch.venousValve||patch.collateral142?.bounds||patch.interiorFold||patch.axillaryVein||patch.axillaryTributary||patch.brachialCollar||patch.brachialWall||patch.humeralCourse||patch.humeralSpans||patch.cervicalVessel||patch.carpalJunction||patch.arterialFold||patch.posteriorFork||patch.anteriorCerebralFold||patch.axillaryRims||patch.forearmVein||patch.plexusFit||patch.shoulderBranch||patch.passageRepair?.bounds;
 if(patch.posteriorCusp||patch.pulmonaryRim){
  assert.ok(part.uvs==null&&!remove.length&&!add.length&&!patch.reverseWinding&&!patch.replacement&&!patch.appendUVs&&!appendUVFrom);
  if(patch.posteriorCusp){
   assert.ok(!patch.pulmonaryRim&&Number.isInteger(part.normalSigns));
   assert.ok(part.id===posteriorCusp||cuspPeers.includes(part.id));
   assert.deepEqual([vertices,triangles],[1776,part.id===posteriorCusp?1068:part.id===wholeAorticValve?3364:1148]);
   assert.deepEqual(positions.map(([i])=>i),[1628]);
   assert.deepEqual(normals.map(([i])=>i),[1534,1535,1536,1537,1627,1628,1629]);
  }else{
   assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-left_superior_pulmonary_vein_ID');
   assert.deepEqual([vertices,triangles,part.normalSigns],[82,140,undefined]);
   assert.deepEqual(positions.map(([i])=>i),[8,63]);
   assert.deepEqual(normals.map(([i])=>i),[8,9,22,62,63]);
  }
 }else if(keepBranchOrder){
  if(patch.pancreaticoduodenal){
   const base='BDF:female:human_20_female_cardiovascular_system-anterior_superior_pancreaticoduodenal_';
   const arterial=part.id===base+'artery_ID';
   if(!arterial)assert.equal(part.id,base+'vein_ID');
   assert.deepEqual([vertices,triangles],arterial?[1532,2964]:[1479,2788]);
   assert.deepEqual(positions.map(([i])=>i),arterial?[8,10,12]:[69]);
   assert.ok(!patch.reverseWinding&&part.uvs==null&&part.normalSigns==null);
  }else if(patch.gastricVessel){
   const male=part.id==='BDM:male:human_20_male_cardiovascular_system-right_gastric_vein_ID';
   assert.ok(male||part.id==='BDF:female:human_20_female_cardiovascular_system-posterior_gastric_branches_of_left_gastroomental_artery_ID');
   assert.equal(Number.isInteger(part.normalSigns),male);
   assert.deepEqual([vertices,triangles],male?[854,1656]:[134,252]);
   assert.ok(!patch.reverseWinding&&part.uvs==null);
  }else if(patch.cervicalVessel){
   const veins=part.id==='BDF:female:human_20_female_cardiovascular_system-left_superior_thyroid_vein_ID';
   const ascending=part.id==='BDM:male:human_20_male_cardiovascular_system-left_ascending_pharyngeal_artery_ID';
   if(!veins&&!ascending)assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-right_costocervical_trunk_ID');
   assert.ok(part.uvs==null&&!patch.reverseWinding);
   assert.equal(Number.isInteger(part.normalSigns),!veins);
   assert.deepEqual(positions.map(([i])=>i),veins?[198]:ascending?[123,125,126,129,131,133]:[0,1,2,3,4,5,12,13,14,15,16,23]);
   assert.equal(!!patch.rimFaces,ascending);
  }else if(patch.carpalJunction){
   assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-(right|left)_(dorsal_carpal_branch_of_)?radial_artery_ID$/);
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null&&!patch.reverseWinding);
   const branch=part.id.includes('_dorsal_carpal_branch_');
   const moved=part.id.includes('-right_')?[221,222]:[224,225,235,236,237,238];
   assert.deepEqual(positions.map(([i])=>i),branch?moved:[]);
   if(!branch)assert.equal(normals.length,6);
  }else if(patch.posteriorFork){
   const right=part.id.includes('-right_');
   const trunk='BDM:male:human_20_male_cardiovascular_system-'+(right?'right':'left')+'_posterior_cerebral_artery_ID:region:A12.2.07.';
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null&&!patch.reverseWinding);
   if(patch.forkFaces){
    assert.equal(part.id,trunk+'083');
    assert.deepEqual([vertices,triangles,patch.forkFaces.length],right?[103,186,50]:[91,162,52]);
    assert.deepEqual(positions.map(([i])=>i),[12,13,14,15,16,17,...(right?Array.from({length:11},(_,i)=>61+i):[53,54])]);
    assert.deepEqual(normals.map(([i])=>i),[6,...Array.from({length:right?30:25},(_,i)=>(right?42:30)+i)]);
   }else{
    assert.equal(part.id,trunk+'088');
    assert.deepEqual([vertices,triangles,positions.length],[200,318,0]);
    assert.deepEqual(normals.map(([i])=>i),[148]);
   }
  }else if(patch.venousValve){
   assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-vieussens_valve_of_coronary_sinus_ID');
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null&&!patch.reverseWinding);
   assert.deepEqual([vertices,triangles],[110,216]);
   assert.deepEqual(positions.map(([i])=>i),[5,21,22]);
   assert.deepEqual(normals.map(([i])=>i),[5,6,7,10,13,15,17,20,21,22,23,26,32,59,60,61,63,70,82,88,92,93,96,109]);
  }else if(patch.anteriorCerebralFold){
   assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-left_anterior_cerebral_artery_ID:region:A12.2.07.023');
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null&&!patch.reverseWinding);
   assert.deepEqual([vertices,triangles],[156,300]);
   assert.deepEqual(positions.map(([i])=>i),[152,153,154]);
   assert.deepEqual(normals.map(([i])=>i),[18,19,140,141,142,143,151,152,153,154,155]);
  }else if(patch.arterialFold){
   const communicating=/^BDM:male:human_20_male_cardiovascular_system-(left|right)_posterior_communicating_artery_ID$/.exec(part.id);
   const vertebral=part.id==='BDM:male:human_20_male_cardiovascular_system-left_vertebral_artery_ID';
   if(!vertebral&&!communicating)assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-right_suprascapular_artery_ID');
   assert.equal(Number.isInteger(part.normalSigns),vertebral||!!communicating);
   assert.ok(part.uvs==null&&!patch.reverseWinding);
   if(communicating){
    const left=communicating[1]==='left';
    assert.deepEqual([vertices,triangles,normals.length],left?[158,302,39]:[146,278,21]);
    assert.deepEqual(positions.map(([i])=>i),left?[5,7,14,15,16,17,26,27,28,29,60,61,71,72]:[123,124,134,135,136,138]);
   }else assert.deepEqual(positions.map(([i])=>i),vertebral?[301,302,304]:[433,443]);
  }else if(patch.collateral142?.bounds||patch.interiorFold||patch.axillaryVein||patch.axillaryTributary||patch.brachialCollar||patch.axillaryRims||patch.humeralSpans||patch.humeralCourse||patch.brachialWall){
   assert.ok(part.uvs==null&&!patch.reverseWinding);
   assert.equal(Number.isInteger(part.normalSigns),part.id.startsWith('BDM:'));
  }else if(upperArm){
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null);
   assert.ok(!positions.length&&!normals.length);
  }else if(patch.forearmVein){
   const radial=part.id==='BDM:male:human_20_male_cardiovascular_system-right_radial_veins_ID';
   if(!radial)assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-left_median_antebrachial_vein_ID');
   assert.ok(part.uvs==null&&!patch.reverseWinding);
   assert.equal(Number.isInteger(part.normalSigns),radial);
   assert.deepEqual(positions.map(([i])=>i),radial?[428,429,430,432,433,437]:[102,103,104]);
  }else if(patch.passageRepair?.bounds){
   assert.match(part.id,/^BDM:male:human_20_male_cardiovascular_system-right_(accessory_cephalic|basilic)_vein_ID$/);
   assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null);
  }else if(patch.shoulderBranch){
   assert.match(part.id,/-(left|right)_(deep_brachial_artery|circumflex_scapular_artery)_ID$/);
   const rightCircumflex=part.id.endsWith('-right_circumflex_scapular_artery_ID');
   assert.ok((rightCircumflex?patch.bedFit:patch.reliefFit)&&Number.isInteger(part.normalSigns));
  }else assert.ok(part.id.endsWith('-anterior_external_vertebral_venous_plexus_ID'));
  assert.ok(!patch.replacement&&!remove.length&&!add.length&&!appendUVFrom&&!patch.appendUVs);
 }else if(patch.basalOutlet){
  const male=part.id==='BDM:male:human_20_male_cardiovascular_system-right_common_basal_vein_ID';
  assert.ok(male||part.id==='BDF:female:human_20_female_cardiovascular_system-right_common_basal_vein_ID');
  assert.equal(Number.isInteger(part.normalSigns),male);
  assert.deepEqual([vertices,triangles,remove],[37,61,[48]]);
  assert.ok(!positions.length&&!normals.length&&!add.length&&part.uvs==null);
  assert.ok(!patch.replacement&&!patch.reverseWinding);
 }else if(patch.acromialTurn){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-acromial_branch_of_left_thoracoacromial_artery_ID');
  assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null);
  assert.equal(vertices,168);
  assert.equal(triangles,324);
  assert.deepEqual(positions.map(([i])=>i),[78,79,80,81,82,83]);
  assert.deepEqual(remove,Array.from({length:12},(_,i)=>312+i));
  assert.ok(!normals.length&&!patch.replacement&&!patch.reverseWinding);
 }else if(patch.oesophagealCourse&&part.id.startsWith('BDM:')){
  assert.equal(part.id,'BDM:male:human_20_male_cardiovascular_system-left_esophageal_branches_of_inferior_thyroid_artery_ID');
  assert.deepEqual([vertices,triangles],[470,912]);
  assert.ok(Number.isInteger(part.normalSigns)&&part.uvs==null);
  const signs=bytes.subarray(part.normalSigns,part.normalSigns+vertices);
  assert.ok(signs.length===vertices&&signs.every(s=>s===1));
  const arrays=reconstructedArrays(part,patch.replacement);
  return {...arrays,normalSigns:new Int8Array(patch.replacement.vertices).fill(1)};
 }else if(!airway)assert.equal(part.normalSigns,undefined);
 if(patch.replacement)return reconstructedArrays(part,patch.replacement);
 // Four six-vertex stations round the passage in front of the venous plexus.
 const extra=6*(patch.lymphaticRings??0);
 if(extra){
  assert.equal(part.id,'BDF:female:human_20_female_lymphatic_system-right_deep_lateral_lymphatic_vessels_of_neck_ID');
  assert.equal(extra,24);
  assert.equal(remove.length,24);
  assert.equal(add.length,72);
  assert.ok(part.uvs==null&&!patch.reverseWinding);
  const added=Array.from({length:extra},(_,i)=>vertices+i);
  for(const rows of [positions,normals])assert.deepEqual(rows.slice(-extra).map(([i])=>i),added);
 }
 const n=vertices+extra+(patch.sinusJunction?4:0)+(patch.jugularFold?3:0)+Number(!!appendUVFrom)+(patch.appendUVs?.length??0);
 function copy(field,Type,width){
  const out=new Type(n*width);
  out.set(new Type(bytes.buffer,bytes.byteOffset+part[field],vertices*width));
  return out;
 }
 const xyz=copy('positions',Float32Array,3),ns=copy('normals',Int16Array,3);
 const uvs=part.uvs==null?null:copy('uvs',Float32Array,2);
 assert.ok(uvs||(!patch.appendUVs&&!appendUVFrom));
 patch.appendUVs?.forEach((uv,i)=>uvs.set(uv,2*(vertices+Number(!!appendUVFrom)+i)));
 if(appendUVFrom)for(const d of [0,1])uvs[vertices*2+d]=appendUVFrom.reduce((sum,i)=>sum+uvs[i*2+d],0)/appendUVFrom.length;
 for(const [i,...value] of positions)xyz.set(value,i*3);
 for(const [i,...value] of normals)ns.set(value,i*3);
 if(patch.cerebralJunction){
  const source=/^BDF:female:human_20_female_cardiovascular_system-(left|right)_posterior_(communicating|cerebral)_artery_ID$/.exec(part.id);
  assert.ok(source&&!uvs&&!patch.reverseWinding&&!remove.length&&!add.length&&n===vertices);
  const branch=source[2]==='communicating';
  assert.deepEqual([vertices,triangles,normals.length],branch?[66,118,18]:[200,376,12]);
  assert.deepEqual(positions.map(([i])=>i),branch?[0,2,6,11,24,27,54,55,56,57,58,59]:[156,157,158,159,160,161]);
 }
 if(patch.dentineFold||patch.pharyngealSheet){
  // Both corrections preserve all indexed faces, seams and dental UVs.
  assert.ok(!remove.length&&!add.length&&!patch.reverseWinding&&n===vertices);
  if(patch.dentineFold){
   assert.match(part.id,/^ZA:Lower first molar tooth[.][lr]:Dentine$/);
   assert.ok(uvs&&vertices===883&&triangles===1762);
   assert.deepEqual(positions.map(([i])=>i),[399,400,401,539]);
  }else{
   assert.equal(part.id,'BDF:female:human_20_female_muscular_system-right_glossopharyngeal_part_of_superior_pharyngeal_constrictor_ID');
   assert.ok(!uvs&&vertices===231&&triangles===392);
   assert.deepEqual(positions.map(([i])=>i),[65]);
  }
 }
 if(patch.cuneiformFit){
  // Translate the original shells. Only the split seam vertices need new normals.
  const {offset}=patch.cuneiformFit;
  assert.match(part.id,/^(FJ2773|FJ2795|GAP:bd:(left|right)_cuneiform_cartilage)$/);
  assert.equal(offset.length,3);
  assert.ok(offset.every(Number.isFinite));
  assert.ok(!positions.length&&!remove.length&&!add.length);
  assert.equal(normals.length,part.id==='FJ2773'?4:part.id==='FJ2795'?2:0);
  for(let i=0;i<xyz.length;i++)xyz[i]+=offset[i%3];
 }
 const original=new Uint32Array(bytes.buffer,bytes.byteOffset+part.indices,part.indexCount);
 // The three open pharyngeal regions share a midline chain. Only the
 // off-axis vertices need a second copy. Reverse the reflected winding.
 if(patch.pharyngealSurface){
  const {seam,normalWords}=patch.pharyngealSurface;
  const expected={'ZA:Nasopharynx':[73,112,13],'ZA:Oropharynx':[92,139,9],'ZA:Laryngopharynx':[91,144,17]};
  assert.deepEqual([vertices,triangles,seam.length],expected[part.id]);
  assert.ok(uvs&&n===vertices&&!remove.length&&!add.length&&!patch.reverseWinding);
  const median=new Set(seam),mirror=new Uint32Array(vertices);
  const total=2*vertices-median.size;
  const points=new Float32Array(total*3),tex=new Float32Array(total*2);
  points.set(xyz);tex.set(uvs);
  let next=vertices;
  for(let i=0;i<vertices;i++){
   assert.equal(median.has(i),Math.abs(xyz[3*i])<.00025);
   if(median.has(i)){mirror[i]=i;continue;}
   mirror[i]=next;
   points.set([-xyz[3*i],xyz[3*i+1],xyz[3*i+2]],3*next);
   tex.set(uvs.subarray(2*i,2*i+2),2*next++);
  }
  const indices=new Uint32Array(original.length*2);
  indices.set(original);
  for(let i=0;i<original.length;i+=3)
   indices.set([mirror[original[i]],mirror[original[i+2]],mirror[original[i+1]]],original.length+i);
  assert.equal(next,total);
  // Normals were fitted on the joined sheet before separating the regions.
  assert.equal(normalWords.length,total);
  assert.ok(normalWords.every(v=>v.length===3&&Math.abs(Math.hypot(...v)-32767)<1));
  return {positions:points,normals:Int16Array.from(normalWords.flat()),uvs:tex,indices};
 }
 if(patch.incisorAlias!=null){
  const left=part.id==='LOCAL:female:tooth_10:983',alias=patch.incisorAlias;
  assert.ok(left||part.id==='LOCAL:female:tooth_7:967');
  assert.deepEqual([vertices,triangles,alias,remove],[232,410,left?92:174,left?[146,147]:[270,271]]);
  assert.ok(uvs&&n===vertices&&!positions.length&&!normals.length&&!add.length&&!patch.reverseWinding);
  for(const i of remove){
   const face=original.subarray(i*3,i*3+3);
   assert.ok(face.includes(alias)&&face.some(j=>j!==alias&&[0,1,2].every(d=>xyz[3*j+d]===xyz[3*alias+d])));
  }
  const keep=(a,width)=>a.filter((_,i)=>Math.floor(i/width)!==alias);
  const faces=original.filter((_,i)=>!remove.includes(Math.floor(i/3)));
  assert.ok(!faces.includes(alias)&&new Set(faces).size===vertices-1);
  return {positions:keep(xyz,3),normals:keep(ns,3),uvs:keep(uvs,2),indices:faces.map(i=>i>alias?i-1:i)};
 }
 if(patch.basalOutlet){
  // One folded rim flap contributes a seventh point on the six-sided
  // outlet. Preserve both open rings and every stored wall normal.
  const cut=remove[0]*3;
  assert.deepEqual(Array.from(original.subarray(cut,cut+3)),[28,18,30]);
  const kept=original.filter((_,i)=>i<cut||i>=cut+3);
  assert.ok(!kept.includes(30)&&new Set(kept).size===36);
  const wall=(_,i)=>i<90||i>=93;
  const arrays={positions:xyz.filter(wall),normals:ns.filter(wall),
                indices:kept.map(i=>i>30?i-1:i)};
  if(part.normalSigns!=null){
   const signs=copy('normalSigns',Int8Array,1);
   assert.ok(signs.every(sign=>sign===1));
   arrays.normalSigns=signs.filter((_,i)=>i!==30);
  }
  return arrays;
 }
 if(patch.longusColliCopies){
  // Both oblique portions occur twice in this source bank. Check the full
  // oriented index stream and all attributes before keeping the first set.
  assert.match(part.id,/^ZA:Longus colli muscle\.[lr]$/);
  assert.equal(vertices,3153);
  assert.equal(triangles,6294);
  assert.ok(uvs && part.normalSigns==null && !patch.reverseWinding);
  assert.ok(!positions.length&&!normals.length&&!remove.length&&!add.length);
  const vertical=871,oblique=1141,keep=vertical+oblique;
  const start=1738*3,end=4016*3;
  for(let i=0;i<start;i++)assert.ok(original[i]<vertical);
  for(let i=start;i<end;i++){
   assert.ok(original[i]>=vertical&&original[i]<keep);
   assert.equal(original[i+end-start],original[i]+oblique);
  }
  for(let i=vertical;i<keep;i++){
   const j=i+oblique;
   assert.ok(Math.hypot(xyz[3*i]-xyz[3*j],xyz[3*i+1]-xyz[3*j+1],xyz[3*i+2]-xyz[3*j+2])<=2.4e-7);
   for(let d=0;d<3;d++)assert.ok(Math.abs(ns[3*i+d]-ns[3*j+d])<=2);
   assert.ok(Math.hypot(uvs[2*i]-uvs[2*j],uvs[2*i+1]-uvs[2*j+1])<=1.2e-6);
  }
  return {positions:xyz.slice(0,3*keep),normals:ns.slice(0,3*keep),uvs:uvs.slice(0,2*keep),indices:original.slice(0,end)};
 }
 if(patch.nodePoleSeams){
  // Eight native pole pieces share the four lateral node shells. Keep the
  // central node separate, with its original split rims and indexed faces.
  assert.equal(part.id,'BDF:female:human_20_female_lymphatic_system-retropharyngeal_nodes_ID');
  assert.equal(vertices,376);
  assert.equal(triangles,572);
  assert.ok(!uvs&&!remove.length&&!add.length&&!patch.reverseWinding);
  const seams=new Map(patch.nodePoleSeams);
  assert.equal(seams.size,64);
  assert.equal(new Set(seams.values()).size,64);
  for(const [src,dst] of seams){
   assert.ok(Number.isInteger(src)&&src>=296&&src<vertices&&(src<328||src>=344));
   assert.ok(Number.isInteger(dst)&&dst>=0&&dst<296&&(dst<116||dst>=174));
  }
  const retained=vertices-seams.size;
  const points=new Float32Array(3*retained),directions=new Int16Array(3*retained);
  const index=new Uint32Array(vertices);
  let used=0;
  for(let i=0;i<vertices;i++){
   if(seams.has(i))continue;
   index[i]=used;
   points.set(xyz.subarray(3*i,3*i+3),3*used);
   directions.set(ns.subarray(3*i,3*i+3),3*used++);
  }
  for(const [src,dst] of seams)index[src]=index[dst];
  return {positions:points,normals:directions,indices:Uint32Array.from(original,i=>index[i])};
 }
 if(patch.acromialTurn){
  // Rotate the matching edge on one side of the twisted strip by two vertices.
  // Both mouths and the per-vertex shading signs stay in source order.
  const strip=Array.from(original.subarray(312*3),i=>i>=78&&i<=83?78+(i-78+2)%6:i);
  assert.deepEqual(add.flat(),strip);
  const indices=Uint32Array.from(original),normalSigns=copy('normalSigns',Int8Array,1);
  indices.set(strip,312*3);
  assert.ok(normalSigns.every(sign=>sign===1));
  return {positions:xyz,normals:ns,indices,normalSigns};
 }
 if(keepBranchOrder){
  // Preserve the local coordinate frame and shading signs.
  const arrays={positions:xyz,normals:ns,indices:Uint32Array.from(original)};
  if(patch.posteriorFork&&patch.forkFaces){
   // Keep the native proximal strips and join both outlets to one open wall.
   // The right fork retains an additional complete station above the peduncle.
   const [count,prefix]=part.id.includes('-right_')?[72,78]:[55,42];
   assert.ok(patch.forkFaces.every(face=>face.length===3&&face.every(i=>Number.isInteger(i)&&i>=0&&i<count)));
   arrays.positions=xyz.slice(0,count*3);
   arrays.normals=ns.slice(0,count*3);
   arrays.indices=Uint32Array.from([...original.subarray(0,prefix*3),...patch.forkFaces.flat()]);
  }
  if(patch.anteriorCerebralFold){
   // Flip the folded diagonal without moving the shared A1/A2 contour.
   assert.deepEqual(Array.from(original.subarray(27,33)),[19,18,2,3,19,2]);
   assert.deepEqual(patch.rimFaces,[[9,18,2,3],[10,3,19,18]]);
   for(const [i,...face] of patch.rimFaces)arrays.indices.set(face,i*3);
  }
  if(patch.arterialFold && part.id.endsWith('-left_posterior_communicating_artery_ID')){
   // Match the contralateral rim order along the middle cerebral junction.
   const prior=[[6,22,3],[23,22,6],[7,23,6],[24,23,7],[5,24,7],[25,24,5],[0,25,5]];
   assert.deepEqual(patch.rimFaces,[[13,5,22,3],[14,23,22,5],[15,6,23,5],[16,24,23,6],
    [17,7,24,6],[18,25,24,7],[19,0,25,7]]);
   patch.rimFaces.forEach(([i,...face],j)=>{
    assert.deepEqual(Array.from(original.subarray(i*3,i*3+3)),prior[j]);
    arrays.indices.set(face,i*3);
   });
  }
  if(patch.cervicalVessel && patch.rimFaces){
   // Undo the pinched fan at vertex 125. Preserve face slots and connect
   // the six original endpoints in the order of the opposing opening.
   const prior=[[125,152,129],[133,152,125]];
   assert.deepEqual(patch.rimFaces.map(([, ...face])=>face),[[129,128,125],[133,152,129]]);
   patch.rimFaces.forEach(([i,...face],j)=>{
    assert.ok(Number.isInteger(i)&&i>=0&&i<triangles);
    assert.deepEqual(Array.from(original.subarray(i*3,i*3+3)),prior[j]);
    arrays.indices.set(face,i*3);
   });
  }
  if(part.normalSigns!=null){
   arrays.normalSigns=copy('normalSigns',Int8Array,1);
   assert.ok(arrays.normalSigns.every(sign=>sign===1));
   if(patch.posteriorFork&&patch.forkFaces)arrays.normalSigns=arrays.normalSigns.slice(0,arrays.positions.length/3);
  }
  return arrays;
 }
 if(patch.rectusIntersections){
  // The reviewed bank has three transverse bands between two tendon ends.
  // Stably partition the original oriented faces without splitting any seam.
  const indices=new Uint32Array(original.length);
  let end=0,band=original.length-3*patch.rectusIntersections;
  for(let i=0;i<original.length;i+=3){
   const face=original.subarray(i,i+3);
   const inside=face.filter(j=>xyz[j*3+1]>1.05&&xyz[j*3+1]<1.27).length;
   assert.ok(inside===0||inside===3);
   if(inside){indices.set(face,band);band+=3;}
   else{indices.set(face,end);end+=3;}
  }
  assert.equal(end,original.length-3*patch.rectusIntersections);
  assert.equal(band,original.length);
  return {positions:xyz,normals:ns,uvs,indices};
 }
 // Both third lumbricals have inward source winding. Preserve vertex
 // attributes and face order when reversing the retained triangles.
 if(patch.reverseWinding)assert.equal(add.length,0);
 const omit=new Set(remove),indices=new Uint32Array((triangles-remove.length+add.length)*3);
 let at=0;
 for(let i=0;i<triangles;i++)if(!omit.has(i)){
  indices.set(original.subarray(i*3,i*3+3),at);
  if(patch.reverseWinding)[indices[at+1],indices[at+2]]=[indices[at+2],indices[at+1]];
  at+=3;
 }
 assert.equal(at,3*(triangles-remove.length));
 for(const face of add){assert.equal(face.length,3);indices.set(face,at);at+=3;}
 if(patch.jugularFold){
  // Unfold the left anterior jugular wall between two intact sections.
  // Keep the old face IDs for the connections outside this interval.
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-left_anterior_jugular_vein_ID');
  assert.deepEqual([vertices,triangles,n],[372,728,375]);
  assert.ok(!remove.length&&!uvs&&!patch.reverseWinding);
  assert.deepEqual(positions.map(([i])=>i),[212,372,373,374]);
  assert.deepEqual(normals.map(([i])=>i),[193,202,205,206,211,212,213,372,373,374]);
  assert.deepEqual(add,[[213,372,193],[193,372,202],[373,211,202],[372,373,202],[205,211,374],[213,374,212]]);
  for(const [i,before,after] of [
   [322,[205,211,206],[205,374,206]],
   [323,[206,211,212],[374,211,212]],
   [325,[213,206,212],[213,206,374]],
   [334,[212,211,202],[212,211,373]],
   [336,[213,212,193],[213,212,372]],
   [337,[193,212,202],[372,212,373]],
  ]){
   assert.deepEqual([...original.subarray(3*i,3*i+3)],before);
   indices.set(after,3*i);
  }
 }
 if(patch.sinusJunction){
  // Keep face IDs stable when flipping the diagonal next to the posterior vein.
  assert.equal(part.id,'BDF:female:human_20_female_cardiovascular_system-coronary_sinus_ID');
  assert.deepEqual([vertices,triangles,n],[62,88,66]);
  assert.ok(!remove.length&&!uvs&&!patch.reverseWinding&&part.normalSigns==null);
  // The posterior inlet retains face 88. Four additional controls shape
  // the open wall beside the valve without moving the far pericardial cuts.
  for(const rows of [positions,normals])assert.deepEqual(rows.slice(-4).map(([i])=>i),[62,63,64,65]);
  assert.deepEqual(add,[[53,15,14],[25,64,32],[62,31,63],[62,63,64],[62,25,5],[62,5,65],[3,65,5]]);
  assert.deepEqual([...original.subarray(135,144)],[25,31,32,31,25,5,3,31,5]);
  indices.set([25,62,64,31,62,65,3,31,65],135);
  assert.deepEqual([...original.subarray(30,33)],[53,54,16]);
  assert.deepEqual([...original.subarray(69,72)],[14,24,55]);
  indices.set([53,54,24],30);
  indices.set([53,24,16],69);
 }
 assert.ok(indices.every(i=>i<n));
 return {positions:xyz,normals:ns,indices,...(uvs?{uvs}:{})};
}

// Repaired seams can extend beyond the old bounds even when a part keeps
// the same owner. Check only indexed positions, in the catalogue frame.
function verifyRepairBounds(part,{positions,indices}){
 const [lo,hi]=part.bounds,origin=part.geometryOrigin??[0,0,0];
 const offset=part.sourceOffset??[0,0,0],scale=part.geometryScale??1;
 const seen=new Uint8Array(positions.length/3);
 for(const i of indices){
  if(seen[i])continue;
  seen[i]=1;
  for(let d=0;d<3;d++){
   const x=positions[i*3+d]*scale+origin[d]+offset[d];
   // Allow one tenth of a micrometre for float32 catalogue coordinates.
   if(!(x>=lo[d]-1e-7&&x<=hi[d]+1e-7))assert.fail(part.id+' outside repaired bounds at vertex '+i);
  }
 }
}

export async function bakeSkullRepairs(atlas,read,store){
 restoreFlexure(atlas);
 const edits=changes[atlas.sex],records={};
 // Replaying a delivered catalogue starts from the immutable input banks.
 // Never apply original triangle numbers to a previously repaired mesh.
 const previous=atlas.skullSurfaceRepairs;
 if(previous){
  assert.equal(previous.version,1);
  assert.deepEqual(Object.keys(previous.records).sort(),Object.keys(edits).sort());
 }
 const banks=new Map();
 for(const [id,patch] of Object.entries(edits)){
  const part=atlas.parts.find(p=>p.id===id);
  if(previous){
   const record=previous.records[id];
   assert.equal(record.sourceBank,patch.bank,id);
   atlas.triangles+=patch.triangles-part.indexCount/3;
   Object.assign(part,record.sourceOffsets,{vertexCount:patch.vertices,indexCount:patch.triangles*3});
  }else assert.equal(atlas.chunks[part.chunk].sha256,patch.bank,id);
  if(!banks.has(part.chunk))banks.set(part.chunk,[]);
  banks.get(part.chunk).push({part,patch,id});
 }
 const sharedBanks=new Map(Array.from(banks,([i,entries])=>[i,{source:entries[0].patch.bank}]));
 await bakeCervicalWall(atlas,read,store,sharedBanks);
 // The lacrimal and ethmoid share a bank. Apply all edits before hashing it.
 for(const [index,entries] of banks){
  const chunk=atlas.chunks[index],bank=entries[0].patch.bank;
  const fitted=sharedBanks.get(index).input;
  const input=fitted??gunzipSync(await read(bankUrl(chunk.gzip,bank)));
  if(!fitted)assert.equal(sha(input),bank);
  const segments=[input];
  let length=input.length;
  // Only ranges retired by an expanded attribute in this bank are reusable.
  // Source offsets always refer to the immutable input, including on replay.
  const vacant=[];
  function reserve(size){
   vacant.sort((a,b)=>a[0]-b[0]);
   for(let i=vacant.length-1;i>0;i--){
    const prev=vacant[i-1],next=vacant[i];
    if(prev[1]===next[0]){
     prev[1]=next[1];
     vacant.splice(i,1);
    }
   }
   const range=vacant.find(([lo,hi])=>Math.ceil(lo/4)*4+size<=hi);
   if(!range)return null;
   const start=Math.ceil(range[0]/4)*4;
   range[0]=start+size;
   return start;
  }
  for(const {part,patch,id} of entries){
   assert.equal(patch.bank,bank);
   if(patch.posteriorCusp){
    assert.equal(id,posteriorCusp);
    checkCuspStorage(atlas.parts,part,patch,input);
   }
   const arrays=repairArrays(part,input,patch);
   const original={},expanded=[];
   for(const [key,a] of Object.entries(arrays)){
    const offset=part[key],buf=Buffer.from(a.buffer);
    const width=a.BYTES_PER_ELEMENT*(key==='indices'||key==='normalSigns'?1:key==='uvs'?2:3);
    const old=width*(key==='indices'?part.indexCount:part.vertexCount);
    original[key]=offset;
    // Only the verified valve views may share these two ranges.
    for(const peer of atlas.parts)if(peer!==part&&peer.chunk===part.chunk&&peer[key]!=null){
     if(patch.posteriorCusp&&(key==='positions'||key==='normals')&&peer[key]===offset&&cuspPeers.includes(peer.id))continue;
     const end=peer[key]+width*(key==='indices'?peer.indexCount:peer.vertexCount);
     assert.ok(end<=offset||peer[key]>=offset+old,id+' shared '+key);
    }
    if(buf.length<=old){buf.copy(input,offset);input.fill(0,offset+buf.length,offset+old);}
    else{
     // The immutable bank is retained separately for replay. Avoid shipping
     // a second, unreachable copy of each expanded array.
     input.fill(0,offset,offset+old);
     vacant.push([offset,offset+old]);
     expanded.push([key,buf]);
    }
   }
   // Large subdivided meshes can reuse their own vacated spans and
   // those of previous entries. Preserve legacy layouts for other patches.
   for(const [key,buf] of expanded){
    const offset=patch.compactAttributes?reserve(buf.length):null;
    if(offset!==null){
     assert.ok(input.subarray(offset,offset+buf.length).every(b=>b===0));
     buf.copy(input,offset);
     part[key]=offset;
    }else{
     const pad=(4-length%4)%4;
     segments.push(Buffer.alloc(pad),buf);part[key]=length+pad;length+=pad+buf.length;
    }
   }
   records[id]={sourceBank:patch.bank,sourceOffsets:original,sourceTriangles:patch.triangles,sourceVertices:patch.vertices};
   // Open partitions and fascial sheets must not receive a solid section fill.
   Object.assign(part,sourceRepairMetadata(atlas.sex,id));
   verifyRepairBounds(part,arrays);
   part.vertexCount=arrays.positions.length/3;
   part.indexCount=arrays.indices.length;
   atlas.triangles+=part.indexCount/3-patch.triangles;
  }
  const raw=Buffer.concat(segments);
  if(atlas.sex==='female'&&atlas.parts.some(p=>p.chunk===index&&p.id==='GASTRIC:female:023:014')){
   fitPyloricSeam(atlas,raw);
  }
  let compressed=gzipSync(raw,{level:6});
  const hash=sha(raw);
  const url=bankUrl(chunk.gzip,hash);
  // Older releases used different gzip settings. Reuse their encoding only
  // after the regenerated bytes match, keeping release lengths reproducible.
  if(previous&&hash===chunk.sha256&&compressed.length!==chunk.gzipBytes){
   const archived=await read(chunk.gzip);
   assert.equal(archived.length,chunk.gzipBytes);
   assert.ok(gunzipSync(archived).equals(raw));
   compressed=archived;
  }
  if(previous)assert.equal(hash,chunk.sha256,bank+' replay');
  else assert.notEqual(url,chunk.gzip);
  await store(url,compressed);
  atlas.chunks[index]={...chunk,sha256:hash,url,gzip:url,bytes:length,gzipBytes:compressed.length};
 }
 atlas.skullSurfaceRepairs={version:1,records};
 bakeBiliaryConcepts(atlas);
 await bakeTrachealSupports(atlas,read,store);
 if(atlas.sex==='male'){
  await bakePancreaticInterfaces(atlas,read,store);
  await bakeJejunalWall(atlas,read,store);
  await bakeMalePyloricSeam(atlas,read,store);
  await bakeFlexure(atlas,read,store);
  // Only the five reconstructed native surfaces replace hidden donor controls.
  atlas.defaultHidden=atlas.defaultHidden.filter(id=>!edits[id]?.infraglottic);
 }
 await bakeWalls(atlas,read,store);
}

export function expectedRepairMetadata(sex,id){
 return {...sourceRepairMetadata(sex,id),...(sex==='male'&&outletMetadata(id)),...transitionMetadata(sex,id)};
}

function sourceRepairMetadata(sex,id){
 const patch=changes[sex]?.[id];
 return {
  ...ilealMetadata(id),
  ...(sex==='male'&&flexureMetadata(id)),
  ...cervicalWallMetadata(sex,id),
  ...supportMetadata(sex,id),
  ...biliaryMetadata(sex,id),
  ...(patch?.gastricVessel && {bounds:patch.gastricVessel.bounds}),
  ...(patch?.nativeDuctSource && {
   sourceId:patch.nativeDuctSource,
   provenance:{label:patch.nativeDuctSource.includes('_parotid_')?'Native female parotid duct':'Native female submandibular duct',
    detail:patch.nativeDuctSource.includes('_parotid_')
     ? 'Partitioned from the native duct extension of the ipsilateral parotid gland. The former transferred duct has been replaced.'
     : 'Partitioned from the duct extension of the ipsilateral submandibular gland. The former transferred duct has been replaced.'}
  }),
  ...(patch?.salivaryDuctJoin && {
   sectionSolid:false,
   coverageLimitation:sex==='female'
    ? 'Native gland and duct share one exterior. The glandular boundary and terminal cut remain provisional. Duct lining and papilla are unverified.'
    : 'Gland exterior fitted to the glandular end of the duct. The intraglandular branches, duct lining and oral ostium remain unverified.'
  }),
  ...(patch?.smallBowelSurface && {
   geometryOrigin:patch.replacement.geometryOrigin,sectionSolid:false,
   coverageLimitation:'Continuous exterior from the pylorus to the terminal ileum. The mucosa and wall layers are missing. Some bowel folds and adjacent organs still intersect. The ileocaecal interface remains provisional.'
  }),
  ...(patch?.laryngealInlet && {laryngealInlet:true}),
  ...(patch?.infraglottic && {
   ...(id==='LOCAL:male:larynx:1936' && {geometryOrigin:[0,1.3521,0]}),
   sectionSolid:false,reviewStatus:'native-infraglottic-reconstruction',
   coverageLimitation:id==='LOCAL:male:larynx:1936'
    ? 'Continuous lining from the trachea to the laryngeal inlet. Glottic pose and recess contours are reconstructed. Individual wall layers are unrepresented.'
    : 'Reconstructed lateral conus elasticus and superior vocal ligament border. Thickness, attachment contours and the division between them are provisional.'
  }),
  ...(patch?.lateralCricoarytenoid && {sectionSolid:true,
    uvMethod:'Longitudinal projection along the reconstructed muscle',
    coverageLimitation:'Reconstructed lateral cricoarytenoid. The arch and muscular process footprints remain provisional.'}),
  ...(patch?.posteriorCricoarytenoid && {sectionSolid:true,
    coverageLimitation:'Reconstructed posterior cricoarytenoid. The laminar attachment, muscular process insertion and thickness are provisional.'}),
  ...(patch?.recurrentDonor && {sectionSolid:false,
    coverageLimitation:'Unregistered donor. The revised cervical course ends below the laryngeal entry. The proximal source still intersects the lung. The aortic loop and terminal branches remain unresolved.'}),
  ...(patch?.palatopharyngealCourse && {
    coverageLimitation:'Lower palatopharyngeus fitted around the lateral pharyngeal wall. Upper source and soft palate contacts retained. Other pre-existing tissue overlaps and attachment registration remain unresolved. Local review only.'}),
  ...(patch?.cervicalNerveCourse && {sectionSolid:false,
    coverageLimitation:'Reconstructed cervical course. Terminal cuts and pre-existing contacts away from the digestive junction remain provisional.'}),
  ...(patch?.oesophagealCourse && {sectionSolid:false,
    coverageLimitation:'Reconstructed left oesophageal branches. The proximal cut is retained. Distal courses and five terminal cuts are provisional. Arteriovenous continuity is unverified.'}),
  ...(patch?.trachealFit && {bounds:patch.surfaceBounds,sectionSolid:false,
   coverageLimitation:sex==='male'
    ? 'Cervical airway surface fitted inside the cricoid. The superior lining, wall layers and surrounding tissue contacts remain provisional.'
    : 'Tracheal patches joined with a shared border inside the cricoid. Wall layers and nearby soft-tissue contacts remain provisional.'}),
  ...(patch?.replacement && {bounds:patch.replacement.bounds}),
  ...(patch?.posteriorFork && {
   sectionSolid:false,
   coverageLimitation:patch.forkFaces
    ? 'Reconstructed open P1 fork with shared P2 contour. Source face IDs describe the earlier partition. Communicating rim alignment, basilar contacts and lumen remain provisional.'
    : 'Original P2 geometry with corrected shading at the shared P1 contour. Branch boundaries and lumen remain provisional.'
  }),
  ...((patch?.cerebralJunction||patch?.sinusJunction||patch?.jugularFold||patch?.pulmonaryRim||patch?.basalOutlet) && {sectionSolid:false}),
  ...(patch?.pharyngealSurface && {
   sectionSolid:false,
   coverageLimitation:'Open pharyngeal surface. Left side reconstructed from the right across the median seam. Regional boundaries and contact with adjacent tissues remain provisional.'
  }),
  ...(patch?.pharyngoesophagealJunction && {
   sectionSolid:false,
   coverageLimitation:(sex==='male'?'Left side reconstructed from the right. ':'')+
    'The lower pharynx joins the oesophagus behind the cricoid cartilage. The outlet shape and contacts with nearby tissues remain provisional.'
  }),
  ...(patch?.surfaceBounds && {bounds:patch.surfaceBounds}),
  ...(patch?.fasciaWeights && {sectionSolid:false}),
  ...(patch?.middlePassage97 && {bounds:patch.middlePassage97.bounds}),
  ...(patch?.middlePassage97 && id.endsWith('_buccopharyngeal_fascia_ID') && {sectionSolid:false}),
  ...(patch?.axillaryRims && {bounds:patch.axillaryRims.bounds,sectionSolid:false}),
  ...(patch?.interiorFold && {bounds:patch.interiorFold.bounds,sectionSolid:false}),
  ...(patch?.humeralCourse && {bounds:patch.humeralCourse.bounds,sectionSolid:false}),
  ...(patch?.humeralJoin && {bounds:patch.humeralJoin.bounds,sectionSolid:false}),
  ...(patch?.originFit?.bounds && {bounds:patch.originFit.bounds,sectionSolid:false}),
  ...(patch?.firstRayFit?.bounds && {bounds:patch.firstRayFit.bounds,sectionSolid:false}),
  ...(patch?.passageRepair?.bounds && {bounds:patch.passageRepair.bounds,sectionSolid:false}),
  ...(patch?.outletRefit && isUpperArmCourse(id) && {sectionSolid:false}),
  ...(patch?.branchFit?.bounds && {bounds:patch.branchFit.bounds,sectionSolid:false}),
  ...(patch?.brachialCollar && {bounds:patch.brachialCollar.bounds}),
  ...(patch?.profundaClearance && {bounds:patch.profundaClearance.bounds}),
  ...(patch?.brachialMargin81?.bounds && {bounds:patch.brachialMargin81.bounds}),
  ...(patch?.deltoidCourse && {bounds:patch.deltoidCourse.bounds,sectionSolid:false}),
  ...(patch?.deltoidJoin && {bounds:patch.deltoidJoin.bounds,sectionSolid:false}),
  ...(patch?.scapularJoin141?.bounds && {bounds:patch.scapularJoin141.bounds,sectionSolid:false}),
  ...(patch?.collateral142?.bounds && {bounds:patch.collateral142.bounds,sectionSolid:false}),
  ...(patch?.collateralReturn143?.bounds && {bounds:patch.collateralReturn143.bounds,sectionSolid:false}),
  ...(patch?.humeralEdge && {sectionSolid:false}),
  // Store the right medial segment in the same frame as its nine
  // neighbours so the shared border is exactly representable.
  ...(patch?.lungSeam?.geometryOrigin && {
   geometryOrigin:patch.lungSeam.geometryOrigin,bounds:patch.lungSeam.bounds,
  }),
  ...(patch?.cuneiformFit && {bounds:patch.cuneiformFit.bounds}),
  ...(patch?.shaftBed && {bounds:patch.shaftBed.bounds}),
  // The two halves of the anastomosis use one local coordinate frame.
  ...(patch?.suprahyoidBranch && {geometryOrigin:patch.replacement.geometryOrigin}),
  ...(((patch?.axillaryTributary&&!patch.axillaryVein)||(patch?.axillaryVein&&sex==='female')||patch?.brachialWall||patch?.humeralSpans||patch?.pharyngealSheet||patch?.cervicalVessel||patch?.carpalJunction||patch?.arterialFold||patch?.anteriorCerebralFold||patch?.pharyngealWall||patch?.cervicalSheet||patch?.armMouth||patch?.plexusFit||patch?.basilicFit||patch?.scapularFit||patch?.lymphaticRings||patch?.nodePoleSeams||patch?.forearmVein||patch?.acromialTurn||patch?.shoulderBranch||patch?.suprahyoidBranch||patch?.posteriorSheet||patch?.plantarOrigin||id==='BDX:skull:ethmoid_bone') && {sectionSolid:false}),
 };
}

export function expectedSkullArrays(sex,part,bytes){
 const prior=beforeFlexureArrays(sex,part,bytes);
 return flexureArrays(sex,part,bytes,prior);
}

function beforeFlexureArrays(sex,part,bytes){
 const pyloric=pyloricArrays(sex,part,bytes);
 if(pyloric)return pyloric;
 if(sex==='male'){
  const pancreatic=pancreaticArrays(part,bytes);
  if(pancreatic)return pancreatic;
  const jejunal=jejunalArrays(part,bytes);
  if(jejunal)return jejunal;
 }
 if(sex==='male'&&cuspPeers.includes(part.id)){
  // Source verification compares complete buffers, including unused slots.
  const shared=changes.male[posteriorCusp];
  assert.ok(shared.posteriorCusp);
  return sourceRepairArrays(part,bytes,{...shared,triangles:part.indexCount/3});
 }
 const patch=changes[sex]?.[part.id];
 return patch?repairArrays(part,bytes,patch):supportArrays(sex,part,bytes)??cervicalWallArrays(sex,part,bytes);
}

if(process.argv[1]===import.meta.filename){
 const dest=process.argv[2]&&resolve(process.argv[2]);
 for(const sex of ['male','female']){
  const source='/models/'+sex+'-ta98/atlas.json';
  const atlas=JSON.parse(await readFile('public'+source));
  const store=async(url,data)=>{
   if(!dest){
    if(url===source)return;
    const installed=gunzipSync(await readFile('public'+url));
    assert.ok(installed.equals(gunzipSync(data)),url);
    return;
   }
   await mkdir(dirname(dest+url),{recursive:true});
   await writeFile(dest+url,data);
  };
  const before=structuredClone(atlas);
  await bakeSkullRepairs(atlas,url=>readFile('public'+url),store);
  if(before.skullSurfaceRepairs){
   assert.deepEqual(atlas.parts,before.parts);
   assert.equal(atlas.triangles,before.triangles);
   assert.deepEqual(atlas.skullSurfaceRepairs,before.skullSurfaceRepairs);
  }
  await store(source,JSON.stringify(atlas));
  console.log(sex,Object.keys(atlas.skullSurfaceRepairs.records));
 }
}

import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

/** Compare an MCP response to the shipped package, independently of the MCP index. */
export async function verifyMaleTa98Options(options){
 const atlas=JSON.parse(await readFile(new URL('../public/models/male-ta98/atlas.json',import.meta.url),'utf8'));
 const hidden=new Set(atlas.defaultHidden);
 for(const id of atlas.selectableHidden??[])hidden.delete(id);
 // Check the two audited exceptions against the original package records.
 const failures=new Set();
 for(const [name,count] of [['ZA:Ethmoid bone',17],['ZA:Mandible',37]]){
  const host=atlas.concepts.find(c=>c.id===name);
  assert.equal(host.componentElements.length,count);
  for(const id of host.componentElements){
   assert.ok(id.startsWith('DMTA:'+name+':')&&host.elements.includes(id));
   failures.add(id);
  }
 }
 assert.equal(failures.size,54);
 const ducts=atlas.parts.filter(p=>p.hepaticRegionOf==='TA98HEPATIC:male:biliary');
 assert.equal(ducts.length,8);
 for(const p of ducts){
  assert.ok(atlas.hepaticConnectionIntegration.regionPartIds.includes(p.id));
  assert.ok(hidden.delete(p.id));
 }
 const selectable=atlas.parts.filter(part=>!part.suppressed&&!hidden.has(part.id)&&!failures.has(part.id));
 assert.equal(options.model,'male-ta98');
 assert.deepEqual(new Set(options.systems.map(s=>s.id)),new Set(selectable.map(p=>p.system)));
 // Laryngeal anatomy is filed by organ in the browser and MCP.
 const larynx=new Set(['ZA:Thyroid cartilage','ZA:Median cricothyroid ligament',
  'ZA:Arytenoid cartilage.l','ZA:Arytenoid cartilage.r','ZA:Corniculate cartilage.l','ZA:Corniculate cartilage.r']);
 assert.equal(selectable.filter(p=>larynx.has(p.id)).length,6);
 const displayed=p=>larynx.has(p.id)?'respiratory':p.system;
 for(const system of options.systems){
  assert.equal(system.pieces,selectable.filter(p=>displayed(p)===system.id).length,system.id);
 }
 assert.equal(options.systems.reduce((total,s)=>total+s.pieces,0),selectable.length);
}

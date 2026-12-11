// stdin frames: u32 vertices, u32 indices, u32 target indices, f32[v*3] metres, u32[i]
// reply: u32 count, u32[count] indices into the same vertices. Error limit 0.25 mm.
import {MeshoptSimplifier as simplifier} from '../node_modules/meshoptimizer/meshopt_simplifier.js';
await simplifier.ready;
// Join chunks only once a whole frame has arrived: joining on every chunk costs
// gigabytes for the largest meshes.
let chunks = [], held = 0, wanted = 12;
for await (const chunk of process.stdin) {
  chunks.push(chunk);
  held += chunk.length;
  if (held < wanted) continue;
  let pending = Buffer.concat(chunks);
  wanted = 12;
  while (pending.length >= 12) {
    const [vertices, count, target] = [0, 4, 8].map(at => pending.readUInt32LE(at));
    const size = 12 + vertices * 12 + count * 4;
    if (pending.length < size) { wanted = size; break; }
    const data = Uint8Array.from(pending.subarray(12, size)).buffer;
    pending = pending.subarray(size);
    const [indices] = simplifier.simplify(new Uint32Array(data, vertices * 12, count),
      new Float32Array(data, 0, vertices * 3), 3, target - target % 3, 0.00025, ['ErrorAbsolute']);
    const head = Buffer.alloc(4);
    head.writeUInt32LE(indices.length);
    process.stdout.write(head);
    process.stdout.write(Buffer.from(indices.buffer, indices.byteOffset, indices.byteLength));
  }
  chunks = [pending];
  held = pending.length;
}

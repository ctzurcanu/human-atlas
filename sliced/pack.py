"""Meshes -> the published Atlas catalogue in public/models/sliced-vk."""
import gzip, hashlib, json, shutil
import numpy as np
from build import OUT, ROOT, linear, load

SYSTEM = {'A02': 'skeletal', 'A03': 'connective', 'A04': 'muscular', 'A05': 'digestive', 'A06': 'respiratory',
          'A07': 'connective', 'A08': 'urinary', 'A09': 'reproductive', 'A11': 'endocrine', 'A12.1': 'cardiac',
          'A12.2': 'arterial', 'A12.3': 'venous', 'A13': 'lymphatic', 'A14': 'nervous', 'A15': 'sensory',
          'A16': 'integumentary'}
LIMIT = 24_000_000

target = ROOT.parent / 'public' / 'models' / 'sliced-vk'
shutil.rmtree(target / 'geometry', ignore_errors=True)
(target / 'geometry').mkdir(parents=True)
structures, _ = load()
structures.sort(key=lambda s: (s['ta'], s['id']))
parts, concepts, materials, chunks, blob = [], {}, {}, [], bytearray()


def flush():
    packed = gzip.compress(bytes(blob), 6, mtime=0)
    digest = hashlib.sha256(blob).hexdigest()
    name = f'geometry/body-{digest[:16]}.bin.gz'
    (target / name).write_bytes(packed)
    url = '/models/sliced-vk/' + name
    chunks.append({'url': url, 'gzip': url, 'bytes': len(blob), 'gzipBytes': len(packed), 'sha256': digest})
    blob.clear()


def put(array):
    blob.extend(b'\0' * (-len(blob) % 4))
    offset = len(blob)
    blob.extend(array.tobytes())
    return offset


triangles = 0
for s in structures:
    data = np.load(OUT / 'mesh' / f"{s['id']}.npz")
    positions, faces = data['positions'].astype('<f4'), data['faces'].astype('<u4')
    system = next(v for k, v in SYSTEM.items() if s['ta'].startswith(k))
    if len(blob) > LIMIT:
        flush()
    parts.append({'id': 'VK:' + s['id'], 'name': s['name'], 'conceptId': 'VK:' + s['ta'], 'system': system,
                  'chunk': len(chunks), 'positions': put(positions),
                  'normals': put(np.rint(data['normals'] * 32767).astype('<i2')),
                  'colors': put(linear(data['colours'])), 'indices': put(faces.ravel()),
                  'vertexCount': len(positions), 'indexCount': faces.size,
                  'bounds': [positions.min(0).tolist(), positions.max(0).tolist()],
                  'material': 'vk-tissue', 'sourceId': s['id'],
                  'license': 'CC BY-NC-SA 3.0'})
    concept = concepts.setdefault(s['ta'], {'id': 'VK:' + s['ta'], 'name': s['term'], 'elements': []})
    concept['elements'].append('VK:' + s['id'])
    triangles += len(faces)
flush()
json.dump({'version': 'Visible Korean male, sliced', 'sex': 'male', 'source': 'KISTI Visible Korean; SMP contours and TA98 names',
           'license': 'CC BY-NC-SA 3.0', 'parts': parts, 'concepts': list(concepts.values()),
           'materials': {'vk-tissue': {'color': [255, 255, 255], 'vertexColors': True, 'roughness': 0.75}},
           'chunks': chunks, 'triangles': triangles}, open(target / 'atlas.json', 'w'), separators=(',', ':'))
print(len(parts), 'parts', len(concepts), 'terms', triangles, 'triangles', len(chunks), 'chunks',
      round(sum(c['gzipBytes'] for c in chunks) / 1e6, 1), 'MB gzip')

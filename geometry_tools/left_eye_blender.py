"""Independent Blender audit of the packed local left-eye study samples."""
from pathlib import Path
import sys, json, hashlib, gzip
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path.cwd() / 'scripts'))
from ta98_geometry_checks import topology
import ta98_blender_geometry_checks as checks

checks.tol = 1e-10
D = Path(sys.argv[sys.argv.index('--') + 1])
base = json.loads((D / 'eye-input.json').read_bytes())
file = D / 'candidate/eye.json'
atlas = json.loads(file.read_bytes())
report = {}
models = {}
offset = len(base['parts'])
assert atlas['parts'][:offset] == base['parts']
assert len(atlas['parts']) == offset + 15
for p in atlas['parts'][offset:]:
    key = p['id']
    c = atlas['chunks'][p['chunk']]
    raw = (D / 'candidate' / Path(c['url']).name).read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest() == c['sha256']
        and gzip.decompress((D / 'candidate' / Path(c['gzip']).name).read_bytes()) == raw
    )

    def read(name, fmt, count):
        return np.frombuffer(raw, fmt, count, p[name])

    n = p['vertexCount']
    v = read('positions', '<f4', n * 3).reshape(-1, 3).astype(float)
    f = read('indices', '<u4', p['indexCount']).reshape(-1, 3)
    words = read('normals', '<i2', n * 3).reshape(-1, 3) * read('normalSigns', 'i1', n)[:, None]
    a, b, z = v[f].transpose(1, 0, 2)
    assert (np.einsum('ij,ikj->ik', np.cross(b - a, z - a), words[f]) > 0).all()
    top = topology(v, f, tolerance=1e-18)
    count = 4 if p.get('referenceOnly') else 36 if key.endswith('06.013') else 1
    assert len(top['components']) == count and all(
        q['euler'] == (1 if count == 4 else 2) for q in top['components']
    )
    assert not any(
        top[k]
        for k in (
            'degenerateFaces',
            'nonmanifoldEdges',
            'duplicateFaces',
            'invalidCycleOrPathVertexLinks',
            'inconsistentWindingEdges',
        )
    )
    assert len(top['boundaryLoops']) == (4 if count == 4 else 0)
    vec = [Vector(q) for q in v]
    mesh = {
        'v': vec,
        'f': f,
        'bvh': BVHTree.FromPolygons(vec, f.tolist(), all_triangles=True, epsilon=0),
        'topology': top,
    }
    hits = checks.hits(mesh, mesh, True)
    assert hits['properOrCoplanarIntersections'] == 0
    models[key] = (p, f, words)
    report[key] = {'components': count, 'self': hits, 'open': top['openEdges']}
    print(key, count, hits, flush=True)
links = 0
for key, (p, f, words) in models.items():
    for group in p['tissueDrawGroups']:
        other = group.get('neighbor')
        if not other:
            continue
        links += 1
        q, ff, ww = models[other]
        g = next(g for g in q['tissueDrawGroups'] if g.get('neighbor') == key)
        assert (
            p['positions'] == q['positions']
            and p['normals'] == q['normals']
            and p['chunk'] == q['chunk']
        )
        ids = f.ravel()[group['start'] : group['start'] + group['count']].reshape(-1, 3)
        assert (
            ids[:, [0, 2, 1]] == ff.ravel()[g['start'] : g['start'] + g['count']].reshape(-1, 3)
        ).all()
        assert (words[ids] == -ww[ids]).all()
assert links == 20
(D / 'validation.json').write_text(
    json.dumps(dict(sha=hashlib.sha256(file.read_bytes()).hexdigest(), report=report), indent=1)
)

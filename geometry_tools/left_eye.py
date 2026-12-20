"""Build independent study samples inside the local left eye. Never edit host meshes.

Use the geometry-tools environment under geometry_tools.runtime. See the inventory
for references, scope and packing assumptions. Each stage writes a new directory.
"""
from pathlib import Path
import argparse
import gzip
import hashlib
import json

import igl
import numpy as np

from . import tissue
from .common import atomic_bytes
from .model import Mesh
from .contact import pair_contacts

ROOT = Path(__file__).resolve().parents[1]
EYE = ROOT / '.local-models/eye-ta98'
FRAME = 'female-left-eye-world-m'
CENTRE = np.array([0.0278, 1.6161, 0.0689])
RETINA = ['04.008'] + [f'04.{n:03}' for n in range(10, 19)]
CHOROID = ['03.006', '03.007']
CILIARY = ['03.019']
STROMA = ['06.013']
RADII = ['05.014']
NAMES = {
    '03.006': ('Capillary lamina of choroid', 'bc524d'),
    '03.007': ('Basal lamina of choroid (Bruch membrane)', 'eed195'),
    '03.019': ('Basal lamina of ciliary body', 'efc776'),
    '04.008': ('Pigmented layer of retina', '784335'),
    '04.010': ('Layer of inner and outer segments', 'e5a572'),
    '04.011': ('Outer limiting layer', '61b9ae'),
    '04.012': ('Outer nuclear layer', '9066a9'),
    '04.013': ('Outer plexiform layer', 'f2cead'),
    '04.014': ('Inner nuclear layer', 'a6699b'),
    '04.015': ('Inner plexiform layer', 'e9aaa2'),
    '04.016': ('Ganglionic layer', 'ba637a'),
    '04.017': ('Layer of nerve fibres', 'f1d686'),
    '04.018': ('Inner limiting layer', '85c9cc'),
    '05.014': ('Radii of lens (nuclear sutures)', 'bc7e29'),
    '06.013': ('Vitreous stroma', '7ccadb'),
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def save(path, value):
    path.write_text(json.dumps(value, separators=(',', ':')))


def pid(key):
    return 'EYE:study-' + key


def ta(key):
    return 'A15.2.' + key


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


class Source:
    """Construction coordinates in mm relative to the globe, storage in metres."""

    def __init__(self, path):
        self.data = read(path)
        self.digest = sha(path.read_bytes())
        self.parts = {p['id'][4:]: p for p in self.data['parts']}
        assert 'study-04.008' not in self.parts
        self.banks = []
        for c in self.data['chunks']:
            raw = (ROOT / ('.' + c['url'].lstrip('/'))).read_bytes()
            assert sha(raw) == c['sha256']
            self.banks.append(raw)

    def get(self, key):
        p = self.parts[key]
        raw = self.banks[p['chunk']]
        v = np.frombuffer(raw, '<f4', p['vertexCount'] * 3, p['positions']).reshape(-1, 3)
        f = np.frombuffer(raw, '<u4', p['indexCount'], p['indices']).reshape(-1, 3)
        return (v.astype(float) - CENTRE) * 1000, f.astype(np.int64)

    def hits(self, key, directions, start=np.zeros(3)):
        v, f = self.get(key)
        result = []
        for d in directions:
            hits = igl.ray_mesh_intersect(start, d.copy(), v, f)
            # Recompute the plane parameter on the original triangles in Float64.
            a, b, c = v[f[[hit[0] for hit in hits]]].transpose(1, 0, 2)
            normal = np.cross(b - a, c - a)
            result.append(np.sort(((a - start) * normal).sum(1) / (normal @ d)))
        return result


def grid(n, m):
    i = np.arange(n * m).reshape(n, m)[:-1, :-1].ravel()
    return np.vstack([np.c_[i, i + m, i + 1], np.c_[i + 1, i + m, i + m + 1]])


def layers(out, keys, fields, faces):
    world = np.array(fields) * 0.001 + CENTRE
    # Orient the outer field away from the interior of the first cell.
    a, b, c = world[0, faces[0]]
    if np.cross(b - a, c - a) @ (world[1, faces[0, 0]] - a) > 0:
        faces = faces[:, ::-1]
    encoded = (world - CENTRE).astype('f').astype(float) + CENTRE
    v, charts, cells, prism = tissue.layer_arrangement(encoded, faces, keys)
    assert prism['finite_wall_cells_pass'], prism
    result = tissue.pack(
        v, charts, cells, {k: pid(k) for k in keys}, FRAME, out, origin=CENTRE, construction=prism
    )
    print(out, result['total_bytes'], result['checks']['failures'], flush=True)
    assert result['passed']


def sector(src):
    # Polar distance from the posterior axis and azimuth from lateral towards superior.
    theta, phi = np.mgrid[44:52:13j, -116:-108:11j]
    t, p = np.radians(theta.ravel()), np.radians(phi.ravel())
    d = np.c_[np.sin(t) * np.cos(p), np.sin(t) * np.sin(p), -np.cos(t)]
    r0, r1 = np.array(src.hits('retina-optic', d)).T
    ch = np.array(src.hits('choroid', d))[:, 0]
    va = np.array(src.hits('choroid-vascular-lamina', d))[:, 0]
    vi = np.array([r[-1] for r in src.hits('vitreous', d)])
    assert np.all((vi < r0) & (r0 + 0.055 < r1) & (r1 < ch) & (ch + 0.016 < va))
    print('Host minima (mm)', np.min(np.diff(np.c_[vi, r0, r1, ch, va]), axis=0))
    return d, grid(*theta.shape), r0, r1, ch, vi


def posterior(src, out):
    d, f, r0, r1, ch, _ = sector(src)
    # Relative bands following the order and contrast in Michigan slide 46.
    # The local envelope is thin. Do not interpret these widths as in-vivo data.
    weights = np.array([5, 15, 1, 20, 9, 17, 15, 7, 10, 1], float)
    frac = np.r_[0, weights.cumsum() / weights.sum()]
    outer, inner = r1 - 0.006, r0 + 0.006
    x, y = np.indices((13, 11)).reshape(2, -1)
    # Small nuclear/plexiform undulations follow the local curvature.
    undulation = 0.001 * np.sin(x * 1.83 + y * 0.7) * np.cos(y * 1.79)
    depth = np.array([outer - (outer - inner) * u for u in frac])
    depth[4] += undulation
    depth[5] -= undulation
    depth[6] += undulation
    layers(out / 'retina', RETINA, depth[:, :, None] * d, f)
    # The two layers are connected to one another, not to the separate retinal sample.
    layers(out / 'choroid', CHOROID, [(ch + offset)[:, None] * d for offset in (0.015, 0.008, 0.005)], f)


def contacts(src, candidate):
    """Cull only provably disjoint bounds, then test indexed surface triangles."""
    lo, hi = candidate.bounds
    records = {}
    for key, part in src.parts.items():
        a, b = np.array(part['bounds'])
        if np.any(a > hi) or np.any(b < lo):
            continue
        v, f = src.get(key)
        v = v * 0.001 + CENTRE
        tri = v[f]
        f = f[((tri.min(1) <= hi) & (tri.max(1) >= lo)).all(1)]
        if len(f):
            _, info = pair_contacts(candidate, Mesh(v, f, FRAME), 0.0)
            assert not info['truncated']
            records[key] = info
    return records


def check_host(src, folder):
    checks = {}
    for path in sorted(folder.glob('EYE_*.npz')):
        hit = contacts(src, Mesh.load(path))
        checks[path.stem] = hit
        print(
            path.stem,
            [(k, r['returned_triangle_pairs']) for k, r in hit.items() if r['returned_triangle_pairs']],
        )
    assert checks
    save(folder / 'host-contacts.json', dict(source=src.digest, checks=checks))
    return not any(row['returned_triangle_pairs'] for group in checks.values() for row in group.values())


def ciliary(src, out):
    # Corresponding controls in the existing pigmented and stromal guide sheets.
    ep, f = src.get('ciliary-pigmented-epithelium')
    st, g = src.get('ciliary-stroma')
    assert np.array_equal(f, g) and ep.shape == (14 * 144, 3)
    # Search only the posterior (flat) rows and prefer the widest clean patch.
    away = unit(st - ep)
    positions = ep + away * 0.009
    for width in (10, 6, 3):
        for start in range(0, 144 - width, 3):
            sel = np.arange(len(ep)).reshape(14, 144)[1:4, start : start + width].ravel()
            faces = grid(3, width)
            fields = np.array([positions[sel] + away[sel] * h for h in [0.001, 0.0]])
            verts, charts, _, _ = tissue.layer_arrangement(fields, faces, CILIARY)
            probe = Mesh(verts * 0.001 + CENTRE, np.vstack(list(charts.values())), FRAME)
            if any(r['returned_triangle_pairs'] for r in contacts(src, probe).values()):
                continue
            layers(out, CILIARY, fields, faces)
            save(out / 'controls.json', sel.tolist())
            return
    raise ValueError('No unobstructed basal sample')


def vitreous(src, out):
    # Use distinct depths where the projected bundle paths cross.
    # The illustrated bundles are larger than individual fibrils.
    vertices, faces = [], []
    rng = np.random.default_rng(6113)
    t = np.linspace(-1, 1, 17)
    for i in range(36):
        angle = rng.uniform(-0.95, 0.95) + (np.pi / 2 if i % 4 == 0 else 0)
        along = t * rng.uniform(2.2, 3.8) + rng.uniform(-0.3, 0.3)
        a, b = rng.uniform(0, 2 * np.pi, 2)
        across = rng.uniform(-2.8, 2.8) + 0.22 * np.sin(3 * t + a) + 0.08 * np.sin(7 * t + b)
        x = along * np.cos(angle) - across * np.sin(angle)
        y = along * np.sin(angle) + across * np.cos(angle)
        size = rng.uniform(0.0014, 0.0023)
        theta, phi = np.radians(48 + x), np.radians(-112 + y)
        d = np.c_[np.sin(theta) * np.cos(phi), np.sin(theta) * np.sin(phi), -np.cos(theta)]
        radius = np.array([hit[-1] for hit in src.hits('vitreous', d)])
        curve = d * (radius - 0.018 - 0.010 * i + 0.0008 * np.sin(5 * t + i))[:, None]
        tangent = unit(np.gradient(curve, axis=0))
        side = unit(np.cross(tangent, d))
        other = np.cross(tangent, side)
        start = len(vertices)
        for j, p in enumerate(curve):
            for k in range(6):
                a = k * np.pi / 3
                vertices.append(p + size * (side[j] * np.cos(a) + other[j] * np.sin(a)))
                if j:
                    m, n = start + 6 * (j - 1) + k, start + 6 * (j - 1) + (k + 1) % 6
                    faces.extend([[m, n, n + 6], [m, n + 6, m + 6]])
        for j in range(1, 5):
            end = start + 6 * (len(t) - 1)
            faces.extend([[start, start + j + 1, start + j], [end, end + j, end + j + 1]])
    name = STROMA[0]
    result = tissue.pack(
        np.array(vertices) * 0.001 + CENTRE,
        {'bundles': np.array(faces)},
        {name: [dict(surface='bundles', side=1)]},
        {name: pid(name)},
        FRAME,
        out,
        origin=CENTRE,
    )
    print('stroma', result['checks']['failures'])
    assert result['passed']


def sutures(src, out):
    # Two virtual Y tracings, each trimmed to the two nuclear halves. Each arm shares a hub edge, not an
    # overlapping face or a sealed tube. The lens axis is reserved for its marker.
    from .audit import audit
    from .algorithms.finite_cell_bank import pack_finite_cells

    v, _ = src.get('lens-nucleus')
    center = (v.min(0) + v.max(0)) / 2
    vertices, faces = [], []
    for sign in [1, -1]:
        angles = sign * np.pi / 2 + np.arange(3) * 2 * np.pi / 3
        q = angles - np.pi / 3
        xy = list(0.018 * np.c_[np.cos(q), np.sin(q)])
        ff = [[0, 1, 2]]
        for j, a in enumerate(angles):
            l, r = j, (j + 1) % 3
            for w in np.linspace(0.05, 0.69, 13):
                angle = a + 0.05 * w
                d = np.array([np.cos(angle), np.sin(angle)])
                width = 0.014 * (1 - 0.55 * w)
                n = len(xy)
                xy.extend([w * d + k * width * np.array([-d[1], d[0]]) for k in (-1, 1)])
                ff.extend([[l, n, n + 1], [l, n + 1, r]])
                l, r = n, n + 1
        # Local nuclear surface at each projected tracing point, recessed 30 µm.
        # The source has separate medial and lateral nuclear halves. Trim
        # each ribbon on both sides of the sagittal seam before projection.
        xy = np.asarray(xy)
        for side in (-1, 1):
            index = {}

            def add(point):
                key = tuple(point.round(10))
                if key not in index:
                    row = np.r_[point + center[:2], 0.0]
                    h = src.hits('lens-nucleus', np.array([[0.0, 0.0, 1.0]]), row)[0]
                    assert len(h) == 2, (row, h)
                    row[2] = h[1] - 0.030 if sign == 1 else h[0] + 0.030
                    index[key] = len(vertices)
                    vertices.append(row)
                return index[key]

            for face in ff:
                poly = []
                for a, b in zip(xy[face], xy[np.roll(face, -1)]):
                    da, db = side * a[0] - 0.001, side * b[0] - 0.001
                    if da >= 0:
                        poly.append(add(a))
                    if (da >= 0) != (db >= 0):
                        poly.append(add(a + (b - a) * (da / (da - db))))
                for j in range(2, len(poly)):
                    faces.append([poly[0], poly[j - 1], poly[j]][::sign])
    key = RADII[0]
    v = np.array(vertices) * 0.001 + CENTRE
    charts = {'ribbons': np.array(faces)}
    words = tissue.normal_words((v - CENTRE).astype('f').astype(float), charts)
    bank = pack_finite_cells(
        v, charts, words, {key: [dict(surface='ribbons', side=1)]}, {key: pid(key)}, CENTRE
    )
    mesh = tissue.decode_packed(bank, FRAME, CENTRE)[key]
    checks = audit(mesh, expected_components=4)
    assert checks['passed'], checks['failures']
    out.mkdir(parents=True)
    mesh.save(out / (pid(key).replace(':', '_') + '.npz'))
    (out / 'cells.bin').write_bytes(bank.data)
    save(
        out / 'tissue.json',
        dict(parts=bank.cells, bank_sha256=sha(bank.data), passed=True, checks=checks),
    )


GROUPS = [
    (
        'posterior/retina',
        RETINA,
        ['Left eye', 'Eyeball', 'Inner layer', 'Retinal layers · sample'],
        'Inferonasal retinal sample. Relative depths follow the local thin envelope. Limiting bands and thicknesses are schematic.',
    ),
    (
        'posterior/choroid',
        CHOROID,
        ['Left eye', 'Eyeball', 'Vascular layer', 'Choroidal layers · sample'],
        'Inferonasal choroid sample. The bands depict the capillary bed and basal complex without individual vessels or sublaminae.',
    ),
    (
        'ciliary',
        CILIARY,
        ['Left eye', 'Eyeball', 'Vascular layer', 'Ciliary body'],
        'Short segment on the stromal side of the pigmented ciliary epithelium. Its thickness and extent are illustrative.',
    ),
    (
        'stroma',
        STROMA,
        ['Left eye', 'Eyeball', 'Chambers and vitreous'],
        'Sparse bundles in a small region of the vitreous cortex. Fibre count and visible diameter are illustrative.',
    ),
    (
        'radii',
        RADII,
        ['Margins, borders and junctions', 'Lens'],
        'Virtual Y sutures of the lens nucleus, trimmed at the source seam. Adult cortical branch patterns are omitted.',
    ),
]


def stage(src, work):
    """Pack a separate candidate. A review is required before installation."""
    out = work / 'candidate'
    out.mkdir()
    atlas = src.data
    atlas['version'] = 'Eye TA98 detailed 3'
    attribution = atlas['parts'][0]['license']

    def concept(key, name, members, note):
        code = ta(key)
        assert code not in atlas['hierarchyAliases']
        atlas['concepts'].append(
            dict(
                id='TA:' + code,
                name=name + ' (left)',
                elements=members,
                ta98Term=code,
                ta98Kind='exact',
                ta98Method='local eye study sample',
                coverageLimitation=note,
            )
        )
        atlas['hierarchyAliases'][code] = ['TA:' + code]

    for folder, keys, branch, note in GROUPS:
        path = work / folder
        meta = read(path / 'tissue.json')
        bank = (path / 'cells.bin').read_bytes()
        assert meta['passed'] and sha(bank) == meta['bank_sha256']
        checks = read(path / 'host-contacts.json')
        assert checks['source'] == src.digest
        assert set(checks['checks']) == {pid(k).replace(':', '_') for k in keys}
        for hit in checks['checks'].values():
            for host, info in hit.items():
                if info['returned_triangle_pairs']:
                    assert keys == RADII and host in {
                        'external-axis',
                        'internal-axis',
                        'optic-axis',
                        'lens-axis',
                    }
        packed = gzip.compress(bank, 6, mtime=0)
        filename = 'study-' + sha(bank)[:16] + '.bin'
        url = '/local-models/eye-ta98/geometry/' + filename
        (out / filename).write_bytes(bank)
        (out / (filename + '.gz')).write_bytes(packed)
        index = len(atlas['chunks'])
        atlas['chunks'].append(
            dict(url=url, gzip=url + '.gz', bytes=len(bank), gzipBytes=len(packed), sha256=sha(bank))
        )
        for key in keys:
            name, color = NAMES[key]
            ident = pid(key)
            part = meta['parts'][key]
            assert part['id'] == ident
            atlas['materials'][ident] = dict(
                color=list(bytes.fromhex(color)), roughness=0.69, metalness=0, pairedNormalSigns=True
            )
            part.update(
                name=name + ' (left)',
                conceptId='TA:' + ta(key),
                ta98Term=ta(key),
                material=ident,
                system='sensory',
                chunk=index,
                defaultHidden=True,
                license=attribution,
                description='Schematic: ' + note,
                coverageLimitation=note,
                sectionSolid=keys != RADII,
            )
            if keys == RADII:
                part.update(referenceOnly=True, surfaceOnly=True)
            else:
                part.update(pairedTissue=True, tissueWallAssembly='eye:' + folder, tissueWallLayer=key)
            atlas['parts'].append(part)
            atlas['triangles'] += part['indexCount'] // 3
            atlas['defaultHidden'].append(ident)
            concept(key, name, [ident], note)
        placement = dict(path=branch, partIds=list(map(pid, keys)))
        if keys == RADII:
            placement['majorSystem'] = 'virtual'
        atlas['assemblyPaths'].append(placement)
    concept(
        '04.009',
        'Neural layer of retina',
        list(map(pid, RETINA[1:])),
        'Nine neural strata of the local retinal sample, excluding the pigment epithelium.',
    )
    # Parent controls retain every original member. Avoid adding the choroid
    # sample to unrelated TA branches that share generic names.
    for code, keys in {
        '00.001': list(NAMES),
        '01.001': list(NAMES),
        '01.009': CILIARY + RADII,
        '01.010': RETINA + CHOROID + STROMA,
        '03.001': CHOROID + CILIARY,
        '03.002': CHOROID,
        '03.009': CILIARY,
        '04.001': RETINA,
        '04.002': RETINA,
        '04.007': RETINA,
        '05.001': RADII,
        '06.008': STROMA,
    }.items():
        c = next(c for c in atlas['concepts'] if c['id'] == 'TA:' + ta(code))
        c['elements'].extend(map(pid, keys))
    atlas['concepts'].append(
        dict(
            id='EYE:chorioretinal-study',
            name='Retina and choroid sample (left)',
            elements=list(map(pid, CHOROID + RETINA)),
            coverageLimitation='Two adjacent study samples with the original inter-envelope gap preserved.',
        )
    )
    assert sum(k.startswith('A15.2.') for k in atlas['hierarchyAliases']) == 208
    save(out / 'eye.json', atlas)
    print(
        'Ready for local review',
        len(atlas['parts']),
        atlas['triangles'],
        sha((out / 'eye.json').read_bytes()),
    )


def install_reviewed(src, work):
    """Replay only the inspected local revision, publishing the catalogue last."""
    out = work / 'candidate'
    manifest = (out / 'eye.json').read_bytes()
    validation = read(work / 'validation.json')
    if (
        src.digest != '8a48e6d1dd1ced7eb9599ad61ef265ab7e96072f4d94d0151b28263c7cc80b23'
        or sha(manifest) != 'daf0ae40e950f71f5319ae2e98db9c72d719e74182921b39a903ab0873496654'
        or validation['sha'] != sha(manifest)
        or set(validation['report']) != set(map(pid, NAMES))
        or any(p['self']['properOrCoplanarIntersections'] for p in validation['report'].values())
    ):
        raise ValueError('This revision has no matching review')
    files = {}
    for c in json.loads(manifest)['chunks'][len(src.banks) :]:
        raw, packed = [Path(c[k]).name for k in ('url', 'gzip')]
        files[raw] = (out / raw).read_bytes()
        files[packed] = (out / packed).read_bytes()
        if sha(files[raw]) != c['sha256'] or gzip.decompress(files[packed]) != files[raw]:
            raise ValueError(raw)
    live = EYE / 'atlas.json'
    for name, data in files.items():
        atomic_bytes(EYE / 'geometry' / name, data)
    if sha(live.read_bytes()) != src.digest:
        raise ValueError('The installed eye has changed')
    atomic_bytes(live, manifest, overwrite=True)
    print('Installed local eye', sha(live.read_bytes()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('step', choices=['posterior', 'anterior', 'stage', 'install-reviewed'])
    parser.add_argument('work', type=Path)
    args = parser.parse_args()
    work = args.work
    work.mkdir(parents=True, exist_ok=True)
    source = work / 'eye-input.json'
    if not source.exists() and args.step == 'posterior':
        source.write_bytes((EYE / 'atlas.json').read_bytes())
    src = Source(source)
    if args.step == 'posterior':
        posterior(src, work / 'posterior')
        vitreous(src, work / 'stroma')
        for k in ('posterior/retina', 'posterior/choroid', 'stroma'):
            assert check_host(src, work / k)
    elif args.step == 'anterior':
        ciliary(src, work / 'ciliary')
        assert check_host(src, work / 'ciliary')
        sutures(src, work / 'radii')
        check_host(src, work / 'radii')  # Only guide/guide intersections allowed in stage().
    elif args.step == 'stage':
        stage(src, work)
    else:
        install_reviewed(src, work)


if __name__ == '__main__':
    main()

"""Check the delivered TA98 skull banks, independently of viewer filters.

Run from the project root with the geometry environment (libigl and CGAL).
No tolerance welds, hole filling, repairs or modifications to the files.
"""
import gzip
import hashlib
import json
from pathlib import Path

import igl
import igl.copyleft.cgal as cgal
import numpy as np


def read_mesh(atlas, parts, banks=None):
    if banks is None:
        banks = {}
    vertices, faces, normals = [], [], []
    for part in parts:
        chunk = atlas['chunks'][part['chunk']]
        if chunk['gzip'] not in banks:
            packed = Path('public' + chunk['gzip']).read_bytes()
            data = gzip.decompress(packed)
            assert len(packed) == chunk['gzipBytes'] and len(data) == chunk['bytes']
            assert hashlib.sha256(data).hexdigest() == chunk['sha256']
            banks[chunk['gzip']] = data
        data = banks[chunk['gzip']]
        count = part['vertexCount']
        assert not part.get('geometryInstance')
        xyz = np.frombuffer(data, '<f4', count * 3, part['positions']).reshape(-1, 3)
        pos = xyz.astype(float) * part.get('geometryScale', 1)
        pos += np.asarray(part.get('geometryOrigin', 0)) + part.get('sourceOffset', 0)
        indices = np.frombuffer(data, '<u4', part['indexCount'], part['indices'])
        assert np.isfinite(pos).all() and indices.max() < count
        faces.append(indices.astype(np.int64).reshape(-1, 3) + sum(map(len, vertices)))
        vertices.append(pos)
        normals.append(np.frombuffer(data, '<i2', count * 3, part['normals']).reshape(-1, 3))
    return np.vstack(vertices), np.vstack(faces), np.vstack(normals)


def verify_rim(atlas, ethmoid, v, f, edges):
    # An open seam is valid only if every directed edge has one reverse
    # edge on a neighbouring bone, with bit-identical coordinates.
    peers = [p for p in atlas['parts'] if p != ethmoid and not p.get('suppressed')
             and p['system'] == 'skeletal' and p['id'].startswith(('BONE:', 'BDX:skull:'))
             and np.all(p['bounds'][0] <= v.max(0)) and np.all(p['bounds'][1] >= v.min(0))]
    xyz, tris, _ = read_mesh(atlas, peers)
    a, b, c = xyz[tris].transpose(1, 0, 2)
    keep = np.any(np.cross(b - a, c - a) != 0, axis=1)
    keep &= ((xyz[tris].min(1) <= v.max(0)) & (xyz[tris].max(1) >= v.min(0))).all(1)
    points, index = np.unique(np.vstack([v, xyz]), axis=0, return_inverse=True)
    faces = index[np.vstack([f, tris[keep] + len(v)])]
    from collections import Counter
    directed = Counter(map(tuple, np.vstack([faces[:, [i, (i+1)%3]] for i in range(3)])))
    for i, j in index[edges]:
        assert directed[i, j] == directed[j, i] == 1
    contacts = cgal.remesh_self_intersections(points, faces, True)[2]
    assert not (contacts < len(f)).any(), 'Ethmoid crosses a cranial neighbour'


def verify(atlas, prefix, materials, triangles, genus=None, *, patch=None):
    parts = [p for p in atlas['parts'] if p['id'].startswith(prefix)]
    assert len(parts) == materials
    xyz, faces, normals = read_mesh(atlas, parts)
    assert len(faces) == triangles
    # Keep material/UV splits in the files. Only join identical coordinates
    # for topology, removing vertices left unused by deleted faces.
    used, indices = np.unique(faces.ravel(), return_inverse=True)
    v, first, remap = np.unique(xyz[used], axis=0, return_index=True, return_inverse=True)
    f = remap[indices].reshape(-1, 3)
    if atlas['sex'] == 'male' or parts[0]['system'] == 'muscular' or 'mandible' in parts[0]['id']:
        assert np.array_equal(normals[used], normals[used[first[remap]]])
        if parts[0]['system'] == 'muscular':
            assert np.all(np.abs(np.linalg.norm(normals[used].astype(float), axis=1) - 32767) < 3)
    assert len(np.unique(np.sort(f, axis=1), axis=0)) == triangles
    a, b, c = v[f].transpose(1, 0, 2)
    assert np.any(np.cross(b - a, c - a) != 0, axis=1).all()
    edges = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    # A repeated directed edge implies a winding error or excess incidence.
    assert len(np.unique(edges, axis=0)) == len(edges)
    undirected, counts = np.unique(np.sort(edges, axis=1), axis=0, return_counts=True)
    boundary = undirected[counts == 1]
    components = igl.facet_components(f)[0]
    bad_links = np.where(~igl.is_vertex_manifold(f).astype(bool).ravel())[0]
    intersections = cgal.remesh_self_intersections(v, f, True)[2]
    assert not len(intersections), (prefix, len(intersections))
    if patch:
        assert not len(bad_links)
        assert (components, len(boundary), len(v)-len(undirected)+len(f)) == patch
        if isinstance(prefix, tuple) and any('Extensor digitorum longus' in name for name in prefix):
            loops = igl.boundary_loop_all(f)
            assert sorted(map(len, loops)) == [12]*4
            assert np.all(v[boundary, 1] < .025)
        if 'ethmoid' in prefix:
            assert parts[0]['sectionSolid'] is False
            verify_rim(atlas, parts[0], v, f, edges)
        print(prefix, triangles, 'faces, open partition,', len(boundary), 'rim edges, no pinches')
    else:
        assert components == 1 and not len(boundary) and not len(bad_links)
        assert len(v) - len(undirected) + len(f) == 2 - 2 * genus
        volume = np.einsum('ij,ij->', a, np.cross(b, c)) / 6
        assert volume > 0
        if prefix == 'ZA:Ethmoid bone':
            verify_passages(v, f)
        if prefix in ('ZA:Mandible:', 'BONE:LOCAL_female_mandible_960:'):
            verify_mental_spines(v, f, atlas['sex']=='male')
        print(prefix, triangles, 'faces, closed, genus', genus, round(volume * 1e6, 3), 'mL')


def verify_local_contacts(atlas, part_id, part, patch, v, f, w, g, kept):
    """Cortical refinements retain the source triangle of every child."""
    parents = np.asarray(patch.get('reliefParents', []), dtype=int)
    if parents.size:
        assert set(parents) <= set(patch['remove'])
        assert np.array_equal(g[-len(parents):], patch['add'][-len(parents):])
        old = np.unique(parents)
        descendants = g[-len(parents):]
        # Adjacent unsplit faces may also touch a moved original vertex.
        incident = np.isin(f[kept], np.unique(f[old])).any(1)
        active = incident & (v[f[kept]] != w[g[:len(kept)]]).any((1, 2))
        new = np.vstack([descendants, g[:len(kept)][active]])
        parents = np.r_[parents, kept[active]]
        assembly = 'ZA:Mandible:' if atlas['sex']=='male' else 'BONE:LOCAL_female_mandible_960:'
        # The three sites on the male jaw can be more than 60 mm apart.
        # Separate them to bound the neighbouring triangles tested.
        x = v[f[parents], 0].mean(1)
        groups = np.where(abs(x)>.021, np.sign(x), 0)
    else:
        assert not patch['add'] and not patch['remove']
        assert np.array_equal(f, g)
        parents = np.flatnonzero((v[f] != w[g]).any((1, 2)))
        new, assembly = g[parents], None
        groups = np.zeros(len(parents))
    assert len(parents)
    old_n = igl.per_face_normals(v, f[parents], np.zeros(3))
    new_n = igl.per_face_normals(w, new, np.zeros(3))
    assert np.min((old_n*new_n).sum(1)) > .55, part_id
    for group in np.unique(groups):
        mask = groups == group
        old = np.unique(parents[mask])
        check_neighbours(atlas, part, v, f[old], w, new[mask], old, parents[mask], assembly)


def muscle_surface(part, spec):
    # Intermediate muscle banks are independent baselines for subsequent edits.
    data = gzip.decompress((Path('geometry/ta98-muscles') / (spec['sha256'] + '.bin.gz')).read_bytes())
    assert hashlib.sha256(data).hexdigest() == spec['sha256']
    n, count = spec['vertices'], spec['triangles']
    prior = np.frombuffer(data, '<f4', n * 3).reshape(-1, 3).astype(float)
    prior += np.asarray(part.get('geometryOrigin', 0)) + part.get('sourceOffset', 0)
    faces = np.frombuffer(data, '<u4', count * 3, 18 * n).reshape(-1, 3).astype(np.int64)
    return prior, faces


def previous_surface(part, patch, w, g):
    prior, faces = muscle_surface(part, patch['previous'])
    count = len(faces)
    if 'subdivisions' not in patch:
        return prior, faces, None
    sizes = np.ones(count, dtype=int)
    for index, size in patch['subdivisions']:
        assert 2 <= size <= 4
        sizes[index] = size
    parents = np.repeat(np.arange(count), sizes)
    assert len(parents) == len(g)
    # Compare separation at corresponding locations to avoid weighting a
    # newly subdivided thin region more heavily than in the previous mesh.
    nf = patch['sheetFaces']
    old_nf = parents[nf - 1] + 1
    assert sizes[:old_nf].sum() == nf
    def separation(x, t, deep_faces):
        m = len(x) // 2
        assert np.max(t[:deep_faces]) < m
        return np.sqrt(igl.point_mesh_squared_distance(x[m:m+len(prior)//2], x, t[:deep_faces])[0]) * 1000
    before = separation(prior, faces, old_nf)
    after = separation(w, g, nf)
    assert np.median(after) > np.median(before)
    assert np.quantile(after, .01) > np.quantile(before, .01)
    print(part['id'], 'separation mm, minimum / p01 / median at original samples',
          np.quantile(before, [0, .01, .5]), 'to', np.quantile(after, [0, .01, .5]))
    return prior, faces, parents


def verify_attachment(atlas, part, w, g):
    """Check the actual landmark surfaces, including all humeral partitions."""
    left = ':l_' in part['id'] or '-left_' in part['id']
    side = 'left' if left else 'right'
    if 'latissimus' in part['id']:
        stem = 'BONE:LOCAL_female_' + ('l_humerus_957:' if left else 'r_humerus_952:')
        targets = [(stem, True), (stem + 'A02.4.04.007', False),
                   (side + '_anterior_circumflex_humeral_artery_ID', False),
                   (side + '_posterior_circumflex_humeral_artery_ID', False),
                   (side + '_axillary_artery_ID', False),
                   (side + '_posterior_circumflex_humeral_vein_ID', False),
                   (side + '_basilic_vein_ID', False),
                   (side + '_brachial_veins_ID', False),
                   (side + '_circumflex_scapular_artery_ID', False),
                   (side + '_circumflex_scapular_vein_ID', False),
                   (side + '_subscapular_vein_ID', False)]
    else:
        targets = [('LOCAL:female:thyroid_cartilage:', False),
                   ('LOCAL:female:cricoid_cartilage:', True),
                   ('GAP:thyroid_gland:lobe:' + side, False),
                   ('LOCAL:female:fan_ligament:', False)]
    for target, closed in targets:
        parts = [p for p in atlas['parts'] if target in p['id'] and not p.get('suppressed')]
        assert parts, target
        u, t, _ = read_mesh(atlas, parts)
        assert not len(cgal.intersect_other(w, g, u, t, True)[0]), (part['id'], target)
        if target.endswith(('artery_ID', 'vein_ID', 'veins_ID')):
            # The branches are open, so test containment in the closed muscle only.
            assert np.max(np.abs(igl.winding_number(w, g, u))) < .01, target
        if closed:
            # Continuous disjoint connected surfaces cannot switch sides.
            assert np.max(np.abs(igl.winding_number(u, t, w[::32]))) < .01, target
            assert np.max(np.abs(igl.winding_number(w, g, u[::32]))) < .01, target
        if 'cartilage' in target or 'humerus' in target:
            mm = np.sqrt(igl.point_mesh_squared_distance(w, u, t)[0]) * 1000
            assert 0 < mm.min() < .1 and np.count_nonzero(mm < .15) >= 2, (target, mm.min())
            print(side, target, 'nearest vertex mm', mm.min(), 'samples within 0.15 mm', sum(mm < .15))


def verify_replacement_contacts(atlas, part, v, f, w, g, patch):
    """Retriangulated surfaces must not cut any previously clear opposing face."""
    v *= part.get('geometryScale', 1)
    v += np.asarray(part.get('geometryOrigin', 0)) + part.get('sourceOffset', 0)
    assert np.allclose(part['bounds'], [w.min(0), w.max(0)], atol=1e-10, rtol=0)
    lo, hi = np.minimum(v.min(0), w.min(0)), np.maximum(v.max(0), w.max(0))
    fitted = 'preAttachment' in patch
    lower = patch.get('lowerCricopharyngeus', False)
    middle = patch.get('middleConstrictor', False)
    sheet = patch.get('posteriorSheet', False)
    if 'beforeContour' in patch and not sheet:
        contour, contour_faces = muscle_surface(part, patch['beforeContour'])
        offset, _, _ = igl.point_mesh_squared_distance(w[g].mean(1), contour, contour_faces)
        if fitted:
            assert offset.max() < .00225 ** 2
            wall = w[g[offset > 1e-14]]
            center = wall.mean(1)
            samples = np.vstack([center, *(.6 * p + .4 * center for p in wall.transpose(1, 0, 2))])
            assert np.min(igl.winding_number(contour, contour_faces, samples)) > .99
    if sheet:
        assert part['sectionSolid'] is False
        assert 'thoracolumbar' in part['id']
        components, labels = igl.facet_components(g)
        assert components == (2 if atlas['sex'] == 'female' else 1)
        if components > 1:
            # The thoracic reconstruction must preserve the lumbar patch exactly.
            old, faces = muscle_surface(part, patch['beforeContour'])
            nf = 16456 if '_left_' in part['id'] else 16719
            nv = faces[:nf].max() + 1
            assert np.array_equal(g[:nf], faces[:nf])
            assert np.array_equal(w[:nv], old[:nv])
            assert np.all(labels[nf:] != labels[0]) and g[nf:].min() >= nv
            assert w[nv:, 1].min() < 1.16 and w[nv:, 1].max() > 1.455
        latissimi = [p for p in atlas['parts'] if p['id'].startswith(
            ('O3M:Latissimus dorsi.', 'LOCAL:female:l_latissimus_dorsi:', 'LOCAL:female:r_latissimus_dorsi:'))]
        assert len(latissimi) == 2
        for muscle in latissimi:
            u, t, _ = read_mesh(atlas, [muscle])
            assert np.max(np.abs(igl.winding_number(u, t, w))) < .01
    elif middle:
        if atlas['sex'] == 'male':
            for code in ('003', '004'):
                name = 'TA98HYOID:A02.1.16.' + code + ':' + part['id'][-1]
                horn = next(p for p in atlas['parts'] if p['id'] == name)
                u, t, _ = read_mesh(atlas, [horn])
                mm = 1000 * np.sqrt(igl.point_mesh_squared_distance(w, u, t)[0])
                assert .01 < mm.min() < .05 and sum(mm < .15) >= 70, name
        target = part['id'].replace('Middle pharyngeal', 'Inferior pharyngeal').replace(
            'middle_pharyngeal', 'inferior_pharyngeal')
        assert target != part['id']
        opposite = next(p for p in atlas['parts'] if p['id'] == target)
        u, t, _ = read_mesh(atlas, [opposite])
        mm = 1000 * np.sqrt(igl.point_mesh_squared_distance(w, u, t)[0])
        assert 0 < mm.min() < .1
        assert np.max(np.abs(igl.winding_number(u, t, w))) < .01
        assert np.max(np.abs(igl.winding_number(w, g, u))) < .01
    elif lower:
        assert 'lower_part_of_cricopharyngeus' in part['id']
        target = part['id'].replace('lower_part_of_cricopharyngeus', 'inferior_pharyngeal_constrictor')
        u, t, _ = read_mesh(atlas, [next(p for p in atlas['parts'] if p['id'] == target)])
        mm = np.sqrt(igl.point_mesh_squared_distance(w, u, t)[0]) * 1000
        assert 0 < mm.min() < .1 and sum(mm < .15) >= 2
        sign = 1 if '-left_' in part['id'] else -1
        assert .000024 < min(sign * w[:, 0]) < .000026
        assert np.max(np.abs(igl.winding_number(u, t, w))) < .01
        assert np.max(np.abs(igl.winding_number(w, g, u))) < .01
        print(part['id'], 'nearest inferior constrictor sample mm', mm.min())
    elif fitted:
        verify_attachment(atlas, part, w, g)
        base, triangles = muscle_surface(part, patch['preAttachment'])
        prior, faces, parents = previous_surface(part, patch, base, triangles)
        # A rim cut can split a contacting face. Require the same opposing
        # triangle and the same parent at both intermediate stages.
        rim = w
        if 'beforeWallFit' in patch:
            rim, saved = muscle_surface(part, patch['beforeWallFit'])
            assert np.array_equal(saved, g)
            assert np.max(np.linalg.norm(rim - w, axis=1)) < .001
            old_n = igl.per_face_normals(rim, g, np.zeros(3))
            new_n = igl.per_face_normals(w, g, np.zeros(3))
            assert np.min((old_n * new_n).sum(1)) > .49
            assert np.min(igl.doublearea(w, g) / igl.doublearea(rim, g)) > .45
        rim_faces = g
        if 'beforeVessels' in patch:
            rim, rim_faces = muscle_surface(part, patch['beforeVessels'])
            delta, parent, _ = igl.point_mesh_squared_distance(w[g].mean(1), rim, rim_faces)
            # Only remove tissue. Sample the entire new wall and check the
            # unchanged parent faces separately from the inward-facing cuts.
            wall = w[g[delta > 1e-14]]
            center = wall.mean(1)
            samples = np.vstack([center, *(.6 * p + .4 * center for p in wall.transpose(1, 0, 2))])
            assert np.min(igl.winding_number(rim, rim_faces, samples)) > .99
            assert np.max(delta) < .0025 ** 2
            if 'beforeVeins' in patch:
                artery_fit, artery_faces = muscle_surface(part, patch['beforeVeins'])
                spacing, _, _ = igl.point_mesh_squared_distance(
                    contour[contour_faces].mean(1), artery_fit, artery_faces)
                assert np.max(spacing) < .0005 ** 2
                cuts = contour[contour_faces[spacing > 1e-14]].mean(1)
                assert np.min(igl.winding_number(artery_fit, artery_faces, cuts)) > .99
        distance, source, _ = igl.point_mesh_squared_distance(rim[rim_faces].mean(1), base, triangles)
    else:
        prior, faces, parents = previous_surface(part, patch, w, g)
    # Read each candidate bank once, even for a muscle spanning the whole back.
    banks = {}
    tested = total = 0
    replacements = json.loads(Path('geometry/ta98-skull-repairs.json').read_bytes())[atlas['sex']]
    for other in sorted(atlas['parts'], key=lambda p: p['chunk']):
        if (other == part or other.get('suppressed') or other.get('referenceOnly')
                or other['id'].startswith(('DMTM:', 'DMTA:'))):
            continue
        if np.any(other['bounds'][0] > hi) or np.any(other['bounds'][1] < lo):
            continue
        if atlas['chunks'][other['chunk']]['gzip'] not in banks:
            banks.clear()
        u, t, _ = read_mesh(atlas, [other], banks)
        nearby = t[((u[t].min(1) <= hi) & (u[t].max(1) >= lo)).all(1)]
        a, b, c = u[nearby].transpose(1, 0, 2)
        nearby = nearby[np.any(np.cross(b-a, c-a) != 0, axis=1)]
        if not len(nearby):
            continue
        tested += 1
        total += len(nearby)
        if middle and atlas['sex'] == 'male' and other['id'].endswith(
                ('suprahyoid_artery_ID', 'vena_comitans_of_hypoglossal_nerve_ID')):
            assert np.max(np.abs(igl.winding_number(w, g, u))) < .01
        if middle and other['id'].endswith(('lingual_artery_ID', 'dorsal_lingual_vein_ID')):
            assert np.max(np.abs(igl.winding_number(w, g, u))) < .01
        pairs = cgal.intersect_other(w, g, u, nearby, True)[0]
        new = set(pairs[:, 1])
        if not new:
            continue
        assert not lower, (part['id'], other['id'])
        if sheet:
            raise AssertionError((part['id'], other['id'], len(pairs)))
        if 'beforeContour' in patch:
            baseline = cgal.intersect_other(contour, contour_faces, u, nearby, True)[0]
            assert new <= set(baseline[:, 1]), (part['id'], other['id'])
        if middle:
            name = other['id'].lower().replace(' ', '_')
            if atlas['sex'] == 'male':
                assert not any(key in name for key in (
                    'ta98hyoid:', 'suprahyoid_artery_id', 'vena_comitans_of_hypoglossal_nerve_id',
                    'stylohyoid_muscle', 'stylohyoid_ligament', 'hyoglossus_muscle',
                    'posterior_belly_of_digastric', 'intermediate_tendon_of_digastric')), name
            assert not any(key in name for key in (
                'middle_pharyngeal_constrictor', 'inferior_pharyngeal_constrictor',
                'lingual_artery_id', 'dorsal_lingual_vein_id', 'oesophwall:')), name
            assert 'replacement' not in replacements.get(other['id'], {}), name
            original = cgal.intersect_other(v, f, u, nearby, True)[0]
            assert new <= set(original[:, 1]), (part['id'], name)
            continue
        if 'beforeVessels' in patch:
            # Re-establish correspondence through the vessel fit before
            # testing the earlier humeral and sheet subdivision stages.
            if 'beforeVeins' in patch:
                after_arteries = cgal.intersect_other(artery_fit, artery_faces, u, nearby, True)[0]
                assert new <= set(after_arteries[:, 1]), other['id']
            retained = pairs[delta[pairs[:, 0]] <= 1e-14]
            retained[:, 0] = parent[retained[:, 0]]
            pairs = cgal.intersect_other(rim, rim_faces, u, nearby, True)[0]
            assert new <= set(pairs[:, 1]), other['id']
            assert set(map(tuple, retained)) <= set(map(tuple, pairs)), other['id']
            # Check every earlier rim contact, including those since removed.
            new = set(pairs[:, 1])
        if 'inferior_pharyngeal_constrictor' in part['id']:
            assert not other['id'].startswith('OESOPHWALL:'), other['id']
        if 'beforeWallFit' in patch:
            original = cgal.intersect_other(rim, g, u, nearby, True)[0]
            assert set(map(tuple, pairs)) <= set(map(tuple, original)), other['id']
        previous = cgal.intersect_other(prior, faces, u, nearby, True)[0]
        assert new <= set(previous[:, 1]), (part['id'], other['id'])
        if parents is not None:
            ids = pairs[:, 0]
            if fitted:
                assert np.max(distance[ids]) < 1e-14, (part['id'], other['id'])
                ids = source[ids]
                before = cgal.intersect_other(base, triangles, u, nearby, True)[0]
                assert set(zip(ids, pairs[:, 1])) <= set(map(tuple, before)), other['id']
            assert set(zip(parents[ids], pairs[:, 1])) <= set(map(tuple, previous)), other['id']
        else:
            assert 'palmar_aponeurosis' not in other['id']
            assert len(pairs) <= len(previous), (part['id'], other['id'])
        assert 'replacement' not in replacements.get(other['id'], {}), (part['id'], other['id'])
        old = set(cgal.intersect_other(v, f, u, nearby, True)[0][:, 1])
        assert new <= old, (part['id'], other['id'], new-old)
    assert tested
    print(part['id'], tested, 'neighbours,', total, 'faces, no new opposing faces crossed')


def verify_paired_back(atlas, stem):
    """The fitted patches must not extend the existing inter-side overlap."""
    edits = json.loads(Path('geometry/ta98-skull-repairs.json').read_bytes())['male']
    sides = []
    for side in 'lr':
        part = next(p for p in atlas['parts'] if p['id'] == stem + side)
        patch = edits[part['id']]
        w, g, _ = read_mesh(atlas, [part])
        v, f = original_surface(atlas, part, patch)
        retained = np.delete(np.arange(len(f)), patch['remove'])
        parents = np.concatenate([retained, np.array(patch.get('repairParents', []), dtype=int)])
        assert len(g) == len(parents)
        sides.append((v, f, w, g, parents))
    (v, f, w, g, left), (u, t, z, h, right) = sides
    prior = set(map(tuple, cgal.intersect_other(v, f, u, t, True)[0]))
    i, j = cgal.intersect_other(w, g, z, h, True)[0].T
    assert set(zip(left[i], right[j])) <= prior
    print(stem, len(prior), 'original inter-side pairs,', len(i), 'remaining')


def original_surface(atlas, part, patch):
    import re
    part_id = part['id']
    chunk = atlas['chunks'][part['chunk']]
    source = re.sub(r'[0-9a-f]+(?=\.bin\.gz$)', lambda m: patch['bank'][:len(m[0])], chunk['gzip'])
    raw = gzip.decompress(Path('public' + source).read_bytes())
    assert hashlib.sha256(raw).hexdigest() == patch['bank']
    offsets = atlas['skullSurfaceRepairs']['records'][part_id]['sourceOffsets']
    v = np.frombuffer(raw, '<f4', 3*patch['vertices'], offsets['positions']).reshape(-1, 3).astype(float)
    f = np.frombuffer(raw, '<u4', 3*patch['triangles'], offsets['indices']).reshape(-1, 3).astype(np.int64)
    return v, f


def verify_contacts(atlas, part_id):
    """Compare descendant triangles to their source faces, on both sides of the interface."""
    part = next(p for p in atlas['parts'] if p['id'] == part_id)
    patch = json.loads(Path('geometry/ta98-skull-repairs.json').read_bytes())[atlas['sex']][part_id]
    v, f = original_surface(atlas, part, patch)
    w, g, _ = read_mesh(atlas, [part])
    if 'replacement' in patch:
        return verify_replacement_contacts(atlas, part, v, f, w, g, patch)
    # Local edits use source-bank coordinates. Compare in the same world
    # frame as read_mesh, including origin-relative hand meshes.
    v *= part.get('geometryScale', 1)
    v += np.asarray(part.get('geometryOrigin', 0)) + part.get('sourceOffset', 0)
    kept = np.delete(np.arange(len(f)), patch['remove'])
    if 'repairParents' in patch:
        # A local edge split and vertex movements can occur in one edit.
        parents = np.r_[kept, patch['repairParents']]
        assert set(patch['repairParents']) == set(patch['remove'])
        changed = (v[f[parents]] != w[g]).any((1, 2))
        old = np.unique(parents[changed])
        return check_neighbours(atlas, part, v, f[old], w, g[changed], old, parents[changed])
    if 'reliefParents' in patch or part_id.startswith((
            'ZA:Piriformis fascia.', 'BDF:female:human_20_female_muscular_system-third_palmar_interosseous',
            'O3M:Latissimus dorsi.', 'LOCAL:female:l_scalene_anterior:', 'LOCAL:female:r_scalene_anterior:',
            'O3M:Flexor digitorum superficialis humero-ulnar head.',
            'ZA:Thyrohyoid muscle.', 'ZA:Inferior pharyngeal constrictor.', 'ZSPLIT:serratus_posterior_superior:')):
        return verify_local_contacts(atlas, part_id, part, patch, v, f, w, g, kept)
    if atlas['sex'] == 'male':
        # A shared branch replaces several overlapping sheets, so the
        # old and new faces have no one-to-one correspondence. Compare
        # the opposing tissue triangles over every changed position.
        if part_id.startswith('ZA:Tendon of'):
            old_ends = [v[loop] for loop in igl.boundary_loop_all(f) if v[loop, 1].mean() < .025]
            new_ends = [w[loop] for loop in igl.boundary_loop_all(g) if w[loop, 1].mean() < .025]
            assert len(old_ends) == len(new_ends) == 4
            assert sorted(map(tuple, np.vstack(old_ends))) == sorted(map(tuple, np.vstack(new_ends)))
        changed = (v[f[kept]] != w[g[:len(kept)]]).any((1, 2))
        old = np.r_[kept[changed], patch['remove']]
        new = np.r_[np.flatnonzero(changed), np.arange(len(kept), len(g))]
        return check_neighbours(atlas, part, v, f[old], w, g[new],
                                np.zeros(len(old), int), np.zeros(len(new), int))
    parents = np.array(patch['parents'])
    assert len(g) == len(kept) + len(parents) and set(parents) == set(patch['remove'])
    assert np.array_equal(v[f[kept]], w[g[:len(kept)]])
    g = g[len(kept):]
    old_normals = igl.per_face_normals(v, f[parents], np.zeros(3))
    new_normals = igl.per_face_normals(w, g, np.zeros(3))
    assert (old_normals * new_normals).sum(1).min() > .6
    source_faces = np.unique(parents)
    check_neighbours(atlas, part, v, f[source_faces], w, g, source_faces, parents)


def check_neighbours(atlas, part, v, f, w, g, old_ids, new_ids, assembly=None):
    part_id = part['id']
    region = np.vstack([v[f], w[g]])
    lo, hi = region.min((0, 1)), region.max((0, 1))

    def contacts(x, faces, ids):
        xyz = np.vstack([x, u])
        indices = np.vstack([faces, nearby + len(x)])
        pairs = cgal.remesh_self_intersections(xyz, indices, True)[2]
        return {(ids[i], j-len(faces)) for i, j in np.sort(pairs, axis=1) if i < len(faces) <= j}

    tested = 0
    banks = {}
    for other in sorted(atlas['parts'], key=lambda p: p['chunk']):
        # Coincident material seams are tested as one welded surface by verify().
        if assembly and other['id'].startswith(assembly):
            continue
        if (other == part or other.get('suppressed') or other.get('referenceOnly')
                or other['id'].startswith(('DMTM:', 'DMTA:'))):
            continue
        if part_id.startswith('ZA:Tendon of') and other['id'] == 'ZA:Extensor digitorum longus.' + part_id[-1] + ':Tendon':
            # This rim is now a shared interface checked on the welded assembly.
            continue
        if np.any(other['bounds'][0] > hi) or np.any(other['bounds'][1] < lo):
            continue
        if atlas['chunks'][other['chunk']]['gzip'] not in banks:
            banks.clear()
        u, t, _ = read_mesh(atlas, [other], banks)
        nearby = t[((u[t].min(1) <= hi) & (u[t].max(1) >= lo)).all(1)]
        if not len(nearby):
            continue
        tested += 1
        old = contacts(v, f, old_ids)
        new = contacts(w, g, new_ids)
        if part_id.endswith('_suprahyoid_artery_ID'):
            if other['id'].endswith('_lingual_artery_ID'):
                assert new == old, (part_id, other['id'])
            else:
                assert not new, (part_id, other['id'])
        assert new <= old, (part_id, other['id'], new-old)
    assert tested > 0
    print(part_id, tested, 'neighbours, no new source-face crossings')


def verify_suprahyoid(atlas):
    names = tuple('BDM:male:human_20_male_cardiovascular_system-' + side + '_suprahyoid_artery_ID'
                  for side in ('left', 'right'))
    verify(atlas, names, 2, 912, patch=(1, 12, 0))
    patches = json.loads(Path('geometry/ta98-skull-repairs.json').read_bytes())['male']
    branches = [next(p for p in atlas['parts'] if p['id'] == name) for name in names]
    xyz, faces, _ = read_mesh(atlas, branches)
    points, inverse = np.unique(xyz, axis=0, return_inverse=True)
    joined = inverse[faces]
    assert len(points) == 462
    assert sorted(map(len, igl.boundary_loop_all(joined))) == [6, 6]
    hyoid = [p for p in atlas['parts'] if p['id'].startswith('TA98HYOID:')]
    u, t, _ = read_mesh(atlas, hyoid)
    assert not len(cgal.intersect_other(points, joined, u, t, True)[0])
    assert np.max(np.abs(igl.winding_number(u, t, points))) < .01
    for part in branches:
        patch = patches[part['id']]
        assert part['sectionSolid'] is False and patch['suprahyoidBranch']
        v, f = original_surface(atlas, part, patch)
        v += patch['sourceOrigin']
        w, g, _ = read_mesh(atlas, [part])
        assert np.array_equal(f, g)
        assert np.allclose(part['bounds'], [w.min(0), w.max(0)], atol=1e-10, rtol=0)
        assert np.linalg.norm(w-v, axis=1).max() < .0027
        ratio = igl.doublearea(w, g) / igl.doublearea(v, f)
        assert ratio.min() > .5 and ratio.max() < 1.45
        before = igl.per_face_normals(v, f, np.zeros(3))
        after = igl.per_face_normals(w, g, np.zeros(3))
        assert np.min((before * after).sum(1)) > .6
        outer, inner = sorted(igl.boundary_loop_all(g), key=lambda loop: w[loop, 2].mean())
        assert np.max(np.abs(w[outer] - v[outer])) < 2e-9
        assert np.max(np.abs(w[inner, 0])) < .001
        ids = np.arange(len(f))
        check_neighbours(atlas, part, v, f, w, g, ids, ids, names)


def verify_female_muscles(atlas):
    for part, count in {
        'BDF:female:human_20_female_muscular_system-third_palmar_interosseous_muscle_of_left_hand_ID': 324,
        'BDF:female:human_20_female_muscular_system-third_palmar_interosseous_muscle_of_right_hand_ID': 324,
        'BDF:female:human_20_female_muscular_system-left_lower_part_of_cricopharyngeus_ID': 1436,
        'BDF:female:human_20_female_muscular_system-right_lower_part_of_cricopharyngeus_ID': 1436,
        'LOCAL:female:l_scalene_anterior:286': 664, 'LOCAL:female:r_scalene_anterior:267': 664,
        'BDF:female:human_20_female_muscular_system-left_inferior_pharyngeal_constrictor_ID': 5564,
        'BDF:female:human_20_female_muscular_system-right_inferior_pharyngeal_constrictor_ID': 4792,
        'LOCAL:female:l_latissimus_dorsi:216': 20910, 'LOCAL:female:r_latissimus_dorsi:212': 21454,
        'BDF:female:human_20_female_muscular_system-left_middle_pharyngeal_constrictor_ID': 7168,
        'BDF:female:human_20_female_muscular_system-right_middle_pharyngeal_constrictor_ID': 5090,
        'LOCAL:female:l_palmaris_longus:563': 252, 'LOCAL:female:r_palmaris_longus:545': 232,
    }.items():
        verify(atlas, part, 1, count, 0)
        verify_contacts(atlas, part)
    # Independent records, including a right auricularis without a
    # side prefix in the original catalogue. Exact IDs prevent aliases.
    for part, count in {
        'l_trochlea:615': 188, 'r_trochlea:582': 188,
        'l_extensor_digitorum_longus:425': 830, 'r_extensor_digitorum_longus:390': 830,
        'l_splenius_cervicis:289': 458, 'r_splenius_cervicis:270': 458,
        'l_splenius_capitis:301': 324, 'r_splenius_capitis:281': 324,
        'l_longissimus_capitis:295': 1076, 'r_longissimus_capitis:276': 1076,
        'l_rectus_capitis_posterior_minor:246': 44,
        'l_bicipital_aponeurosis:501': 260, 'r_bicipital_aponeurosis:471': 260,
        'l_auricularis_superior:620': 62, 'auricularis_superior:587': 64,
        'l_depressor_supercilii:625': 96, 'r_depressor_supercilii:592': 96,
    }.items():
        verify(atlas, 'LOCAL:female:' + part, 1, count, 0)
        if 'extensor_digitorum_longus' in part:
            verify_contacts(atlas, 'LOCAL:female:' + part)


def verify_mental_spines(v, f, male):
    # At both attachment heights, each paired crest must project
    # posteriorly beyond the midline and the lateral cortical surface.
    mm = 1000 * v - ([0, 1600, 0] if male else [.32, 1520, 0])
    def depth(x, y):
        ray = igl.ray_mesh_intersect(np.array([x, y, 65.]), np.array([0.,0.,1.]), mm, f)
        assert ray
        return ray[0][1]
    if not male:
        # Compare local extrema in each section. The female tips are
        # shallower and offset relative to the native symphyseal plane.
        for y in [19.78, 22.42]:
            for sign in (-1, 1):
                tip = min(depth(sign*x, y) for x in np.arange(.8, 2.65, .1))
                assert tip+.25 < depth(0., y) and tip < depth(sign*3., y)
        return
    for x, y, relief in [(1.88, 13.58, 1.1), (1.35, 11.63, .38)]:
        for sign in [-1, 1]:
            assert depth(x*sign, y)+relief < depth(0., y)
            assert depth(x*sign, y) < depth((x+1.15)*sign, y)


def verify_passages(v, f):
    # The Euler characteristic alone cannot establish where the tunnels
    # are, or whether the paths between the two plates remain usable.
    from ta98_skull_regions import cribriform_passages
    # libigl ray tests use an absolute determinant tolerance. Work in
    # millimetres so submillimetre rims cannot be skipped as parallel.
    v = v * 1000
    for x, z, radius in cribriform_passages():
        for phi in np.arange(16) * np.pi/8:
            start = np.array([x+.75*radius*np.cos(phi), 1711, z+.75*radius*np.sin(phi)])
            intersections = igl.ray_mesh_intersect(start, np.array([0., -1., 0.]), v, f)
            assert all(dist >= 7 for _, dist, *_ in intersections)
    # The semilunar interval must be clear between both curved surfaces.
    for sign in (-1,1):
        for z in (53.,54.,55.,56.):
            start = np.array([9.32*sign, 1687.8, z])
            for dy in (-1.,1.):
                ray = igl.ray_mesh_intersect(start, np.array([0.,dy,0.]), v, f)
                assert ray and .1 < ray[0][1] < 2, (sign,z,dy,ray[:1])


if __name__ == '__main__':
    for sex in ('male', 'female'):
        atlas = json.loads(Path(f'public/models/{sex}-ta98/atlas.json').read_bytes())
        assert atlas['skullSurfaceRepairs']['version'] == 1
        for side, count, edges, chi in [('left', 40078, 6290, -59), ('right', 34920, 4962, -49)]:
            if sex == 'male':
                name = 'ZA:Posterior layer of thoracolumbar fascia.' + side[0]
                verify(atlas, name, 1, 9061, patch=(1, 351, 1))
            else:
                name = f'BDF:female:human_20_female_fascia-posterior_layer_of_{side}_thoracolumbar_fascia_ID'
                verify(atlas, name, 1, count, patch=(2, edges, chi))
            verify_contacts(atlas, name)
        if sex == 'male':
            verify_suprahyoid(atlas)
            verify(atlas, 'ZA:Ethmoid bone', 1, 8772, 38)
            verify(atlas, 'ZA:Mandible:', 3, 21406, 6)
            verify_contacts(atlas, 'ZA:Mandible:Bone')
            for stem in ('O3M:Trapezius muscle.', 'O3M:Latissimus dorsi.'):
                verify_paired_back(atlas, stem)
            for side in 'lr':
                verify(atlas, 'ZA:Inferior pharyngeal constrictor.' + side, 1, 3696, 0)
                verify_contacts(atlas, 'ZA:Inferior pharyngeal constrictor.' + side)
                for head, count in [('ZA:Piriformis fascia.', 926),
                                    ('ZA:Middle pharyngeal constrictor.', 8520 if side == 'l' else 9878),
                                    ('O3M:Trapezius muscle.', 2450 if side == 'l' else 2460),
                                    ('O3M:Latissimus dorsi.', 2104),
                                    ('O3M:Flexor digitorum superficialis humero-ulnar head.', 3674),
                                    ('O3M:Abdominal head of pectoralis major muscle.', 698)]:
                    verify(atlas, head + side, 1, count, 0)
                    verify_contacts(atlas, head + side)
                verify(atlas, 'ZA:Thyrohyoid muscle.' + side, 1, 700, 0)
                verify_contacts(atlas, 'ZA:Thyrohyoid muscle.' + side)
                muscle = 'ZA:Extensor digitorum longus.' + side + ':'
                tendon = 'ZA:Tendon of extensor digitorum longus.' + side
                verify(atlas, (muscle, tendon), 3, 8374, patch=(1, 48, -2))
                verify_contacts(atlas, muscle + 'Extensor extremities')
                verify_contacts(atlas, tendon)
                verify(atlas, 'ZA:Superficial part of masseter.' + side, 2, 1396, 0)
                verify(atlas, 'ZA:Deep part of masseter.' + side, 2, 986, 0)
                verify(atlas, 'ZA:Inferior head of lateral pterygoid muscle.' + side, 1, 324, 0)
        else:
            verify_female_muscles(atlas)
            verify(atlas, 'BDX:skull:ethmoid_bone', 1, 10015, patch=(2,781,-11))
            verify(atlas, 'BDX:skull:lacrimal_bone:right', 1, 832, patch=(2,166,-1))
            verify(atlas, 'BONE:BDX_skull_frontal_bone:', 9, 9224, patch=(10,354,16))
            verify(atlas, 'BONE:BDX_skull_sphenoid_bone:', 5, 14123, patch=(1,679,-37))
            verify(atlas, 'BONE:LOCAL_female_mandible_960:', 10, 13836, 0)
            for code in ('002', '003', '005'):
                verify_contacts(atlas, 'BONE:LOCAL_female_mandible_960:A02.1.15.' + code)
            verify(atlas, 'ZSPLIT:serratus_posterior_superior:', 2, 572, 0)
            for side in ('left', 'right'):
                verify_contacts(atlas, 'ZSPLIT:serratus_posterior_superior:' + side)

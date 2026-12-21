"""Locate teaching markers on each body's own skull. No changes to anatomy."""
import gzip
import hashlib
import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree


def landmarks(sex):
    atlas = json.loads(Path(f'public/models/{sex}-ta98/atlas.json').read_text())
    banks = {}

    def cloud(male, female):
        points = []
        for p in atlas['parts']:
            if p.get('suppressed') or not p['id'].startswith(male if sex == 'male' else female):
                continue
            i = p['chunk']
            if i not in banks:
                meta = atlas['chunks'][i]
                banks[i] = gzip.decompress(Path('public' + meta['gzip']).read_bytes())
                assert hashlib.sha256(banks[i]).hexdigest() == meta['sha256']
            assert 'geometryInstance' not in p
            xyz = np.frombuffer(banks[i], '<f4', p['vertexCount']*3, p['positions']).reshape(-1, 3)
            idx = np.frombuffer(banks[i], '<u4', p['indexCount'], p['indices'])
            v = xyz[np.unique(idx)].astype(float) * p.get('geometryScale', 1)
            points.append(v + p.get('sourceOffset', 0) + np.array(p.get('geometryOrigin', 0)))
        return np.unique(np.vstack(points), axis=0)

    left = cloud('ZA:Parietal bone.l:', 'BONE:BDX_skull_parietal_bone_left:')
    right = cloud('ZA:Parietal bone.r:', 'BONE:BDX_skull_parietal_bone_right:')
    frontal = cloud('ZA:Frontal bone:', 'BONE:BDX_skull_frontal_bone:')
    occipital = cloud('ZA:Occipital bone:', 'BONE:BDX_skull_occipital_bone:')
    nasal_l = cloud('ZA:Nasal bone.l:', 'BDX:skull:nasal_bone:left')
    nasal_r = cloud('ZA:Nasal bone.r:', 'BDX:skull:nasal_bone:right')

    def junction(a, b, c, outward):
        # Restrict candidates to vertices within one millimetre of the
        # minimum worst distance to the other two bones. Prefer outer table.
        v = np.vstack((a, b, c))
        d = np.max([cKDTree(q).query(v)[0] for q in (a, b, c)], axis=0)
        nearby = v[d <= d.min() + .001]
        assert d.min() < .005
        return nearby[np.argmax(nearby @ outward)]

    vault = np.vstack((left, right))
    vault = vault[np.abs(vault[:, 0]) < .005]
    markers = {
        'A02.1.00.015': junction(nasal_l, nasal_r, frontal, [0, 0, 1]),
        'A02.1.00.016': junction(left, right, frontal, [0, 1, .5]),
        'A02.1.00.017': junction(left, right, occipital, [0, .5, -1]),
        'A02.1.00.033': vault[np.argmax(vault[:, 1])],
    }
    crests, ribs, scapula, clavicle = [], [], [], []
    for side, name in [('l', 'left'), ('r', 'right')]:
        def paired(bone, label):
            return cloud(f'ZA:{bone}.{side}:Bone', f'BONE:LOCAL_female_{side}_{label}_')
        crests.append(paired('Hip bone', 'os_coxa')[:, 1].max())
        cartilage = cloud(f'ZA:Costal cartilage of tenth rib.{side}',
                          f'BDF:female:human_20_female_connective_tissue-{name}_tenth_costal_cartilage_ID')
        ribs.append(cartilage[:, 1].min())
        blade = paired('Scapula', 'scapula')
        scapula.append(blade[blade[:, 1].argmin(), 0])
        collar = paired('Clavicle', 'clavicle')[:, 0]
        clavicle.append((collar.min()+collar.max())/2)
    return dict(subcostal=np.mean(ribs).round(6), supracristal=np.mean(crests).round(6),
                scapular=np.round(scapula, 6).tolist(), midclavicular=np.round(clavicle, 6).tolist(),
                source=atlas['delivery']['sourceAtlasSha256'],
                points={key: value.round(7).tolist() for key, value in markers.items()})


if __name__ == '__main__':
    print(json.dumps({s: landmarks(s) for s in ('male', 'female')}, indent=2))

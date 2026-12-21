"""Index native TA98 skull facets. Run with the geometry environment.

Regions are selections of the existing surface. Nested selections do not add
tissue. Dimensions below are mm in each package's own anatomical frame.
"""
import json
from pathlib import Path

import igl
import numpy as np
from scipy.spatial import cKDTree

from verify_ta98_skull import read_mesh
from ta98_skull_variants import variant


def runs(mask):
    bounds = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    bounds[1::2] -= bounds[::2]
    return bounds.tolist()


def sheets(faces):
    return igl.facet_components(faces)[1].ravel()


def boundary_method(code, number, male):
    # Describe how the selection was made, separately from the note
    # about anatomical limits. A closed partition does not prove a suture.
    if code == 'A02.1.07.':
        if male and number in (3, 13, 15, 16, 17, 18):
            return 'reconstruction'
        if number in (2, 4, 5, 6, 7, 11, 14):
            return 'section'
    else:
        if number in (6, 10, 11) or (male and number == 23):
            return 'reconstruction'
        if (male and number == 18) or (not male and number == 35):
            return 'source'
        if number in (8, 17, 25) or (male and number in (2, 3, 4, 5, 7, 16, 19, 20, 21, 22, 24, 28, 29, 30, 32, 34, 35, 36, 37)):
            return 'section'
        if number in (9, 10, 11, 12, 14, 15, 26, 27, 31, 33, 38):
            return 'attachment'
    return 'estimate'


def main_sheet(mask, faces, vertices, count=2):
    """Discard disconnected specks by area, independent of triangulation density."""
    ids = np.flatnonzero(mask)
    groups = sheets(faces[ids])
    areas = np.bincount(groups, weights=igl.doublearea(vertices, faces[ids]).ravel())
    out = np.zeros(len(mask), bool)
    out[ids[np.isin(groups, np.argsort(-areas)[:count])]] = True
    return out


class Bone:
    def __init__(self, atlas, kind, output, carriers=None):
        self.atlas = atlas
        self.male = atlas['sex'] == 'male'
        self.code = 'A02.1.' + kind + '.'
        ethmoid = kind == '07'
        prefix = (('ZA:Ethmoid bone' if ethmoid else 'ZA:Mandible:') if self.male else
                  ('BDX:skull:ethmoid_bone' if ethmoid else 'BONE:LOCAL_female_mandible_960:'))
        self.parts = carriers or [p for p in atlas['parts'] if p['id'].startswith(prefix)]
        self.output = output
        xyz, faces, _ = read_mesh(atlas, self.parts)
        self.origin = np.array([0 if self.male else .32, 1600 if self.male else (1510 if ethmoid else 1520), 0])
        self.v, ids = np.unique(xyz*1000 - self.origin, axis=0, return_inverse=True)
        self.f = ids[faces]
        self.mat = np.repeat(np.arange(len(self.parts)), [p['indexCount']//3 for p in self.parts])
        self.centres = self.v[self.f].mean(1)
        self.normal = igl.per_face_normals(self.v, self.f, np.zeros(3))
        self.side = np.sign(self.centres[:, 0])
        if carriers is None:
            self.add(1, np.ones(len(self.f), bool), 'Whole source bone. See individual landmarks for the limits of each selection.', whole=True)

    def add(self, number, mask, note, count=None, whole=False):
        if count:
            mask = main_sheet(mask, self.f, self.v, count)
        assert mask.any(), number
        if count == 2:
            assert len(set(self.side[mask])) == 2, number
        selection = {p['id']: runs(mask[self.mat == i]) for i, p in enumerate(self.parts)
                     if mask[self.mat == i].any()}
        for p in self.parts:
            if p['id'] in selection:
                self.output['carriers'][p['id']] = dict(vertices=p['vertexCount'], indices=p['indexCount'],
                    bank=self.atlas['chunks'][p['chunk']]['sha256'])
        ids = np.flatnonzero(mask)
        if count in (2, 4) or number in (3, 7, 18, 19, 30):
            ids = ids[self.side[ids] > 0]
        positions = self.centres[ids]
        centre = np.average(positions, axis=0, weights=igl.doublearea(self.v, self.f[ids]).ravel())
        anchor = ids[np.linalg.norm(positions-centre, axis=1).argmin()]
        self.output['regions'][self.code + str(number).zfill(3)] = dict(
            faces=selection, note=note, whole=whole,
            method='source' if whole else boundary_method(self.code, number, self.male), anchor=dict(
                partId=self.parts[self.mat[anchor]]['id'],
                point=((self.centres[anchor]+self.origin)*.001).round(9).tolist()))
        return mask

    def attachment(self, name, radius):
        if self.male:
            parts = [p for p in self.atlas['parts'] if p['id'] in ['ZA:'+name+s for s in ('l','r')]]
        else:
            parts = [p for p in self.atlas['parts'] if name in p['id']
                     and p['system']=='muscular' and not p.get('suppressed')]
        assert len(parts) == 2, name
        xyz, faces, _ = read_mesh(self.atlas, parts)
        vertices = xyz*1000 - self.origin
        d, _, _ = igl.point_mesh_squared_distance(self.centres, vertices, faces)
        return d < radius**2


def cribriform_passages():
    # Centres and radii of the delivered illustrative passages, in mm.
    return np.array([(side*((2.0 if i%2 == 0 else 2.81) + .046*np.sin(i*1.85)),
                      43.12+i*1.201+.17*np.sin(i*1.09), .297+.048*np.sin(i*1.73))
                     for side in [-1, 1] for i in range(19)])


def ethmoid_regions(bone, plate, crest, perpendicular, labyrinth):
    """Grow four non-overlapping regions over the complete closed bone.

    Propagate only through shared edges. Euclidean closest points alone
    can jump between the two sides of the nasal cavity.
    """
    faces = bone.f
    seeds = [plate, crest, perpendicular, labyrinth & ~plate]
    # Keep only the connected core of each region. The vertical and
    # cribriform plates each have a single midline component.
    seeds = [main_sheet(m,faces,bone.v,n) for m,n in zip(seeds,[1,1,1,2])]
    regions = grow_regions(bone, seeds)
    for m,n in zip(regions,[1,1,1,2]):
        assert len(np.unique(sheets(faces[m]))) == n
    return regions


def grow_regions(bone, seeds):
    from scipy.sparse import csr_matrix
    from scipy.sparse.csgraph import dijkstra
    faces = bone.f
    neighbors = igl.triangle_triangle_adjacency(faces)[0]
    src = np.repeat(np.arange(len(faces)), 3)
    dst = neighbors.ravel()
    src, dst = src[dst >= 0], dst[dst >= 0]
    mid = bone.centres
    distances = np.linalg.norm(mid[src]-mid[dst],axis=1)
    graph = csr_matrix((distances,(src,dst)),shape=(len(faces),len(faces)))
    assert np.max(np.sum(seeds,axis=0)) == 1
    paths = [dijkstra(graph, directed=False, indices=np.flatnonzero(m), min_only=True) for m in seeds]
    assert np.isfinite(np.min(paths,axis=0)).all()
    assignment = np.argmin(paths,axis=0)
    return [assignment == i for i in range(len(seeds))]


def hiatus_margins(bone, bulla, uncinate):
    # Select mutually facing surface bands along the actual interval.
    # The reconstructed plates turn in three dimensions, so using the
    # vertical normal alone also selects remote and disconnected tips.
    result = np.zeros(len(bone.f), bool)
    for source, target in [(bulla, uncinate), (uncinate, bulla)]:
        ids = np.flatnonzero(source)
        d2, _, closest = igl.point_mesh_squared_distance(bone.centres[ids], bone.v, bone.f[target])
        delta = closest - bone.centres[ids]
        assert np.all(d2 > 0)
        facing = np.sum(delta * bone.normal[ids], axis=1) > .3 * np.sqrt(d2)
        band = np.zeros(len(result), bool)
        band[ids] = facing & (d2 < 1.5**2)
        assert len(np.unique(sheets(bone.f[band]))) == 2
        result |= band
    assert len(np.unique(sheets(bone.f[result]))) == 4
    return result


def middle_scroll(bone, labyrinth, excluded):
    """Follow the root in coronal sections, including the posterior free tail."""
    x, y, z = bone.centres.T
    # Superior limit and lateral return of the scroll, in each specimen.
    # Do not cross the opposing bulla or the wall of a neighbouring cell.
    if bone.male:
        stations = [33, 39, 43, 48, 52, 56, 61, 66, 71, 75, 80]
        roof = [83, 86, 89, 90, 91, 92, 93, 95, 97, 98, 98]
        edge = [7, 8, 8, 8, 7, 6.5, 6.7, 7.2, 7.5, 7, 6]
    else:
        stations = [40, 44, 47, 51, 54, 57, 60, 63, 66]
        roof = [87, 90, 93, 96, 98, 100, 101, 102, 103]
        edge = [10, 10, 10, 9, 9, 8, 7, 6.5, 5]
    candidate = labyrinth & ~excluded & (y < np.interp(z, stations, roof))
    candidate &= (abs(x) < np.interp(z, stations, edge))
    if not bone.male:
        candidate &= z < 65
    # Take only the sheet connected to each dependent tip.
    scroll = main_sheet(candidate, bone.f, bone.v)
    if not bone.male:
        scroll = include_enclosed_facets(bone, scroll, labyrinth, 28)
    assert len(igl.boundary_loop_all(bone.f[scroll])) == 2
    assert np.unique(sheets(bone.f[scroll])).size == 2
    return scroll


def female_exterior(bone):
    # In this segmented skull the outward-facing triangles are stored
    # across several carriers. Keep their original indices and normals.
    prefixes = ('BDX:skull:lacrimal_bone:', 'BONE:BDX_skull_sphenoid_bone:',
                'BONE:BDX_skull_frontal_bone:')
    parts = [p for p in bone.atlas['parts'] if p['id'].startswith(prefixes) and not p.get('suppressed')]
    wall = Bone(bone.atlas, '07', bone.output, parts)
    x, y, z = wall.centres.T
    # The medial orbital wall faces laterally. Exclude air-cell linings
    # and the sloping orbital roof and floor at the changes in normal.
    facing = wall.side * wall.normal[:, 0] > .52
    depth = [40, 45, 52, 59, 65]
    upper = np.interp(z, depth, [109, 110, 111, 110, 108])
    lower = np.interp(z, depth, [97, 95, 94, 95, 96])
    candidate = facing & (z > depth[0]) & (z < depth[-1]) & (y > lower) & (y < upper)
    candidate &= (abs(x) > 10) & (abs(x) < 21)
    ids = np.flatnonzero(candidate)
    dist, _, _ = igl.point_mesh_squared_distance(wall.centres[ids], bone.v, bone.f)
    candidate[ids] &= (dist < 3.2**2) | (abs(wall.normal[ids, 0]) > .9)
    # Include narrow triangular notches between two coplanar neighbours.
    candidate = main_sheet(candidate, wall.f, wall.v)
    adjacent = igl.triangle_triangle_adjacency(wall.f)[0]
    between = ((adjacent >= 0) & candidate[adjacent]).sum(1) >= 2
    candidate |= between & facing
    selected = wall.add(11, candidate,
        'Orbit-facing wall beside the ethmoidal cells. The source splits the exterior across adjacent bones. Sutures are unresolved.', 2)
    assert np.all(wall.normal[selected, 0]*wall.side[selected] > .52)


    # The projecting crest is also on the external cranial surface,
    # above the two nasal recesses. Stop at its turn into the frontal bone.
    crest = (abs(x) < 3.5) & (z > 54) & (z < 69) & (y > 112 + .25*(z-54)) & (y < 128)
    # Include the small return at the tip. A flat cut at 69 mm
    # excludes four connected facets on its anterior slope.
    crest = main_sheet(crest, wall.f, wall.v, 1)
    crest_adj = igl.triangle_triangle_adjacency(wall.f)[0]
    for _ in range(3):
        touch = ((crest_adj >= 0) & crest[crest_adj]).sum(1)
        crest |= (touch >= 2) & (z < 70) & (y < 128)
    assert len(igl.boundary_loop_all(wall.f[crest])) == 1
    ridge = wall.add(4, crest, 'Midline crest above the nasal roof. Its exposed surface is stored with the frontal bone.', 1)
    assert wall.centres[ridge, 1].max() > 127 and np.all(wall.centres[ridge, 1] > 112)


def female_ethmoid(bone):
    x, y, z = bone.centres.T
    # One source component includes the central sheet and the left
    # labyrinth. Follow the sheet between the two narrow nasal recesses.
    group = sheets(bone.f)
    centre = group == group[np.argmin(abs(x))]
    assert len(np.unique(group)) == 2
    septum = main_sheet(centre & (abs(x) < 1.6) & (z > 43), bone.f, bone.v, 1)
    lateral = main_sheet((~centre | (x > 1.95)) & ~septum, bone.f, bone.v)
    septum, labyrinth = grow_regions(bone, [septum, lateral])
    assert len(np.unique(sheets(bone.f[septum]))) == 1
    assert len(np.unique(sheets(bone.f[labyrinth]))) == 2
    return septum, labyrinth


def ethmoid(bone):
    add = bone.add
    x, y, z = bone.centres.T
    x = abs(x)
    lateral = bone.normal[:, 0]*bone.side
    if bone.male:
        # Walls of the through-passages are selected by connectivity between
        # the two opposed rims. No patch spans the lumen.
        holes = cribriform_passages()
        distance, ids = cKDTree(holes[:, :2]).query(bone.v[:, [0, 2]])
        near = distance < holes[ids, 2]*1.001
        walls = near[bone.f].all(1) & (np.ptp(ids[bone.f],axis=1) == 0)
        assert walls.sum() == 806 and len(np.unique(sheets(bone.f[walls]))) == 38
        crista = (x < 3.2) & (z > 55) & (z < 75) & (y > 105.3 + .25*(z-55)) & ~walls
        # A tall anterior crest slopes into paired short alae. Keep
        # every rim and its adjoining triangles on the horizontal plate.
        surround = np.isin(bone.f, np.unique(bone.f[walls])).any(1)
        crista &= ~surround
        plate = (x < 4.4) & (y >= 104.68) & (z > 40.8) & (z < 72.7) & ~crista
        plate = plate | surround
        # Frontal depths of the paired lips in horizontal sections.
        # Follow each peak while it stands clear of the median groove.
        levels = np.arange(111., 115.6, .2)
        alae = np.zeros(len(x), bool)
        for side in (-1, 1):
            crests = []
            for level in levels:
                hits = []
                for offset in np.arange(.05, 3.21, .1):
                    ray = igl.ray_mesh_intersect(np.array([side*offset, level, 80.]),
                                                 np.array([0., 0., -1.]), bone.v, bone.f)
                    if ray:
                        hits.append((80-ray[0][1], offset))
                depth, peak = max(hits)
                if depth > hits[0][0]+.18:
                    crests.append([level, peak, depth])
            heights, peaks, depths = np.array(crests).T
            lateral_lip = (x > .55*np.interp(y, heights, peaks)) & (x < 3.3)
            alae |= ((bone.side==side) & lateral_lip & (y>=heights.min()) & (y<=heights.max())
                     & (z>np.interp(y, heights, depths)-1.55))

        septum = (x < 1.57) & (y < 104.72)
        # The repair bank appends the exposed graft facets in this
        # order. No attachment caps or buried source faces survive.
        assert len(x) == 8772
        index = np.arange(len(x))
        superior = (index >= 6366) & (index < 7368)
        bulla = (index >= 7368) & (index < 7880)
        uncinate = index >= 7880
        for mask in (superior, bulla, uncinate):
            assert len(np.unique(sheets(bone.f[mask]))) == 2
        add(13, superior, 'Reconstructed posterior scrolls above the middle conchae.')
        add(15, bulla, 'Reconstructed convexities beneath the middle ethmoidal cells.')
        add(16, uncinate, 'Reconstructed curved plates with anterior attachments and free posterior edges.')
        add(17, uncinate & (lateral > .32), 'Lateral uncinate boundary of the infundibulum. Maxillary drainage is unverified.', 2)
        add(18, hiatus_margins(bone, bulla, uncinate),
            'Facing margins of the bulla and uncinate process within 1.5 mm of one another. The interval is air.')
        plate, crista, septum, labyrinth = ethmoid_regions(
            bone, plate, crista, septum, (x > 3.4) | superior)
        assert np.all(plate[walls]) and np.all(crista[alae])
        assert np.all(labyrinth[superior | bulla | uncinate])
        add(2, plate, 'Horizontal plate including both rims of every cribriform passage.')
        add(3, walls, 'Walls of 38 open passages. Their individual positions are illustrative.')
        add(4, crista, 'Superior midline crest, including both anterior flanges.')
        add(5, alae, 'Paired anterior flanges at the base of the crest. The source leaves a gap to the frontal bone.', 2)
        # Trace the changes of slope into the orbital roof and floor.
        depth = [37, 43, 50, 56, 62, 68, 71]
        floor = np.interp(z, depth, [96, 94, 91, 90, 90, 92, 97])
        roof = np.interp(z, depth, [107, 109, 110, 111, 112, 111, 109])
        orbit = labyrinth & (lateral > .45) & (x > 10) & (y > floor) & (y < roof) & (z < 70)
        add(11, orbit, 'Lateral wall between the turns into the orbital floor and roof. Sutures are not modelled.', 2)
        middle = middle_scroll(bone, labyrinth, superior | bulla | uncinate)
    else:
        septum, labyrinth = female_ethmoid(bone)
        female_exterior(bone)
        middle = middle_scroll(bone, labyrinth, np.zeros(len(x), bool))
    add(6, septum, 'Median septal plate below the cranial base, bounded by the shared surface edges.')
    add(7, labyrinth, 'Paired lateral masses on either side of the median plate.')
    add(14, middle, 'Paired free scrolls to the root traced in coronal sections. The full basal lamella is not resolved.', 2)


def include_enclosed_facets(bone, mask, allowed, limit):
    # A threshold can miss facets at the turn of a lip. Restore only
    # small islands of the same surface entirely surrounded by the mask.
    exterior = np.flatnonzero(~mask)
    groups = sheets(bone.f[exterior])
    _, faces, _ = igl.boundary_facets(bone.f)
    for group in np.flatnonzero(np.bincount(groups) <= limit):
        ids = exterior[groups == group]
        if allowed[ids].all() and not np.intersect1d(ids, faces).size:
            mask[ids] = True
    return mask


def canal(bone):
    # Follow closed contours in oblique sections down the ramus, then
    # transverse sections of the mental branch. Exclude the incisive branch.
    f, v = bone.f, bone.v
    x, y, z = bone.centres.T
    wall = np.zeros(len(f), bool)
    for direction, samples in [([0,-1,1], np.arange(-23.55, 48.5, .38)),
                               ([0,0,1], np.arange(60.5, 71.8, .18))]:
        h = v @ direction
        for level in samples:
            ids = np.flatnonzero((h[f].min(1)<level) & (h[f].max(1)>level))
            cut = f[ids]
            # Two triangles belong to a contour only across an edge
            # that actually crosses the cutting plane.
            adj = {}
            for i, row in zip(ids, cut):
                for j in range(3):
                    a, b = row[j], row[j-1]
                    if (h[a] > level) != (h[b] > level):
                        adj.setdefault(tuple(sorted((a,b))), []).append(i)
            links = {}
            for a,b in adj.values():
                links.setdefault(a, []).append(b)
                links.setdefault(b, []).append(a)
            while links:
                loop = []
                i = next(iter(links))
                while i in links:
                    loop.append(i)
                    a,b = links.pop(i)
                    i = a if a in links else b
                points = bone.centres[loop]
                centre = points.mean(0)
                if np.ptp(points,axis=0).max() > 6:
                    continue
                if direction[1]:
                    if abs(centre[1] - np.interp(level,[-24,0,24,48],[48.7,34.6,23.4,13.5])) > 2:
                        continue
                elif abs(abs(centre[0])-22.9)>1.45 or abs(centre[1]-np.interp(level,[60,64,71.8],[14,13,17.5]))>1.4:
                    continue
                wall[loop] = True
    # At the incisive fork two closed loops merge. Bridge only the
    # connected facets inside the measured cross-section of the fork.
    fork = (abs(abs(x)-22.6)<1.35) & (abs(y-13.1)<1.25) & (abs(z-63.35)<1.15)
    wall |= fork & (bone.mat == 0)
    wall = include_enclosed_facets(bone, wall, bone.mat == 0, 1)
    wall = bone.add(30, wall, 'Canal walls traced in serial sections through both rami and bodies. The incisive branches are excluded.', 2)
    bone.add(28, wall & (z-y < -21.4), 'Medial entrance rims of the paired canals. The lumina are open.', 2)
    bone.add(7, wall & (z > 70.7), 'Lateral outlet rims of the mental branches. The lumina are open.', 2)
    return wall


def surface_tracks(bone, number, mask, paths, radius, description):
    """Restrict a narrow marking to the actual cortex beneath a polyline."""
    triangles = bone.f[mask]
    selected = np.zeros(len(triangles), bool)
    tracks = []
    for path in paths:
        path = np.array(path)
        # Every sample lies on the host, even when a guide spans coarse faces.
        _, _, points = igl.point_mesh_squared_distance(path, bone.v, triangles)
        tracks.append(points)
        # Sample intervals more finely than the brush radius. Test faces
        # against the trace, including long faces with distant centroids.
        corners = bone.v[triangles]
        low, high = corners.min(1), corners.max(1)
        for point in points:
            nearby = ((low <= point+radius).all(1) &
                      (high >= point-radius).all(1))
            selected |= nearby
    keep = np.zeros(len(mask), bool)
    keep[mask] = selected
    bone.add(number, keep, description)
    region = bone.output['regions'][bone.code+str(number).zfill(3)]
    region['tracks'] = dict(radius=radius/1000, paths=[
        ((path+bone.origin)*.001).round(8).tolist() for path in tracks])
    path = tracks[len(tracks)//2]
    anchor = path[len(path)//2]
    _, face, _ = igl.point_mesh_squared_distance(anchor[None,:], bone.v, bone.f[keep])
    part = bone.parts[bone.mat[keep][face.item()]]
    region['anchor'] = dict(partId=part['id'], point=((anchor+bone.origin)*.001).round(8).tolist())


def oblique_line(bone, plain, lateral):
    # Continue from the anterior margin of the ramus toward the mental region.
    guides = ([(40,47,42),(37,37,48),(34,31,54),(31,27,61),(27,23,67),(23,19,72)]
              if bone.male else
              [(41,50,40),(41,40,43),(39,33,48),(36,28,55),(32,24,61),(28,22,67),(25,21,70)])
    xyz = np.asarray(guides)
    path = np.column_stack([np.interp(np.linspace(0,len(xyz)-1,80),np.arange(len(xyz)),t) for t in xyz.T])
    # In successive coronal sections trace the convex turn of the
    # lateral cortex near the guide. Fit the two jaws independently.
    from scipy.ndimage import gaussian_filter1d
    tracks = []
    offsets = np.linspace(-5, 5, 21)
    for side in [-1, 1]:
        strip = bone.f[plain & (bone.side==side) & (lateral>.25)]
        ridge = []
        for x, y, z in path:
            points = np.column_stack([np.full(len(offsets), side*x), y+offsets, np.full(len(offsets), z)])
            _, _, samples = igl.point_mesh_squared_distance(points, bone.v, strip)
            # Compare the centre with a chord on the surface. Gently
            # prefer the guide where the external lip becomes indistinct.
            convexity = side*(samples[4:-4,0] - .5*(samples[:-8,0]+samples[8:,0]))
            ridge.append(offsets[4:-4][np.argmax(convexity-.035*offsets[4:-4]**2)])
        fitted = path*[side,1,1]
        fitted[:,1] += gaussian_filter1d(ridge, 3)
        tracks.append(fitted)
    surface_tracks(bone, 8, plain & (lateral>.25), tracks, 1.52,
                   'External ridges descending from the anterior borders of the rami.')


def alveolar_yokes(bone, sockets, group, plain, outer):
    # Project from inside each root socket toward the external cortex.
    # The first outward-facing bony wall is the labial/buccal eminence.
    external = bone.f[plain & (outer>.24)]
    tracks = []
    for k in np.unique(group):
        points = bone.v[np.unique(sockets[group==k])]
        centre = points.mean(0)
        if centre[2]<65:
            continue
        radial = centre-np.array([0.,centre[1],52.])
        radial /= np.linalg.norm(radial)
        ys = np.linspace(points[:,1].min()+4.8,points[:,1].max()-3.3,21)
        # Fit the socket axis in the middle of the root, away from the
        # apical and marginal turns in the lining.
        body = points[(points[:,1]>=ys.min()-2)&(points[:,1]<=ys.max()+1)]
        axis = np.polyfit(body[:,1],body,1)
        path = []
        for y in ys:
            start = axis[0]*y+axis[1]
            hits = igl.ray_mesh_intersect(start,radial, bone.v,external)
            if hits and hits[0][1]<10:
                path.append(start+hits[0][1]*radial)
        assert len(path)>12 and np.linalg.norm(np.diff(path,axis=0),axis=1).max()<4
        tracks.append(path)
    assert len(tracks)==10
    surface_tracks(bone, 21, plain & (outer>.24), tracks, 1.44,
                   'Eminences traced from the four incisor, two canine and four premolar sockets. Molar relief is indistinct.')


def interdental_bridges(bone, lining, group, rim_vertices, plain, crest):
    """Trace the exposed crests separating consecutive native sockets."""
    from scipy.sparse import csr_matrix
    from scipy.sparse.csgraph import dijkstra
    _,y,z = bone.centres.T
    order = sorted(np.unique(group), key=lambda k: bone.v[np.unique(lining[group==k]),0].mean())
    labels = np.full(len(bone.v),-1)
    labels[lining] = group[:,None]
    labels[~np.isin(np.arange(len(bone.v)),rim_vertices)] = -1
    ids = labels[bone.f]
    # Only cross the exposed alveolar crest, never the inner lining
    # or the lower cortex beneath an incisor.
    candidates = plain & (y>crest-5) & (z>40)
    chosen = np.flatnonzero(candidates)
    local = bone.f[chosen]
    neighbors = igl.triangle_triangle_adjacency(local)[0]
    src = np.repeat(np.arange(len(local)),3)
    dst = neighbors.ravel()
    src,dst = src[dst>=0],dst[dst>=0]
    centres = bone.centres[chosen]
    cost = np.linalg.norm(centres[src]-centres[dst],axis=1)
    graph = csr_matrix((cost,(src,dst)),shape=(len(local),len(local)))
    distances = {}
    for k in order:
        starts = np.flatnonzero((ids[chosen]==k).any(1))
        assert len(starts)
        distances[k] = dijkstra(graph,directed=False,indices=starts,min_only=True)
    bridges = np.zeros(len(bone.f),bool)
    for i,j in zip(order,order[1:]):
        length = distances[i]+distances[j]
        assert np.isfinite(length.min())
        # Keep one connected saddle for each pair of neighbouring roots.
        area = length<=length.min()+1.2
        mask = np.zeros(len(bone.f),bool)
        mask[chosen[area]]=True
        patch = main_sheet(mask,bone.f,bone.v,1)
        assert not (patch & bridges).any()
        assert all((ids[patch]==k).any() for k in [i,j])
        bridges |= patch
    assert len(np.unique(sheets(bone.f[bridges]))) == len(order)-1 == 13
    return bridges


def gland_fossae(bone, line, plain, outer):
    """Keep each depression on the correct side of the mylohyoid attachment."""
    x, y, z = bone.centres.T
    medial = plain & (outer < -.22) & (abs(x) > 5) & ~line
    # Fit the line to each side independently. At the posterior end
    # the female donor stops short, so continue its measured slope.
    height = np.zeros(len(x))
    for side in [-1, 1]:
        same = bone.side == side
        sample = same & line & (abs(x) > 5)
        stations = np.arange(40, 76, 4)
        trace = []
        for station in stations:
            band = sample & (abs(z-station) < 2.1)
            if band.any():
                trace.append([np.median(z[band]), np.median(y[band])])
        depth, level = np.array(trace).T
        assert len(depth) >= 5 and np.all(np.diff(depth) > 0)
        height[same] = np.interp(z[same], depth, level)
        if not bone.male:
            back = same & (z < depth[0])
            height[back] = np.polyval(np.polyfit(depth, level, 1), z[back])

    def distance(name):
        glands = [p for p in bone.atlas['parts'] if p['system'] == 'digestive'
                  and name in p['id'].lower() and 'gland' in p['id'] and not p.get('suppressed')]
        assert len(glands) == 2
        xyz, faces, _ = read_mesh(bone.atlas, glands)
        d, _, _ = igl.point_mesh_squared_distance(bone.centres, xyz*1000-bone.origin, faces)
        return np.sqrt(d)

    # Distance bounds describe supported cortex, not gland penetration.
    # On the female source the submandibular gland stands away from bone.
    upper = medial & (y > height) & (z > 53) & (z < 76) & (distance('sublingual') < 3)
    lower = medial & (y < height) & (z > 39) & (z < 61)
    # Account for the measured anterior divergence of the female gland.
    # Stop where its projection no longer supports the depression.
    gap = 2.5 if bone.male else np.interp(z, [39, 45, 50, 54], [6, 7, 8, 8])
    lower &= distance('submandibular') < gap
    bone.add(14, upper, 'Lingual depression facing the sublingual gland above the anterior mylohyoid line.', 2)
    note = 'Lingual depression below the posterior mylohyoid line facing the submandibular gland.'
    if not bone.male:
        note += ' The posterior line is extrapolated and the gland is offset from the bone.'
    bone.add(15, lower, note, 2)


def lingula(bone, wall, plain, lateral):
    from scipy.sparse.csgraph import dijkstra
    from scipy.sparse import csr_matrix
    # Begin at the anterior half of each actual canal entrance. Travel
    # along cortex only, never across the lumen to the opposite lip.
    rim = np.unique(igl.boundary_facets(bone.f[wall])[0])
    entrance = rim[bone.v[rim, 1] > 43]
    start = entrance[bone.v[entrance, 2] > np.median(bone.v[entrance, 2])]
    x, y, z = bone.centres.T
    medial = plain & (lateral < .1) & (y > bone.v[start, 1].min()) & (z >= bone.v[start, 2].min()-.5)
    a, b = igl.edges(bone.f[medial]).T
    length = np.linalg.norm(bone.v[a]-bone.v[b], axis=1)
    graph = csr_matrix((length, (a, b)), shape=(len(bone.v),)*2)
    d = dijkstra(graph, directed=False, indices=start, min_only=True)
    lip = medial & (d[bone.f].mean(1) < 7) & (z < bone.v[start, 2].max()+3.5)
    lip = include_enclosed_facets(bone, lip, plain, 8)
    assert len(igl.boundary_loop_all(bone.f[lip])) == 2
    selected = bone.add(29, lip, 'Anterior lip traced along the medial cortex from each mandibular foramen.', 2)
    for side in [-1, 1]:
        assert np.intersect1d(start, bone.f[selected & (bone.side == side)]).size >= 2


def angle(bone, plain):
    # Find the posteroinferior support point on each side, then follow
    # the bend through both cortices to the body and ramus margins.
    x, y, z = bone.centres.T
    bend = np.zeros(len(x), bool)
    for side in [-1, 1]:
        same = (bone.side == side) & plain
        ids = np.flatnonzero(same & (abs(x) > 32) & (z < 35))
        k = ids[np.argmin(y[ids]+z[ids])]
        bend |= same & (abs(x) > 32) & (y < y[k]+10) & (z < z[k]+11) & (y+z < y[k]+z[k]+13)
    bone.add(25, bend, 'Turn from the inferior border to the posterior ramus, including both cortices.', 2)


def cortical_relief(bone):
    """Use the footprints of the sculpted surfaces in each native frame."""
    male = bone.male
    x, y, z = bone.centres.T
    x = abs(x)
    nz = bone.normal[:, 2]
    cx, cy, cz, ry = (10.5, 6.6, 82.5, 3.3) if male else (9, 8, 85.6, 3.4)
    footprint = ((x-cx)/3.7)**2 + ((y-cy)/ry)**2 + ((z-cz)/5)**2
    tubercles = bone.add(6, (footprint < 1) & (nz > .18),
                         'Paired mental tubercles at the lower corners of the chin prominence.', 2)
    if not male:
        upper = ((x-1.62)/1.45)**2 + ((y-22.52)/1.6)**2 + ((z-75.55)/3.6)**2
        lower = ((x-1.37)/1.23)**2 + ((y-19.63)/1.35)**2 + ((z-74.8)/3.5)**2
        for n, d, other, muscle in [(10, upper, lower, 'genioglossus'), (11, lower, upper, 'geniohyoid')]:
            bone.add(n, (d<1) & (d<other) & (nz<-.18),
                     'Paired shallow projections at the '+muscle+' origins. The form is illustrative.', 2)
    return tubercles


def section_limits(bone):
    """Inferior border and upper ramus profile from coronal sections."""
    a, b = bone.v[igl.edges(bone.f)].transpose(1, 0, 2)
    levels = np.arange(9.05, 87.8, .25)
    floor, roof = [], []
    for h in levels:
        hit = (a[:, 2] < h) != (b[:, 2] < h)
        lo, hi = a[hit], b[hit]
        yy = lo[:, 1] + (h-lo[:, 2])*(hi[:, 1]-lo[:, 1])/(hi[:, 2]-lo[:, 2])
        floor.append(yy.min())
        roof.append(yy.max())
    # Follow the saddle between the articular head and coronoid tip.
    # Both sides of this bank are mirrored at the ramus.
    roof = np.asarray(roof)
    trough = np.flatnonzero((levels > 18) & (levels < 42))
    k = trough[roof[trough].argmin()]
    assert 63 < roof[k] < 71
    z = bone.centres[:, 2]
    return np.interp(z, levels, floor), np.interp(z, levels, roof), levels[k], roof[k]


def interradicular_walls(bone, sockets, group):
    """Trace opposing root walls from the two apices to their common saddle."""
    selected = np.zeros(len(bone.f), bool)
    ids = np.flatnonzero(sockets)
    for k in np.unique(group):
        rows = ids[group == k]
        xyz = bone.v[bone.f[rows]]
        if xyz[:, :, 2].mean() > 61:
            continue
        yy = xyz[:, :, 1]
        started = False
        for level in np.arange(yy.min()+.25, yy.max(), .2):
            band = rows[(yy.min(1)<level) & (yy.max(1)>level)]
            loops = sheets(bone.f[band])
            if len(np.unique(loops)) != 2 or np.bincount(loops).min() < 4:
                if started:
                    break
                continue
            started = True
            left, right = (band[loops==i] for i in (0, 1))
            for near, far in [(left, right), (right, left)]:
                d, _, closest = igl.point_mesh_squared_distance(bone.centres[near], bone.v, bone.f[far])
                # Socket normals point into the root space, away from
                # the intervening bone. Reject the outer socket walls.
                across = closest - bone.centres[near]
                toward = (bone.normal[near]*across).sum(1)
                selected[near[(d < 3.6**2) & (toward < -.35*np.sqrt(d))]] = True
        assert started
    # Two facing surfaces per molar. Do not span their common opening.
    assert len(np.unique(sheets(bone.f[selected]))) == 8
    return selected


def mandible(bone):
    add = bone.add
    male = bone.male
    x, y, z = bone.centres.T
    x = abs(x)
    nx, ny, nz = bone.normal.T
    lateral = nx*bone.side
    outer = lateral*(x/38) + nz*np.maximum(0,(z-48)/38)

    if not male:
        # Existing named partitions retain their identities. Combine the
        # neck with the head only for the parent condylar process.
        add(35, np.isin(bone.mat, [0,1]), 'Union of the native head and neck regions.')
        angle(bone, np.isin(bone.mat, [8, 9]))
        cortical_relief(bone)
        oblique_line(bone, np.ones(len(x), bool), lateral)
        # Limit the arch posteriorly at the distal margins of the last
        # teeth. The anterior crest crosses a native material seam.
        molars = [p for p in bone.atlas['parts'] if p['id'].startswith(
            ('LOCAL:female:tooth_17:', 'LOCAL:female:tooth_32:'))]
        assert len(molars)==2
        end = min(p['bounds'][0][2] for p in molars)*1000
        # The ascending ramus rises beside the distal tooth. Keep its
        # lateral wall out of the crest even where it faces superiorly.
        limit = np.interp(z, [end, 45, 52, 65, 80], [41, 41, 39, 36, 34])
        candidates = (z>=end) & (ny>.12) & (y>25) & (y<limit) & np.isin(bone.mat, [6,9,7,4,5])
        # Follow the superior envelope across radial dental sections.
        theta = np.arctan2(bone.centres[:,0], z-39)
        samples = np.linspace(-np.pi/2, np.pi/2, 81)
        heights = [np.max(y[candidates & (abs(theta-t)<.08)], initial=0.) for t in samples]
        arch = candidates & (y>=np.interp(theta,samples,heights)-3.5)
        add(17, arch, 'Upper contour of the dental arch between the distal molar margins. Individual sockets are absent.', 1)
        line = add(12, (outer<-.16) & (x>4) & bone.attachment(':mylohyoid:',2.6),
            'Anterior portion of the attachment strip near both mylohyoid muscles. Posterior extent unverified.', 2)
        add(26, (lateral>.36) & (z<33) & (y<36) & bone.attachment('_masseter_superior:',1.8),
            'Lower masseter attachment area on the outer surfaces of both angles.', 2)
        add(33, (bone.mat == 2) & (lateral<-.18) & bone.attachment('_temporalis:',2.25),
            'Medial temporalis insertion restricted to the native coronoid processes.', 2)
        gland_fossae(bone, line, np.isin(bone.mat, [6, 9]), outer)
        return

    wall = canal(bone)
    sockets = bone.mat == 2
    assert len(np.unique(sheets(bone.f[sockets]))) == 14
    plain = ~sockets & ~wall
    # Place the transition behind the distal socket and its
    # retromolar triangle, following the anterior border of the ramus.
    distal = bone.v[np.unique(igl.boundary_facets(bone.f[sockets])[0]), 2].min()
    ramus = (z < np.interp(y, [25, 44, 49], [32, distal-6.5, distal-3])) | (y > 48)
    assert not np.any(ramus & sockets)
    add(2, ~ramus, 'Horizontal body and its alveolar portion up to the transitions into the rami.')
    add(24, ramus, 'Ascending portions including the coronoid and condylar processes.')
    base, roof, saddle_z, saddle_y = section_limits(bone)
    add(3, plain & ~ramus & (y < base+4.5) & (ny<-.08),
        'Inferior turn of the body followed along its lower contour in coronal sections.', 1)
    sagittal = bone.v[bone.f, 0]
    midline = (sagittal.min(1)<=0) & (sagittal.max(1)>=0)
    add(4, plain & midline & (z>77) & (nz>.1), 'Facets crossing the fused median plane of the chin. No joint remains.', 1)
    tubercles = cortical_relief(bone)
    # The superior limit is the midline concavity beneath the incisors.
    levels = np.arange(13., 22., .2)
    depths = [igl.ray_mesh_intersect(np.array([0., h, 95.]), np.array([0., 0., -1.]),
                                     bone.v, bone.f)[0][1] for h in levels]
    top = levels[np.argmax(depths)]
    foot = bone.centres[tubercles]
    width = np.interp(y, [foot[:, 1].mean(), top], [abs(foot[:, 0]).max(), 2.5])
    prominence = (x<width) & (z>77) & (y<top) & (y>foot[:, 1].min()-.7) & (nz>.22)
    add(5, (prominence & plain) | tubercles,
        'Anterior prominence below the incisor sockets, extending to the mental tubercles.', 1)
    oblique_line(bone, plain, lateral)
    # The new posterior symphyseal surface carries two superior and
    # two smaller inferior projections. Use the actual footprint of
    # each relief, without painting the rest of the attachment area.
    patch = plain & (bone.mat == 0) & (nz<0) & (z>72) & (z<77)
    upper = ((x-1.88)/1.68)**2 + ((y-13.58)/1.71)**2
    lower = ((x-1.35)/1.42)**2 + ((y-11.63)/1.08)**2
    for number, mask, muscle in [(10, (upper<1) & (upper<lower), 'genioglossus'),
                                  (11, (lower<1) & (lower<upper), 'geniohyoid')]:
        selected = add(number, patch & mask & (x>.21), 'Paired reconstructed mental spines at the '+muscle+' origins.', 2)
        assert len(np.unique(sheets(bone.f[selected]))) == 2

    line = add(12, plain & (x > 3) & (outer < -.12) & bone.attachment('Mylohyoid muscle.o',1.6), 'Attachment strip traced against both mylohyoid origins.', 2)
    digastric = plain & ~line & bone.attachment('Anterior belly of digastric muscle.e', 1.7)
    add(9, digastric, 'Anterior digastric attachment below the mylohyoid line on each side.', 2)
    gland_fossae(bone, line, plain, outer)
    crest = np.interp(z,[43,50,61,72,87],[39,37,33,29,28])
    # Follow each root apex instead of clipping all sockets at a
    # constant depth below the occlusal margin.
    group = sheets(bone.f[sockets])
    socket_triangles = bone.f[sockets]
    apices = []
    for k in np.unique(group):
        points = bone.v[np.unique(socket_triangles[group==k])]
        if points[:,0].mean()>0:
            apices.append([points[:,2].mean(),points[:,1].min()])
    assert len(apices)==7
    level, height = np.array(sorted(apices)).T
    floor = np.interp(z,level,height)
    d2, _, _ = igl.point_mesh_squared_distance(bone.centres, bone.v, socket_triangles)
    housing = plain & ~ramus & (z>40) & (y>=floor) & (d2<=6**2)
    alveolar = add(16, sockets | housing, 'Fourteen socket linings and surrounding bone to the interpolated level of the root apices.', 1)
    assert np.all(alveolar[sockets])
    add(18, sockets, 'Fourteen native socket linings. Open mouths are retained.')
    # The ring at each socket is the exact interface of its lining with
    # surrounding bone. Only use the coronal margins for the dental arch.
    edges = np.sort(np.vstack([bone.f[sockets][:,[i,(i+1)%3]] for i in range(3)]),axis=1)
    edges, uses = np.unique(edges,axis=0,return_counts=True)
    rim_vertices = np.unique(edges[uses==1])
    ridge = np.isin(bone.f, rim_vertices).any(1) & (y>crest-4) & plain
    bridges = interdental_bridges(bone, socket_triangles, group, rim_vertices, plain, crest)
    add(17, ridge | bridges, 'Crest along both sides of the dental arch including the interdental bridges.')
    add(19, bridges, 'Thirteen interalveolar crests between the fourteen neighbouring sockets. Deep internal bone is unsegmented.')
    # First and second molar roots diverge below each bifurcation.
    septa = interradicular_walls(bone, sockets, group)
    add(20, septa, 'Facing walls in the divided portions of the four two-rooted molar sockets.')
    alveolar_yokes(bone, socket_triangles, group, plain, outer)
    # Use the distal margin of the last socket on this specimen.
    triangle = add(22, plain & ~ramus & (z<distal+1) & (z>distal-6) & (x>28) & (x<39) &
                   (y>35) & (y<47) & (ny>.08), 'Retromolar surfaces posterior to the last socket on each side.', 2)
    fossa = ((x-32.3)/2.1)**2 + ((z-43.2)/2.05)**2 + ((y-41.4)/4.7)**2
    add(23, triangle & (fossa<1), 'Shallow depressions behind the second molars, the last sockets in this specimen.', 2)
    angle(bone, plain)
    add(26, bone.attachment('Masseter.e',2) & (y<46) & (z<33) & (lateral>.35) & plain, 'Lower masseter insertion on the outer aspect of each angle.', 2)
    add(27, bone.attachment('Medial pterygoid muscle.e',2) & (y<46) & (lateral<-.35) & plain, 'Medial pterygoid insertion on the inner aspect of each angle.', 2)
    lingula(bone, wall, plain, lateral)
    add(31, plain & bone.attachment('Nerve to mylohyoid muscle.',3.25) & (lateral<-.1) & (y<49) & (y>32),
        'Surface course below the mandibular foramen, following the nerve to mylohyoid.', 2)
    # Separate the two ascending limbs at the turns of the notch.
    # The anterior slope blends into the temporalis ridge below the tip.
    coronoid = (z>saddle_z) & (y>saddle_y-7+.23*(z-saddle_z))
    add(32, coronoid, 'Anterior processes from the notch toward the temporalis insertions.', 2)
    add(33, bone.attachment('Temporalis muscle.e',1.5) & (lateral<-.2) & (y<72),
        'Medial attachment ridge descending from each coronoid process.', 2)
    cartilage = bone.v[np.unique(bone.f[bone.mat==1])]
    anterior = cartilage[:, 2].max()
    condyle = (z < saddle_z) & (y>saddle_y-4) & ((roof>saddle_y+4) | (z<anterior+7))
    notch = (ny>.3) & (z>anterior) & (z<46) & (y>roof-4.5) & (y>saddle_y-4)
    add(34, notch & ~coronoid & ~condyle, 'Superior concave borders between the processes. The notches are left empty.', 2)
    head = condyle & ((y>cartilage[:, 1].min()+.19*(z-4)) | (bone.mat==1))
    assert np.all(head[bone.mat==1])
    add(35, condyle, 'Paired heads and necks, including the articular surfaces.', 2)
    add(36, head, 'Articular heads, including their cartilage.', 2)
    add(37, condyle & ~head, 'Narrow segments immediately below the heads.', 2)
    insertion = bone.attachment('Inferior head of lateral pterygoid muscle.',3.2)
    add(38, condyle & ~head & insertion & (nz>.4) & (lateral<0),
        'Anterior condylar neck facing the inferior head of lateral pterygoid. Articular cartilage is excluded.', 2)


def build(sex):
    atlas = json.loads(Path(f'public/models/{sex}-ta98/atlas.json').read_bytes())
    result = dict(carriers={}, regions={})
    skull = Bone(atlas, '07', result)
    jaw = Bone(atlas, '15', result)
    ethmoid(skull)
    mandible(jaw)
    if skull.male:
        variant(skull, True)
    variant(jaw, False)
    # These preview banks were checked against this exact public bank.
    # Never infer face-order compatibility from an arbitrary local install.
    if sex == 'female':
        for part_id, carrier in result['carriers'].items():
            assert carrier['bank'] in {
                'ca9709e127aaee5dbd6cd3f21e41b305d10c1bbc9ded05f13d2b920377135b05',
                'd291a16f317aad9d600d0a1e96b1c6f2ebe9432d528fceff2318b59f9e70e39d',
            }
            if part_id.startswith('BONE:LOCAL_female_mandible_960:'):
                carrier['preview'] = '92115269f3befe0a29d847cfdd1fd796c18d6d12a0cbd6836570389b5ef9dae6'
                continue
            separate = part_id in {
                'BDX:skull:ethmoid_bone', 'BDX:skull:lacrimal_bone:right',
                'BONE:BDX_skull_sphenoid_bone:A02.1.05.024',
                'BONE:BDX_skull_frontal_bone:A02.1.03.022',
                'BONE:BDX_skull_frontal_bone:A02.1.03.002',
            }
            carrier['preview'] = ('6e754f97280af94a5387f175d92219bc9c4a806f5f3daae3f30e13531ff81d30'
                                  if separate else
                                  '61cc74fc0706d8b6100edbbae890d7e57c6fe59d471db0a850e0894c3ce264e1')
    return result


if __name__ == '__main__':
    data = {sex: build(sex) for sex in ['male', 'female']}
    for sex, package in data.items():
        print(sex, len(package['regions']), 'selections')
    Path('app/data/ta98-skull-regions.json').write_text(json.dumps(data, separators=(',',':'))+'\n')

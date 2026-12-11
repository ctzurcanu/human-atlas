"""Contours -> masks -> closed surface -> tissue vertex colours -> GLB.

Atlas frame, metres: +X the body's left, +Y up, +Z anterior.
  python3 build.py [--only ID ...] [--seconds 270]     (resumes where it stopped)
"""
import argparse, functools, json, pathlib, re, struct, subprocess, sys, time
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy import ndimage, sparse
from skimage import measure

ROOT = pathlib.Path(__file__).parent
DATA, OUT = ROOT / 'data', ROOT / 'out'
PIXEL_MM, SLICE_MM, LAST_SLICE, STEP = 0.2, 0.2, 8505, 5
CENTRE = np.array([1234.0, 703.5])          # contour pixels
PHOTO_SCALE = 1000 / 2468                   # contour pixel -> photo pixel
SUPER = 4


def subpaths(d):
    """Flatten an absolute M/L/C/z path to polygons in contour pixels."""
    polygons, points = [], []
    for command, body in re.findall(r'([MLCz])([^MLCz]*)', d):
        values = np.array(re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', body), float).reshape(-1, 2)
        if command == 'M':
            if len(points) > 2:
                polygons.append(np.array(points))
            points = list(values)
        elif command == 'L':
            points += list(values)
        elif command == 'C':
            t = np.linspace(0, 1, 7)[1:, None]
            for i in range(0, len(values), 3):
                p0, (p1, p2, p3) = points[-1], values[i:i + 3]
                points += list((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3)
    if len(points) > 2:
        polygons.append(np.array(points))
    # A few files hold junk: a rectangle the size of the whole picture (as a hole
    # it erases the structure on those slices) or a hairline across it.
    def junk(p):
        w, h = np.ptp(p, axis=0)
        return (w >= 2400 and h >= 1350) or (min(w, h) <= 2 and max(w, h) > 500)

    return [p for p in polygons if not junk(p)]


def area(p):
    return np.dot(p[:, 0], np.roll(p[:, 1], -1)) - np.dot(p[:, 1], np.roll(p[:, 0], -1))


def raster(paths, origin, shape, voxel_px):
    """Coverage (0..1) of one slice: filled paths (nonzero) minus hole paths."""
    size = (shape[1] * SUPER, shape[0] * SUPER)
    result = np.zeros(size[::-1], bool)
    holes = np.zeros(size[::-1], bool)
    for hole, d in paths:
        winding = np.zeros(size[::-1], np.int16)
        for polygon in subpaths(d):
            canvas = Image.new('1', size)
            ImageDraw.Draw(canvas).polygon(list(map(tuple, (polygon - origin) / voxel_px * SUPER - 0.5)), fill=1)
            winding[np.asarray(canvas)] += 1 if area(polygon) >= 0 else -1
        (holes if hole else result)[winding != 0] = True
    fine = (result & ~holes).astype(np.float32)
    return fine.reshape(shape[0], SUPER, shape[1], SUPER).mean((1, 3))


def signed_distance(mask):
    return ndimage.distance_transform_edt(mask) - ndimage.distance_transform_edt(~mask)


def volume(slices, voxel_px=None):
    """Stack one structure into (slice, v, u) coverage with its grid."""
    zs = sorted(slices)
    points = np.vstack([p for z in zs for hole, d in slices[z] if not hole for p in subpaths(d)])
    low, high = points.min(0), points.max(0)
    # 0.4 mm in plane, coarser only for the few very large structures
    voxel_px = voxel_px or max(2.0, np.sqrt(np.prod(high - low) * len(zs) / 3e7))
    origin = low - 4 * voxel_px
    shape = tuple(int(n) for n in np.ceil((high - origin) / voxel_px)[::-1] + 4)
    first, last = zs[0], zs[-1]
    stack = np.zeros(((last - first) // STEP + 3, *shape), np.float32)
    for z in zs:
        stack[(z - first) // STEP + 1] = raster(slices[z], origin, shape, voxel_px)
    gaps = []
    for a, b in zip(zs, zs[1:]):
        missing = (b - a) // STEP - 1
        if not missing:
            continue
        gaps.append(missing)
        if missing <= 10:                      # up to 1 cm: shape interpolation
            da, db = (signed_distance(stack[(z - first) // STEP + 1] > 0.5) for z in (a, b))
            for i in range(1, missing + 1):
                w = i / (missing + 1)
                stack[(a - first) // STEP + 1 + i] = ((1 - w) * da + w * db) > 0
    return stack, origin, voxel_px, first, gaps


def pieces(image, voxel_mm):
    """Small cross-sections (tube-like, under 40 mm2) of one slice."""
    labels, count = ndimage.label(image > 0.5, np.ones((3, 3)))
    result = []
    for k, box in enumerate(ndimage.find_objects(labels), 1):
        v, u = np.nonzero(labels[box] == k)
        area = len(v) * voxel_mm ** 2
        if area < 40:
            result.append({'v': v + box[0].start, 'u': u + box[1].start,
                           'centre': np.array([v.mean() + box[0].start, u.mean() + box[1].start]),
                           'radius': max(np.sqrt(area / np.pi), voxel_mm)})
    return result


def reconnect(stack, voxel_mm, reach=5):
    """A tube that moves further than its width between slices, or skips up to
    5 mm of tracing, is joined from each loose end to the nearest loose start."""
    found = [pieces(image, voxel_mm) for image in stack]
    solid = [ndimage.binary_dilation(image > 0.5) for image in stack]
    joins, taken = [], set()
    for i in range(len(stack) - 1):
        for a in found[i]:
            if solid[i + 1][a['v'], a['u']].any():
                continue                                    # carries on by itself
            for k in range(1, min(reach, len(stack) - 1 - i) + 1):
                options = [(np.linalg.norm(b['centre'] - a['centre']) * voxel_mm, n, b)
                           for n, b in enumerate(found[i + k])
                           if (i + k, n) not in taken and not solid[i + k - 1][b['v'], b['u']].any()]
                options = [o for o in options if o[0] <= 1.5 + 1.5 * k + a['radius']]
                if options:
                    _, n, b = min(options, key=lambda o: o[0])
                    taken.add((i + k, n))
                    joins.append((i, k, a, b))
                    break
    for i, k, a, b in joins:
        radius = min(a['radius'], b['radius']) / voxel_mm
        for step in range(2 * k):                           # half-slice steps
            t0, t1 = step / (2 * k), (step + 1) / (2 * k)
            ends = [a['centre'] + (b['centre'] - a['centre']) * t for t in (t0, t1)]
            for index in {i + step // 2, i + (step + 1) // 2}:
                canvas = Image.new('1', stack.shape[:0:-1])
                draw = ImageDraw.Draw(canvas)
                points = [(c[1], c[0]) for c in ends]
                draw.line(points, fill=1, width=max(int(round(2 * radius)), 1))
                for x, y in points:
                    draw.ellipse([x - radius, y - radius, x + radius, y + radius], fill=1)
                stack[index][np.asarray(canvas)] = 1
    return len(joins)


def bridge(stack, voxel_mm, limit_mm=12.0):
    """Arteries are continuous: join the pieces of one artery, nearest first,
    where the tracing leaves up to 12 mm open. Longer gaps stay open."""
    labels, count = ndimage.label(stack > 0.5)
    if count < 2:
        return 0
    scale = np.array([STEP * PIXEL_MM, voxel_mm, voxel_mm])
    points = [np.argwhere(labels == k + 1) * scale for k in range(count)]
    trees = [cKDTree(p) for p in points]
    gaps = []
    for i in range(count):
        for j in range(i + 1, count):
            distance, nearest = trees[i].query(points[j])
            k = distance.argmin()
            if distance[k] <= limit_mm:
                gaps.append((float(distance[k]), i, j, points[i][nearest[k]], points[j][k]))
    group = list(range(count))

    def root(i):
        while group[i] != i:
            i = group[i]
        return i

    # mean cross-section radius of each piece
    radius = [np.sqrt(len(p) / len(np.unique(p[:, 0])) * voxel_mm ** 2 / np.pi) for p in points]
    joined = 0
    for length, i, j, a, b in sorted(gaps, key=lambda g: g[0]):
        if root(i) == root(j):
            continue
        group[root(i)] = root(j)
        joined += 1
        r = float(np.clip(min(radius[i], radius[j]), 0.7, 2.0))
        for centre in a + (b - a) * np.linspace(0, 1, int(length / 0.3) + 2)[:, None]:
            low = np.maximum(((centre - r) / scale).astype(int), 0)
            high = np.minimum(((centre + r) / scale).astype(int) + 2, stack.shape)
            grid = np.ogrid[tuple(slice(l, h) for l, h in zip(low, high))]
            inside = sum((g * s - c) ** 2 for g, s, c in zip(grid, scale, centre)) <= r * r
            stack[tuple(slice(l, h) for l, h in zip(low, high))][inside] = 1
    return joined


def field(stack, voxel_mm, f=None):
    """Signed distance (mm, inside positive) with tracing jitter removed.

    A 3-slice median drops one-slice ledges and leaves steady slopes alone; a
    Gaussian rounds the remaining steps but may move the surface at most 1 mm
    (half the local radius for slender parts). Parts under 1.5 mm in radius
    are left as traced."""
    distance = np.empty_like(stack)
    allow = np.ones_like(stack)
    thin = np.zeros(stack.shape, bool)
    for k, image in enumerate(stack):
        mask = image > 0.5
        if not mask.any():
            distance[k] = -6
            continue
        d = (ndimage.distance_transform_edt(mask) - ndimage.distance_transform_edt(~mask)).astype(np.float32)
        d = np.clip((d - np.sign(d) * 0.5) * voxel_mm, -6, 6)
        edge = np.abs(d) <= voxel_mm
        d[edge] = (image[edge] - 0.5) * voxel_mm                    # sub-voxel edge
        distance[k] = d
        # local half-thickness, so that a thin blade of a thick bone counts as thin
        radius = ndimage.maximum_filter(d, size=7)
        near = radius > 0
        allow[k] = np.where(near, np.clip(radius * 0.5, 0.1, 1.5), 1.5)
        thin[k] = near & (radius < 1.5)
    # The median is for large surfaces. A part only a few slices tall, or lying
    # at a slant, would lose its ends and edges to it.
    f = f or int(np.clip(4e7 // stack.size, 1, 3))
    base = distance if f > 1 else ndimage.median_filter(distance, size=(5, 1, 1))
    base[thin] = distance[thin]
    occupied = np.flatnonzero((stack > 0.5).any((1, 2)))
    if len(occupied):
        for end in (*occupied[:2], *occupied[-2:]):
            base[end] = distance[end]
    # centre lines of slender cross-sections: these must survive smoothing
    ridge = thin & (base > 0) & (base >= ndimage.maximum_filter(base, size=(1, 3, 3)) - 1e-3)
    del thin
    # Small parts get cubic levels between the 1 mm slices, so that a bone or
    # vessel lying at a slant becomes a slope rather than a stair.
    if f > 1:
        levels = lambda a, order: ndimage.zoom(a, ((f * (len(a) - 1) + 1) / len(a), 1, 1), order=order)
        base, allow = levels(base, 3), levels(allow, 1)
        raised = np.zeros(base.shape, bool)
        for i in range(f):
            raised[i::f][:len(ridge) - (i > 0)] |= ridge[:len(ridge) - (i > 0)]
            if i:
                raised[i::f] &= ridge[1:]
        ridge = raised
    smooth = ndimage.gaussian_filter(base, (2.0 if f == 1 else 1.3 * f, 0.8, 0.8))
    smooth = np.clip(smooth, base - allow, base + allow)
    smooth = ndimage.gaussian_filter(smooth, (0.4 * f, 0.6, 0.6))
    smooth[ridge] = np.maximum(smooth[ridge], 0.15)
    return smooth, f


PAD = 3                                  # context slices above and below
CONTEXT = {}


def group(ta):
    """Tissues that are one continuous mass although named in parts."""
    if ta.startswith(('A02', 'A03', 'A05.1.03')):
        return 'skeleton'
    if ta.startswith('A14.1'):
        return 'brain'
    return ta[:3] if ta.startswith(('A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A15')) else None


def extent(structure):
    """(first slice, last slice, low corner, high corner) of a tracing."""
    box = CONTEXT['boxes'].get(structure['block'])
    if box is None:
        slices = CONTEXT['slices_of'](structure)
        points = np.vstack([p for paths in slices.values() for hole, d in paths if not hole for p in subpaths(d)])
        box = CONTEXT['boxes'][structure['block']] = (min(slices), max(slices), points.min(0), points.max(0))
    return box


def neighbours(structure, stack, origin, voxel_px, first):
    """Same-tissue parts touching this one, on its grid padded by PAD slices."""
    kind = group(structure['ta'])
    if not kind:
        return None
    n, height, width = stack.shape
    n += 2 * PAD
    z0 = first - (1 + PAD) * STEP
    low, high = origin, origin + np.array([width, height]) * voxel_px
    other_mask = np.zeros((n, height, width), bool)
    for other in CONTEXT['structures']:
        if other is structure or other['block'] == structure['block'] or group(other['ta']) != kind:
            continue
        if other['slices'][1] < z0 or other['slices'][0] > z0 + n * STEP:
            continue
        a, b, c, d = extent(other)
        if (d < low).any() or (c > high).any():
            continue
        for z, paths in CONTEXT['slices_of'](other).items():
            i = (z - z0) // STEP
            if 0 <= i < n:
                other_mask[i] |= raster(paths, origin, (height, width), voxel_px) > 0.5
    if not other_mask.any():
        return None
    own = np.pad(stack > 0.5, ((PAD, PAD), (0, 0), (0, 0)))
    reach = 2 * int(round(4 / (voxel_px * PIXEL_MM))) + 1
    other_mask &= ndimage.maximum_filter(own, size=(2 * PAD + 1, reach, reach))
    return other_mask if other_mask.any() else None


def without_strays(slices):
    """Drop small tracings more than 3 cm above or below the rest of a part
    (only the right zygomatic bone has them, down in the trunk)."""
    runs = [[]]
    for z in sorted(slices):
        if runs[-1] and z - runs[-1][-1] > 150:
            runs.append([])
        runs[-1].append(z)
    if len(runs) == 1:
        return slices
    size = [sum(abs(area(p)) for z in run for hole, d in slices[z] if not hole for p in subpaths(d))
            for run in runs]
    return {z: slices[z] for run, a in zip(runs, size) if a >= 0.15 * max(size) for z in run}


def distance_to(mask, spacing, reach=5.0):
    """Distance (mm, up to reach) to the True voxels, worked in slabs: on the
    largest parts one whole-volume transform needs gigabytes."""
    result = np.empty(mask.shape, np.float32)
    halo = int(np.ceil(reach / spacing[0]))
    for a in range(0, len(mask), 20):
        low = max(a - halo, 0)
        part = mask[low:a + 20 + halo]
        found = ndimage.distance_transform_edt(~part, spacing) if part.any() else np.full(part.shape, reach)
        result[a:a + 20] = np.minimum(found[a - low:a - low + 20], reach)
    return result


def keep_contours(values, level, stack, f, voxel_mm):
    """Put back traced contours that smoothing all but erased, such as a thin
    plate of the skull or a piece drawn on only one or two slices."""
    for k, image in enumerate(stack):
        labels, count = ndimage.label(image > 0.5)
        if not count:
            continue
        plane = values[k * f]
        index = np.arange(1, count + 1)
        kept = ndimage.mean(plane > level, labels, index)
        lost = np.isin(labels, index[kept < 0.5])
        plane[lost] = np.maximum(plane[lost], level + (image[lost] - 0.5) * voxel_mm)


def mesh(stack, voxel_mm, skin=False, vessel=False, others=None, sheet=False):
    if sheet:                           # straight from the traced voxels
        values = ndimage.gaussian_filter(np.pad(stack, ((PAD, PAD), (0, 0), (0, 0))), (1.0, 1.5, 1.5))
        vertices, faces, _, _ = measure.marching_cubes(values, 0.38)
        vertices[:, 0] -= PAD
        return vertices, faces.astype(np.int64)
    offset = 0
    if skin:
        values, level, f = ndimage.gaussian_filter(stack, (1.2, 0.8, 0.8)), 0.5, 1
    else:
        values, f = field(stack, voxel_mm)
        level = 0.0
        inside = (stack > 0.5).sum()
        if f > 1:                       # keep the traced volume (levels in mm)
            k = values.size - min(int(inside * f), values.size - 1)
            level = float(np.clip(np.partition(values, k, axis=None)[k], -0.4, 0.15))
        if values.max() <= 0 or (values > level).sum() < 0.7 * inside * f:   # too thin to smooth
            values, level, f = ndimage.gaussian_filter(stack, (0.25, 0.4, 0.4)), 0.4, 1
        elif others is not None:
            # Where neighbouring parts are close, cut this part out of one surface
            # smoothed from all of them with the same settings, so that adjoining
            # parts line up without slots or ledges. Away from neighbours the
            # part keeps its own surface.
            offset = PAD
            values -= level
            alone = np.pad(values, ((PAD * f, PAD * f), (0, 0), (0, 0)), constant_values=-6)
            values = None                       # the largest parts need the memory
            stack = np.pad(stack, ((PAD, PAD), (0, 0), (0, 0)))
            spacing = (STEP * PIXEL_MM, voxel_mm, voxel_mm)
            apart = distance_to(others, spacing)
            territory = distance_to(stack > 0.5, spacing)
            np.subtract(apart, territory, out=territory)
            # overlap 1 mm, so that the rounded rims of the cut lie inside the neighbour
            territory /= 2
            territory += 1.0
            # tracings jitter from slice to slice, and so would a cut made from them
            ndimage.gaussian_filter1d(territory, 2.0, axis=0, output=territory)
            shared = field(np.maximum(stack, others.astype(np.float32)), voxel_mm, 1)[0]
            if f > 1:
                finer = lambda x: ndimage.zoom(x, (len(alone) / len(x), 1, 1), order=1)
                shared, territory, apart = finer(shared), finer(territory), finer(apart)
            # (1 - free) * min(shared, territory) + free * alone, in place
            np.minimum(shared, territory, out=shared)
            del territory
            apart -= 1
            apart /= -1.5
            apart += 1
            np.clip(apart, 0, 1, out=apart)     # 1 near neighbours, 0 away from them
            shared -= alone
            shared *= apart
            shared += alone
            del apart, alone
            values, level = shared, 0.0
    if not skin:
        keep_contours(values, level, stack, (len(values) - 1) // (len(stack) - 1), voxel_mm)
    if vessel:                          # smoothing may not cut an artery
        f = (len(values) - 1) // (len(stack) - 1)
        occupied = stack if f == 1 else ndimage.zoom(stack, (len(values) / len(stack), 1, 1), order=1)
        occupied = ndimage.gaussian_filter(occupied, (0.35 * f, 0.5, 0.5))
        values = np.maximum(values - level, (occupied - 0.25) * voxel_mm)
        level = 0.0
    if values.max() <= level:
        raise ValueError('no volume')
    vertices, faces, _, _ = measure.marching_cubes(values, level)
    vertices[:, 0] = vertices[:, 0] / f - offset
    return vertices, faces.astype(np.int64)


def drop_specks(vertices, faces):
    """Remove stray bits under 5 mm3 that are tiny next to the main body."""
    i, j = faces[:, [0, 1, 2]].ravel(), faces[:, [1, 2, 0]].ravel()
    graph = sparse.coo_matrix((np.ones(len(i)), (i, j)), shape=(len(vertices),) * 2)
    count, label = sparse.csgraph.connected_components(graph, directed=False)
    if count == 1:
        return vertices, faces
    tri = vertices[faces]
    size = np.zeros(count)
    np.add.at(size, label[faces[:, 0]], np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])) / 6 * 1e9)
    size = np.abs(size)                                        # mm3
    keep = (size >= 5) | (size >= size.max() / 20)
    # Contours drawn far away are strays. Distance is to the nearest part already
    # accepted, not to the main body: toe tendons and the ends of long muscles
    # follow it in a chain of separate pieces.
    boxes = {k: (vertices[label == k].min(0), vertices[label == k].max(0)) for k in np.flatnonzero(keep)}
    todo = set(boxes) - {size.argmax()}
    reached = [boxes[size.argmax()]]
    for low, high in reached:                                     # grows while we walk it
        for k in sorted(todo):
            away = np.linalg.norm(np.maximum(np.maximum(low - boxes[k][1], boxes[k][0] - high), 0))
            if away <= (0.05 if size[k] < size.max() / 20 else 0.15):
                todo.remove(k)
                reached.append(boxes[k])
    keep[list(todo)] = False
    faces = faces[keep[label[faces[:, 0]]]]
    used, inverse = np.unique(faces, return_inverse=True)
    vertices, faces = vertices[used], inverse.reshape(-1, 3)
    return vertices, faces


def taubin(vertices, faces, rounds=6):
    i = faces[:, [0, 1, 2]].ravel()
    j = faces[:, [1, 2, 0]].ravel()
    a = sparse.coo_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), shape=(len(vertices),) * 2).tocsr()
    a.data[:] = 1
    degree = np.maximum(np.asarray(a.sum(1)).ravel(), 1)[:, None]
    for _ in range(rounds):
        for step in (0.5, -0.53):
            vertices = vertices + step * (a @ vertices / degree - vertices)
    return vertices


def normals_of(vertices, faces):
    n = np.zeros_like(vertices)
    f = np.cross(vertices[faces[:, 1]] - vertices[faces[:, 0]], vertices[faces[:, 2]] - vertices[faces[:, 0]])
    for k in range(3):
        np.add.at(n, faces[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


@functools.lru_cache(maxsize=1)
def simplifier():
    return subprocess.Popen(['node', str(ROOT / 'simplify.mjs')], stdin=subprocess.PIPE, stdout=subprocess.PIPE)


def simplify(vertices, faces, limit=60000):
    """About one triangle per 2 mm2 of surface, never moving it more than 0.25 mm."""
    tri = vertices[faces]
    area_mm2 = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1).sum() / 2 * 1e6
    target = min(int(min(max(area_mm2 / 2, 2000), limit)) * 3, faces.size)
    node = simplifier()
    node.stdin.write(struct.pack('<III', len(vertices), faces.size, target)
                     + vertices.astype('<f4').tobytes() + faces.astype('<u4').tobytes())
    node.stdin.flush()
    count = struct.unpack('<I', node.stdout.read(4))[0]
    indices = np.frombuffer(node.stdout.read(count * 4), '<u4')
    used, inverse = np.unique(indices, return_inverse=True)
    return used, inverse.reshape(-1, 3).astype(np.int64)


def to_atlas(grid, origin, voxel_px, first):
    """(slice, v, u) voxel indices -> atlas metres."""
    n = first + (grid[:, 0] - 1) * STEP
    u = origin[0] + (grid[:, 2] + 0.5) * voxel_px
    v = origin[1] + (grid[:, 1] + 0.5) * voxel_px
    return np.c_[(u - CENTRE[0]) * PIXEL_MM, (LAST_SLICE - n) * SLICE_MM, (CENTRE[1] - v) * PIXEL_MM] / 1000


@functools.lru_cache(maxsize=8)
def photo(n):
    image = np.array(Image.open(DATA / 'photos' / f'{n:04d}.jpg').convert('RGB'))      # bytes: low memory
    if n == 625:                        # this file has a corrupted band
        rows = slice(308, 334)
        image[rows] = ((photo(620)[rows].astype(np.uint16) + photo(630)[rows]) // 2).astype(np.uint8)
    return image


def tissue_colours(points, normals, stack, origin, voxel_px, first, inset_mm=1.2):
    """Sample the cut-face photographs just inside the surface."""
    def grid_of(p):
        u = p[:, 0] * 1000 / PIXEL_MM + CENTRE[0]
        v = CENTRE[1] - p[:, 2] * 1000 / PIXEL_MM
        n = LAST_SLICE - p[:, 1] * 1000 / SLICE_MM
        return np.array([(n - first) / STEP + 1, (v - origin[1]) / voxel_px - 0.5, (u - origin[0]) / voxel_px - 0.5]), u, v, n
    sample = points.copy()
    done = np.zeros(len(points), bool)
    for inset in (inset_mm, inset_mm * 0.6, inset_mm * 0.3, 0.1):   # thin walls
        candidate = points - normals * inset / 1000
        inside = ndimage.map_coordinates(stack, grid_of(candidate)[0], order=1) > 0.6
        take = inside & ~done
        sample[take] = candidate[take]
        done |= take
    sample[~done] = points[~done] - normals[~done] * 0.0001
    # Median over three levels: single photographs differ in exposure.
    colours = np.median([photo_colours(sample + [0, dy / 1000, 0], grid_of) for dy in (-2, 0, 2)], axis=0)
    # Blue embedding gel (air spaces, mouth) is not tissue: look deeper, then
    # across the boundary into the surrounding wall.
    for offset in (-2.5, 1.2, 2.5):
        gel = (colours[:, 2] > colours[:, 0] * 1.15) & (colours[:, 2] > colours[:, 1] * 1.1)
        if not gel.any():
            break
        other = photo_colours(points[gel] + normals[gel] * offset / 1000, grid_of)
        colours[gel] = np.where(((other[:, 2] > other[:, 0] * 1.15) & (other[:, 2] > other[:, 1] * 1.1))[:, None],
                                colours[gel], other)
    return colours


def soften(colours, faces):
    """One neighbour-averaging pass, removing speckle and slice striping."""
    total = colours.astype(np.float32).copy()
    count = np.ones(len(colours))
    for a, b in ((0, 1), (1, 2), (2, 0)):
        for i, j in ((faces[:, a], faces[:, b]), (faces[:, b], faces[:, a])):
            np.add.at(total, i, colours[j] * 0.25)
            np.add.at(count, i, 0.25)
    return total / count[:, None]


def even_bands(colours, height, reach_mm=40):
    """Tissue was photographed lighter or darker over stretches of slices, which
    stripes the skin: bring each 1 mm level to the tone of the levels around it."""
    level = np.rint((height - height.min()) * 1000).astype(int)
    tone = np.full((level.max() + 1, 3), np.nan)
    for i in np.unique(level):
        tone[i] = np.median(colours[level == i], axis=0)
    for c in range(3):
        known = ~np.isnan(tone[:, c])
        tone[:, c] = np.interp(np.arange(len(tone)), np.flatnonzero(known), tone[known, c])
    gain = ndimage.gaussian_filter1d(tone, reach_mm, axis=0) / np.maximum(tone, 1)
    return colours * np.clip(gain, 0.8, 1.25)[level]


def photo_colours(sample, grid_of):
    _, u, v, n = grid_of(sample)
    n = np.clip(np.rint(n / STEP) * STEP, 0, LAST_SLICE).astype(int)
    colours = np.zeros((len(sample), 3), np.float32)
    for z in np.unique(n):
        at = n == z
        image = photo(int(z))
        coords = [v[at] * PHOTO_SCALE - 0.5, u[at] * PHOTO_SCALE - 0.5]
        for c in range(3):
            colours[at, c] = ndimage.map_coordinates(image[..., c], coords, output=np.float32, order=1, mode='nearest')
    return colours


def linear(colours):
    """Photo (sRGB) bytes -> the linear vertex colours glTF and the viewer expect."""
    c = np.asarray(colours, float) / 255
    return np.rint(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) * 255).astype(np.uint8)


def glb(path, vertices, normals, colours, faces, extras):
    colour4 = np.c_[linear(colours), np.full(len(colours), 255)].astype(np.uint8)
    blobs = [vertices.astype('<f4'), normals.astype('<f4'), colour4, faces.astype('<u4').ravel()]
    views, offset = [], 0
    for blob, target in zip(blobs, (34962, 34962, 34962, 34963)):
        views.append({'buffer': 0, 'byteOffset': offset, 'byteLength': blob.nbytes, 'target': target})
        offset += blob.nbytes
    accessors = [
        {'bufferView': 0, 'componentType': 5126, 'count': len(vertices), 'type': 'VEC3',
         'min': vertices.astype('<f4').min(0).tolist(), 'max': vertices.astype('<f4').max(0).tolist()},
        {'bufferView': 1, 'componentType': 5126, 'count': len(vertices), 'type': 'VEC3'},
        {'bufferView': 2, 'componentType': 5121, 'normalized': True, 'count': len(vertices), 'type': 'VEC4'},
        {'bufferView': 3, 'componentType': 5125, 'count': faces.size, 'type': 'SCALAR'}]
    document = {'asset': {'version': '2.0', 'copyright': 'KISTI Visible Korean; contours CC BY-NC-SA 3.0'},
                'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': extras['name'], 'extras': extras}],
                'meshes': [{'name': extras['name'], 'extras': extras, 'primitives': [
                    {'attributes': {'POSITION': 0, 'NORMAL': 1, 'COLOR_0': 2}, 'indices': 3}]}],
                'buffers': [{'byteLength': offset}], 'bufferViews': views, 'accessors': accessors}
    text = json.dumps(document).encode()
    text += b' ' * (-len(text) % 4)
    binary = b''.join(b.tobytes() for b in blobs)
    path.write_bytes(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(text) + 8 + len(binary))
                     + struct.pack('<I4s', len(text), b'JSON') + text
                     + struct.pack('<I4s', len(binary), b'BIN\0') + binary)


SKIN = 'A16.0.00.001'


def without_dropouts(slices):
    """Forget up to ten slices on which a structure all but vanishes and then
    returns (untraced, or traced as a broken line); volume() interpolates them."""
    zs = range(min(slices), max(slices) + STEP, STEP)
    size = np.array([max(sum(-abs(area(p)) if hole else abs(area(p))
                             for hole, d in slices.get(z, []) for p in subpaths(d)), 0)
                     for z in zs]) * PIXEL_MM ** 2
    drop, i = set(), 1
    while i < len(size) - 1:
        before = size[max(i - 3, 0):i].min()
        if before > 10 and size[i] < 0.3 * before:
            j = i
            while j < len(size) and size[j] < 0.3 * before:
                j += 1
            if j - i <= 10 and j < len(size) and size[j:j + 3].min() >= 0.5 * before:
                drop.update(zs[i:j])
                i = j
                continue
        i += 1
    return {z: paths for z, paths in slices.items() if z not in drop}


# Tracings that step several mm inward for a few slices, leaving grooves: the
# heart wall and the front of the sacrum. Value: extra smoothing along the
# slices, in slices.
GROOVED = {'A12.1.00.001': 0.0, 'A02.2.05.001': 2.0}


def fill_grooves(stack, sigma):
    """Fill indentations under 5 slices tall."""
    filled = ndimage.grey_closing(np.pad(stack, ((5, 5), (0, 0), (0, 0))), size=(5, 1, 1))[5:-5]
    return ndimage.gaussian_filter1d(filled, sigma, axis=0) if sigma else filled


# Thin sheets that smoothing and the neighbours' cut punched full of holes: the
# diaphragm. Value: places (u, v, slice) where the tracing itself leaves a slot.
SHEETS = {'A04.4.02.001': [(836, 970, 2930)]}


def close_sheet(stack, origin, voxel_px, first, slots):
    """Close gaps under 6 mm, and the listed slots. The openings for the vena
    cava, oesophagus and aorta are wider and stay open."""
    spacing = (STEP * PIXEL_MM, voxel_px * PIXEL_MM, voxel_px * PIXEL_MM)

    def closed(mask, grow, shrink):
        pad = [int(grow / d) + 3 for d in spacing]
        grown = ndimage.distance_transform_edt(~np.pad(mask, [(p, p) for p in pad]), sampling=spacing) <= grow
        shut = ndimage.distance_transform_edt(grown, sampling=spacing) > shrink
        return shut[tuple(slice(p, -p) for p in pad)]

    out = np.maximum(stack, closed(stack > 0.5, 3.0, 3.0))
    for u, v, n in slots:
        centre = np.array([(n - first) / STEP, (v - origin[1]) / voxel_px, (u - origin[0]) / voxel_px])
        reach = 25 / np.array(spacing)
        box = tuple(slice(max(int(c - r), 0), int(c + r) + 1) for c, r in zip(centre, reach))
        patch = closed(stack[box] > 0.5, 15.0, 14.4)
        grid = np.ogrid[tuple(slice(0, k) for k in patch.shape)]
        away = sum(((g + b.start - c) * d) ** 2 for g, b, c, d in zip(grid, box, centre, spacing))
        out[box] = np.maximum(out[box], patch & (away <= 14 ** 2))
    return out


def build(structure, slices):
    skin = structure['ta'] == SKIN
    if skin:
        # The skin is traced as a ring thinner than a voxel: keep its outer
        # boundary, which is the body surface.
        slices = {z: [p for p in paths if not p[0]] for z, paths in slices.items()}
    if not skin:
        slices = without_dropouts(without_strays(slices))
    stack, origin, voxel_px, first, gaps = volume(slices, 10.0 if skin else None)
    if skin:
        # On some slices the skin ring is left open, so that only the traced band
        # fills: add what most of the 6 mm above and below agree is body.
        np.maximum(stack, ndimage.median_filter(stack, size=(13, 1, 1)), out=stack)
    grooved = structure['id'] in GROOVED
    if grooved:
        stack = fill_grooves(stack, GROOVED[structure['id']])
    sheet = structure['id'] in SHEETS
    if sheet:
        stack = close_sheet(stack, origin, voxel_px, first, SHEETS[structure['id']])
    joins = 0 if skin else reconnect(stack, voxel_px * PIXEL_MM)
    if structure['ta'].startswith('A12.2'):
        joins += bridge(stack, voxel_px * PIXEL_MM)
    others = None if skin or sheet else neighbours(structure, stack, origin, voxel_px, first)
    grid, faces = mesh(stack, voxel_px * PIXEL_MM, skin, structure['ta'].startswith('A12.2'), others, sheet)
    vertices, faces = drop_specks(to_atlas(grid, origin, voxel_px, first), faces)
    vertices = taubin(vertices, faces, 30 if grooved or sheet else 6)
    # make the winding face outward
    tri = vertices[faces]
    if np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])).sum() < 0:
        faces = faces[:, ::-1]
    normals = normals_of(vertices, faces)
    used, faces = simplify(vertices, faces, 300000 if skin else 60000)
    vertices, normals = vertices[used], normals[used]
    colours = soften(tissue_colours(vertices, normals, stack, origin, voxel_px, first), faces)
    if skin:
        colours = even_bands(colours, vertices[:, 1])
    tri = vertices[faces]
    report = {'volume_ml': float(np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])).sum() / 6 * 1e6),
              'voxel_mm': float(voxel_px * PIXEL_MM), 'gaps': gaps, 'joins': joins, 'triangles': len(faces)}
    np.savez_compressed(OUT / 'mesh' / f"{structure['id']}.npz", positions=vertices.astype(np.float32),
                        normals=normals.astype(np.float32), colours=np.clip(colours, 0, 255).astype(np.uint8),
                        faces=faces.astype(np.uint32), report=json.dumps(report))
    write_glb(structure, np.load(OUT / 'mesh' / f"{structure['id']}.npz"))
    return report


def write_glb(structure, data):
    glb(OUT / 'glb' / f"{structure['id']}.glb", data['positions'], data['normals'], data['colours'],
        data['faces'].astype(np.int64),
        {'sourceId': structure['id'], 'ta98': structure['ta'], 'name': structure['name'],
         'latin': structure['latin'], 'smpRow': structure['row']})


def refile_skin(structures, contours):
    """A body outline drawn into another structure's file goes back to the skin.
    Nothing else is 30 cm wide on one slice (the right omohyoid's file holds
    the skin of slice 1535)."""
    skin = str(next(s['block'] for s in structures if s['ta'] == SKIN))
    for block, slices in contours.items():
        if block == skin:
            continue
        for z, paths in slices.items():
            outline = [any(np.ptp(p, axis=0).max() > 1500 for p in subpaths(d)) for _, d in paths]
            if any(outline):
                print('skin outline of slice', z, 'moved from block', block, file=sys.stderr)
                contours[skin].setdefault(z, []).extend(p for p, o in zip(paths, outline) if o)
                slices[z] = [p for p, o in zip(paths, outline) if not o]


def load():
    structures = json.load(open(OUT / 'structures.json'))['structures']
    contours = json.load(open(OUT / 'contours.json'))
    refile_skin(structures, contours)
    def slices_of(s):
        return {int(z): p for z, p in contours[str(s['block'])].items()}

    CONTEXT.update(structures=structures, slices_of=slices_of, boxes={})
    return structures, slices_of


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', nargs='*')
    parser.add_argument('--seconds', type=float, default=270)
    args = parser.parse_args()
    for folder in ('mesh', 'glb'):
        (OUT / folder).mkdir(exist_ok=True)
    structures, slices_of = load()
    todo = [s for s in structures if (s['id'] in args.only if args.only else
            not (OUT / 'glb' / f"{s['id']}.glb").exists())]
    todo.sort(key=lambda s: s['slices'][0])          # neighbours share photos
    start, failed = time.time(), []
    for i, s in enumerate(todo):
        if time.time() - start > args.seconds:
            print('stopped on time,', len(todo) - i, 'left')
            break
        try:
            report = build(s, slices_of(s))
            if args.only:
                print(s['id'], s['name'], report)
        except Exception as error:
            failed.append((s['id'], s['name'], repr(error)))
    print('built', len(list((OUT / 'glb').glob('*.glb'))), 'of', len(structures), '; failed', failed)

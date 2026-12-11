"""Overlay mesh cross-sections on the source contours: axial, coronal, sagittal.

  python3 verify.py ID    -> out/verify/ID.png and surface error in mm,
                             before and after smoothing.
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree
from build import *


def section(vertices, faces, axis, value):
    """Segments where the mesh crosses the plane vertices[:, axis] == value."""
    d = vertices[:, axis] - value + 1e-9
    cross = faces[(d[faces] > 0).any(1) & (d[faces] < 0).any(1)]
    segments = []
    for tri in cross:
        ends = [vertices[a] + (vertices[b] - vertices[a]) * d[a] / (d[a] - d[b])
                for a, b in zip(tri, np.roll(tri, -1)) if (d[a] > 0) != (d[b] > 0)]
        segments.append(ends[:2])
    return np.array(segments)


def to_pixels(p):
    return np.c_[p[:, 0] * 1000 / PIXEL_MM + CENTRE[0], CENTRE[1] - p[:, 2] * 1000 / PIXEL_MM,
                 LAST_SLICE - p[:, 1] * 1000 / SLICE_MM]


structures, slices_of = load()
s = next(x for x in structures if x['id'] == sys.argv[1])
slices = slices_of(s)
stack, origin, voxel_px, first, _ = volume(slices)
final = np.load(OUT / 'mesh' / f"{s['id']}.npz")
vertices, faces = final['positions'].astype(float), final['faces']
grid, raw_faces = measure.marching_cubes(stack, 0.5)[:2]
raw = to_atlas(grid, origin, voxel_px, first)

for label, v, f in (('unsmoothed', raw, raw_faces), ('final', vertices, faces)):
    errors = []
    for z in sorted(slices)[2:-2]:
        segments = section(v, f, 1, (LAST_SLICE - z) * SLICE_MM / 1000)
        if not len(segments):
            continue
        mid = to_pixels(segments.mean(1))[:, :2]
        edge = []
        for hole, d in slices[z]:
            for p in subpaths(d):
                for a, b in zip(p, np.roll(p, -1, 0)):
                    edge.extend(a + (b - a) * np.linspace(0, 1, int(np.linalg.norm(b - a)) + 2)[:, None])
        errors.extend(cKDTree(edge).query(mid)[0] * PIXEL_MM)
    print(label, 'mesh-to-contour mm: median %.2f, 95th %.2f, max %.2f' %
          (np.median(errors), np.percentile(errors, 95), max(errors)))


def panel(image, lines, scale):
    image = Image.fromarray(image.astype(np.uint8)).resize((int(image.shape[1] * scale[0]), int(image.shape[0] * scale[1])))
    draw = ImageDraw.Draw(image)
    for colour, segments in lines:
        for a, b in segments:
            draw.line([tuple(a), tuple(b)], fill=colour, width=1)
    return image


panels = []
zs = sorted(slices)
for z in (zs[len(zs) // 5], zs[len(zs) // 2], zs[4 * len(zs) // 5]):
    polygons = [p for hole, d in slices[z] for p in subpaths(d)]
    points = np.vstack(polygons)
    low, high = points.min(0) - 40, points.max(0) + 40
    box = (low * PHOTO_SCALE).astype(int), (high * PHOTO_SCALE).astype(int)
    crop = photo(z)[box[0][1]:box[1][1], box[0][0]:box[1][0]]
    zoom = 460 / max(crop.shape[:2])
    place = lambda q: (q * PHOTO_SCALE - box[0]) * zoom
    contour = [(a, b) for p in polygons for a, b in zip(place(p), place(np.roll(p, -1, 0)))]
    cut = section(vertices, faces, 1, (LAST_SLICE - z) * SLICE_MM / 1000)
    panels.append(panel(crop, [((0, 255, 0), contour),
                               ((255, 255, 0), [place(to_pixels(x)[:, :2]) for x in cut])], (zoom, zoom)))

# coronal (cut along v) and sagittal (cut along u) through the label volume
occupied = np.argwhere(stack > 0.5)
for axis_grid, axis_mesh, other in ((1, 2, 2), (2, 0, 1)):
    index = int(np.median(occupied[:, axis_grid]))
    plane = np.take(stack, index, axis=axis_grid)
    probe = np.zeros((1, 3))
    probe[0, axis_grid] = index
    cut = section(vertices, faces, axis_mesh, to_atlas(probe, origin, voxel_px, first)[0][axis_mesh])
    ratio = STEP * SLICE_MM / (voxel_px * PIXEL_MM)
    zoom = 460 / max(plane.shape[0] * ratio, plane.shape[1])
    scale = (zoom, zoom * ratio)
    edge = (plane > 0.5) ^ ndimage.binary_erosion(plane > 0.5)
    shown = np.dstack([plane * 60] * 3)
    shown[edge] = (0, 255, 0)
    lines = []
    for segment in cut:
        q = to_pixels(segment)
        column = (q[:, 0 if other == 2 else 1] - origin[0 if other == 2 else 1]) / voxel_px
        row = (q[:, 2] - first) / STEP + 1.5
        lines.append(np.c_[column * scale[0], row * scale[1]])
    panels.append(panel(shown, [((255, 255, 0), lines)], scale))

sheet = Image.new('RGB', (sum(p.width for p in panels) + 40, max(p.height for p in panels)), (30, 30, 30))
x = 0
for p in panels:
    sheet.paste(p, (x, 0))
    x += p.width + 10
(OUT / 'verify').mkdir(exist_ok=True)
sheet.save(OUT / 'verify' / f"{s['id']}.png")

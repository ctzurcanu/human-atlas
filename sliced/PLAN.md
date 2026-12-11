For Human Atlas from https://archive.org/download/VhkHorizontalSegmented/

Recommendations:

Use this directory (sliced) for all the work.
Use SVG → 3D Slicer for the first mesh, then Python + Blender for batch production. Use the SVGs for geometry and the original slice photographs for tissue color.
Use https://github.com/ctzurcanu/smp/ for naming structures from TA
1. Mesh: Render the named SVG contours for one structure into lossless binary masks with resvg (https://github.com/linebender/resvg?utm_source=chatgpt.com). Stack them in slice order with verified X/Y/Z spacing, then import the stack into 3D Slicer (https://slicer.readthedocs.io/en/latest/user_guide/modules/segmentations.html?utm_source=chatgpt.com) as a label map and generate a closed surface. Once it looks right, automate per-structure extraction with scikit-image’s marching cubes (https://scikit-image.org/docs/stable/api/skimage.measure.html#skimage.measure.marching_cubes). Use separate masks for overlapping structures so one label can’t erase another.
2. Texture: Register the mesh to the original, unpainted color slices. Sample RGB just inside the boundary so you don’t pick up neighboring tissue. Start with vertex colors in GLB; unwrap and bake a UV texture in Blender only if you need finer detail. If the segmented JPEGs contain artificial label colors, use those for highlighting, not tissue texture.
3. Verify: Start with one kidney. Overlay mesh cross-sections on the original SVG contours in axial, coronal and sagittal views before and after smoothing. Keep the source structure ID on the GLB so it stays selectable in Atlas.
The resulting color is sampled from cut tissue, not a photograph of the intact organ’s surface. 

## Findings and changes (build of 2026-12-10)

- `VhkHorizontalSegmented` SVGs hold only a body mask. Its `s*.jpg` colour images label organ classes, not named structures.
- Named contours come from https://archive.org/details/VhmHorizontalVkhVer1 (CC BY-NC-SA 3.0); names from the TA98 tables in https://github.com/ctzurcanu/smp (ODbL).
- Photos: the 1000 px set from `VhkHorizontalSegmented`. Contour pixel and slice number are 0.2 mm; files are every 1 mm.
- Rasterised with Pillow (nonzero, 4x supersampling) instead of resvg; simplified with meshoptimizer. 3D Slicer and Blender were not needed.
- Names: contour titles number the table rows slice by slice, so `index.py` aligns them in order. 937 of 939 rows are named; the two without contours repeat the spinal cord and integument. No contour run is left unnamed.
- Surfaces: one-slice ledges removed and steps rounded (at most 1 mm), thin sheets kept; tubes are rejoined across jumps and gaps up to 5 mm. Tissue colour is the median over three slices.
- Small bones and vessels are interpolated between the 1 mm slices, so slanted shapes do not stair-step. Arteries are joined across tracing gaps up to 12 mm (these stretches are interpolated, not traced). Both deep arteries of the thigh and the anterior interventricular branch keep a longer gap.
- Hand traces: right proximal phalanges II, III and V come from `traces.json`, traced by Claude on the colour photographs (the source has only fragments, and ran metatarsals II, III and V into their bases). Less exact than the source tracing; worth an anatomist's check.
- Rights: KISTI permission was obtained many years ago (stated by the project owner), so the archive.org licence labels do not block use of the tissue colours.

## Run

    python3 fetch.py && python3 index.py
    python3 build.py        # repeat until "built N of N" (resumes; a stage may stop on the memory limit)
    python3 pack.py
    python3 verify.py A08.1.01.001-R

## Horizontal cuts and ripples (2026-12-10/11)
- Neighbouring same-tissue parts are cut from one shared surface, 1 mm overlap, with the cut smoothed along the slices.
- Smoothing along the slices (at most 1.5 mm): 2 slices for large parts, with a 5-slice median; 1.3 mm for the finer-resolution parts. Contours that smoothing would erase (under half covered) are put back. Remaining: some grooves on the heart and sacrum. 858 of 93,367 contours are under a quarter covered; kidney mesh-to-contour median 0.23 mm, 95th 0.75 mm.
- Tracing repairs: canvas-sized and hairline paths ignored, 1-10 slice dropouts interpolated, open skin rings filled from 6 mm above and below.
- Skin colour: photographic light/dark stretches evened out by height.
- Photo 0625 has a corrupted band (same file at the source), filled from 0620 and 0630.
- The skin outline of slice 1535 sits in the right omohyoid file; load() files body-wide outlines back under the skin.
- Heart and sacrum (GROOVED in build.py): indentations under 5 slices filled, sacrum also smoothed along the slices. Volumes 232→247 ml and 215→231 ml; heart mesh-to-contour 95th percentile 0.98→1.42 mm.
- Diaphragm (SHEETS in build.py): meshed straight from the traced voxels, gaps under 6 mm and one slot at (836, 970, 2930) closed, no neighbour cut. Volume 271→380 ml; mesh-to-contour 95th percentile 2.63→1.52 mm.

## Publishing

`pack.py` writes `public/models/sliced-vk` (catalogue plus gzipped geometry). The Pages workflow moves that geometry out of the site, and the viewer loads it from the repository at the deployed commit. Rebuilt geometry gets new file names.

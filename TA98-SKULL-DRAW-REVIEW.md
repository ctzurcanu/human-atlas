# TA98 skull geometry review

The review covers the ethmoid and mandible in both system packages. The original male catalogue SHA-256 was `98e5ad7faa33436102c3614344782152c33cdff613f44d72e05a3a1649effd71`. The hierarchy comes from the local [TA98 database](https://github.com/mhalle/ta98-sqlite). Both bones are unpaired. No terms below are sex restricted.

A dash indicates a missing separate source. DMTA IDs in the inventory identify historical candidates excluded from active anatomy.

## Source repair plan

The two tables inventory the shared TA98 descendants for both sexes. Female regional assignments retain their source uncertainty. A named notch is a boundary, and an assigned patch alone cannot establish its anatomy. The female jaw is the union of its ten material regions. The female ethmoid is an open cranial partition with shared coordinates along the nasal, lacrimal, vomer, palatine and maxillary boundaries. Preserve its unjoined rims. Do not manufacture separate caps on these interfaces.

For the male jaw use Bone, Cartilage and Suture-1 together, with shared uncapped seams. Separate superfluous interior sheets from native exterior triangles, retain matched cartilage edges and audit the existing tunnels. For the male ethmoid remove nonmanifold fins, split the collinear T-junction, and inspect the seven-edge tear against its intact opposite-side fan. Restrict any retriangulation to defects. Preserve the original frame, surrounding surfaces, texture islands and material IDs. Treat contact with teeth, air cells and adjacent cranial bones as unverified. Do not accept an opening on the strength of a provisional region. Inspect both outer and cut surfaces and verify edge incidence, winding, connectivity, intersections, signed volume and local displacement before use.

## Installed geometry

Counts below use the compressed model banks before any rendering filter. Only exactly equal positions are welded for measurement. The mandibular counts include all materials, so shared material seams do not count as open borders. CGAL intersection counts omit degenerate triangles.

| Surface | Triangles | Open edges | Nonmanifold edges | Intersecting pairs | Final topology |
|---|---:|---:|---:|---:|---|
| Male ethmoid | 4,215 → 8,772 | 15 → 0 | 14 → 0 | 37 → 0 | Closed, genus 38, 16.444 mL |
| Male mandible | 18,838 → 21,406 | 6 → 0 | 64 → 0 | 8 → 0 | Closed, genus 6, 51.607 mL |
| Female ethmoid | 9,921 → 10,015 | 781 matched rim edges | 1 → 0 | 53 → 0 | Two open patches, no pinches |
| Female right lacrimal | 832 | 166 | 0 | 0 | Two open patches |
| Female frontal | 9,224 unchanged | 354 | 0 | 144 → 0 | Ten original sheets |
| Female sphenoid | 14,114 → 14,123 | 682 → 679 | 0 | 49 → 0 | One open partition |
| Female mandible | 11,648 → 13,836 | 0 | 0 | 0 | Closed, genus 0, 36.240 mL |

The initial male ethmoid repair removed fins, split a collinear edge and used the opposite fan to close a seven-edge tear. The rebuilt cribriform plate has 19 passages on each side. All 608 clearance rays passed. The superior conchae, ethmoidal bullae and uncinate processes join the lateral masses. The free margins stay separate across the semilunar hiatus. The 38 openings account for the full genus. Their position and the new relief are illustrative. Individual nerve fibres have not been registered.

The male mandible now includes two superior and two smaller inferior mental spines in its posterior symphyseal cortex. See the [attachment and muscle review](TA98-JAW-MUSCLE-REVIEW.md). Oblique cuts trace both canals from the mandibular foramina toward the mental foramina. The selection follows the existing canal walls. The source has 14 sockets and lacks third molars. The arch follows 13 crests between successive socket rims. Four interradicular saddles lie inside the molar sockets. The labial and buccal markings follow projections from the four incisor, two canine and four premolar sockets. Separate molar eminences are indistinct. Socket margins remain angular. Smaller loops in the mesh have uncertain anatomical identities.

On the female ethmoid, separating two pinched fans and transferring one triangle to the right lacrimal resolved three rim pinches. Splitting 133 edges matched existing subdivisions on adjacent bones. Each of the 781 oriented rim edges now has exactly one reverse edge on another bone. No cap or solid section fill spans these seams. The female partition lacks paired surfaces for the male cribriform reconstruction.

The female frontal repair moved shared interior positions together while retaining all external edges. The sphenoid repair removed 20 collapsed triangles, split a missed edge subdivision and locally refined the surface near pituitary vessels. Both bones were checked across all their material regions. No self-intersections, pinched vertices or duplicate faces were detected in the tested assemblies.

Local comparisons of changed triangles against nearby sources found no new intersected opposing faces. Existing soft tissue contacts, including nasal lining and vessels near the pituitary, remain. Exterior views and cross-sections were reviewed. Neither these local checks nor the region assignments establish whole-skull fit or clinical accuracy.

## Primary surface ownership

The male cribriform plate, crista galli, perpendicular plate and paired labyrinths cover 1,952, 252, 281 and 6,287 triangles respectively. The earlier regions missed 140 triangles and shared 44. The revised boundary follows edge-connected paths on the bone. Each of the 8,772 triangles belongs to one primary region, including every passage wall in the cribriform plate. Finer landmarks can be selected within a primary region. The two sides of the labyrinth stay separate. This is an anatomical interpretation of the available mesh. Neither the suture margins nor the individual foramina have specimen-level validation.

The nearest sampled anterior flange vertex was 1.50 mm from the male frontal surface. The interval contains nearby mucosa, olfactory nerves, falx and vascular structures. No bony bridge was inserted. The female source has open interfaces and lacks complete matching structures for this division. It retains its native seams.

The male body and paired rami contain 16,958 and 2,508 faces respectively. The oblique line on each model follows its own external ramus and jaw body. The viewer interpolates the highlight on the addressed host triangles. It does not add any anatomical surface to the model or change the selection or section geometry.

## Selection coverage

The 17 historical ethmoid and 37 mandibular DMTA overlays remain excluded. The [region index](app/data/ta98-skull-regions.json) maps 49 male terms to triangle ranges on the delivered bones. Two further terms show illustrative variants only on selection. Three air-cell groups use existing paired meshes. Together these address all 54 old links. Openings and intervals use their walls or margins, leaving the spaces empty. The viewer isolates the applicable carriers and highlights only the requested facets. The female index contains 17 regional selections and one optional variant in addition to the two whole bones. The inventory below records the original sources. Per-region notes in the index describe provisional limits.

The next muscle pass groups both legs by their [anterior](https://www.ncbi.nlm.nih.gov/sites/books/NBK539725/), lateral and [posterior compartments](https://www.ncbi.nlm.nih.gov/sites/books/NBK537340/), including separate superficial and deep posterior groups. Each posterior group uses distinct source members. Five male concept bindings that placed jaw, digestive or urinary anatomy under unrelated muscle terms were corrected.

[Repair data](geometry/ta98-skull-repairs.json) use the original bank hashes, triangle numbers and vertex indices. The [replay tool](server/ta98-skull-repairs.mjs) checks the installed arrays against the retained input banks. [Geometry verification](geometry/verify_ta98_skull.py) checks connectivity, vertex links, winding, intersections, seams, Euler characteristic and signed volume.

```sh
python3 -m geometry_tools.runtime --seconds 45 -- node server/ta98-skull-repairs.mjs
python3 -m geometry_tools.runtime --seconds 115 -- .local-models/geometry-tools-env/bin/python geometry/verify_ta98_skull.py
python3 -m geometry_tools.runtime --seconds 35 -- .local-models/geometry-tools-env/bin/python geometry/ta98_skull_regions.py
```

## Rendering checks

The male viewer retains 1,998 other provisional component overlays separately from the native whole meshes. The female viewer draws one double-sided sheet for each of 47 reference suture ribbons after checking every reverse index. This avoids 4,000 redundant triangles and recovers 4,059 normals. The remaining 139 ribbon normals have ambiguous incident directions. The ribbons mark provisional boundaries and do not establish suture thickness.

The viewer still filters 13,206 male and 3,436 female zero-area triangles across other active independent meshes. These counts refer to rendering cleanup and exclude the repaired skull surfaces.

## Ethmoid bone

| TA98 | Parent | Term and Latin name | Representation | Package source IDs | Female source IDs |
|---|---|---|---|---|---|
| A02.1.07.001 | A02.1.00.001 | ethmoid, os ethmoidale, ethmoidal bone | whole bone | `ZA:Ethmoid bone` | `BDX:skull:ethmoid_bone` |
| A02.1.07.002 | A02.1.07.001 | cribriform plate, lamina cribrosa | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.002` | — |
| A02.1.07.003 | A02.1.07.001 | cribriform foramina, foramina cribrosa | opening | `DMTA:ZA:Ethmoid bone:A02.1.07.003` | — |
| A02.1.07.004 | A02.1.07.001 | crista galli, crista galli | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.004` | — |
| A02.1.07.005 | A02.1.07.004 | ala of crista galli, ala cristae galli | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.005` | — |
| A02.1.07.006 | A02.1.07.001 | perpendicular plate, lamina perpendicularis, perpendicular plate OF ethmoid | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.006` | — |
| A02.1.07.007 | A02.1.07.001 | ethmoidal labyrinth, labyrinthus ethmoidalis | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.007` | — |
| A02.1.07.008 | A02.1.07.007 | anterior ethmoidal cells, cellulae ethmoidales anteriores, anterior ethmoidal cells OF ethmoidal labyrinth | space or passage | `ZA:Anterior cells of ethmoid bone.l`, `ZA:Anterior cells of ethmoid bone.r`, `DMTA:ZA:Ethmoid bone:A02.1.07.008` | — |
| A02.1.07.009 | A02.1.07.007 | middle ethmoidal cells, cellulae ethmoidales mediae, middle ethmoidal cells OF ethmoidal labyrinth | space or passage | `ZA:Middle cells of ethmoid bone.l`, `ZA:Middle cells of ethmoid bone.r`, `DMTA:ZA:Ethmoid bone:A02.1.07.009` | — |
| A02.1.07.010 | A02.1.07.007 | posterior ethmoidal cells, cellulae ethmoidales posteriores, posterior ethmoidal cells OF ethmoidal labyrinth | space or passage | `ZA:Posterior cells of ethmoid bone.l`, `ZA:Posterior cells of ethmoid bone.r`, `DMTA:ZA:Ethmoid bone:A02.1.07.010` | — |
| A02.1.07.011 | A02.1.07.007 | orbital plate, lamina orbitalis | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.011` | — |
| A02.1.07.012 | A02.1.07.007 | supreme nasal concha, concha nasalis suprema | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.012` | — |
| A02.1.07.013 | A02.1.07.007 | superior nasal concha, concha nasalis superior, superior nasal concha OF ethmoidal labyrinth | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.013` | — |
| A02.1.07.014 | A02.1.07.007 | middle nasal concha, concha nasalis media, middle nasal concha OF ethmoidal labyrinth | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.014` | — |
| A02.1.07.015 | A02.1.07.007 | ethmoidal bulla, bulla ethmoidalis, ethmoidal bulla OF ethmoidal labyrinth | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.015` | — |
| A02.1.07.016 | A02.1.07.007 | uncinate process, processus uncinatus, uncinate process OF ethmoidal labyrinth | bony region or relief | `DMTA:ZA:Ethmoid bone:A02.1.07.016` | — |
| A02.1.07.017 | A02.1.07.007 | ethmoidal infundibulum, infundibulum ethmoidale, ethmoidal infundibulum OF ethmoidal labyrinth | space or passage | `DMTA:ZA:Ethmoid bone:A02.1.07.017` | — |
| A02.1.07.018 | A02.1.07.007 | hiatus semilunaris, hiatus semilunaris | opening | `DMTA:ZA:Ethmoid bone:A02.1.07.018` | — |

## Mandible

| TA98 | Parent | Term and Latin name | Representation | Package source IDs | Female source IDs |
|---|---|---|---|---|---|
| A02.1.15.001 | A02.1.01.001 | mandible, mandibula | whole bone | `ZA:Mandible:Bone`, `ZA:Mandible:Cartilage`, `ZA:Mandible:Suture-1` | `BONE:LOCAL_female_mandible_960:* (union)` |
| A02.1.15.002 | A02.1.15.001 | body of mandible, corpus mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.002` | `BONE:LOCAL_female_mandible_960:A02.1.15.002` |
| A02.1.15.003 | A02.1.15.002 | base of mandible, basis mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.003` | `BONE:LOCAL_female_mandible_960:A02.1.15.003` |
| A02.1.15.004 | A02.1.15.002 | mandibular symphysis, symphysis mandibulae | bony region or relief (variant) | `DMTA:ZA:Mandible:A02.1.15.004` | `BONE:LOCAL_female_mandible_960:A02.1.15.004` |
| A02.1.15.005 | A02.1.15.002 | mental protuberance, protuberantia mentalis | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.005` | `BONE:LOCAL_female_mandible_960:A02.1.15.005` |
| A02.1.15.006 | A02.1.15.002 | mental tubercle, tuberculum mentale | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.006` | — |
| A02.1.15.007 | A02.1.15.002 | mental foramen, foramen mentale | opening | `DMTA:ZA:Mandible:A02.1.15.007` | — |
| A02.1.15.008 | A02.1.15.002 | oblique line, linea obliqua, oblique line OF body of mandible | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.008` | — |
| A02.1.15.009 | A02.1.15.002 | digastric fossa, fossa digastrica | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.009` | — |
| A02.1.15.010 | A02.1.15.002 | superior mental spine, spina mentalis superior, spina geni superior, superior genial spine | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.010` | — |
| A02.1.15.011 | A02.1.15.002 | inferior mental spine, spina mentalis inferior, spina geni inferior, inferior genial spine | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.011` | — |
| A02.1.15.012 | A02.1.15.002 | mylohyoid line, linea mylohyoidea | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.012` | — |
| A02.1.15.013 | A02.1.15.002 | mandibular torus, torus mandibularis | bony region or relief (variant) | `DMTA:ZA:Mandible:A02.1.15.013` | — |
| A02.1.15.014 | A02.1.15.002 | sublingual fossa, fovea sublingualis | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.014` | — |
| A02.1.15.015 | A02.1.15.002 | submandibular fossa, fovea submandibularis | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.015` | — |
| A02.1.15.016 | A02.1.15.002 | alveolar part, pars alveolaris, alveolar part OF body of mandible | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.016` | `BONE:LOCAL_female_mandible_960:A02.1.15.016` |
| A02.1.15.017 | A02.1.15.016 | alveolar arch, arcus alveolaris, alveolar arch OF alveolar part OF body of mandible | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.017` | — |
| A02.1.15.018 | A02.1.15.016 | dental alveoli, alveoli dentales, dental alveoli OF alveolar part OF body of mandible | space or passage | `DMTA:ZA:Mandible:A02.1.15.018` | — |
| A02.1.15.019 | A02.1.15.016 | interalveolar septa, septa interalveolaria, interalveolar septa OF alveolar part OF body of mandible | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.019` | — |
| A02.1.15.020 | A02.1.15.016 | interradicular septa, septa interradicularia, interradicular septa OF alveolar part OF body of mandible | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.020` | — |
| A02.1.15.021 | A02.1.15.016 | alveolar yokes, juga alveolaria, alveolar yokes OF alveolar part OF body of mandible | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.021` | — |
| A02.1.15.022 | A02.1.15.016 | retromolar triangle, trigonum retromolare | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.022` | — |
| A02.1.15.023 | A02.1.15.016 | retromolar fossa, fossa retromolaris | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.023` | — |
| A02.1.15.024 | A02.1.15.001 | ramus of mandible, ramus mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.024` | `BONE:LOCAL_female_mandible_960:A02.1.15.024` |
| A02.1.15.025 | A02.1.15.024 | angle of mandible, angulus mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.025` | — |
| A02.1.15.026 | A02.1.15.024 | masseteric tuberosity, tuberositas masseterica | bony region or relief (variant) | `DMTA:ZA:Mandible:A02.1.15.026` | — |
| A02.1.15.027 | A02.1.15.024 | pterygoid tuberosity, tuberositas pterygoidea | bony region or relief (variant) | `DMTA:ZA:Mandible:A02.1.15.027` | — |
| A02.1.15.028 | A02.1.15.024 | mandibular foramen, foramen mandibulae | opening | `DMTA:ZA:Mandible:A02.1.15.028` | — |
| A02.1.15.029 | A02.1.15.028 | lingula, lingula mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.029` | — |
| A02.1.15.030 | A02.1.15.028 | mandibular canal, canalis mandibulae | space or passage | `DMTA:ZA:Mandible:A02.1.15.030` | — |
| A02.1.15.031 | A02.1.15.024 | mylohyoid groove, sulcus mylohyoideus | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.031` | — |
| A02.1.15.032 | A02.1.15.024 | coronoid process, processus coronoideus, coronoid process OF ramus of mandible | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.032` | `BONE:LOCAL_female_mandible_960:A02.1.15.032` |
| A02.1.15.033 | A02.1.15.024 | temporal crest, crista temporalis | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.033` | — |
| A02.1.15.034 | A02.1.15.024 | mandibular notch, incisura mandibulae | boundary or relief | `DMTA:ZA:Mandible:A02.1.15.034` | `BONE:LOCAL_female_mandible_960:A02.1.15.034` |
| A02.1.15.035 | A02.1.15.024 | condylar process, processus condylaris | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.035` | — |
| A02.1.15.036 | A02.1.15.035 | head of mandible, caput mandibulae, condylus mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.036` | `BONE:LOCAL_female_mandible_960:A02.1.15.036` |
| A02.1.15.037 | A02.1.15.035 | neck of mandible, collum mandibulae | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.037` | `BONE:LOCAL_female_mandible_960:A02.1.15.037` |
| A02.1.15.038 | A02.1.15.035 | pterygoid fovea, fovea pterygoidea | bony region or relief | `DMTA:ZA:Mandible:A02.1.15.038` | — |

## Second pass plan and adjoining interfaces

Use the 56 ethmoid and mandible rows above as the part inventory. The existing bilateral anterior, middle and posterior air-cell selections A02.1.07.008–010 survive independently in both sexes. Their surfaces represent spaces, not bone. The historical seeds have no evidentiary value. Check cranial anatomy against [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK544328/), [orbital relationships](https://pmc.ncbi.nlm.nih.gov/articles/PMC7561451/) and the [mandible reference](https://www.kenhub.com/en/library/anatomy/the-mandible). Use the subjects' own coordinates, named nerve trajectories, teeth and local relief. The desktop reference application was not running.

The lacrimal inventory follows the same TA98 hierarchy. Both sides are present. The right side alone is adjacent to the ethmoid corner being repaired.

| TA98 | Parent | Structure | Source |
|---|---|---|---|
| A02.1.09.001 | A02.1.00.001 | Lacrimal bone | Female BDX:skull:lacrimal_bone:left and :right. Male ZA:Lacrimal bone.l and .r with Bone-6 and Suture-3/4/5/7 |
| A02.1.09.002 | A02.1.09.001 | Posterior lacrimal crest, relief | No separate source |
| A02.1.09.003 | A02.1.09.001 | Lacrimal groove, boundary | No separate source |
| A02.1.09.004 | A02.1.09.001 | Lacrimal hamulus, process | No separate source |

* Shared tissue interface. At the right ethmoid–lacrimal junction, test reassigning the isolated triangle bounded by two edges of the other patch. Preserve its exact orientation and positions across the union, keep matched rim normals and remove the collapsed lacrimal face. Reject if either patch acquires new pinches or crossings.
* Adjacent unjoined. At each sphenoid contact separate the closed interior fan from the open border vertex. Keep every point of the sphenoid-facing rim, all other cranial rims and the adjacent skull fixed. Check link cycles, open paths, connected surfaces, crossings and displacement in the original frame. Do not seal cranial partitions.
* Shared tissue interface. For both jaws and ethmoids use original indexed faces where available. Keep homologous selections in subject coordinates. Regions follow parent bone and material boundaries. Narrow reliefs use surface traces. Test each for continuity and correspondence. Keep overlapping parent selections as references to the same facets. No solid plug represents a foramen or canal. Keep uncertain or absent variants separate from measured structures.
* Adjacent unjoined. The jaws remain fixed relative to tooth sockets, inferior alveolar and mental nerves, temporomandibular surfaces and muscle origins. The cribriform roof adjoins the olfactory and nasal structures. Do not infer air passage, tooth contact or nerve clearance from proximity alone.

### Female fronto-ethmoidal interface

The complete frontal surface is the union of the nine BONE:BDX_skull_frontal_bone records. Its other boundaries and its pre-existing internal crossings remain outside the local repair. Only interior points at the ethmoid contacts may move. Require no new self-crossing pairs, no new crossings with third structures, preserved winding and positive orientation relative to the original faces. Preserve all outer seams. The frontal carrier is a source label and does not establish a true squamous boundary. The ethmoid rim must match its neighbors edge for edge, including existing subdivision points. Do not reroute the olfactory path.

| Code | Parent | Term | Type | Female source |
|---|---|---|---|---|
| A02.1.03.001 | A02.1.00.001 | frontal bone | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.002, BONE:BDX_skull_frontal_bone:A02.1.03.004, BONE:BDX_skull_frontal_bone:A02.1.03.005, BONE:BDX_skull_frontal_bone:A02.1.03.006, BONE:BDX_skull_frontal_bone:A02.1.03.008, BONE:BDX_skull_frontal_bone:A02.1.03.011, BONE:BDX_skull_frontal_bone:A02.1.03.014, BONE:BDX_skull_frontal_bone:A02.1.03.019, BONE:BDX_skull_frontal_bone:A02.1.03.022 |
| A02.1.03.002 | A02.1.03.001 | squamous part | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.002 |
| A02.1.03.003 | A02.1.03.002 | external surface | surface or relief | Missing separate source |
| A02.1.03.004 | A02.1.03.003 | frontal tuber | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.004 |
| A02.1.03.005 | A02.1.03.003 | superciliary arch | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.005 |
| A02.1.03.006 | A02.1.03.003 | glabella | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.006 |
| A02.1.03.007 | A02.1.03.003 | frontal suture | opening or boundary | Missing separate source |
| A02.1.03.008 | A02.1.03.003 | supra-orbital margin | opening or boundary | BONE:BDX_skull_frontal_bone:A02.1.03.008 |
| A02.1.03.009 | A02.1.03.008 | supra-orbital foramen | opening or boundary | Missing separate source |
| A02.1.03.010 | A02.1.03.008 | frontal notch | opening or boundary | Missing separate source |
| A02.1.03.011 | A02.1.03.002 | temporal surface | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.011 |
| A02.1.03.012 | A02.1.03.011 | parietal margin | opening or boundary | Missing separate source |
| A02.1.03.013 | A02.1.03.011 | temporal line | opening or boundary | Missing separate source |
| A02.1.03.014 | A02.1.03.011 | zygomatic process | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.014 |
| A02.1.03.015 | A02.1.03.002 | internal surface | surface or relief | Missing separate source |
| A02.1.03.016 | A02.1.03.015 | frontal crest | surface or relief | Missing separate source |
| A02.1.03.017 | A02.1.03.015 | groove for superior sagittal sinus | opening or boundary | Missing separate source |
| A02.1.03.018 | A02.1.03.015 | foramen caecum | opening or boundary | Missing separate source |
| A02.1.03.019 | A02.1.03.001 | nasal part | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.019 |
| A02.1.03.020 | A02.1.03.019 | nasal spine | surface or relief | Missing separate source |
| A02.1.03.021 | A02.1.03.019 | nasal margin | opening or boundary | Missing separate source |
| A02.1.03.022 | A02.1.03.001 | orbital part | surface or relief | BONE:BDX_skull_frontal_bone:A02.1.03.022 |
| A02.1.03.023 | A02.1.03.022 | orbital surface | surface or relief | Missing separate source |
| A02.1.03.024 | A02.1.03.023 | trochlear spine | surface or relief | Missing separate source |
| A02.1.03.025 | A02.1.03.023 | trochlear fovea | surface or relief | Missing separate source |
| A02.1.03.026 | A02.1.03.023 | fossa for lacrimal gland | surface or relief | Missing separate source |
| A02.1.03.027 | A02.1.03.001 | sphenoidal margin | opening or boundary | Missing separate source |
| A02.1.03.028 | A02.1.03.001 | ethmoidal notch | opening or boundary | Missing separate source |
| A02.1.03.029 | A02.1.03.001 | frontal sinus | space | LOCAL:female:l_frontal_sinus:1053, LOCAL:female:r_frontal_sinus:1054 |
| A02.1.03.030 | A02.1.03.029 | opening of frontal sinus | opening or boundary | Missing separate source |
| A02.1.03.031 | A02.1.03.001 | septum of frontal sinuses | surface or relief | Missing separate source |

## Cribriform and mandibular interface plan

The full A02.1.07 and A02.1.15 inventory above also governs this pass. The [cranial nerve foramina review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5889149/) and [olfactory nerve anatomy](https://www.alvarocampero.com.ar/img/pdf/5/Anatomia%20del%20Nervio%20Olfatorio.pdf) describe multiple submillimetre openings on each side. The male source has continuous, opposed superior and inferior plate surfaces lateral to the septal plate. Use bilateral, staggered passages between those surfaces. Preserve the septum, crista and labyrinth attachments, connect each pair of rims with a continuous bone wall and leave both mouths empty. The proposed positions are illustrative, without individual olfactory filament registration. Require patent paths through the plate, a single connected bone with the intended genus, local contact checks and reviewed cuts. The open female partition lacks the same opposed surfaces. Do not transfer the male cutters to it.

Use the native jaw material seam at the socket mouths, oblique sections of the two long canals and the muscle attachment surfaces to identify jaw features. Treat openings as contours and named ridges and notches as surface paths. Use the parent facets for overlapping regions of interest, with no added bone, dental material or caps. Do not infer an accessory turbinate or mandibular torus from location alone.

## Lateral mass plan

Sections at 2 mm increments through the existing middle meatus show a flat medial wall and a simplified floor under the middle cells. The [CT reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC9895468/) places the bulla posterior to the uncinate process with the hiatus between them. Model the superior scroll on the posterior medial wall, a convex bony floor under the middle cells and a thin, curved uncinate plate attached anteriorly. Keep the superior meatus open under the scroll, the semilunar interval open above the free uncinate margin, and a lateral recess toward the maxillary opening. Do not add solid material to represent the air spaces. Use bilateral contours independently checked against the septum, middle and inferior conchae, air cells, lacrimal and maxillary surfaces and vascular neighbours. The reconstruction is illustrative. The air-cell surfaces cannot establish a functional ostium. Reject crossing or disconnected surfaces and new handles. The [retromolar reference](https://www.imaios.cn/en/e-anatomy/anatomical-structures/retromolar-triangle-132048) describes the shared depression behind the last molar. The dental source has no third molars.

## Optional variants

The [supreme turbinate](https://pmc.ncbi.nlm.nih.gov/articles/PMC7416352/) and [lingual mandibular tori](https://pmc.ncbi.nlm.nih.gov/articles/PMC4527908/) are variable anatomy. Neither is demonstrated in the underlying models. Limit them to explicitly selected illustrations. Trace the accessory scroll above the posterior superior concha and below the plate, clear of the septum. Register paired tori to the lingual canine or premolar surface above the mylohyoid line. The illustrative contours must stop at the host surface. They are excluded from the normal bone, section fill and measurements.

## Frontal surface follow-up

The frontal inventory above covers the adjoining partition. Test only local retriangulation and small displacements within the original surface, with the 592 boundary edges fixed. Preserve the separate sheets, their orientation and the verified ethmoid interface. Check affected faces against neighbours before changing the delivered partition.

The two residual pairs in A02.1.03.002 involve shared positions in A02.1.03.019 and A02.1.03.022. Audit the nine frontal parts as one bone. Freeze all 354 external rim edges. Move shared interior positions together across all material and UV copies and recompute the same shading normals on each copy. Reject any new neighbouring contacts.

## Sphenoid interface inventory

Use the complete five-part female assembly for the contact audit. Preserve shared interior points at the body, greater and lesser wings, sella and pterygoid interfaces. Fix intersecting interior faces and collapsed facets while keeping the 682 external rim edges fixed. Preserve passage walls and verify the ethmoid boundary after assembly. The male bone uses Bone-4 and Suture-1, 2, 3, 6, 7 and 8. Do not transfer vertex numbers between models. DMTA records indicate candidate regions only.

| TA98 | Parent | Name | Structure | Male source | Female source |
|---|---|---|---|---|---|
| A02.1.05.001 | A02.1.00.001 | sphenoid | bone or relief | ZA:Sphenoid bone (seven materials) | Five BDX partitions below |
| A02.1.05.002 | A02.1.05.001 | body | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.002 | BONE:BDX_skull_sphenoid_bone:A02.1.05.002 |
| A02.1.05.003 | A02.1.05.002 | jugum sphenoidale | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.003 | Missing separate source |
| A02.1.05.004 | A02.1.05.002 | limbus of sphenoid | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.004 | Missing separate source |
| A02.1.05.005 | A02.1.05.002 | prechiasmatic sulcus | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.005 | Missing separate source |
| A02.1.05.006 | A02.1.05.002 | sella turcica | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.006 | BONE:BDX_skull_sphenoid_bone:A02.1.05.006 |
| A02.1.05.007 | A02.1.05.006 | tuberculum sellae | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.007 | Missing separate source |
| A02.1.05.008 | A02.1.05.006 | middle clinoid process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.008 | Missing separate source |
| A02.1.05.009 | A02.1.05.006 | hypophysial fossa | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.009 | Missing separate source |
| A02.1.05.010 | A02.1.05.006 | dorsum sellae | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.010 | Missing separate source |
| A02.1.05.011 | A02.1.05.006 | posterior clinoid process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.011 | Missing separate source |
| A02.1.05.012 | A02.1.05.002 | carotid sulcus | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.012 | Missing separate source |
| A02.1.05.013 | A02.1.05.002 | sphenoidal lingula | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.013 | Missing separate source |
| A02.1.05.014 | A02.1.05.002 | sphenoidal crest | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.014 | Missing separate source |
| A02.1.05.015 | A02.1.05.002 | sphenoidal rostrum | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.015 | Missing separate source |
| A02.1.05.016 | A02.1.05.002 | sphenoidal sinus | space | ZA:Sinus of sphenoid bone | Missing separate source |
| A02.1.05.017 | A02.1.05.002 | septum of sphenoidal sinuses | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.017 | Missing separate source |
| A02.1.05.018 | A02.1.05.016 | opening of sphenoidal sinus | opening | DMTA:ZA:Sinus of sphenoid bone:A02.1.05.018, DMTA:ZA:Sphenoid bone:A02.1.05.018 | Missing separate source |
| A02.1.05.019 | A02.1.05.002 | sphenoidal concha | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.019 | Missing separate source |
| A02.1.05.020 | A02.1.05.001 | lesser wing | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.020 | BONE:BDX_skull_sphenoid_bone:A02.1.05.020 |
| A02.1.05.021 | A02.1.05.020 | optic canal | space | DMTA:ZA:Sphenoid bone:A02.1.05.021 | Missing separate source |
| A02.1.05.022 | A02.1.05.020 | anterior clinoid process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.022 | Missing separate source |
| A02.1.05.023 | A02.1.05.020 | superior orbital fissure | opening | DMTA:ZA:Sphenoid bone:A02.1.05.023 | Missing separate source |
| A02.1.05.024 | A02.1.05.001 | greater wing | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.024 | BONE:BDX_skull_sphenoid_bone:A02.1.05.024 |
| A02.1.05.025 | A02.1.05.024 | cerebral surface | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.025 | Missing separate source |
| A02.1.05.026 | A02.1.05.024 | temporal surface | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.026 | Missing separate source |
| A02.1.05.027 | A02.1.05.024 | infratemporal surface | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.027 | Missing separate source |
| A02.1.05.028 | A02.1.05.024 | infratemporal crest | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.028 | Missing separate source |
| A02.1.05.029 | A02.1.05.024 | maxillary surface | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.029 | Missing separate source |
| A02.1.05.030 | A02.1.05.024 | orbital surface | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.030 | Missing separate source |
| A02.1.05.031 | A02.1.05.024 | zygomatic margin | boundary | DMTA:ZA:Sphenoid bone:A02.1.05.031 | Missing separate source |
| A02.1.05.032 | A02.1.05.024 | frontal margin | boundary | DMTA:ZA:Sphenoid bone:A02.1.05.032 | Missing separate source |
| A02.1.05.033 | A02.1.05.024 | parietal margin | boundary | DMTA:ZA:Sphenoid bone:A02.1.05.033 | Missing separate source |
| A02.1.05.034 | A02.1.05.024 | squamosal margin | boundary | DMTA:ZA:Sphenoid bone:A02.1.05.034 | Missing separate source |
| A02.1.05.035 | A02.1.05.024 | foramen rotundum | opening | DMTA:ZA:Sphenoid bone:A02.1.05.035 | Missing separate source |
| A02.1.05.036 | A02.1.05.024 | foramen ovale | opening | DMTA:ZA:Sphenoid bone:A02.1.05.036 | Missing separate source |
| A02.1.05.037 | A02.1.05.024 | sphenoidal emissary foramen | opening | DMTA:ZA:Sphenoid bone:A02.1.05.037 | Missing separate source |
| A02.1.05.038 | A02.1.05.024 | foramen spinosum | opening | DMTA:ZA:Sphenoid bone:A02.1.05.038 | Missing separate source |
| A02.1.05.039 | A02.1.05.024 | foramen petrosum | opening | DMTA:ZA:Sphenoid bone:A02.1.05.039 | Missing separate source |
| A02.1.05.040 | A02.1.05.024 | spine of sphenoid bone | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.040 | Missing separate source |
| A02.1.05.041 | A02.1.05.024 | sulcus of auditory tube | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.041 | Missing separate source |
| A02.1.05.042 | A02.1.05.001 | pterygoid process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.042 | BONE:BDX_skull_sphenoid_bone:A02.1.05.042 |
| A02.1.05.043 | A02.1.05.042 | lateral plate | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.043 | Missing separate source |
| A02.1.05.044 | A02.1.05.042 | medial plate | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.044 | Missing separate source |
| A02.1.05.045 | A02.1.05.001 | pterigoid notch | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.045 | Missing separate source |
| A02.1.05.046 | A02.1.05.001 | pterygoid fossa | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.046 | Missing separate source |
| A02.1.05.047 | A02.1.05.001 | scaphoid fossa | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.047 | Missing separate source |
| A02.1.05.048 | A02.1.05.001 | vaginal process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.048 | Missing separate source |
| A02.1.05.049 | A02.1.05.048 | palatovaginal groove | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.049 | Missing separate source |
| A02.1.05.050 | A02.1.05.048 | vomerovaginal groove | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.050 | Missing separate source |
| A02.1.05.051 | A02.1.05.001 | pterygoid hamulus | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.051 | Missing separate source |
| A02.1.05.052 | A02.1.05.051 | groove of pterygoid hamulus | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.052 | Missing separate source |
| A02.1.05.053 | A02.1.05.001 | pterygoid canal | space | DMTA:ZA:Sphenoid bone:A02.1.05.053 | Missing separate source |
| A02.1.05.054 | A02.1.05.001 | pterygospinous process | bone or relief | DMTA:ZA:Sphenoid bone:A02.1.05.054 | Missing separate source |

## Native boundary follow-up

Use the inventory above for the entire mandible and ethmoid. Keep the tissue meshes and every cranial seam fixed. Limit the lingula to the anterior lip continuous with the canal entrance. Trace the two gland fossae on the lingual cortex on opposite sides of the mylohyoid line and exclude the line itself, socket walls and canal. The [mandible reference](https://www.ncbi.nlm.nih.gov/books/NBK532292/) describes these relationships. Identify the angle at the turn between inferior and posterior margins and keep the temporal crest on the medial coronoid ridge.

The ethmoid scroll follows a changing attachment plane, as shown in the [orbital dissection](https://pmc.ncbi.nlm.nih.gov/articles/PMC7561451/) and [basal lamella study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8429674/). Follow the free edge, root and posterior return in serial sections. Separate the orbital surface from the air-cell interior. The female package splits the external medial wall across frontal, sphenoid and lacrimal carriers. Check the actual exterior before assigning any surface. A carrier name alone does not establish the suture. Keep the open female cranial interface uncapped. A median crest can be distinguished superior to the septum, but a continuous female perforated roof is absent from this carrier.


The female perpendicular plate and paired lateral masses partition all 10,015 ethmoid faces exactly once. The exterior selections use 164 frontal-carrier facets at the crista galli and 70 facets across four carriers on the two medial orbital walls. The former orbital selection faced into the air cells. These new regions require all their verified carriers. They do not change the tissue ownership or add faces to the underlying bones. The actual suture lines and complete basal lamella cannot be recovered from these meshes.

In both jaws the two fossae follow the gland surfaces on opposite sides of the mylohyoid attachment. The posterior continuation of the line in the female jaw is extrapolated. The female genial spines are reconstructed from the attachment sites. Both lingulae on the male jaw share their inferior margins with the canal entrance. The retromolar regions sit entirely on the body. The notches, condylar and coronoid processes have disjoint selections. The tests compare actual triangle identities across material seams. Reconstructions and estimated landmarks retain their limitations in the viewer.

The male semilunar hiatus is shown by four connected margins, two per side. Only mutually facing regions of the bulla and uncinate process were sampled. The 1.5 mm display band is specific to this reconstruction. The interval remains empty and drainage is unverified.

## Cortical detail and interface plan

Use the whole mandible inventory above, including all A02.1.15 descendants. The three male and ten female carriers are single assemblies with exact seams. Preserve one component, positive volume and genus six on the male and genus zero on the female. Reconstruct the paired prominences at the lower corners of the triangular chin on its anterior cortex, and the female superior and inferior spines at the genioglossus and geniohyoid origins on its posterior cortex. Refine the male retromolar depression behind the last socket. These are continuous cortical reliefs, without separate caps or buried faces. The symphysis is fused. Leave the canal, both foramina, socket lining, teeth and all cartilage fixed. Preserve the gaps and existing contacts to the chin muscles, lower lip, gum, glands and neurovascular surfaces. No shared tissue is added to neighbouring organs. Require actual triangle comparisons after packing.

Use the [mandible illustrations](https://www.kenhub.com/en/library/anatomy/the-mandible), [chin morphology](https://www.imaios.cn/en/e-anatomy/anatomical-structures/body-of-mandible-1536898688) and [CBCT morphology series](https://pmc.ncbi.nlm.nih.gov/articles/PMC6682497/) for form and variation. The choice of two pairs of genial spines is illustrative. The dimensions and directions of the relief must be fitted to the corresponding native jaw. Complete Anatomy was not open during this pass.

### Cortical relief and traced boundaries

The final male refinement replaced 42 original faces with 1,982 triangles. The female refinement replaced 176 faces with 2,364 triangles across three materials. Local subdivisions share edge positions. Each texture chart retains its own interpolated UV coordinates. All ten female jaw pieces now share identical normals along the material cuts. The delivered packages grew by 17,808 compressed bytes for the male and 59,774 for the female including the muscle edits.

| Site | Evidence on the delivered geometry | Limit |
|---|---|---|
| Male ethmoid wings | 24 facets at the two peaks measured relative to the central groove in horizontal sections | The gap to the frontal bone remains open. Closing it would encroach on adjacent tissue. |
| Mental tubercles | 1,076 male and 1,048 female facets on continuous anterior cortical reliefs | The magnitude of each projection is constrained by local soft tissue clearance. |
| Female genial spines | 522 upper and 377 lower facets on the posterior cortex. Transverse sections at 19.78 and 22.42 mm above the local origin resolve two projections at each height. | The four projections illustrate one possible morphology. |
| Male retromolar fossae | 424 facets within the paired retromolar triangles | Each depression follows the last existing socket, a second molar. |
| Male interradicular septa | 424 facets across eight facing walls. Serial sections follow the two apical contours of each molar until they merge. | No internal volume was inferred. |
| Female alveolar arch | 1,626 facets along radial sections of the upper border up to the distal margins of teeth 17 and 32 | The source has no individual socket linings. |

The male inferior border follows the lower envelope of coronal sections. The notch profile and cartilage margin constrain the coronoid process, condylar process, head and neck. The symphyseal selection follows faces intersecting the median plane. The concavity below the incisors and the two tubercles bound the mental protuberance. The two oblique lines use local changes in convexity near the anatomical guides. These selections describe surface contours. The width of a line and the transitions between continuous regions remain interpretive.

The [contact verifier](geometry/verify_ta98_skull.py) compares every refined face with its original parent and tests retained neighbouring faces incident on displaced vertices. All inspected pairs of parent and opposing triangle already existed in the corresponding source. The repaired jaws retained their original genus, winding and one connected component each. Attachment estimates remain identified individually in the viewer. They include the mylohyoid line, gland fossae and muscle insertions. The reconstructed ethmoid passages and optional variants retain their original limitations.

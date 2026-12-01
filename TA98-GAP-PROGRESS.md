# TA98 coverage: gap progress

Goal: **Male** and **Female** together cover every TA98 term that can have a mesh.
Measured by `python3 scripts/audit-ta98-gaps.py [code prefix]` (writes `reports/ta98-gaps.json`).
A term is covered when a concept of the Male TA98 or Female TA98 model maps to it exactly.
7,474 TA98 terms; 4,039 covered by either model (2026-11-30, after the audit fix below; 3,802 on 2026-11-29).

| # | Gap | Terms uncovered | Status |
|---|---|---:|---|
| 1 | Brain, brain stem, cerebellum, spinal cord (A14.1) | 910 codes / 736 distinct names (was 963 / 788) | **four batches built (45 terms + 18 labels)**; the rest needs a source with fine nuclei and tracts |
| 2 | Cranial and peripheral nerves, plexuses (A14.2, A14.3) | 166 + 49 codes (134 + 47 distinct names) | **analysed, 4 parent groups added**; the rest has no open mesh source or is not meshable |
| 3 | Ear and eye (A15.2, A15.3) | A15.2 152 codes (141 names), A15.3 232 codes (232 names) (was 235) | **partly built**: 3 ear terms from OpenEar; eye has no open source found |
| 4 | Skull bones and teeth (A02.1, A05.1.03) | A02.1 86 codes (78 names) + A05.1.03 72 (was ~190; the audit missed 260 Male term meshes) | **cavities and fossae cut by hand (6 terms + 3 groups)**; the rest are points, views, layers and tooth parts |
| 5 | Genital systems (A09), by sex | 245 (211 names) | not started |
| 6 | Brain vessels (A12.2.07, A12.3.06) | ~105 | not started |
| 7 | Pharynx, nasal cavity, peritoneal cavity | ~130 | not started |
| 8 | General anatomy and regions (A01) | 176 | not started; many terms are not meshable |

## 1. Brain (A14.1)

Done:
- Listed the 963 uncovered A14.1 codes (1,256 in total, 293 covered). Codes that repeat a name already covered under another code are not counted as gaps: 788 distinct names remain.
- Searched those names against every mesh name in the Male and Female TA98 models, the full male catalogue, the legacy catalogue, the local reference and the embryo: **only 9 of the 788 exist as a mesh anywhere** (interventricular foramen, thalamus-style names under a second code, and generic words such as "lumbar part"). Almost none of the gap is a naming or mapping problem. It is missing geometry.
- Female already carries 197 mapped `BRAIN:` parts (thalamic nuclei, peduncles, dentate gyrus); Male carries the Zygote tracts, sulci and nuclei.

What the 788 names are:

| Kind | Names | Examples |
|---|---:|---|
| Nuclei, ganglia, grey structures | 307 | dentate nucleus, median raphe nucleus, facial colliculus |
| Tracts, fibres, commissures | 168 | uncinate fasciculus, lateral lemniscus, fastigiospinal tract |
| Gyri, sulci, lobules, fissures | 52 | inferior parietal lobule, cingulate sulcus, preculminate fissure |
| Ventricles, cisterns, meninges | 40 | cisterna ambiens, tela choroidea of fourth ventricle |
| Spinal cord parts | 14 | spinal laminae, funiculi |
| Other / generic | 207 | many are not structures (cell populations, "cholinergic cells", "part") |

Next:
1. Gyri, sulci, lobules (52): a cortical parcellation gives these directly. Candidate: [Brainder "brain for blender"](https://brainder.org/brain-for-blender) (CC BY-SA 3.0, Desikan-Killiany, Destrieux and DKT regions, one mesh per region). Labels are not TA98, so each region needs a reviewed name-to-code map.
2. Nuclei and tracts (475): candidate [Allen Human Reference Atlas 3D](https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new) (141 structures, CC BY 4.0, voxel labels so surfaces must be extracted). The CCF whole-brain object is one mesh only.
3. Not yet searched: Julich-Brain, HCP tract atlases, thalamic and brain-stem nucleus atlases, and their licences.
4. Decide which of the 207 generic names are real structures.

### Yield check of the first candidate source (2026-11-29)

Downloaded to the session scratchpad (not in the repo): Brainder `pial_Destrieux_obj.tar.bz2` (9 MB, 150 cortical parcels) and `subcortical_obj.tar.bz2` (3 MB, 32 structures); Allen HRA README read (the structure names come from the Allen API, the atlas itself is a voxel volume).

- **Cortical (Destrieux, 74 labels per hemisphere):** only about 8 of the 52 uncovered gyrus, sulcus and lobule names have a clean or near-clean Destrieux equivalent: inferior parietal lobule (angular + supramarginal), lateral sulcus (three Lat_Fis parcels), precentral sulcus (inferior + superior parts), transverse temporal sulcus, occipitotemporal sulcus, cingulate sulcus (marginal part only), frontal pole, central sulcus of insula (combined with a gyrus). The transverse temporal gyri cannot be split into anterior and posterior. Fissures of the cerebellum, hippocampal and olfactory gyri, and the cerebral fissures are not parcels at all.
- **Subcortical (32 meshes):** thalamus, caudate, putamen, pallidum, hippocampus, amygdala, accumbens, ventral diencephalon, ventricles, corpus callosum segments, brain stem and cerebellum. These are whole structures, mostly already present in Male or Female.
- **Registration cost:** these are one other person's brain in FreeSurfer space, so every parcel needs a fit into each model's skull and would sit beside, not on, the model's own cortex.

So neither source reaches the 475 nuclei and tracts, and the cortical set gains about 8 terms. Nuclei and tracts need an atlas that models them as surfaces (candidates not yet checked: Julich-Brain, a brain-stem nuclei atlas, a Morel-type thalamic atlas, an HCP tract atlas) or the Allen volume with surfaces extracted per structure.

### Allen volume checked (2026-11-29)

Downloaded to the scratchpad: `annotation_full.nii.gz` (1.8 MB), `annotation.nii.gz` (1.1 MB), `voxel_count.csv` (ontology with voxel counts) from the [Allen archive](http://download.alleninstitute.org/informatics-archive/allen_human_reference_atlas_3d_2020/version_1/).

- The ontology has 3,317 structure names and 172 of them equal an uncovered TA98 name, but only **141 structures are actually painted in the volume**, and almost every matching name is an unpainted parent with no voxels.
- Only **14 of the 788 names have voxels**: inferior parietal lobule, striatum, cerebral cortex, allocortex, cerebellar cortex, frontal pole, optic radiation, lateral olfactory gyrus, anterior olfactory nucleus, dorsal lateral geniculate nucleus, medial geniculate nuclei, posterior nuclear complex of thalamus, and two false matches ("lateral nucleus" and "medial nucleus" are amygdala names that collide with unrelated TA98 terms). About 12 are real.
- The 141 painted structures are mostly ones the models already have (thalamic nuclei, basal ganglia, amygdala parts, fornix, commissures).
- Union of Brainder and Allen: about 20 of the 788 names can be sourced. The other ~770 (brain-stem and hypothalamic nuclei, most tracts, cerebellar fissures, cisterns) have **no open mesh source found yet**.

Reading of the goal: terms with no mesh source anywhere should be listed as "no mesh available" rather than counted as gaps, once the remaining atlases are checked.

### First batch built (2026-11-29)

All added to the Female TA98 atlas (public and the local preview), unreviewed. Scripts: `scripts/add-female-allen-brain-terms.py`, `scripts/add-female-destrieux-sulci.py`, `scripts/add-female-ta98-parent-groups.py`. Sources are in the parts' provenance and in `ATTRIBUTION.md`.

- **From the Allen volume** (already registered into the female brain frame in `.local-models/geometry-workbench/bdf-circ/allen_reg.pkl`; subdivided and smoothed): dorsal lateral geniculate nucleus (A14.1.08.802), medial geniculate nuclei (A14.1.08.808), anterior olfactory nucleus (A14.1.09.416), frontal pole (A14.1.09.111), optic radiation (A14.1.09.542), subcallosal area (A14.1.09.211). New labels with the Allen name, because TA98 has no term of that name: **frontomarginal gyrus**, **habenular nuclei** (TA98 lists the medial and lateral nuclei separately).
- **From Brainder's Destrieux parcels** (CC BY-SA 3.0, fitted by an affine on subcortical structures, worst mean surface distance 4.5 mm; checked against the female precentral and postcentral gyri): lateral sulcus (A14.1.09.104), precentral sulcus (.120), transverse temporal sulcus (.144), occipitotemporal sulcus (.229).
- **As unions of parts already present (no geometry):** inferior parietal lobule (.125), striatum / corpus striatum (.516 / .515), dura mater, arachnoid mater, interlobar sulci, retrolentiform limb, central cord structures.
- Checked in the viewer: the new parts are searchable, sit where the existing geniculate bodies and optic radiation are, and show their TA98 path (for example Telencephalon > Cerebral hemisphere > Interlobar sulci > Lateral sulcus).
- Not built from Brainder: cingulate sulcus (only a marginal ramus parcel), central sulcus of insula (parcel is fused with a gyrus), transverse temporal gyri (cannot be split into anterior and posterior).
- Next: the ~770 remaining names are mostly brain-stem and hypothalamic nuclei and tracts. Check Julich-Brain, brain-stem and thalamic nucleus atlases and a tract atlas; where a mesh exists but TA98 has no term, add it with its source as a new label.

### Second batch: brainstem arousal nuclei (2026-11-30)

Source: [Harvard Ascending Arousal Network Atlas v2.0](https://zenodo.org/records/8161638), CC0, `AAN_Brainstem_MNI152_1mm_v2p0.nii` (29 MB) and its colour table, downloaded to the scratchpad. Script: `scripts/add-female-aan-brainstem.py` (rebuilds the MNI to female transform from the Allen structures: 235 centroid pairs, median affine residual 2.3 mm, thin-plate spline on top; midline nuclei centred, 1.0 mm shift). Checked: the periaqueductal grey centre is within about 3 mm of the female aqueduct, the caerulean nucleus renders as a thin column in the pontine tegmentum, and the TA98 paths are right.

- Mapped to TA98 terms: median raphe nucleus (A14.1.05.603), periaqueductal grey substance (A14.1.06.321), caerulean nucleus (.05.436), parabrachial nuclei (.05.439), pedunculopontine tegmental nucleus (.06.336), oral pontine reticular nucleus (.05.503).
- New labels (TA98 has no term of that name): dorsal raphe nucleus, ventral tegmental area, laterodorsal tegmental nucleus, mesencephalic reticular formation.
- Parent groups added over covered descendants: reticular nuclei (two), raphe nuclei.
- Limits: the AAN labels are MNI152 and the transform was fitted on Allen (ICBM 2009b), so expect a few millimetres of error on structures only 2 to 12 mm wide.
- Sources still to check for the remaining ~760 names: hypothalamic nuclei (MNI hypothalamus atlas), thalamic nuclei ([Najdenovska et al.](https://zenodo.org/records/1405484), CC BY-SA 4.0, seven subparts per side, but Allen thalamic nuclei are already present), brain-stem nuclei beyond the arousal set (Brainstem Navigator), white-matter tracts (HCP tract atlases), and Julich-Brain.

### Third batch: hypothalamic nuclei (2026-11-30)

Source: [MRI atlas of the human hypothalamic region](https://zenodo.org/records/3942115) (Neudorfer et al., Sci Data 2020), CC BY 4.0, `MNI152b_atlas_labels_0.25mm.nii.gz` (4 MB). Script: `scripts/add-female-hypothalamus.py` (same MNI to female transform as the AAN batch). Parts `BRAIN:hypo:<key>:<side>`, unreviewed.

- Mapped to TA98 terms (11): medial preoptic nucleus (A14.1.08.907), paraventricular nucleus (.909), lateral hypothalamic area (.929), ventromedial nucleus of hypothalamus (.928), arcuate nucleus (.923), periventricular nucleus (.924), dorsomedial nucleus (.917), suprachiasmatic nucleus (.911), tuberomammillary nucleus (.932), basal nucleus (A14.1.09.418), diagonal band (.422).
- New labels (TA98 has no term of that name): dorsal periventricular hypothalamic nucleus, supraoptic hypothalamic nucleus.
- Not re-added because the models already cover them: anterior commissure, fornix, mammillary bodies, mammillothalamic tract, subthalamic nucleus, substantia nigra, red nucleus, zona incerta, bed nucleus of the stria terminalis, anterior and posterior hypothalamic areas, inferior thalamic peduncle.
- Parent group added: dorsal hypothalamic area. Missing A14.1 codes 936 to 924.
- Checked: parts sit between the optic chiasm and the mammillary bodies, inside the female hypothalamus; TA98 path shown in the viewer. Accuracy a few millimetres on structures 2 to 8 mm wide.
- Remaining sources: white-matter tracts (HCP tract atlases), Brainstem Navigator, Julich-Brain, thalamic subnuclei.

### Fourth batch: white-matter tracts (2026-11-30)

Source: [BundleParc atlases](https://zenodo.org/records/19670151), CC BY 4.0 (TractSeg bundle set on 105 HCP subjects, MNI152 labels, `BundleParcAtlas_4`, 71 bundles, 26 MB for all levels). Script: `scripts/add-female-bundleparc-tracts.py` (same MNI to female transform; voxel mask, largest component, Gaussian smoothing, marching cubes). Parts `BRAIN:tract:<key>:<side>`, 38 parts, about 340k triangles, unreviewed. Bundles are probabilistic envelopes, not dissected fibres.

- Mapped to TA98 terms (9): corticospinal fibres (A14.1.09.535), frontopontine fibres (.528), anterior thalamic radiation (.527), central thalamic radiation (.532, the superior thalamic radiation), uncinate fasciculus (.560), inferior occipitofrontal fasciculus (.561), inferior longitudinal fasciculus (.556), cingulum (.555), thalamoparietal fibres (.538). Superior longitudinal fasciculus (.557) is the union of its three branches.
- New labels (TA98 has no term of that name, 10): superior longitudinal fasciculus I, II, III, arcuate fasciculus, middle longitudinal fasciculus, parieto-occipito-pontine tract, thalamo-prefrontal, thalamo-premotor, thalamo-precentral, thalamo-postcentral tracts.
- Parent groups added: association fibres of telencephalon, long association fibres, and two more. Missing A14.1 codes 924 to 910.
- Not added: striato-cortical bundles (no TA98 equivalent), callosal segments, fornix, commissure, peduncles and optic radiation (already covered).
- Checked: tracts lie inside the female brain bounds and on the correct side; TA98 path shown in the viewer. Registration fitted on ICBM 2009b, the atlas is 2009c, so expect a few millimetres to a centimetre of error on long bundles.
- Not reached: brain-stem tracts (lemnisci, spinal tracts), hypothalamic and olfactory tracts, short association fibres: no open atlas found yet; candidates are the Chauvel deep white matter atlas (Zenodo 7308510, CC BY 4.0, Ginkgo bundles, 332 MB) and Brainstem Navigator.

### Fifth batch: Chauvel deep white matter atlas (2026-11-30)

Source: [Ginkgo Chauvel's deep white matter atlas](https://zenodo.org/records/7308510), CC BY 4.0, 39 streamline bundles (332 MB, BrainVISA `.bundles`/`.bundlesdata`, 1 mm voxel coordinates with all three axes flipped relative to MNI 2009c: x = 96 - i, y = 96 - j, z = 114 - k, verified on the left/right bundles). Script: `scripts/add-female-chauvel-tracts.py` (streamlines rasterised to a density volume, smoothed, marching cubes, same MNI to female transform).

- Yield was small: the atlas repeats what is already in the models. Cranial nerves I to VII are already in the Female model; arcuate, cingulum, uncinate, IFOF, ILF, MLF, thalamic radiations, fornix, anterior commissure, optic radiation and cortico-spinal tracts came from BundleParc or the base model.
- Added as new labels (TA98 has no term of that name, 3 parts): frontal aslant tract (left, right), hypothalamic-subthalamic fibres. No TA98 code gained, so the missing-code count stays at 910.
- Not added: cortico-ponto-cerebellar bundle, ventral visual stream, dorsal and ventral cingulum split (no TA98 term, no clear anatomical name).
- Conclusion for gap 1: whole-bundle atlases are exhausted. The remaining ~735 names are mostly brain-stem and spinal fibre systems (lemnisci, spinal tracts, reticular and cranial-nerve nuclei), cerebellar fissures, cisterns and cell-population labels. Next real sources would be Brainstem Navigator (nuclei, license to check), a spinal cord atlas (PAM50, spinal tracts and laminae) and Julich-Brain; cisterns and fissures need a different mesh source.

## 2. Cranial and peripheral nerves, plexuses (A14.2, A14.3) (2026-11-30)

- Counted with the audit: A14.2 has 166 uncovered codes (134 distinct names), A14.3 has 49 (47). The Female model already holds cranial nerves I to XII with their main branches, brachial, lumbar and sacral plexus nerves, and most named limb nerves.
- Parent groups added (no geometry): lumbar plexus (A14.2.07.002), sacral plexus (.027), hepatic branches (A14.2.01.177) and one more under A14.2, from covered TA98 descendants. A14.3 gained none.
- What remains, by kind: about 30 tissue and fibre categories that are not structures (endoneurium, perineurium, epineurium, afferent, efferent, somatic and autonomic nerve fibres, capsule and stroma of ganglion, generic "nerve", "motor nerve", "branch" terms); about 90 fine branches and communicating branches of cranial nerves (dental, gingival, palpebral, labial, ampullary, utricular, saccular, tympanic, nerves to individual muscles) and cutaneous limb branches; about 45 autonomic plexuses and ganglia (cavernous, pulmonary, pancreatic, rectal, prostatic, myenteric, submucous ...), several of them microscopic (enteric plexuses).
- Sources checked: the HRA 3D reference library (CC BY 4.0) has no nerve objects; Z-Anatomy (CC BY-SA 4.0) is built on BodyParts3D, which both atlases already derive from, so it would add little; no open atlas models these fine branches as meshes. Name matches found in the female model (oesophageal plexus, thoracic cardiac branches, auricular branch, tubal branch) are other structures with the same name (vagus, arterial branches), not gaps.
- Decision: these terms are listed as "no mesh available" rather than built by inventing paths. Making them would mean hand-routing tubes with no source, which would not be a faithful model.

## 3. Ear and eye (A15.2, A15.3) (2026-11-30)

- Audit: A15.2 (eye) 152 uncovered codes, 141 names; A15.3 (ear) 235 codes, 235 names. The Female model already has the eyeball coats, cornea, choroid, ciliary processes and muscle, fovea, conjunctiva, lids, the auricle, ossicles, tympanic membrane, cochlea, vestibule and semicircular canals (the last four are Zygote parts cut from the registered bony labyrinth).
- Source found for the ear: [OpenEar library](https://zenodo.org/records/1473724) (Sieber et al., Sci Data 2019, CC BY 4.0; 8 temporal bones, 4 to 14 GB each with raw imaging). Only the small mesh files of specimen EPSILON (a left ear) were read from the zip by range requests: scala tympani, scala vestibuli, external auditory canal and the ossicles used for fitting; the segmentation has no semicircular ducts, utricle, saccule or membranous labyrinth.
- Built with `scripts/add-female-openear-ear.py` (parts `EAR:openear:*`, 6 parts): scala tympani (A15.3.03.045), scala vestibuli (.043), external acoustic meatus (A15.3.01.045). Scalae fitted to the female cochlea (scale 0.6, rms 0.2 mm left, 0.4 mm right); the meatus fitted through the specimen's ossicles onto the female ossicles (scale 0.69, rms 0.22 mm), which places it against the female tympanic membrane. Right side = mirrored specimen. Missing A15.3 codes 235 to 232.
- Caveat: the female ear structures are not mutually consistent (the schematic vestibule and cochlea lie about 9 mm from the stapes, real distance about 3 mm), so the scalae follow the cochlea and the meatus follows the ossicles, and the two sets do not touch the way a real ear does. Scala vestibuli is larger than the female vestibule and overlaps it.
- Not built: ossicle sub-parts (head, neck, handle, limbs: would need cutting the meshes by guesswork), tympanic cavity walls, mastoid cells, tube parts, membranous labyrinth, vessels of the internal ear, and all 141 eye names (iris, lens zones, retinal layers, retinal vessels, vitreous, lacrimal pathway): the eye names are mostly histological layers or sub-millimetre structures, and no open atlas with them as meshes was found.

## 4. Skull bones and teeth (A02.1, A05.1.03) (2026-11-30)

- **Audit correction.** The Male model holds 2,274 `DMTA:ZA:<bone>:<TA98 code>` meshes, one per foramen, groove, process and the like, owned by the bone concepts. The audit only read concept mappings, so it counted 260 of them as uncovered. `scripts/audit-ta98-gaps.py` now also counts a DMTA part whose id ends in a code. Overall coverage is 4,039 of 7,474 terms (3,435 missing), not 3,802. The A14.1 count did not change (910).
- After the fix: A02.1 has 94 uncovered codes (86 names), A05.1.03 has 72. Searched Zenodo for open tooth-structure and skull-region mesh datasets (enamel, dentine and pulp; cranial fossae, orbit, nasal meatuses): nothing usable with a licence.
- Skull remainder, by kind: standard views (facial, superior, occipital, lateral, inferior aspect), landmark points (nasion, bregma, lambda, inion, pterion, asterion, gonion, vertex, basion-type), regions and fossae (anterior, middle, posterior cranial fossa, temporal, infratemporal, pterygopalatine, forehead, occiput, calvaria, bony palate), spaces (cranial cavity, orbital cavity, bony nasal cavity, nasal meatuses, choana, piriform aperture), layers (external table, diploe, internal table, pericranium), fontanelles and sutural bone (not present in an adult), and a few openings and canals (jugular foramen, foramen lacerum, greater palatine canal and foramen, incisive canals, nasolacrimal canal, ethmoidal foramina, sphenopalatine foramen, orbital fissures).
- Teeth remainder: general morphology terms that apply to every tooth (crown, neck, root, apex, cusps, ridges, surfaces, pulp cavity and canals, enamel, dentine, cement, periodontium, dental arcades, deciduous and permanent teeth). The Female model has the 32 teeth as single meshes; cutting crown from root, or inventing enamel, dentine and pulp, would be a guess without a source.
- Decision: not built. These are derived regions or points on bones the models already have, or internal tooth tissues with no open mesh. If wanted, the derivable ones (cranial cavity, orbital cavity, bony nasal cavity, cranial fossae) can be cut from the existing Female skull, but their boundaries would be set by hand and need review.

### Cavities and fossae cut by hand (2026-11-30)

Script `scripts/add-female-skull-cavities.py` (no outside source; parts `SKULL:cut:*`, 7 parts, about 5 MB uncompressed, unreviewed). The female skull bone parts are voxelised at 1 mm, the foramina sealed with a ball closing, the enclosed space flood-filled from a seed and grown back; cut planes come from landmarks measured on the bone parts.

- **Cranial cavity** (A02.1.00.012): 1,065 mL. Closing radius 3 mm; the foramen magnum is plugged by a plane through basion and opisthion (24 mm radius) and the cavity is clipped on the cranial side of it. Bounds x +-59, y 1572 to 1703, z -76 to 73 mm.
- **Orbital cavity, left and right** (A02.1.00.068): 21.5 and 20.3 mL. Closing radius 4 mm (a 3 mm closing leaks through the fissures into the temporal fossa); the open front is closed by a plane fitted to the front 40 % of the supra-orbital, infra-orbital and zygomatic frontal process margin points.
- **Bony nasal cavity** (A02.1.00.086): 18.5 mL, one mesh. The sinus meshes are plugs, the front is closed at z = 82 mm (piriform aperture) and the back by the plane through the posterior nasal spine and the sphenovomerine suture (choanae). The two fossae are connected: the female bony septum is not continuous.
- **Anterior, middle, posterior cranial fossa** (A02.1.00.048 to .050): patches of the cranial cavity floor (wall direction from the field smoothed at 3 mm, pointing down), 5.7k, 9.0k and 25.6k triangles; the boundary lines are the lesser wing tips and tuberculum sellae (anterior | middle) and the dorsum sellae to the posterior end of each petrous ridge (middle | posterior), taken as vertical planes. Checked in the viewer: the middle fossa shows as two patches at the temples.
- Parent groups added by the existing script: cranial base, internal surface of cranial base, orbit.
- Limits: the female skull is small, so the volumes are below adult averages (cranial cavity about 1,065 against about 1,200 mL, orbit about 21 against about 25 to 30 mL). The cranial cavity is not smoothed beyond 0.8 voxel and has 168k triangles. Boundary lines are approximate; the fossae in particular should be reviewed. Nasal meatuses, choana, piriform aperture and the other spaces were not cut.

## Log

- 2026-11-29: file created; gap 1 analysed (above). Gaps 2 to 8 not started.
- 2026-11-29: first source checked for gap 1 (above); nothing added to the models yet.
- 2026-11-29: Allen volume checked (above): about 12 usable names; nothing added to the models.
- 2026-11-29: first batch built for gap 1 (above): 18 TA98 terms covered, 2 new labelled structures. Gaps 2 to 8 not started.
- 2026-11-30: second batch for gap 1 (above): 6 TA98 terms, 4 new labels, 3 parent groups from the Harvard AAN atlas. Gaps 2 to 8 not started.
- 2026-11-30: third batch for gap 1 (above): 11 TA98 terms, 2 new labels, 1 parent group from the hypothalamic MRI atlas. Gaps 2 to 8 not started.
- 2026-11-30: fourth batch for gap 1 (above): 9 TA98 terms, 10 new labels, 4 parent groups from the BundleParc tract atlas. Gaps 2 to 8 not started.
- 2026-11-30: fifth batch for gap 1 (above): 3 parts with new labels from the Chauvel deep white matter atlas; no TA98 code gained. Gaps 2 to 8 not started.
- 2026-11-30: gap 2 analysed (above): 4 parent groups added, remaining nerve terms listed as no open mesh source or not meshable. Gaps 3 to 8 not started.
- 2026-11-30: gap 3 (above): 3 ear terms (scala tympani, scala vestibuli, external acoustic meatus) from OpenEar; eye has no open mesh source found. Gaps 4 to 8 not started.
- 2026-11-30: gap 4 analysed (above); audit fixed to count Male DMTA term meshes (coverage 4,039 / 7,474); nothing built, no open source for the rest. Gaps 5 to 8 not started.
- 2026-11-30: gap 4 cavities and fossae cut by hand: cranial cavity, 2 orbital cavities, bony nasal cavity, 3 cranial fossae (7 parts), 3 parent groups; A02.1 missing codes 94 to 86.

## Performance pass (decimation)

- `scripts/decimate-female-additions.py` reduces the parts added by the hypothalamus, tract, Chauvel, Allen, Destrieux, OpenEar and skull-cavity scripts from 1,118,094 to 199,811 triangles (run once after the add scripts; the atlas is now 5,782,169 triangles).
- `app/scene.tsx`: `releaseAfterUpload` now computes the bounding box and sphere before the arrays are released; without them three's transparent-object sorting read a released array and threw on every frame.
- Measured with the five new structures selected: median frame 8 ms (was 100-330 ms); a selection change that adds structures still stalls 1.0-1.2 s; heavy base meshes (nervous 2.6 M, lymphatic 1.75 M triangles) are not yet reduced.

## Separate detailed brain model (brain-ta98)

- `scripts/build-brain-ta98.py <female full-resolution atlas> <bank folders>` builds `public/models/brain-ta98/`: the female brain meshes at full resolution (419, before decimation) plus 123 Male TA98 meshes of 40 brain terms the female brain lacks, carried into the female frame; 542 meshes, 1.45 M triangles, 2 banks. Spinal meninges are excluded.
- One geometry set, two placements: `atlas.json` (female host, identity) and `atlas-male.json` (male host; similarity fit on 124 of 134 shared term centroids, scale 1.249, median residual 5.8 mm, stored per part as geometryInstance).
- Both bodies list it in `separateOrganModels` (`inPlace: true`) under Brain. The tree link swaps the model in place: same camera (absolute world pose) and same selection and hidden parts (written as ids, since packed part codes index one atlas only). Choosing the host body in the model menu swaps back the same way.
- Hierarchy: every brain item sits under its TA98 lineage; the 20 source-atlas structures with no TA98 term get their established TA98 parent group (`ta98Kind: 'parent'`, e.g. arcuate fasciculus and SLF I-III under superior longitudinal fasciculus, thalamo-cortical tracts under the anterior/central thalamic radiations), and every TA98 ancestor is a selectable group. The tree builder now puts a structure's own mesh inside the group of the same name instead of beside it.
- Selecting a group (a system, an organ, Brain) names its member structures: margin callouts first, the rest beside their own surface where the view leaves room.
- Male ids: the male body's Brain entry carries `partMap` (all 313 male brain part ids -> brain ids by TA98 term and side; a male-only term keeps its own mesh) and `atlas-male.json` carries the reverse `hostPartMap`; the in-place swap translates selected and hidden ids both ways (checked: Hypothalamus + left Thalamus, male -> brain -> male).
- Regions tree of the brain model: All › Laterality › Left / Middle / Right, each holding the full TA98 lineage (Brain › Mesencephalon / Prosencephalon / Rhombencephalon …, Meninges). The side comes from the structure's name, else from whether its meshes lie on one side of the midline (+X left); 252 left, 38 middle, 252 right. Turned on by `regionsByLaterality` in the brain atlases (`regionCategory` / `entryLaterality` in app/anatomy-hierarchy.ts).
- Brain item count raised from 542 to 938 (1.86 M triangles, 3 banks; 704 exact TA98 terms, 234 under a TA98 parent group, none untermed):
  - the female review atlas brain meshes (66; its HRA:Allen_* donors are unregistered, so they are left out);
  - all 141 x 2 Allen Human Reference Atlas 3D structures from the registered set (allen_reg.pkl), curated TA98 map in scripts/allen_ta98.py;
  - `scripts/build-brain-extras.py` takes every structure of the registered open atlases, not the subset the female atlas uses: 144 Destrieux parcels (Brainder), 71 BundleParc bundles, 9 Chauvel bundles, 46 hypothalamic-region labels; a structure whose exact TA98 term is already drawn on that side is left out (71), so 132 are added;
  - the 23 remaining untermed source names (fornix parts, globus pallidus segments, olive, cuneate, geniculate, 4th ventricle wall, outer dura, thalamus, trigeminal brain stem) have TA98 terms or parent groups (TA98_EXACT / TA98_PARENT).
- Male fit with the larger set: 163 of 173 shared centroids, scale 1.262, median residual 7.5 mm.
- Julich-Brain 3.1 added (user approved its CC BY-NC-SA licence): `scripts/build-brain-julich.py` surfaces all 207 x 2 areas of the MNI152 maximum probability maps (qform-only NIfTI: its offsets place voxel 0) and registers them with the Allen MNI-to-female transform; each area sits under the TA98 structure its bracketed region names (e.g. Area 44 (IFG) under inferior frontal gyrus, thalamic nuclei under thalamus or pulvinar nuclei).
- Brain model now 1352 meshes (704 exact, 648 under a TA98 parent group, none untermed), 3.62 M triangles, 4 banks (46 MB gzipped); frame median 8.3 ms, p95 9.3 ms with everything shown.
- Not used: EBRAINS sulci atlas (CC BY-NC).
- Cortex layering (scripts/brain_cortex_layers.py, applied in build-brain-ta98.py): the female whole-hemisphere surfaces (Cerebrum left/right) are the one visible cortex; beneath them, in order, the female gyrus and sulcus patches, Allen, Destrieux, Julich, other carry-overs and hemisphere white matter. Each is sunk 0.8 mm beneath everything above it along the nearest surface normal (only vertices within 8 mm of that surface move), as a welded sheet (every point moves at least as far as its neighbours on average, so no spikes or shards), and open sheet rims are bent under into the next layer (no standing steps between layers). All cortex parcellations (548 parts), white matter (3 mm down) and the dura folds (falx cerebri, tentorium, falx cerebelli, diaphragma sellae) are hidden by default and stay in the trees.
- Surface finish (scripts/brain_surface.py, textures from scripts/make-brain-cortex-texture.py): every brain structure except tracts, ventricles, meninges, nerves and the colour-coded nuclei gets world-scale planar UVs (one 4 cm texture repeat, continuous across neighbouring meshes) and one of four procedural texture sets (cortex, white matter/brainstem, deep grey, cerebellum), each with albedo, normal and roughness maps (the viewer now reads `roughnessMap`). Per-vertex colours carry the region tint (frontal, parietal, temporal, occipital, insula, limbic, basal nuclei, diencephalon, midbrain, pons, medulla, cerebellum, white matter), a slight nuance per named structure (from its name, both sides alike) and curvature cavity shading (sulcal fundi darker, crowns lighter).
- Tracts as paths (scripts/brain_tracts.py): each of the 81 fibre bundles (envelope surfaces from BundleParc and the peduncle/hypothalamic atlases) is drawn as the course of its fibres: the envelope is filled at 1 mm, smoothed and thinned to its medial skeleton, spurs under 12 mm are pruned, and each branch is smoothed and drawn as a 0.5 mm-wide tube (0.25 mm radius; 1157 branches; fan-shaped bundles keep their branches, cord-like ones become one path). Each path is coloured by its Tracts group (association green, commissural red, projection blue, sensory amber, limbic magenta, cerebellar peduncles cyan), shifted a little per subgroup, with a nuance per path. Paths open hidden. The Tracts groups are part of the Systems tree: Nervous system › Tracts › group › subgroup (› named bundle), each with its own visibility box down to single paths; the build writes them as `assemblyPaths` from public/assets/tracts.json and the viewer places their members there. The single Tracts switch is gone; the Tracts hierarchy is also a built-in tree.
- Review atlas registration: the female review atlas (LOCAL:female) drew its brainstem and deep structures up to 16 mm too far back and 5 mm too high (medulla and olive inside the fourth ventricle, substantia nigra behind the aqueduct). Its 62 deep and brainstem meshes are now carried onto the female body by a thin-plate displacement field fitted on 31 structures it shares with the female body, the review meshes or Allen; its cerebrum, cerebellum and dura already agreed and stay. Its low-poly medulla, pons and geniculate shells go where finer parts draw them.
- Brainstem: the visible pons, medulla oblongata, midbrain and pyramids are the male Z-Anatomy surfaces (3-7 k vertices a side, carried into the female frame), which win over the female stubs and the atlas voxel blocks of their terms; the finer brainstem parts (basilar part, tegmenta, nuclei) nest beneath, hidden until shown. Medulla oblongata, Pons and Mesencephalon are assemblies of every mesh TA98 places in them, carried by their surfaces (picking one lists its parts); Brainstem is the assembly of all three (99 meshes), selectable by search. The cerebellum surface likewise carries its 46 lobules, nuclei and peduncles.
- Surface finish: atlas meshes coarser than 3000 triangles are welded, split while their edges exceed 1.2 mm and Taubin-smoothed with smooth normals (694 meshes: no facets); the brainstem divisions (A14.1.03.x) and the review atlas's nuclei take the textured region finish; cranial nerve roots one cream nerve finish.
- Loading: geometry banks of at most 12 MB, the parts the brain opens with in their own banks and each set hidden by default (tracts, white matter, each parcellation source, brainstem parts, meninges) in banks of their own: the brain opens with 2 of 14 banks (11 MB gzipped instead of 47 MB), 62 draw calls, 0.58 M triangles; orbiting holds 120 fps.
- Nothing breaks through the hemisphere surface (RadialHull in brain_cortex_layers.py): loosely registered cortex parcellations (Allen, Destrieux, Julich, female gyrus patches, other carry-overs) and the hemisphere white matter lay up to 17 mm outside the female cerebral hemisphere surface, beyond the 8 mm reach of the nearest-point layering, and showed through the dura as flakes. After layering, every such mesh is pulled radially beneath the hemisphere's outermost extent in each direction from its centre (each layer at its own depth, the move spread over neighbouring vertices); deep vertices are never mistaken for outside ones, and directions through the open medial cut are left alone. Allen limbic-region cortex without a TA98 code (frontomarginal gyrus) now joins the Allen layer. Hemisphere members more than 1 mm outside: 552 → 126, the rest being the olfactory bulb and striae (truly outside) and slivers of 1 % or less at the medial opening.
- The viewer's tree no longer repeats a whole as a child of the group of its own name (Cerebral hemisphere › Cerebral hemisphere): the group carries its mesh.
- No structural duplicates (drop_duplicates in build-brain-ta98.py): a mesh repeated within one source keeps its largest copy, and a near-identical left/right pair becomes one midline structure; across sources, parts sharing a TA98 term (exact, after the Julich and TA98 same-structure maps) or a name on the same side keep only the best source (female body, female review atlas, review meshes, fibre bundles, Allen, other atlases, male body; stubs under 60 vertices last); a structure drawn both whole across the midline and per side keeps the finer drawing; a whole drawn over its own TA98 parts from another source (≥60 % covered within 2.5 mm) goes, except the cerebrum, cerebral hemispheres and cerebellum. one structure under different source names counts as one (e.g. Myelencephalon, tegmentum = Tegmentum of medulla oblongata; Olive = Inferior olive); two halves meeting at the midline are not a repeat. 280 duplicates dropped; brain model 1072 meshes, 2.46 M triangles in 4 banks; no structure is drawn by more than one source on either host.
- Smooth cortex layers (replaces the per-vertex sinking and radial pull, which creased every layer: 20-38 % of triangles folded over, median crease 8° → 32°, white matter 6° → 68°): each cortex source is transferred onto this brain's own hemisphere surface (`CortexLayers` in brain_cortex_layers.py: the surface subdivided twice and Taubin-rounded, offset inward 0.5 mm per layer, every face given to the nearest parcel of that source within 8 mm). Parts lying mostly deeper than 8 mm (insula, sulcal depths) or left with under 30 faces keep their own mesh, trimmed beneath their layer (108). The white matter is clipped as a solid 3 mm beneath the surface and resurfaced (`clip_solid`, 1 mm voxels): crease 4°, 0.1 % sharp edges. 2.85 M triangles (was 2.73 M); opening banks unchanged (10.8 MB). Every layer closes up onto the hemisphere's open rim (offset fades to 0 over 6 mm of surface distance from it, RIM_FADE), so the medial cut shows one edge instead of a stack of sheet edges; the hemisphere rim is no longer tucked under.
- Parcels registered more than 8 mm outside the hemisphere (e.g. Destrieux transverse frontopolar gyri, a centimetre in front of the frontal pole) could neither claim a patch nor be trimmed and kept their floating mesh. Each part is now first seated radially onto the hemisphere (RadialHull.push) before it claims its patch; none is left outside (the build prints any that would be).
- Lateral ventricle drawn once: each side was drawn three times (the female whole, five coarse open flat-faceted part shells that cut through it as pale flakes, and Allen's body of lateral ventricle). The whole is refined (split + Taubin) and is the visible drawing in the ventricle finish; frontal/occipital/temporal horn, central part and atrium are the patches of it nearest their own shells, 0.15 mm inside, hidden until shown (`CortexLayers.partition`). Allen's body of lateral ventricle is the central part (A14.1.09.274, allen_ta98.py) and drops as its duplicate. 1076 meshes. Saved view links of the brain model carry the part list's fingerprint, so links made before this build lose their hidden set.
- Not yet: first Brain selection still stalls about 1 s.
- Cerebellar fissures (scripts/brain_derived.py, 2026-12-01): no source draws them, so each of the nine TA98 fissures (precentral, preculminate, primary, posterior superior, horizontal, lunogracile, prebiventral, secondary, posterolateral) is traced once across vermis and both hemispheres where the lobule meshes TA98 puts on its two sides meet (contacts within 1.2 mm, those within 2.5 mm of the lobules' own envelope; voxelized, skeletonized, pruned) and drawn as a 0.4 mm tube in its own dark material. The envelope must be the lobules' own: the separate cerebellum surface lies a few mm off on the left and lost the left primary and preculminate fissures.
- Cerebellar divisions as selectable assemblies over the lobule meshes: vermis, hemisphere (left/right), vestibulo-, spino- and pontocerebellum, archi-, paleo- and neocerebellum, and all fissures (A14.1.07.002). A lobule mesh spans its full width, so the paravermal zone goes with the hemisphere (stated in each concept's ta98Method). The anterior, posterior and flocculonodular lobes already come from the TA98 ancestor groups.
- HCP-1065 tractography atlas (Yeh 2022, CC BY-SA 4.0; scripts/build-brain-hcp1065.py → brain-hcp1065.pkl, read with the other EXTRAS): the ten bundles no other source draws, each side: medial lemniscus, reticulospinal fibres, dentatorubrothalamic tract, corticonuclear fibres, acoustic radiation, parietopontine and occipitopontine fibres, extreme capsule, vertical occipital fasciculus, parietal aslant tract. BundleParc's parieto-occipito-pontine tract (female atlas and extras) is dropped from the brain model, because its two parts are now drawn. Cranial nerves and bundles that BundleParc or Chauvel already draw are not taken. Tract tree: new Somatosensory pathway and Brainstem descending tracts branches. Brain model: 1103 meshes, 2.90 M triangles, 13 banks; no duplicate names.
- Arachnoid mater and subarachnoid cisterns (scripts/brain_csf.py, 2026-12-01), derived from the brain model itself and hidden until shown (meninges banks). The female dura shell fits the cerebrum within 1-4 mm but the cerebellum and brainstem cross it, so neither is cut from the dura. Brain solid: each structure as it opens (cortex surface, nuclei, brainstem, cerebellum, ventricles; not the layers beneath the cortex, the brainstem's hidden finer parts, tracts, nerves, vessels or meninges) filled on its own, after open rims are capped (the hemisphere surfaces are open at the midline cut). Filling the union instead closes the quadrigeminal and ambient cisterns. Arachnoid (A14.1.01.204): each side's solid closed with a 14 mm ball (so the longitudinal fissure stays open), surface 0.7 mm outside, 2 mm facets (39 k triangles). Cisterns: the hollows the whole brain's 14 mm closing bridges, opened by 1 mm, each voxel given to the cistern whose landmarks lie nearest within 9 mm: chiasmatic, interpeduncular, ambiens, quadrigeminal, pontocerebellar (L/R), posterior cerebellomedullary, lateral cerebral fossa (L/R). The cisterns of the lamina terminalis and the lateral cerebellomedullary cisterns get no space in this model's geometry and are not drawn; hollows near no landmark (the gap between temporal lobe and cerebellum where the sources meet) stay undrawn. Brain model: 1113 meshes, 2.95 M triangles.

### Brain model in the TA98 and reference hierarchies (hierarchyAliases)

`scripts/brain_hierarchy_aliases.py` writes `atlas.hierarchyAliases` into brain-ta98, and `app/guest-hierarchy.ts` reads it
alongside its own matching. The aliases are of two kinds:

- Each TA98 code maps to the brain parts whose own term (exact or parent) it is.
- Each anatomy reference that a built-in hierarchy names (`ZA:`, `REF:`, `LOCAL:`, `HRA:Allen_…`) maps to the brain parts of
  the TA98 term and side that the host bodies resolve it to, including every part TA98 places under that term. A term that
  no single part draws goes to its assembly.

A reference the TA98 tree lists only outside the nervous system is never matched by name. This keeps the palate's uvula
and the heart's atria off the cerebellar uvula and the ventricle atria.

Brain items reached, before → after:

| Hierarchy  | Before | After |
|------------|-------:|------:|
| TA98       | 404    | 1113  |
| Genes      | 323    | 1091  |
| Cell types | 362    | 1113  |
| Physiology | 21     | 466   |
| Drugs      | 321    | 1091  |

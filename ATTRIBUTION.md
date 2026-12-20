# Human Atlas attribution and component licenses

The application code is distributed under [GNU GPLv3](LICENSE). Original upstream application code is copyright © 2026 ashemag; its [MIT notice](LICENSES/MIT-upstream.txt) remains available. Anatomical datasets and other components retain their own licenses.


## Detailed left eye and retinal tissue

The detailed left eye uses the 3D4Medical eye model, BioDigital retinal vessels and orbital structures from the female TA98 atlas. The retinal tissue model uses 3D4Medical retinal layers and photoreceptor cells. The catalogues retain the local-viewing restrictions recorded by the source importer. Repackaging changes the asset URLs only.

<a id="open-anatomy-source"></a>
## Detailed male: Z-Anatomy

Source: [Z-Anatomy original Blender archive](https://github.com/Z-Anatomy/Models-of-human-anatomy), CC BY-SA 4.0, with contributors identified in the [publisher license](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt). Source ZIP SHA-256: `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`; `Startup.blend` SHA-256: `9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd`.

Two kidneys by Lissie Cowley retain CC BY-NC 4.0. Two cochleae and two vestibules by the University of Dundee School of Medicine retain CC BY-NC-SA 4.0. The source also credits University of Dundee CAHID cranial nerve material under CC BY 4.0. These component licenses are recorded on the corresponding mesh entries.

Adaptation by Human Atlas: original Blender objects, collection membership, materials, and world transforms are read directly; coordinates are converted to Y-up; material-defined surfaces are packed without triangle reduction; source material colors are retained alongside display colors. Reference lettering and diagrams are excluded. The original archive has no anatomical image texture files. This source contributes 3,817 selectable surfaces and 3,213 concepts to the detailed male build.

Local surface correction by Human Atlas: the native long-head biceps tendons receive a bounded 0.030 mm repair at source self-crossing patches. Existing topology, material assignment and UVs are preserved; local artist normals are transported. The original source archive is unchanged, and the derived anatomical geometry retains its applicable source license. See [the repair record](TA98-BICEPS-BRACHII-REPAIR.md).

Local tongue reconstruction by Human Atlas: muscle-region proposals derive from the Z-Anatomy tongue boundary, and styloglossus proposals retain native styloid contact facets. These derived geometry assets retain CC BY-SA 4.0. Materials and fibre illustrations are procedural. Anatomical arrangement is informed by [Sanders and Mu, *A 3-Dimensional Atlas of Human Tongue Muscles* (2013)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3687025/). Separate locally supplied models were consulted as shape references; their mesh and texture arrays are not included in these reconstructed assets.

## Detailed male supplement: Open 3D Model upper limb

Source: [Open 3D Model publisher source files](https://anatomytool.org/open3dmodel-create), from Leiden UMC and its [credited project partners](https://anatomytool.org/open3dmodel-credit), CC BY-SA 4.0. The original [upper-limb GLB archive](https://caskanatomy.info/open3dmodelfiles/upper-limb/upper-limb-glb.zip) has SHA-256 `5af0190a6d7bf47393447ac30021e4f3ba619721c7f3a620c39a895947078432`; its GLB has SHA-256 `e440c84c794239d1850e62b4ede0195d81bcff4f0078c7945528c388ab72fdb4`.

Adaptation by Human Atlas: Blender decodes the original GLB directly. Meshes with source names already represented by Z-Anatomy are omitted. Additional right-side arm, forearm, hand, pectoral, and brachial neurovascular meshes are converted into the same coordinates. Each additional right-side mesh is mirrored to the left, with that derivation recorded on the mesh. The result adds 588 selectable surfaces and 588 concepts, bringing the combined detailed male atlas to 4,405 surfaces and 3,801 concepts. The source GLB embeds 84 images; the current viewer uses source material colors in its common display palette and does not render those images.

## Female: Human Reference Atlas and Visible Human Female

Source: [Human Reference Atlas united-female v1.10](https://purl.humanatlas.io/ref-organ/united-female/v1.10), by Kristen Browne and Heidi Schlehlein / HuBMAP, CC BY 4.0. Original GLB SHA-256: `95f0c3d2f918582608692ca1139e8bdb18c147a16470e9ee9af8b276bd77c422`.

Additional source: [Human Reference Atlas united-female v1.5](https://purl.humanatlas.io/ref-organ/united-female/v1.5), same authors and license. Original GLB SHA-256: `472567a56896b9b7890508da6501fbf858e56aaa30745365f7a71ade782b529c`. Eight pubis and ischium bone surfaces in v1.5 are absent from v1.10.

The local male TA98 cystic artery and cystic vein derive their section profiles from the v1.10 HRA sources `VH_F_cystic_artery` and `VH_F_cystic_vein`. Human Atlas transports those profiles along fitted courses, constructs finite walls and joins the native hepatic arterial and portal venous parents. Wall thickness and microscopic drainage remain illustrative. These mixed-source review assemblies remain local and retain their separate parent-source credits.

Additional source: [University of Denver Visible Human Female 3D STL models](https://digitalcommons.du.edu/visiblehuman/1/), CC BY 4.0. Original `Final 3D STL Models-stl.zip` SHA-256: `9886eda040f6087bbb65182530f8bd262be456f366b155025c12b3dc56da774e`. The source archive remains in the ignored local source folder and is not distributed with the site.

Adaptation by Human Atlas: HRA source nodes, labels, ontology identifiers, transforms, and material colors are read directly. HRA mesh geometry is simplified with a 0.2% relative error bound and packed for the browser; neither HRA GLB has image textures. The original Denver archive contains 76 lower-limb muscle STLs. We independently align them to HRA femur, tibia, and fibula geometry and include 74; the two rectus femoris STLs duplicate existing HRA meshes. Per-bone fit measurements and transforms are in the model manifest. Female anatomy has 1,030 selectable meshes and 1,234 concepts. The separate Embryo model contains the eight original HRA placenta-group meshes: basal plate, chorionic plate, placental vessels, amnion, umbilical cord, two umbilical arteries, and umbilical vein. The HRA source does not include an embryo or fetal body. Female upper-body muscle and skeleton coverage remains partial, and the separate source sets should not be treated as a single-person scan.

## Male: Visible Korean sliced

Source: Visible Korean male cryosection images, Korea Institute of Science and Technology Information (KISTI), used with KISTI's permission, from the [segmented horizontal slices](https://archive.org/details/VhkHorizontalSegmented). Structure contours are the [horizontal vector slices](https://archive.org/details/VhmHorizontalVkhVer1); structure identities and Terminologia Anatomica names come from [SMP](https://github.com/ctzurcanu/smp). The derived model is distributed under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), separate from the application code license.

Adaptation by Human Atlas: contours are stacked at 1 mm spacing into surfaces, with smoothing between slices, and vertices take their colour from the photographs. Gaps in the tracings are filled in places, notably in the diaphragm, heart and sacrum. Some bones were traced in addition to the source contours. The scripts are in the `sliced` directory.

## Standard male: BodyParts3D

BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). Source: [BodyParts3D 4.0 download](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), `isa_BP3D_4.0_obj_99.zip` and its official IS-A and PART-OF tables. See Mitsuhashi et al. (2009), [BodyParts3D: 3D structure database for anatomical concepts](https://doi.org/10.1093/nar/gkn613).

Adaptation by Human Atlas: source millimeter/Z-up coordinates are converted to meter/Y-up; meshes are simplified with a 0.2% relative error bound; normals are quantized; mesh data are packed in binary chunks; display systems and colors are curated. All 2,234 source OBJ meshes are represented, with 3,432 named FMA concepts. Source identity and original file hashes are recorded in the manifest. Some OBJ comments state an older license; the publisher's current license page above applies to the current dataset.

## Human eukaryotic cell

Source: [Human Eukaryotic Cell and its main components](https://sketchfab.com/3d-models/human-eukaryotic-cell-and-its-main-components-e769645f40fc47c38b89bcfc6b8b4d44) by [E-learning UMCG](https://sketchfab.com/eLearningUMCG), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Source GLB SHA-256: `826a9b440515176cfa1a5e8d567d73a215dd3ce48c5602a35fdc18dcb18dc2ea`.

Adaptation by Human Atlas: the 20 original named meshes, their vertex colors, and source transparency are converted to selectable cell components with function and compartment groupings. The source GLB and adapted cell assets retain CC BY-NC-SA 4.0, separate from the application code license. Labels, Latin names and codes for the cell components follow Terminologia Histologica (FIPAT/IFAA, 2008, chapter H1.00 Cytologia, [published pages](https://ifaa.unifr.ch/Public/EntryPage/TH08Ch100.html)). Twenty-three organelles and cell structures that the source lacks (peroxisome, smooth endoplasmic reticulum, microtubule, intermediate filament, fat droplet, glycogen granule, secretory vesicle, autophagosome, proteasome, multivesicular body, exosome, clathrin-coated vesicle, transport vesicle, endolysosome, residual body, pigment granule, polyribosome, coiled body, PML nuclear body, nuclear speckle, desmosome, hemidesmosome, caveola) were added by Human Atlas as schematic shapes placed in free space between the source meshes; their shapes and positions are illustrative, not measured, and are marked as such in the atlas.

## Additional hierarchies

The hierarchies are derived from the following sources. Source identifiers and mapping evidence remain in the data files; credits are collected here.

### Genes and Cell Types

- **HGNC:** group tables updated 2026-09-25; approved gene TSV snapshot. [Gene group tables and their DAG schema](https://www.genenames.org/download/gene-groups/). HGNC (RRID:SCR_002827), HUGO Gene Nomenclature Committee. [CC0 data license](https://www.genenames.org/about/license/).
- **Cell Ontology:** release **2026-06-08**, human-view classes with anatomical axioms from the full release. [Release files](https://github.com/obophenotype/cell-ontology/releases/tag/v2026-06-08), [relation definitions](https://obophenotype.github.io/cell-ontology/relations_guide/). Cell Ontology contributors; CC BY 4.0.
- **Ensembl:** release **116**, GRCh38 human GTF. [Source annotation](https://ftp.ensembl.org/pub/release-116/gtf/homo_sapiens/Homo_sapiens.GRCh38.116.gtf.gz), [Ensembl data downloads](https://jun2026.archive.ensembl.org/info/data/ftp/index.html).
- **HRA ASCT+B:** Human Reference Atlas Knowledge Graph contributors. [Repository](https://github.com/hubmapconsortium/hra-kg), [tables](https://humanatlas.io/asctb-tables); CC BY 4.0. Exact table versions and source files are linked below.

- **UBERON:** anatomical ontology identifiers and synonyms used for location matching, [Uberon ontology](https://github.com/obophenotype/uberon).
- **NCBI RefSeq:** HGNC-listed transcript accessions retained when the pinned Ensembl annotation lacks the gene, [RefSeq](https://www.ncbi.nlm.nih.gov/refseq/).

#### Exact biological source snapshots

| Source | Snapshot | SHA-256 |
| --- | --- | --- |
| [allen-brain](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/allen-brain/v1.9/raw/asct-b-allen-brain.csv) | v1.9 | `6a410a29f4b4cf46a20826ef87f042a90f6341e56fef75f51f2f1a7d19cf0350` |
| [anatomical-systems](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/anatomical-systems/v1.2/raw/asct-b-vh-anatomical-systems.csv) | v1.2 | `219cc4ca2a3984dee07737990bba5f48d0d502b2c7f5a553daac2c0451e3cfd0` |
| [blood-pelvis](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/blood-pelvis/v1.4/raw/asct-b-vh-blood-pelvis.csv) | v1.4 | `2f040d26a3a77cb2810d0433737225b3597f4fed90650ee7470e343066b17294` |
| [blood-vasculature-organ-crosswalk](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/blood-vasculature-organ-crosswalk/v1.6/raw/blood-vasculature-organ-crosswalk.csv) | v1.6 | `81591e593f2e84b829c8be3356f959b8cfbb7d58cf17b281f64f4c62e996767b` |
| [blood-vasculature](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/blood-vasculature/v1.10/raw/asct-b-vh-blood-vasculature.csv) | v1.10 | `5b4dca56d368952f5fed98b2294453e37c3c02cd56248f5fb429a094bcc0e529` |
| [bone-marrow](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/bone-marrow/v1.6/raw/asct-b-vh-bone-marrow.csv) | v1.6 | `bea487a53adcf580c7cf48247edfc9cfa401ac1f1cb9e6bfb24b72925dd65be6` |
| [bonemarrow-pelvis](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/bonemarrow-pelvis/v1.3/raw/asct-b-vh-bonemarrow-pelvis.csv) | v1.3 | `246c40412cbabb2f7ba65df381c458e0defdaf8ec19c6458b1b044f88d8e6da4` |
| [eye](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/eye/v1.5/raw/asct-b-vh-eye.csv) | v1.5 | `d3f0422686a5175a882c67321fedf66c96a4e0ebff5c2ad510dc4f31a8c851de` |
| [fallopian-tube](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/fallopian-tube/v1.5/raw/asct-b-fallopian-tube.csv) | v1.5 | `3a3272c24982f73826dc2b884d24d0b27e227eb6a8ed50ea38b16736a49f6e87` |
| [heart](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/heart/v1.7/raw/asct-b-vh-heart.csv) | v1.7 | `dc8a162eba2525566b391e3c7aa3db41241f33ddbc84cb0d4fd433639082211d` |
| [kidney](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/kidney/v1.8/raw/asct-b-vh-kidney.csv) | v1.8 | `3e93cae3e96367afee30dd20c587acfd01637eb5b0fb4bce5bbb6884f3235546` |
| [knee](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/knee/v1.4/raw/asct-b-vh-knee.csv) | v1.4 | `aee78f58db82c435bb00d1175bb86c93ac5baa5028323fbd58668bdd14ff4506` |
| [large-intestine](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/large-intestine/v1.5/raw/asct-b-vh-large-intestine.csv) | v1.5 | `3e280bb9ecde39da4946e123d8eb658e5a05279716d4554da69278f53a3595fe` |
| [liver](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/liver/v1.5/raw/asct-b-vh-liver.csv) | v1.5 | `b996c52097cb829457e5686181e6efef81bbb0aea54ecd8db68672f53f06e38f` |
| [lung](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/lung/v1.6/raw/asct-b-vh-lung.csv) | v1.6 | `3bfb30b02f84b3da06a87ff8f0e4494f32263cf24ada3081799f1b9105f51611` |
| [lymph-node](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/lymph-node/v1.4/raw/asct-b-vh-lymph-node.csv) | v1.4 | `8df2cbe29b8ca376158b28916930927ed6173df69a3f0641797586ca2e1d9ebe` |
| [lymph-vasculature-organ-crosswalk](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/lymph-vasculature-organ-crosswalk/v1.0/raw/lymph-vasculature-organ-crosswalk.csv) | v1.0 | `8ea62b808c8ed6e0c0615e3fa97dd39c2048dbb0c3a42c3f3bc6929aef2ee3eb` |
| [lymph-vasculature](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/lymph-vasculature/v1.5/raw/asct-b-vh-lymph-vasculature.csv) | v1.5 | `27db74fee23cdd6600bade280b4bc879c929932b2b062a9dda35d871bbd3541f` |
| [main-bronchus](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/main-bronchus/v1.4/raw/asct-b-vh-main-bronchus.csv) | v1.4 | `a69040f65e85c879099a1cda11b01ebbf14b61f9af45c58b645c589e09d23c61` |
| [mouth](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/mouth/v1.2/raw/asct-b-vh-mouth.csv) | v1.2 | `095114d21190f60f49b1260c31a341c93a4faf7e1932aefeab601a7234313f16` |
| [muscular-system](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/muscular-system/v1.4/raw/asct-b-vh-muscular-system.csv) | v1.4 | `52e9aeddd9f65f101550f544c572b34d338224a0e83f548736246bde0a223cd5` |
| [musculoskeletal-crosswalk](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/musculoskeletal-crosswalk/v1.1/raw/musculoskeletal-crosswalk.csv) | v1.1 | `c128e7a41b8ea2ba55d238f2d05e228c1e57e0e4daf97d56f5adc9257ec47c8f` |
| [ovary](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/ovary/v1.4/raw/asct-b-vh-ovary.csv) | v1.4 | `e36877545e5b6ba5d6525672ffaf529f0c90c102d8c204fffeeab8291d72f273` |
| [palatine-tonsil](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/palatine-tonsil/v1.2/raw/asct-b-vh-palatine-tonsil.csv) | v1.2 | `e15dbc5536b823255c8bb99ccc6702fc8dfab938fafd668908dc028f7a785c3e` |
| [pancreas](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/pancreas/v1.4/raw/asct-b-vh-pancreas.csv) | v1.4 | `447e6dcc3fe1caed08d37646a2bbb71c47b47b7ec28bd324763e6d6d28635868` |
| [pathway-crosswalk](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/pathway-crosswalk/v1.2/raw/pathway-crosswalk.csv) | v1.2 | `5b7eb4b00ac1126a9661591e2dd2a5a7063c449b309ea87d555cbbd90d96e617` |
| [peripheral-nervous-system-organ-crosswalk](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/peripheral-nervous-system-organ-crosswalk/v1.1/raw/peripheral-nervous-system-organ-crosswalk.csv) | v1.1 | `af37b881b7bbae978d2a73713c38175bb605bd4b976cb1d81b565e6740e52098` |
| [peripheral-nervous-system](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/peripheral-nervous-system/v1.3/raw/asct-b-vh-peripheral-nervous-system.csv) | v1.3 | `89eece6a21014723a9d34e7815ad9685d4551a843bffcedda53bbdef361e4410` |
| [placenta-full-term](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/placenta-full-term/v1.1/raw/asct-b-vh-placenta-full-term.csv) | v1.1 | `3500742764ec41c3931da618a697ec4ef367335fb0aa44999a244361a9d709cc` |
| [placenta](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/placenta/v1.3/raw/asct-b-vh-placenta.csv) | v1.3 | `32cd1e8d3b6e663e5a2902e3cc1603bb55017ca5a97cd57bdb5ef6972e29d410` |
| [prostate](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/prostate/v1.1/raw/asct-b-vh-prostate.csv) | v1.1 | `ed7152aa8b8e59ad15c0a21f62858477c74ecd1a6b06083780a53ad2f94b8ea7` |
| [skeleton](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/skeleton/v1.3/raw/asct-b-vh-skeleton.csv) | v1.3 | `e954bcdd473456fa9a9c315108483c597f107f215a55044e7a1445cfac0b787f` |
| [skin](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/skin/v1.7/raw/asct-b-vh-skin.csv) | v1.7 | `7f0d3d480d16be065c367db80b247b6ae545195b266f45672a9e35102f94e6b0` |
| [small-intestine](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/small-intestine/v1.4/raw/asct-b-vh-small-intestine.csv) | v1.4 | `270c657010fb09859ae7691bd8ecedd0c8eb41bb3c0e610af06b2fa6755a9c83` |
| [spinal-cord](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/spinal-cord/v1.1/raw/asct-b-vh-spinal-cord.csv) | v1.1 | `44c62869ec6e461a8f0e2499d0d2a8666a31d96a93703ae075effbfe5164dfe9` |
| [spleen](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/spleen/v1.6/raw/asct-b-vh-spleen.csv) | v1.6 | `159d5e9774668af7a19fd3114ed00246e77d12c8dfa80a182a44d5f7a0d28cae` |
| [thymus](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/thymus/v1.5/raw/asct-b-vh-thymus.csv) | v1.5 | `d16e238834ee3c89dc4e3117fd01463beb8d1299f8ceb1ca0b3af2fff37fb780` |
| [trachea](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/trachea/v1.1/raw/asct-b-vh-trachea.csv) | v1.1 | `939c1ba6a64e50550a897aeeb26deeece8a873a2203044c977ac4ac8b66a7301` |
| [ureter](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/ureter/v1.0/raw/ASCT-B_VH_Ureter.csv) | v1.0 | `e74773dd9773db6b2dc66c19a9c31f62eccacbf23e778e6765297affc1859267` |
| [urinary-bladder](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/urinary-bladder/v1.0/raw/ASCT-B_VH_Urinary_Bladder.csv) | v1.0 | `3f84e46b6b8167c2d95db4d42e948b00386345b5f9a53c8215f94175110cbebc` |
| [uterus](https://raw.githubusercontent.com/hubmapconsortium/hra-kg/fca41ae2e23f825f2921843c276e80509fa778f1/digital-objects/asct-b/uterus/v1.3/raw/ASCT-B_VH_Uterus.csv) | v1.3 | `17ce75356770639907edbfa901ec68b9f4d6156aa60ccd7cb523b653513b9a19` |
| [hgnc-family](https://storage.googleapis.com/public-download-files/hgnc/csv/csv/genefamily_db_tables/family.csv) | 2026-09-25 | `81eb2351ffdcc98b0e10ef0622decb64648e3d3d783fc81b77d63c248cdfe6f5` |
| [hgnc-hierarchy](https://storage.googleapis.com/public-download-files/hgnc/csv/csv/genefamily_db_tables/hierarchy.csv) | 2026-09-25 | `775d1163c391b26abf8a3c06abc46ee0c96bd4cf4c619c9cded1466b642162d5` |
| [hgnc-gene_has_family](https://storage.googleapis.com/public-download-files/hgnc/csv/csv/genefamily_db_tables/gene_has_family.csv) | 2026-09-25 | `7752451aa95af4646af449e8f2eef99299e5143359a6a850482df583761ad2e9` |
| [hgnc-genes](https://storage.googleapis.com/public-download-files/hgnc/tsv/tsv/hgnc_complete_set.txt) | 2026-09-25 | `3e5da5b757afce6cae333d3e6c97a59ff3aadfb13da1c70f89d9a8f252b9e7ec` |
| [cl-human](https://github.com/obophenotype/cell-ontology/releases/download/v2026-06-08/human-view.json) | 2026-09-25 | `5455787bca693682956c73f3be5e2e9222cb2813c5f1f50236b70a8363833878` |
| [cl-full](https://github.com/obophenotype/cell-ontology/releases/download/v2026-06-08/cl.json) | 2026-09-25 | `77e008e52f54d8f9b3209755fe01264a92c913a65e6d3d3634def0e6a8a997df` |
| [ensembl](https://ftp.ensembl.org/pub/release-116/gtf/homo_sapiens/Homo_sapiens.GRCh38.116.gtf.gz) | 116 / GRCh38 | `ed992f0eac7197d9627bda618f8f831ba355c95bd5d0796af785387d462828b6` |

HRA ASCT+B source files are pinned to commit `fca41ae2e23f825f2921843c276e80509fa778f1`. These transformations preserve source family/type parentage and curate anatomy associations. Per-node identifiers, skipped conflicts and unmatched locations are recorded in `public/assets/biology-provenance.json` and the generated hierarchy data.

### Dermatomes and Myotomes

- [ASIA / ISCoS, ISNCSCI revised 2019](https://asia-spinalinjury.org/wp-content/uploads/2023/12/ASIA-ISCOS-Worksheet-Sides-12_12_4_2023.pdf)
- [Medical Research Council, Aids to the Examination of the Peripheral Nervous System, 1976](https://www.ukri.org/wp-content/uploads/2021/12/MRC-011221-AidsToTheExaminationOfThePeripheralNervousSystem.pdf)
- [NCBI Bookshelf, Neuroanatomy, Spinal Nerves](https://www.ncbi.nlm.nih.gov/books/NBK542218/)
- [NCBI Bookshelf, Anatomy, Skin, Dermatomes](https://www.ncbi.nlm.nih.gov/books/NBK535401/)
- [NCBI Bookshelf, Prevertebral Muscles](https://www.ncbi.nlm.nih.gov/books/NBK560569/)
- [NCBI Bookshelf, Levator Scapulae Muscles](https://www.ncbi.nlm.nih.gov/books/NBK553120/)
- [C5/C6/C7 myotomes from clinical, MRI and EMG findings, 2021](https://pubmed.ncbi.nlm.nih.gov/33748550/)
- [NCBI Bookshelf, Thoracotomy and the Collateral Intercostal Neurovascular Bundle](https://www.ncbi.nlm.nih.gov/books/NBK544368/)
- [NCBI Bookshelf, Levator Ani Muscle](https://www.ncbi.nlm.nih.gov/books/NBK556078/)
- [NCBI Bookshelf, Pelvis Bones](https://www.ncbi.nlm.nih.gov/books/NBK545204/)
- [NCBI Bookshelf, Coccygeal Vertebrae](https://www.ncbi.nlm.nih.gov/books/NBK549870/)

Only factual root associations and original paraphrases are used. The exam worksheet and published illustrations are not reproduced. Representative muscle contributions and sensory landmarks are mapped to the available anatomy.

### Drugs

ATC classification: [WHO Collaborating Centre for Drug Statistics Methodology, Anatomical Therapeutic Chemical classification](https://www.who.int/tools/atc-ddd-toolkit/atc-classification). The imported ATC snapshot is provided through ChEMBL, rather than copied from the live WHO index.

Drug classifications, molecule identities, synonyms, curated mechanisms and target components: [ChEMBL 37](https://www.ebi.ac.uk/chembl/), released 2026-05-01, EMBL-EBI / ChEMBL contributors, [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Adaptation by Human Atlas: reconstruct all five supplied ATC levels, retain multiple drug classifications, link molecular mechanisms to explicitly human gene targets, and attach existing gene-location anatomy selectors. The derived drug data retains CC BY-SA 3.0, separate from the application code license.

Exact API snapshots:

- [ATC classes](https://www.ebi.ac.uk/chembl/api/data/atc_class.json?limit=1000&offset=0).
- [ATC-classified drug records](https://www.ebi.ac.uk/chembl/api/data/molecule.json?atc_classifications__isnull=false&only=molecule_chembl_id%2Cpref_name%2Catc_classifications%2Cmolecule_synonyms%2Cmolecule_hierarchy%2Cmax_phase%2Cveterinary%2Cwithdrawn_flag&limit=1000&offset=0).
- [Phase-4 drug records](https://www.ebi.ac.uk/chembl/api/data/molecule.json?max_phase=4&only=molecule_chembl_id%2Cpref_name%2Catc_classifications%2Cmolecule_synonyms%2Cmolecule_hierarchy%2Cmax_phase%2Cveterinary%2Cwithdrawn_flag&limit=1000&offset=0).
- [Curated mechanisms](https://www.ebi.ac.uk/chembl/api/data/mechanism.json?limit=1000&offset=0).
- [Target components and organism identities](https://www.ebi.ac.uk/chembl/api/data/target.json); exact batches and snapshot hashes are recorded in `scripts/drug-sources.json`.
- [Database release metadata](https://www.ebi.ac.uk/chembl/api/data/status.json).

HGNC identifiers and UniProt accession matching use the HGNC snapshot credited under Genes and Cell Types above. Cell links and anatomical selectors reuse those hierarchies' HRA ASCT+B / Cell Ontology mappings. ChEMBL's original mechanism references, matching gaps and transformation evidence are preserved in `public/assets/drug-provenance.json`.

<!-- physiology-credits:start -->
### Physiology

Human Atlas original function taxonomy and anatomy mappings, curated 2026-09-28. 143 functions in 13 domains. Scientific references were consulted to verify structure–function facts. No textbook paragraphs, diagrams, images, tables or chapter taxonomy are reproduced in the viewer. The organ-level hierarchy and its selectors are original Human Atlas data, not the complete GO ontology or measured functional activation.

Scientific reference: *Anatomy and Physiology 2e*, J. Gordon Betts, Peter DeSaix, Eddie Johnson, Jody E. Johnson, Oksana Korol, Dean H. Kruse, Brandon Poe, James A. Wise, Mark Womble and Kelly A. Young; OpenStax / Rice University. The current publisher [preface and terms](https://openstax.org/books/anatomy-and-physiology-2e/pages/preface) identify the textbook as [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The book is used as a scientific reference for this independently curated classification.

- [The process of breathing](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing) — reference key: breathing.
- [Gas exchange](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange) — reference key: gas.
- [Organs and structures of the respiratory system](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system) — reference key: airways.
- [Cardiac cycle](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle) — reference key: pump.
- [Cardiac muscle and electrical activity](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity) — reference key: conduction.
- [Blood flow blood pressure and resistance](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance) — reference key: flow.
- [Digestive system processes and regulation](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-2-digestive-system-processes-and-regulation) — reference key: digestion.
- [The mouth pharynx and esophagus](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus) — reference key: oral.
- [The stomach](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach) — reference key: stomach.
- [The small and large intestines](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines) — reference key: intestines.
- [Accessory organs in digestion the liver pancreas and gallbladder](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder) — reference key: accessory.
- [Carbohydrate metabolism](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-2-carbohydrate-metabolism) — reference key: carbohydrate.
- [Lipid metabolism](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-3-lipid-metabolism) — reference key: lipid.
- [Protein metabolism](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-4-protein-metabolism) — reference key: protein.
- [Energy and heat balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance) — reference key: heat.
- [Microscopic anatomy of the kidney](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-4-microscopic-anatomy-of-the-kidney) — reference key: kidney.
- [Physiology of urine formation](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-5-physiology-of-urine-formation) — reference key: filtration.
- [Tubular reabsorption](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-6-tubular-reabsorption) — reference key: reabsorption.
- [Water balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/26-2-water-balance) — reference key: water.
- [Electrolyte balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/26-3-electrolyte-balance) — reference key: electrolytes.
- [Acid base balance](https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance) — reference key: acidbase.
- [Muscle fiber contraction and relaxation](https://openstax.org/books/anatomy-and-physiology-2e/pages/10-3-muscle-fiber-contraction-and-relaxation) — reference key: muscle.
- [Interactions of skeletal muscles their fascicle arrangement and their lever systems](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems) — reference key: movement.
- [Sensory perception](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception) — reference key: sensory.
- [Central processing](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-2-central-processing) — reference key: central.
- [Motor responses](https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-motor-responses) — reference key: motor.
- [Divisions of the autonomic nervous system](https://openstax.org/books/anatomy-and-physiology-2e/pages/15-1-divisions-of-the-autonomic-nervous-system) — reference key: autonomic.
- [The pituitary gland and hypothalamus](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-3-the-pituitary-gland-and-hypothalamus) — reference key: pituitary.
- [The thyroid gland](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-4-the-thyroid-gland) — reference key: thyroid.
- [The parathyroid glands](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-5-the-parathyroid-glands) — reference key: parathyroid.
- [The adrenal glands](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-6-the-adrenal-glands) — reference key: adrenal.
- [The endocrine pancreas](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas) — reference key: pancreatic.
- [Anatomy of the lymphatic and immune systems](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems) — reference key: lymph.
- [Barrier defenses and the innate immune response](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-2-barrier-defenses-and-the-innate-immune-response) — reference key: innate.
- [The adaptive immune response t lymphocytes and their functional types](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types) — reference key: tcell.
- [The adaptive immune response b lymphocytes and antibodies](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-4-the-adaptive-immune-response-b-lymphocytes-and-antibodies) — reference key: bcell.
- [Hemostasis](https://openstax.org/books/anatomy-and-physiology-2e/pages/18-5-hemostasis) — reference key: hemostasis.
- [Functions of the integumentary system](https://openstax.org/books/anatomy-and-physiology-2e/pages/5-3-functions-of-the-integumentary-system) — reference key: skin.
- [Exercise nutrition hormones and bone tissue](https://openstax.org/books/anatomy-and-physiology-2e/pages/6-6-exercise-nutrition-hormones-and-bone-tissue) — reference key: bone.
- [Anatomy and physiology of the male reproductive system](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-male-reproductive-system) — reference key: male.
- [Anatomy and physiology of the female reproductive system](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-female-reproductive-system) — reference key: female.
- [Maternal changes during pregnancy labor and birth](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-4-maternal-changes-during-pregnancy-labor-and-birth) — reference key: birth.
- [Lactation](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-6-lactation) — reference key: lactation.
- [Gross anatomy of urine transport](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-2-gross-anatomy-of-urine-transport) — reference key: urine.
- [Transport of gases](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases) — reference key: transport.
- [Accessory organs in digestion the liver pancreas and gallbladder](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder) — reference key: liver.

Selected Cell Ontology and HGNC cross-links point to the existing Cell Types and Genes hierarchies; their original sources and licenses are credited in the biological hierarchy section above. Node-level evidence, model coverage and the curated mapping checksum are stored in `public/assets/physiology-provenance.json`.

<!-- physiology-credits:end -->

<!-- exercise-credits:start -->
### Physical Exercise

Exercise records and original primary/secondary muscle associations: [wger](https://wger.de/), snapshot 2026-09-28. [Public API documentation](https://wger.readthedocs.io/en/stable/api/api.html). Each imported record retains its authors and license below. Derived exercise data preserves the applicable CC BY-SA 3.0 / 4.0 or CC0 terms independently of the application code license. Human Atlas adds the movement classification, reviewed corrections, exact anatomy selectors and role branches. No exercise descriptions, images or videos are imported.

Classification and factual anatomical associations:

- [2024 Adult Compendium of Physical Activities](https://pacompendium.com/adult-compendium/) — Activity classification reference; no MET values or source tables imported
- [American Council on Exercise, Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/) — Body-area and equipment classification reference; no instructions or media imported
- [AAOS Knee Conditioning Program](https://www.orthoinfo.org/recovery/knee-conditioning-program/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [AAOS Hip Conditioning Program](https://www.orthoinfo.org/recovery/hip-conditioning-program/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [AAOS Foot and Ankle Conditioning Program](https://www.orthoinfo.org/recovery/foot-and-ankle-conditioning-program/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [AAOS Rotator Cuff and Shoulder Conditioning Program](https://www.orthoinfo.org/recovery/rotator-cuff-and-shoulder-conditioning-program/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [AAOS Spine Conditioning Program](https://www.orthoinfo.org/recovery/spine-conditioning-program/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NHLBI Physical Activity and Your Heart: Types](https://www.nhlbi.nih.gov/health/heart/physical-activity/types). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NIDCD Balance](https://www.nidcd.nih.gov/glossary/balance). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [Cleveland Clinic Diaphragmatic Breathing](https://my.clevelandclinic.org/health/articles/9445-diaphragmatic-breathing). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NIDDK Kegel Exercises](https://www.niddk.nih.gov/health-information/urologic-diseases/kegel-exercises). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NCBI Bookshelf Levator Ani Muscle](https://www.ncbi.nlm.nih.gov/books/NBK556078/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NCBI Bookshelf Anatomy, Thorax, Phrenic Nerves](https://www.ncbi.nlm.nih.gov/books/NBK513325/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [Sweeney, Porcari, Camic, Kovacs and Foster; ACE-sponsored shoulder EMG study (2014)](https://www.acefitness.org/certifiednews/images/article/pdfs/ACEShoulderStudy.pdf). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NCBI Bookshelf Anatomy, Back, Trapezius](https://www.ncbi.nlm.nih.gov/books/NBK518994/). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NASM Barbell Deadlift](https://www.nasm.org/resource-center/exercise-library/barbell-deadlift). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [Heather Cherry, NASM Goblet Squat coaching guide](https://www.nasm.org/resource-center/blog/training/how-to-perform-goblet-squats). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [Brian Sutton, NASM Biomechanics of the Squat](https://www.nasm.org/resource-center/blog/training/biomechanics-of-the-squat). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- [NASM Romanian Deadlift Barbell](https://www.nasm.org/resource-center/exercise-library/romanian-deadlift-barbell). Original paraphrases and factual anatomical associations; instructions and illustrations are not reproduced.
- Existing muscle innervation, tendon and bone attachment references: the anatomical relation sources credited in this document.

Pinned API snapshots:

- [muscle](https://wger.de/api/v2/muscle/?limit=1000) · SHA-256 `a149ee6ddbe8f34cfce6c6bfcfce521c51aa2e53cbfc38b4913121a1433dad67`
- [exercisecategory](https://wger.de/api/v2/exercisecategory/?limit=1000) · SHA-256 `5556e2df4396feb9e1abca0e69840baa1a396324d1422b881d75f857cf66c5f8`
- [equipment](https://wger.de/api/v2/equipment/?limit=1000) · SHA-256 `a69983fb9d101c6a4edf49c52856a790fa28eec41a9ec7f930859c15c1c4932c`
- [license](https://wger.de/api/v2/license/?limit=1000) · SHA-256 `301f19c087bfdc1d6e2dda12c732f6e0b208801f7599e563e551a8982370b502`
- [language](https://wger.de/api/v2/language/?limit=1000) · SHA-256 `054b035cb93fac4f0c2057a79acc42ba7644fb420ff1fb527f7000994227fa79`
- [exerciseinfo](https://wger.de/api/v2/exerciseinfo/?limit=1000) · SHA-256 `1dc167c7bdd146154665cce7ea97c81030046cbf4c0202547ae4b9ce2aef5745`
- [aaos-knee](https://www.orthoinfo.org/recovery/knee-conditioning-program/) · SHA-256 `98082bfaaedaab6c3090c171f524cb069597c4b33cb76805126620270757ca67`
- [aaos-hip](https://www.orthoinfo.org/recovery/hip-conditioning-program/) · SHA-256 `9aa1aa66854693db2c53ccd7c4eadded69688d69c63999b92923d6697562bcfa`
- [aaos-foot-and-ankle](https://www.orthoinfo.org/recovery/foot-and-ankle-conditioning-program/) · SHA-256 `612d74922733a702517572f2961c4ed858d6b96868d52b7cdb7a09b7bbca6fc9`
- [aaos-rotator-cuff-and-shoulder](https://www.orthoinfo.org/recovery/rotator-cuff-and-shoulder-conditioning-program/) · SHA-256 `626b9e1aa7b4ffd3557aefc05767b3af81821d6d01d607bdc4191f144842c9f1`
- [aaos-spine](https://www.orthoinfo.org/recovery/spine-conditioning-program/) · SHA-256 `e1375d223e318424da55befe12a8e26b7990a565a0ae0c5d1137f33e3f564c48`

#### wger exercise authors and licenses

| Exercise | Authors retained from source history | License |
| --- | --- | --- |
| [2 Handed Kettlebell Swing](https://wger.de/api/v2/exerciseinfo/9/) | deusinvictus | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Hip Adduction](https://wger.de/api/v2/exerciseinfo/12/) | Araaosf, Goulart, flori, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Arnold Shoulder Press](https://wger.de/api/v2/exerciseinfo/20/) | bloody_disgrace, trzr23, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Axe Hold](https://wger.de/api/v2/exerciseinfo/31/) | GrosseHund, Wunschcoach, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Barbell Ab Rollout](https://wger.de/api/v2/exerciseinfo/41/) | sevae, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Hack Squats](https://wger.de/api/v2/exerciseinfo/43/) | BePieToday, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Lunges Standing](https://wger.de/api/v2/exerciseinfo/46/) | Goulart, Mikko Ruohola, wampir5000, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Reverse Wrist Curl](https://wger.de/api/v2/exerciseinfo/48/) | burenl, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Triceps Extension](https://wger.de/api/v2/exerciseinfo/50/) | FEFFO, Franpol, sevae, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Wrist Curl](https://wger.de/api/v2/exerciseinfo/51/) | Konsumopfer, bruunomooura, burenl, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Abdominal Stabilization](https://wger.de/api/v2/exerciseinfo/56/) | andikeller, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bear Walk 2](https://wger.de/api/v2/exerciseinfo/57/) | Wunschcoach, nate303303, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single Leg Extension](https://wger.de/api/v2/exerciseinfo/71/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bench Press](https://wger.de/api/v2/exerciseinfo/73/) | Goulart, rlamarca, sistab2, wampir5000, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Benchpress Dumbbells](https://wger.de/api/v2/exerciseinfo/75/) | FEFFO, Garion, Goulart, Jhonatan, admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bench Press Narrow Grip](https://wger.de/api/v2/exerciseinfo/76/) | FEFFO, nishant0712, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bent High Pulls](https://wger.de/api/v2/exerciseinfo/79/) | lakerbeezel, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bent Over Dumbbell Rows (Single Arm)](https://wger.de/api/v2/exerciseinfo/81/) | Franpol, colundrum, sebk, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent-over Lateral Raises](https://wger.de/api/v2/exerciseinfo/82/) | Goulart, apeschel, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent Over Rowing](https://wger.de/api/v2/exerciseinfo/83/) | br_Orion, rlamarca, warchildmd, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Bent Over Rowing Reverse](https://wger.de/api/v2/exerciseinfo/84/) | admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Biceps Curls With Barbell](https://wger.de/api/v2/exerciseinfo/91/) | Goulart, admin, rlamarca, roneydya, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Biceps Curls With Dumbbell](https://wger.de/api/v2/exerciseinfo/92/) | FEFFO, Goulart, colundrum, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Biceps Curls With SZ-bar](https://wger.de/api/v2/exerciseinfo/94/) | Franpol, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Biceps Curl With Cable](https://wger.de/api/v2/exerciseinfo/95/) | Goulart, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Body-Ups](https://wger.de/api/v2/exerciseinfo/112/) | Wunschcoach, cal.zabel, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Braced Squat](https://wger.de/api/v2/exerciseinfo/124/) | sevae, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Chest Press](https://wger.de/api/v2/exerciseinfo/129/) | roneydya, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Burpees](https://wger.de/api/v2/exerciseinfo/132/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), Wunschcoach, albanobattistella (imported from Feeel), bxezi (imported from Feeel), er0355, flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Butterfly](https://wger.de/api/v2/exerciseinfo/135/) | admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Butterfly Narrow Grip](https://wger.de/api/v2/exerciseinfo/137/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Butterfly Reverse](https://wger.de/api/v2/exerciseinfo/139/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Cable External Rotation](https://wger.de/api/v2/exerciseinfo/142/) | lauroernesto, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Cable Woodchoppers](https://wger.de/api/v2/exerciseinfo/145/) | robhoyt, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Calf Press Using Leg Press Machine](https://wger.de/api/v2/exerciseinfo/146/) | FEFFO, Wunschcoach, admin, nate303303, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calf Raises on Hackenschmitt Machine](https://wger.de/api/v2/exerciseinfo/148/) | perteus, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Chin Up](https://wger.de/api/v2/exerciseinfo/152/) | BFad07, admin, clafal, wger.de, wgerjhn | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Close-grip Lat Pull Down](https://wger.de/api/v2/exerciseinfo/158/) | Franpol, Konsumopfer, tuckerm, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Cross-Bench Dumbbell Pullovers](https://wger.de/api/v2/exerciseinfo/161/) | mhs_79, powerade69, rlamarca, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Ball crunches](https://wger.de/api/v2/exerciseinfo/165/) | Konsumopfer, perteus, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Crunches](https://wger.de/api/v2/exerciseinfo/167/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de, Александр Барышников (imported from Feeel) | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Crunches](https://wger.de/api/v2/exerciseinfo/171/) | FEFFO, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Crunches on Machine](https://wger.de/api/v2/exerciseinfo/172/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Crunches With Cable](https://wger.de/api/v2/exerciseinfo/173/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Crunches With Legs Up](https://wger.de/api/v2/exerciseinfo/174/) | clafal, krisbbb, perteus, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cycling](https://wger.de/api/v2/exerciseinfo/177/) | BFad07, clafal, wger.de, wgerjhn | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Deadbug](https://wger.de/api/v2/exerciseinfo/178/) | Metin, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Deadhang](https://wger.de/api/v2/exerciseinfo/182/) | 2dPREtEZP221u68Akf0JImv5L48, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Deadlifts](https://wger.de/api/v2/exerciseinfo/184/) | bruunomooura, philip, rlamarca, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Decline Bench Press Barbell](https://wger.de/api/v2/exerciseinfo/185/) | FEFFO, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Decline Bench Press Dumbbell](https://wger.de/api/v2/exerciseinfo/186/) | Wunschcoach, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Deficit Deadlift](https://wger.de/api/v2/exerciseinfo/189/) | Wunschcoach, bobbyprince89, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Diagonal Shoulder Press](https://wger.de/api/v2/exerciseinfo/193/) | oboema, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dips](https://wger.de/api/v2/exerciseinfo/194/) | BFad07, Goulart, clafal, cshep442, devupidea, wger.de, wgerjhn | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Dips Between Two Benches](https://wger.de/api/v2/exerciseinfo/197/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbell Concentration Curl](https://wger.de/api/v2/exerciseinfo/202/) | Wunschcoach, admin, http://www.exrx.net/WeightExercises/Brachialis/DBC, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbell Goblet Squat](https://wger.de/api/v2/exerciseinfo/203/) | Tierrasverdes, ataraxie67, philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Incline Curl](https://wger.de/api/v2/exerciseinfo/204/) | ExRx, Konsumopfer, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Lunges Standing](https://wger.de/api/v2/exerciseinfo/205/) | Goulart, perteus, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbell Lunges Walking](https://wger.de/api/v2/exerciseinfo/206/) | Goulart, nishant0712, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbells on Scott Machine](https://wger.de/api/v2/exerciseinfo/208/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbell Triceps Extension](https://wger.de/api/v2/exerciseinfo/211/) | Goulart, tuninx, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Facepull](https://wger.de/api/v2/exerciseinfo/222/) | Franpol, Goulart, TP-Tobi, abeworld, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Flutter Kicks](https://wger.de/api/v2/exerciseinfo/235/) | nate303303, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Fly With Cable](https://wger.de/api/v2/exerciseinfo/237/) | wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Fly With Dumbbells](https://wger.de/api/v2/exerciseinfo/238/) | cshep442, rlamarca, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Fly With Dumbbells, Decline Bench](https://wger.de/api/v2/exerciseinfo/239/) | MorugaSkorpio, Wunschcoach, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Skullcrusher Dumbbells](https://wger.de/api/v2/exerciseinfo/245/) | Goulart, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Skullcrusher SZ-bar](https://wger.de/api/v2/exerciseinfo/246/) | Goulart, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front Raises with Plates](https://wger.de/api/v2/exerciseinfo/254/) | Marius, rlamarca, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front Raises](https://wger.de/api/v2/exerciseinfo/256/) | Franpol, Manu, wikipedia, philip, rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front Squats](https://wger.de/api/v2/exerciseinfo/257/) | Fogu, Goulart, sistab2, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front pull wide](https://wger.de/api/v2/exerciseinfo/258/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front Pull narrow](https://wger.de/api/v2/exerciseinfo/259/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Full Sit Outs](https://wger.de/api/v2/exerciseinfo/260/) | Wunschcoach, http://www.realsimple.com/health/fitness-exercise/, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute Bridge](https://wger.de/api/v2/exerciseinfo/265/) | Konsumopfer, tdprice12, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hammer Curls](https://wger.de/api/v2/exerciseinfo/272/) | Goulart, rlamarca, roneydya, wger.de, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Hammercurls on Cable](https://wger.de/api/v2/exerciseinfo/275/) | Goulart, admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Hand Grip](https://wger.de/api/v2/exerciseinfo/279/) | vince63, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Handstand Pushup](https://wger.de/api/v2/exerciseinfo/282/) | BFad07, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Hanging Leg Raises](https://wger.de/api/v2/exerciseinfo/283/) | Konsumopfer, clafal, robhoyt, wgerjhn | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Hercules Pillars](https://wger.de/api/v2/exerciseinfo/284/) | GrosseHund | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [High Knee Jumps](https://wger.de/api/v2/exerciseinfo/285/) | nate303303, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High Pull](https://wger.de/api/v2/exerciseinfo/289/) | Mahoney, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Hindu Squats](https://wger.de/api/v2/exerciseinfo/291/) | Vilhelmo, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Raise, Lying](https://wger.de/api/v2/exerciseinfo/292/) | James Mackay, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Thrust](https://wger.de/api/v2/exerciseinfo/294/) | Bret Contreras, Goulart, enros7500, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hollow Hold](https://wger.de/api/v2/exerciseinfo/297/) | Behrooz, clafal, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Hyperextensions](https://wger.de/api/v2/exerciseinfo/301/) | admin, enleks, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Dumbbell Fly](https://wger.de/api/v2/exerciseinfo/308/) | rlamarca, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Dumbbell Row](https://wger.de/api/v2/exerciseinfo/310/) | Wunschcoach, cal.zabel, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Plank With Alternate Floor Touch](https://wger.de/api/v2/exerciseinfo/312/) | Mahoney, Wunschcoach, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Isometric Wipers](https://wger.de/api/v2/exerciseinfo/314/) | Wunschcoach, cal.zabel, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jogging](https://wger.de/api/v2/exerciseinfo/319/) | Papazit, dewian000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jumping Jacks](https://wger.de/api/v2/exerciseinfo/320/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Joel A (imported from Feeel), Jonathan D. (imported from Feeel), Karfioli, Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Mohammad Hossein Tajaddini (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), alefvanoon (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), student1234, Александр Барышников (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Cross-over](https://wger.de/api/v2/exerciseinfo/323/) | admin, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Kettlebell Swings](https://wger.de/api/v2/exerciseinfo/331/) | J120290,cerin, clafal, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Squats on Multipress](https://wger.de/api/v2/exerciseinfo/341/) | Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Landmine press](https://wger.de/api/v2/exerciseinfo/346/) | Torsten Linnecke, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lateral Raises](https://wger.de/api/v2/exerciseinfo/348/) | BFad07, Goulart, M123, admin, rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Lateral Rows on Cable, One Armed](https://wger.de/api/v2/exerciseinfo/349/) | Goulart, philip, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Lateral-to-Front Raises](https://wger.de/api/v2/exerciseinfo/351/) | nate303303, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lat Pull Down (Leaning Back)](https://wger.de/api/v2/exerciseinfo/354/) | LEBRERO, drthurlow, rlamarca | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Lat Pull Down (Straight Back)](https://wger.de/api/v2/exerciseinfo/355/) | AlucardEvil40, MorugaSkorpio, br_Orion, drthurlow, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Curl](https://wger.de/api/v2/exerciseinfo/364/) | BFad07, Franpol, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Leg Curls (laying)](https://wger.de/api/v2/exerciseinfo/365/) | Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Curls (sitting)](https://wger.de/api/v2/exerciseinfo/366/) | Goulart, admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Curls (standing)](https://wger.de/api/v2/exerciseinfo/367/) | Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Extension](https://wger.de/api/v2/exerciseinfo/369/) | BFad07, Franpol, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Leg Press](https://wger.de/api/v2/exerciseinfo/371/) | BFad07, Goulart, colundrum, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Leg Presses (narrow)](https://wger.de/api/v2/exerciseinfo/373/) | Franpol, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Presses (wide)](https://wger.de/api/v2/exerciseinfo/374/) | Franpol, Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Press on Hackenschmidt Machine](https://wger.de/api/v2/exerciseinfo/375/) | Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Raise](https://wger.de/api/v2/exerciseinfo/376/) | BFad07, Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Leg Raises, Lying](https://wger.de/api/v2/exerciseinfo/377/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leg Raises, Standing](https://wger.de/api/v2/exerciseinfo/378/) | rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leverage Machine Chest Press](https://wger.de/api/v2/exerciseinfo/379/) | bel, tuckerm | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Leverage Machine Iso Row](https://wger.de/api/v2/exerciseinfo/380/) | tuckerm | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [L Hold](https://wger.de/api/v2/exerciseinfo/382/) | Wunschcoach, bizyguy | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Diamond push ups](https://wger.de/api/v2/exerciseinfo/386/) | clafal, notdefine, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Long-Pulley (low Row)](https://wger.de/api/v2/exerciseinfo/394/) | MorugaSkorpio, bruunomooura, colundrum, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Long-Pulley, Narrow](https://wger.de/api/v2/exerciseinfo/395/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Low Box Squat - Wide Stance](https://wger.de/api/v2/exerciseinfo/397/) | perteus, taylorbarbell, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Rotator Cuff Exercise](https://wger.de/api/v2/exerciseinfo/406/) | Trix, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Military Press mit SZ-Bar](https://wger.de/api/v2/exerciseinfo/418/) | Franpol, mbozi1, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Muscle up](https://wger.de/api/v2/exerciseinfo/423/) | arson, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Negative Crunches](https://wger.de/api/v2/exerciseinfo/427/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Overhand Cable Curl](https://wger.de/api/v2/exerciseinfo/439/) | ThisGirl0819 | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Overhead Squat](https://wger.de/api/v2/exerciseinfo/441/) | geraldbaeck, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pause Bench](https://wger.de/api/v2/exerciseinfo/445/) | Mens Fitness, Wunschcoach, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Pendelay Rows](https://wger.de/api/v2/exerciseinfo/448/) | Nallitnas, Wunschcoach, wampir5000, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Pike Push Ups](https://wger.de/api/v2/exerciseinfo/454/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Nash, Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pistol Squat](https://wger.de/api/v2/exerciseinfo/456/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Konsumopfer, Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), minifigmaster125, mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wakanda90 | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Plank](https://wger.de/api/v2/exerciseinfo/458/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Sepplx, Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), YYCfit / BFad07, bxezi (imported from Feeel), clafal, flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), utkb, Александр Барышников (imported from Feeel) | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Preacher Curls](https://wger.de/api/v2/exerciseinfo/465/) | Goulart, cgoob883, csequino, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Prone Scapular Retraction - Arms at Side](https://wger.de/api/v2/exerciseinfo/468/) | donaddon, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pull-ups](https://wger.de/api/v2/exerciseinfo/475/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Goulart, Heimen Stoffels (imported from Feeel), Imobard, J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Pull Ups on Machine](https://wger.de/api/v2/exerciseinfo/477/) | Goulart, bruunomooura, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Push Press](https://wger.de/api/v2/exerciseinfo/478/) | Tierrasverdes, philip, sistab2, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Rack Deadlift](https://wger.de/api/v2/exerciseinfo/484/) | Mahoney, roneydya, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Rear Delt Raises](https://wger.de/api/v2/exerciseinfo/487/) | YYCfit, cshep442, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Renegade Row](https://wger.de/api/v2/exerciseinfo/490/) | fletchgraham, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Reverse Bar Curl](https://wger.de/api/v2/exerciseinfo/493/) | tuckerm | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Reverse Curl](https://wger.de/api/v2/exerciseinfo/495/) | BFad07, JasonHaak, rlamarca, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Reverse Grip Bench Press](https://wger.de/api/v2/exerciseinfo/498/) | bl0sh | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Plank](https://wger.de/api/v2/exerciseinfo/500/) | Wunschcoach, spacetowaste | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ring Dips](https://wger.de/api/v2/exerciseinfo/501/) | Nash | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Roman Chair Crunch](https://wger.de/api/v2/exerciseinfo/505/) | MaddieBeasley, Wunschcoach, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Romanian Deadlift](https://wger.de/api/v2/exerciseinfo/507/) | Goulart, admin, perteus, pjwirth, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Row](https://wger.de/api/v2/exerciseinfo/508/) | BFad07, admin, perteus, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Rowing, Lying on Bench](https://wger.de/api/v2/exerciseinfo/510/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Rowing seated, narrow grip](https://wger.de/api/v2/exerciseinfo/512/) | Goulart, admin, mhs_79, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Rowing, T-bar](https://wger.de/api/v2/exerciseinfo/513/) | LEBRERO, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Front Wood Chop](https://wger.de/api/v2/exerciseinfo/516/) | Konsumopfer | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Run](https://wger.de/api/v2/exerciseinfo/527/) | BeLikeWater, Teora, admin | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Run - Interval Training](https://wger.de/api/v2/exerciseinfo/529/) | BeLikeWater, novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Run - Treadmill](https://wger.de/api/v2/exerciseinfo/530/) | admin, clafal, foguinho.peruca | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Bench Press - Dumbbell](https://wger.de/api/v2/exerciseinfo/537/) | Goulart, Jhonatan, MorugaSkorpio, erikocobra, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Bench Press - Barbell](https://wger.de/api/v2/exerciseinfo/538/) | Franpol, Goulart, Mahoney, rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Incline Bench Press - MP](https://wger.de/api/v2/exerciseinfo/539/) | rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shoulder Press, on Machine](https://wger.de/api/v2/exerciseinfo/543/) | Goulart, Tierrasverdes, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Scissors](https://wger.de/api/v2/exerciseinfo/545/) | vkylamba, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Triceps Press](https://wger.de/api/v2/exerciseinfo/549/) | Franpol, richmr2174@gmail.com, rlamarca, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Bends on Machine](https://wger.de/api/v2/exerciseinfo/556/) | klabautermann, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shotgun Row](https://wger.de/api/v2/exerciseinfo/562/) | cal.zabel, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Press, Barbell](https://wger.de/api/v2/exerciseinfo/566/) | Konsumopfer, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shoulder Press, Dumbbells](https://wger.de/api/v2/exerciseinfo/567/) | Goulart, admin, klabautermann, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shoulder Press, on Multi Press](https://wger.de/api/v2/exerciseinfo/569/) | wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shoulder Shrug](https://wger.de/api/v2/exerciseinfo/570/) | BFad07, Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Goulart, Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Shrugs, Barbells](https://wger.de/api/v2/exerciseinfo/571/) | rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shrugs, Dumbbells](https://wger.de/api/v2/exerciseinfo/572/) | AlucardEvil40, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Shrugs on Multipress](https://wger.de/api/v2/exerciseinfo/575/) | Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Side Crunch](https://wger.de/api/v2/exerciseinfo/576/) | kwrindy | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Side Dumbbell Trunk Flexion](https://wger.de/api/v2/exerciseinfo/577/) | GiglioRosso, clafal, klabautermann,walker, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Side-lying External Rotation](https://wger.de/api/v2/exerciseinfo/578/) | apeschel, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Plank](https://wger.de/api/v2/exerciseinfo/580/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), Wunschcoach, albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), http://www.bodybuilding.com/, mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side to Side Push Ups](https://wger.de/api/v2/exerciseinfo/583/) | clafal, nate303303, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-arm Preacher Curl](https://wger.de/api/v2/exerciseinfo/584/) | Goulart, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Sitting Calf Raises](https://wger.de/api/v2/exerciseinfo/590/) | Goulart, admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Sit-ups](https://wger.de/api/v2/exerciseinfo/591/) | Franpol, clafal, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Skipping - Standard](https://wger.de/api/v2/exerciseinfo/595/) | Cerin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Smith Machine Close-grip Bench Press](https://wger.de/api/v2/exerciseinfo/598/) | tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Snatch](https://wger.de/api/v2/exerciseinfo/599/) | Mens Fitness, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Speed Deadlift](https://wger.de/api/v2/exerciseinfo/604/) | MrSteele | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Splinter Sit-ups](https://wger.de/api/v2/exerciseinfo/607/) | djblitzd, rlamarca, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Squat Jumps](https://wger.de/api/v2/exerciseinfo/614/) | McMarcel13, OGhTebfCxhexZXuf35mUxV9C--A | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Squats](https://wger.de/api/v2/exerciseinfo/615/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), axel, bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), https://ru.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D, mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wampir5000, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Squat Thrust](https://wger.de/api/v2/exerciseinfo/616/) | BFad07, Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Standing Bicep Curl](https://wger.de/api/v2/exerciseinfo/621/) | BFad07, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Standing Calf Raises](https://wger.de/api/v2/exerciseinfo/622/) | FEFFO, Goulart, admin, clafal, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Standing Rope Forearm](https://wger.de/api/v2/exerciseinfo/623/) | pwiltrout, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Stationary Bike](https://wger.de/api/v2/exerciseinfo/624/) | intelman | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Stiff-legged Deadlifts](https://wger.de/api/v2/exerciseinfo/627/) | admin, tuckerm | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Straight-arm Pull Down (bar Attachment)](https://wger.de/api/v2/exerciseinfo/628/) | Wunschcoach, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Straight-arm Pull Down (rope Attachment)](https://wger.de/api/v2/exerciseinfo/629/) | mhs_79, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Sumo Deadlift](https://wger.de/api/v2/exerciseinfo/630/) | admin, magdy, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sumo Squats](https://wger.de/api/v2/exerciseinfo/632/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Konsumopfer, Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), sophialj, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Superman](https://wger.de/api/v2/exerciseinfo/636/) | Wunschcoach, baldurmen, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Thruster](https://wger.de/api/v2/exerciseinfo/650/) | BeLikeWater, wger.de | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Tricep Dumbbell Kickback](https://wger.de/api/v2/exerciseinfo/655/) | Franpol, Garion, Goulart, http://www.bodybuilding.com/, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Triceps Extensions on Cable](https://wger.de/api/v2/exerciseinfo/659/) | Franpol, Goulart, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Triceps Extensions on Cable With Bar](https://wger.de/api/v2/exerciseinfo/660/) | bruunomooura, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Triceps on Machine](https://wger.de/api/v2/exerciseinfo/661/) | stwalkerster, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Trunk Rotation With Cable](https://wger.de/api/v2/exerciseinfo/672/) | Robertcoop | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rowing with TRX band](https://wger.de/api/v2/exerciseinfo/674/) | Skadi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Turkish Get-Up](https://wger.de/api/v2/exerciseinfo/675/) | Wunschcoach, dookie1481 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Power Clean](https://wger.de/api/v2/exerciseinfo/683/) | sistab2, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Underhand Lat Pull Down](https://wger.de/api/v2/exerciseinfo/684/) | tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Overhead Press](https://wger.de/api/v2/exerciseinfo/687/) | Vazco, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Upper External Oblique](https://wger.de/api/v2/exerciseinfo/688/) | http://www.carinatum.com/ | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Upright Row, on Multi Press](https://wger.de/api/v2/exerciseinfo/691/) | anto.kreegyr, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Upright Row, SZ-bar](https://wger.de/api/v2/exerciseinfo/693/) | admin, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Upright Row w/ Dumbbells](https://wger.de/api/v2/exerciseinfo/694/) | admin, cshep442, koreyhinton, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [V-Bar Pulldown](https://wger.de/api/v2/exerciseinfo/695/) | apeschel | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calf raises, one legged](https://wger.de/api/v2/exerciseinfo/702/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), McMarcel13, Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Handstand](https://wger.de/api/v2/exerciseinfo/711/) | Imobard, Nash, Wunschcoach | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Pushup](https://wger.de/api/v2/exerciseinfo/713/) | Dexter | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Wall Slides](https://wger.de/api/v2/exerciseinfo/716/) | Whythebigpaws, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Squat](https://wger.de/api/v2/exerciseinfo/718/) | Ali Aliyev (imported from Feeel), Blablabla, Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Joel A (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Mohammad Hossein Tajaddini (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), Wunschcoach, albanobattistella (imported from Feeel), alefvanoon (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), Александр Барышников (imported from Feeel) | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Weighted Step-ups](https://wger.de/api/v2/exerciseinfo/722/) | jigglychipmunk | [CC0](http://creativecommons.org/publicdomain/zero/1.0/) |
| [Wide-grip Pulldown](https://wger.de/api/v2/exerciseinfo/723/) | Konsumopfer, tuckerm, wger.de | [CC-BY-SA 3](https://creativecommons.org/licenses/by-sa/3.0/deed.en) |
| [Dumbbell Push-Up](https://wger.de/api/v2/exerciseinfo/801/) | M123, clafal, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Lunges Walking](https://wger.de/api/v2/exerciseinfo/802/) | Goulart, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One Arm Triceps Extensions on Cable](https://wger.de/api/v2/exerciseinfo/803/) | Goulart, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sloper hanging](https://wger.de/api/v2/exerciseinfo/804/) | marcelbader, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Tricep Pushdown on Cable](https://wger.de/api/v2/exerciseinfo/805/) | FEFFO, Franpol, cshep442, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Fingerboard 20 mm edge](https://wger.de/api/v2/exerciseinfo/820/) | marcelbader, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pullup on fingerboard](https://wger.de/api/v2/exerciseinfo/821/) | marcelbader, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Rear Delt Fly](https://wger.de/api/v2/exerciseinfo/822/) | cshep442, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Bench Reverse Fly](https://wger.de/api/v2/exerciseinfo/828/) | almenociprovo, cshep442, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Zone 2 Running](https://wger.de/api/v2/exerciseinfo/908/) | clafal, karly, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Nordic Curl](https://wger.de/api/v2/exerciseinfo/909/) | karly, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Nordic Curl](https://wger.de/api/v2/exerciseinfo/910/) | karly, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Skull Crush](https://wger.de/api/v2/exerciseinfo/911/) | novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Straight Bar Cable Curls](https://wger.de/api/v2/exerciseinfo/912/) | novadani, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Preacher Curl (Close Grip)](https://wger.de/api/v2/exerciseinfo/913/) | Franpol, novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse EZ Bar Cable Curls](https://wger.de/api/v2/exerciseinfo/914/) | novadani, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bus Drivers](https://wger.de/api/v2/exerciseinfo/915/) | novadani, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Smith Press](https://wger.de/api/v2/exerciseinfo/916/) | bel, novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Straight Bar Cable Front Raise](https://wger.de/api/v2/exerciseinfo/917/) | Franpol, novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Dumbbell Side Lateral](https://wger.de/api/v2/exerciseinfo/918/) | novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [T-Bar row](https://wger.de/api/v2/exerciseinfo/919/) | novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Cable Mid Trap Shrug](https://wger.de/api/v2/exerciseinfo/922/) | novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Dumbbell Row SS Seated Shrug](https://wger.de/api/v2/exerciseinfo/923/) | novadani | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Smith Machine Slight Incline Press](https://wger.de/api/v2/exerciseinfo/925/) | novadani, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine chest fly](https://wger.de/api/v2/exerciseinfo/926/) | MorugaSkorpio, novadani, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Suspended crossess](https://wger.de/api/v2/exerciseinfo/927/) | clafal, cynomops | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quadriped Arm and Leg Raise](https://wger.de/api/v2/exerciseinfo/957/) | utkb, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Biceps with TRX](https://wger.de/api/v2/exerciseinfo/958/) | clafal, cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX Rows](https://wger.de/api/v2/exerciseinfo/959/) | clafal, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kettlebell Swing](https://wger.de/api/v2/exerciseinfo/960/) | clafal, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Swimming 50m sprints](https://wger.de/api/v2/exerciseinfo/961/) | abuono, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elliptical](https://wger.de/api/v2/exerciseinfo/962/) | clafal, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Curl with kettlebell two hands](https://wger.de/api/v2/exerciseinfo/974/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [one-handed kettlebell curls](https://wger.de/api/v2/exerciseinfo/975/) | clafal, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Medicine ball booklet crunch](https://wger.de/api/v2/exerciseinfo/976/) | clafal, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Box squat](https://wger.de/api/v2/exerciseinfo/977/) | clafal, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Knee Raises](https://wger.de/api/v2/exerciseinfo/978/) | clafal, colundrum, tenebrizz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg raises pull up bar](https://wger.de/api/v2/exerciseinfo/979/) | clafal, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [commando pull-ups](https://wger.de/api/v2/exerciseinfo/980/) | clafal, wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Step-ups](https://wger.de/api/v2/exerciseinfo/981/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Mohammad Hossein Tajaddini (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), alefvanoon (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High knees](https://wger.de/api/v2/exerciseinfo/983/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lunges](https://wger.de/api/v2/exerciseinfo/984/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Franpol, Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push-up rotations](https://wger.de/api/v2/exerciseinfo/985/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side split squats left](https://wger.de/api/v2/exerciseinfo/986/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side split squats right](https://wger.de/api/v2/exerciseinfo/987/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bulgarian split squats left](https://wger.de/api/v2/exerciseinfo/988/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Franpol, Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bulgarian split squats right](https://wger.de/api/v2/exerciseinfo/989/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kneeling kickbacks](https://wger.de/api/v2/exerciseinfo/990/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Split squats left](https://wger.de/api/v2/exerciseinfo/991/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Split squats right](https://wger.de/api/v2/exerciseinfo/992/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jump rope: basic jumps](https://wger.de/api/v2/exerciseinfo/993/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), Александр Барышников (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Forward arm circles](https://wger.de/api/v2/exerciseinfo/994/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), phlostically (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Backward arm circles](https://wger.de/api/v2/exerciseinfo/995/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Mountain climbers](https://wger.de/api/v2/exerciseinfo/996/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), phlostically (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [4-count burpees](https://wger.de/api/v2/exerciseinfo/997/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [No push-up burpees](https://wger.de/api/v2/exerciseinfo/998/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse lunges](https://wger.de/api/v2/exerciseinfo/999/) | Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), philip, poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Floor dips](https://wger.de/api/v2/exerciseinfo/1000/) | Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Franpol, Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High plank](https://wger.de/api/v2/exerciseinfo/1001/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Child's pose](https://wger.de/api/v2/exerciseinfo/1002/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Joel A (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kettlebell deadlifts](https://wger.de/api/v2/exerciseinfo/1003/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Forward shoulder rotation](https://wger.de/api/v2/exerciseinfo/1004/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Backward shoulder rotation](https://wger.de/api/v2/exerciseinfo/1005/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Chin tuck](https://wger.de/api/v2/exerciseinfo/1006/) | Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Marco Galli (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Head turns](https://wger.de/api/v2/exerciseinfo/1007/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn, Александр Барышников (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Left neck stretch](https://wger.de/api/v2/exerciseinfo/1008/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Right neck stretch](https://wger.de/api/v2/exerciseinfo/1009/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Back neck stretch](https://wger.de/api/v2/exerciseinfo/1010/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front neck stretch](https://wger.de/api/v2/exerciseinfo/1011/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel), wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternating bicep curls](https://wger.de/api/v2/exerciseinfo/1012/) | Franpol, Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Left levator scapulae stretch](https://wger.de/api/v2/exerciseinfo/1013/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Right levator scapulae stretch](https://wger.de/api/v2/exerciseinfo/1014/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clockwise neck circles](https://wger.de/api/v2/exerciseinfo/1015/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Counterclockwise neck circles](https://wger.de/api/v2/exerciseinfo/1016/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neck half circles](https://wger.de/api/v2/exerciseinfo/1017/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Head tilts](https://wger.de/api/v2/exerciseinfo/1018/) | Miroslav Mazel (imported from Feeel), mondstern (imported from Feeel), wger.de, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side plank right](https://wger.de/api/v2/exerciseinfo/1019/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Omer I.S. (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pistol squats right](https://wger.de/api/v2/exerciseinfo/1020/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calf raises, right leg](https://wger.de/api/v2/exerciseinfo/1021/) | Clément Mondon (imported from Feeel), Daan Vervacke (imported from Feeel), Diego Sanguinetti (imported from Feeel), Eduardo Celino (imported from Feeel), Eric (imported from Feeel), Gabriel Tandil (imported from Feeel), Gianluca Vespignani (imported from Feeel), Heimen Stoffels (imported from Feeel), J. Lavoie (imported from Feeel), Jonathan D. (imported from Feeel), Luis Alfredo Figueroa Bracamontes (imported from Feeel), Marco Galli (imported from Feeel), Maxime Leroy (imported from Feeel), Milo Ivir (imported from Feeel), Miroslav Mazel (imported from Feeel), Oğuz Ersen (imported from Feeel), Rex_sa (imported from Feeel), Reza Almanda (imported from Feeel), Rodolfo Candido (imported from Feeel), Shimon (imported from Feeel), ToldYouThat (imported from Feeel), Vangelis Skarmoutsos (imported from Feeel), Vinicius Rodrigues (imported from Feeel), albanobattistella (imported from Feeel), bxezi (imported from Feeel), flexagoon (imported from Feeel), floris van den bosch (imported from Feeel), gbpu (imported from Feeel), mondstern (imported from Feeel), paolo.dev (imported from Feeel), poi / poipoipoipoipoipoipoipoipoi (imported from Feeel) | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single Arm Plank to Row](https://wger.de/api/v2/exerciseinfo/1022/) | clafal, wgerjhn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elevated prayer stretch](https://wger.de/api/v2/exerciseinfo/1027/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quadruped thoracic rotation left](https://wger.de/api/v2/exerciseinfo/1028/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quadruped thoracic rotation right](https://wger.de/api/v2/exerciseinfo/1029/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hindu Pushups](https://wger.de/api/v2/exerciseinfo/1080/) | Imobard, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder dislocates](https://wger.de/api/v2/exerciseinfo/1081/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent over row to external rotation](https://wger.de/api/v2/exerciseinfo/1082/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [YWTs](https://wger.de/api/v2/exerciseinfo/1083/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Floor Press](https://wger.de/api/v2/exerciseinfo/1084/) | admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Close-grip Press-ups](https://wger.de/api/v2/exerciseinfo/1086/) | philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Hang Power Cleans](https://wger.de/api/v2/exerciseinfo/1087/) | philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell sumo deadlift](https://wger.de/api/v2/exerciseinfo/1088/) | philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Medicine ball twist](https://wger.de/api/v2/exerciseinfo/1089/) | admin, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Vpushup](https://wger.de/api/v2/exerciseinfo/1090/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plank Shoulder Taps](https://wger.de/api/v2/exerciseinfo/1091/) | Franpol, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bag training](https://wger.de/api/v2/exerciseinfo/1092/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rowing Machine](https://wger.de/api/v2/exerciseinfo/1093/) | Boertie, grilobosch | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Bench Press](https://wger.de/api/v2/exerciseinfo/1094/) | colundrum, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Abduction while standing](https://wger.de/api/v2/exerciseinfo/1096/) | admin, tregga, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated rear delt rise](https://wger.de/api/v2/exerciseinfo/1098/) | philip | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dynamic side hold](https://wger.de/api/v2/exerciseinfo/1099/) | philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall balls](https://wger.de/api/v2/exerciseinfo/1100/) | philip | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Horizontal traction isometry](https://wger.de/api/v2/exerciseinfo/1101/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternate back lunges](https://wger.de/api/v2/exerciseinfo/1102/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [walking bridge](https://wger.de/api/v2/exerciseinfo/1103/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Walking](https://wger.de/api/v2/exerciseinfo/1104/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Knee Tuck](https://wger.de/api/v2/exerciseinfo/1105/) | utkb | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Concentration Curl](https://wger.de/api/v2/exerciseinfo/1109/) | Franpol, cshep442, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push-Ups   Incline](https://wger.de/api/v2/exerciseinfo/1111/) | anon1337, kwrindy, rlamarca, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push-Ups   Decline](https://wger.de/api/v2/exerciseinfo/1112/) | AlucardEvil40, anon1337, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push-Ups   Parallettes](https://wger.de/api/v2/exerciseinfo/1113/) | anon1337, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rest (for timed workouts)](https://wger.de/api/v2/exerciseinfo/1114/) | philip | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [3D lunge warmup](https://wger.de/api/v2/exerciseinfo/1115/) | philip, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell farmer's carry](https://wger.de/api/v2/exerciseinfo/1116/) | philip | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Cable Row](https://wger.de/api/v2/exerciseinfo/1117/) | FEFFO, Franpol, Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Remo maquina agarre estrecho](https://wger.de/api/v2/exerciseinfo/1119/) | Franpol | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Remo maquina agarre estrecho supino](https://wger.de/api/v2/exerciseinfo/1120/) | Franpol | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wide-grip supinated lat pulldown](https://wger.de/api/v2/exerciseinfo/1125/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Close-grip supinated lat pulldown](https://wger.de/api/v2/exerciseinfo/1127/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable glute extension](https://wger.de/api/v2/exerciseinfo/1131/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine glute extension](https://wger.de/api/v2/exerciseinfo/1132/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neutral-grip chest pulldown](https://wger.de/api/v2/exerciseinfo/1136/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High-pulley pullover](https://wger.de/api/v2/exerciseinfo/1137/) | Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline bench pulldown](https://wger.de/api/v2/exerciseinfo/1138/) | Franpol | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Arabesque](https://wger.de/api/v2/exerciseinfo/1141/) | cleen, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Back extensión](https://wger.de/api/v2/exerciseinfo/1143/) | Franpol | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps Pushdown](https://wger.de/api/v2/exerciseinfo/1185/) | Tierrasverdes, anto.kreegyr | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One Arm Bent Row](https://wger.de/api/v2/exerciseinfo/1186/) | anto.kreegyr | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side bend](https://wger.de/api/v2/exerciseinfo/1188/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternating Biceps Curls With Dumbbell](https://wger.de/api/v2/exerciseinfo/1192/) | FEFFO, Franpol, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Russian Twist](https://wger.de/api/v2/exerciseinfo/1193/) | admin, lion, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pallof Press](https://wger.de/api/v2/exerciseinfo/1194/) | prevail90, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Slides + Squats](https://wger.de/api/v2/exerciseinfo/1195/) | Insight, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Drills](https://wger.de/api/v2/exerciseinfo/1196/) | Insight, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Inverted Rows](https://wger.de/api/v2/exerciseinfo/1198/) | Gavru, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Tibialis raises](https://wger.de/api/v2/exerciseinfo/1200/) | cynomops, wakanda90 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dragon squat](https://wger.de/api/v2/exerciseinfo/1201/) | admin, cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Lying Hip Abduction](https://wger.de/api/v2/exerciseinfo/1202/) | wakanda90, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calf raises, left leg](https://wger.de/api/v2/exerciseinfo/1203/) | wakanda90, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cycling cardio session](https://wger.de/api/v2/exerciseinfo/1204/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wrist curl, dumbbells](https://wger.de/api/v2/exerciseinfo/1205/) | wakanda90, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Scorpion Kick](https://wger.de/api/v2/exerciseinfo/1207/) | lxmx, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Prisoner Squat](https://wger.de/api/v2/exerciseinfo/1208/) | lxmx, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder width three-point push-up](https://wger.de/api/v2/exerciseinfo/1209/) | lxmx, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Skydiver with arms in T-position](https://wger.de/api/v2/exerciseinfo/1210/) | lxmx, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front lever tuck](https://wger.de/api/v2/exerciseinfo/1214/) | admin, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Snow Angel](https://wger.de/api/v2/exerciseinfo/1215/) | mike6426, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Recruitment Pulls](https://wger.de/api/v2/exerciseinfo/1216/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Finger Pushup](https://wger.de/api/v2/exerciseinfo/1217/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [knee push-ups](https://wger.de/api/v2/exerciseinfo/1218/) | PaukOne, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Australian pull-ups](https://wger.de/api/v2/exerciseinfo/1219/) | PaukOne, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Claps over the head](https://wger.de/api/v2/exerciseinfo/1223/) | Lynn_McIntyre | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell drag curls](https://wger.de/api/v2/exerciseinfo/1224/) | Lynn_McIntyre, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell wide bicep curls](https://wger.de/api/v2/exerciseinfo/1225/) | Lynn_McIntyre, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell bicep curl to press](https://wger.de/api/v2/exerciseinfo/1226/) | Lynn_McIntyre, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell rear delt row](https://wger.de/api/v2/exerciseinfo/1227/) | Lynn_McIntyre, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell close grip bench press](https://wger.de/api/v2/exerciseinfo/1228/) | Lynn_McIntyre, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps stretch left](https://wger.de/api/v2/exerciseinfo/1230/) | Lynn_McIntyre, anonymous, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps stretch right](https://wger.de/api/v2/exerciseinfo/1231/) | Lynn_McIntyre, anonymous, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing biceps stretch left](https://wger.de/api/v2/exerciseinfo/1232/) | Lynn_McIntyre, anonymous, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing biceps stretch right](https://wger.de/api/v2/exerciseinfo/1233/) | Lynn_McIntyre, anonymous, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Single-leg Hip Thrust](https://wger.de/api/v2/exerciseinfo/1234/) | carlos3c, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Frog stand](https://wger.de/api/v2/exerciseinfo/1238/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Calf Stretch](https://wger.de/api/v2/exerciseinfo/1239/) | erikocobra, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Soleus Stretch](https://wger.de/api/v2/exerciseinfo/1240/) | erikocobra | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Exercise Band Dorsiflexion](https://wger.de/api/v2/exerciseinfo/1241/) | erikocobra | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Exercise Band Plantarflexion](https://wger.de/api/v2/exerciseinfo/1242/) | erikocobra, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Double Leg Calf Raise](https://wger.de/api/v2/exerciseinfo/1243/) | erikocobra, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Yoga exercise: Cow-cat](https://wger.de/api/v2/exerciseinfo/1244/) | FEFFO, admin, damnlost, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front Lever](https://wger.de/api/v2/exerciseinfo/1245/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX roll out](https://wger.de/api/v2/exerciseinfo/1246/) | admin, cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ice cream maker](https://wger.de/api/v2/exerciseinfo/1248/) | admin, clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front lever pull-up](https://wger.de/api/v2/exerciseinfo/1252/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX Obliques](https://wger.de/api/v2/exerciseinfo/1259/) | cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX hammer curl](https://wger.de/api/v2/exerciseinfo/1260/) | admin, cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX gorilla biceps curl](https://wger.de/api/v2/exerciseinfo/1261/) | cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Trx Single Arm Bicep Curl](https://wger.de/api/v2/exerciseinfo/1262/) | cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Back bridge](https://wger.de/api/v2/exerciseinfo/1263/) | admin, cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX Tricep Extension](https://wger.de/api/v2/exerciseinfo/1266/) | cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [TRX dips](https://wger.de/api/v2/exerciseinfo/1269/) | cynomops, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Low Pulley Cable Fly](https://wger.de/api/v2/exerciseinfo/1270/) | FEFFO, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pullover](https://wger.de/api/v2/exerciseinfo/1273/) | 3leh | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sitting Calf Stretch (Dorsiflexion)](https://wger.de/api/v2/exerciseinfo/1274/) | erikocobra | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plantarflexion Stretch with Band](https://wger.de/api/v2/exerciseinfo/1275/) | erikocobra | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Biceps Close Grip Pull Down](https://wger.de/api/v2/exerciseinfo/1280/) | daniel.escada, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Isometria trazioni impugnatura inversa](https://wger.de/api/v2/exerciseinfo/1282/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Chest-Supported Dumbbell Row](https://wger.de/api/v2/exerciseinfo/1283/) | carlos3c, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pseudo Planche Push-up](https://wger.de/api/v2/exerciseinfo/1284/) | vdrb, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Talons fesses](https://wger.de/api/v2/exerciseinfo/1285/) | painDpice | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dynamic Planche](https://wger.de/api/v2/exerciseinfo/1286/) | admin, painDpice, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reach ups](https://wger.de/api/v2/exerciseinfo/1287/) | painDpice, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dynamic side plank](https://wger.de/api/v2/exerciseinfo/1288/) | painDpice, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Dumbbell Curls](https://wger.de/api/v2/exerciseinfo/1289/) | admin, sTiKyt, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Grip Barbell Curls](https://wger.de/api/v2/exerciseinfo/1290/) | Franpol, sTiKyt, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse-grip pull-ups](https://wger.de/api/v2/exerciseinfo/1292/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One armed push-ups](https://wger.de/api/v2/exerciseinfo/1293/) | admin, clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-leg hamstring curl](https://wger.de/api/v2/exerciseinfo/1294/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Low-Cable Cross-Over - NB](https://wger.de/api/v2/exerciseinfo/1296/) | JackSparrow, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High-Cable Cross Tricep Extention - NB](https://wger.de/api/v2/exerciseinfo/1298/) | JackSparrow, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [JM Press](https://wger.de/api/v2/exerciseinfo/1302/) | Epiphany8424, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Helms Row](https://wger.de/api/v2/exerciseinfo/1303/) | carlos3c, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Meadows Row](https://wger.de/api/v2/exerciseinfo/1304/) | carlos3c, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front Plank](https://wger.de/api/v2/exerciseinfo/1307/) | hektkaso, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bodyweight Squat HD](https://wger.de/api/v2/exerciseinfo/1312/) | admin, hektkaso, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jumping Jack HD](https://wger.de/api/v2/exerciseinfo/1314/) | hektkaso, p177erpher, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High Knee Skips HD](https://wger.de/api/v2/exerciseinfo/1318/) | hektkaso, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bench Dips On Floor HD](https://wger.de/api/v2/exerciseinfo/1320/) | hektkaso, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bodyweight lunge HD](https://wger.de/api/v2/exerciseinfo/1324/) | hektkaso, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lateral Push Off](https://wger.de/api/v2/exerciseinfo/1325/) | cleen | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Forearm Curls (underhand grip)](https://wger.de/api/v2/exerciseinfo/1333/) | Anastasious | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps Overhead (Dumbbell)](https://wger.de/api/v2/exerciseinfo/1336/) | Anastasious, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Raise (Dumbbell)](https://wger.de/api/v2/exerciseinfo/1338/) | Anastasious, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lower Back Extensions](https://wger.de/api/v2/exerciseinfo/1348/) | Anastasious, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Hex Press](https://wger.de/api/v2/exerciseinfo/1353/) | Anastasious, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Double Kettlebell Clean and Press](https://wger.de/api/v2/exerciseinfo/1360/) | m4k3r, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Double Kettlebell Front Squat](https://wger.de/api/v2/exerciseinfo/1361/) | m4k3r | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Blackroll](https://wger.de/api/v2/exerciseinfo/1363/) | Anastasious | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Split Squat](https://wger.de/api/v2/exerciseinfo/1366/) | Anastasious, admin | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Deadlift](https://wger.de/api/v2/exerciseinfo/1370/) | Anastasious | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps Dips (Assisted)](https://wger.de/api/v2/exerciseinfo/1372/) | matpn | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [box jumps](https://wger.de/api/v2/exerciseinfo/1373/) | admin, tekknokrat@gmx.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rotary Torso Machine](https://wger.de/api/v2/exerciseinfo/1374/) | 6LXBO | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Recumbent Bike](https://wger.de/api/v2/exerciseinfo/1376/) | pera_perkan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Torso Twist](https://wger.de/api/v2/exerciseinfo/1377/) | brucem, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Lateral Raises (Single Arm)](https://wger.de/api/v2/exerciseinfo/1378/) | carlos3c, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Band pull-aparts](https://wger.de/api/v2/exerciseinfo/1380/) | schwolfar, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Upper Back](https://wger.de/api/v2/exerciseinfo/1381/) | phpi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pullover Machine](https://wger.de/api/v2/exerciseinfo/1384/) | Paul@Chemistry | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hamstring Kicks](https://wger.de/api/v2/exerciseinfo/1387/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single Leg RDL](https://wger.de/api/v2/exerciseinfo/1388/) | admin, captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Toe Touch](https://wger.de/api/v2/exerciseinfo/1390/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elephant Walks](https://wger.de/api/v2/exerciseinfo/1391/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Good Morning](https://wger.de/api/v2/exerciseinfo/1392/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single Leg Hamstring Stretch](https://wger.de/api/v2/exerciseinfo/1393/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sit & Reach](https://wger.de/api/v2/exerciseinfo/1394/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Crossbody Leg Swings](https://wger.de/api/v2/exerciseinfo/1395/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Pancake](https://wger.de/api/v2/exerciseinfo/1396/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Pancake Good Morning](https://wger.de/api/v2/exerciseinfo/1397/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hamstring Chokes](https://wger.de/api/v2/exerciseinfo/1398/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Roll Down](https://wger.de/api/v2/exerciseinfo/1399/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Crossbody Hamstring Stretch](https://wger.de/api/v2/exerciseinfo/1400/) | captive0592, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plank-to-Elbow Extension](https://wger.de/api/v2/exerciseinfo/1406/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cossack squat](https://wger.de/api/v2/exerciseinfo/1407/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall-sit](https://wger.de/api/v2/exerciseinfo/1408/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dragon-flag](https://wger.de/api/v2/exerciseinfo/1409/) | clafal, hurr99, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plank with Alternating Leg Lift](https://wger.de/api/v2/exerciseinfo/1410/) | hpmbala@gmail.com | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Heel Touches](https://wger.de/api/v2/exerciseinfo/1411/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [bicycle crunches](https://wger.de/api/v2/exerciseinfo/1412/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hack Squats](https://wger.de/api/v2/exerciseinfo/1414/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Crunches](https://wger.de/api/v2/exerciseinfo/1415/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Biceps Curl Machine](https://wger.de/api/v2/exerciseinfo/1424/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Toe Taps](https://wger.de/api/v2/exerciseinfo/1425/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Side Crunches](https://wger.de/api/v2/exerciseinfo/1426/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Shoulder Rotations](https://wger.de/api/v2/exerciseinfo/1429/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plate Pinch Hold](https://wger.de/api/v2/exerciseinfo/1430/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Wood Chops](https://wger.de/api/v2/exerciseinfo/1433/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lat Pull DB](https://wger.de/api/v2/exerciseinfo/1434/) | M9 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Scapula Pulls](https://wger.de/api/v2/exerciseinfo/1435/) | M9 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pin Bench Press BB](https://wger.de/api/v2/exerciseinfo/1436/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pin Squat](https://wger.de/api/v2/exerciseinfo/1437/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clean](https://wger.de/api/v2/exerciseinfo/1438/) | M9 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pin OHP](https://wger.de/api/v2/exerciseinfo/1439/) | M9 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push OHP](https://wger.de/api/v2/exerciseinfo/1440/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline OHP DB](https://wger.de/api/v2/exerciseinfo/1441/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kreis Press DB](https://wger.de/api/v2/exerciseinfo/1442/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Raise Side and Front DB](https://wger.de/api/v2/exerciseinfo/1443/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jerk OL](https://wger.de/api/v2/exerciseinfo/1445/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clean and Jerk OL](https://wger.de/api/v2/exerciseinfo/1446/) | M9 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Snatch OL](https://wger.de/api/v2/exerciseinfo/1447/) | M9, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated W Curl](https://wger.de/api/v2/exerciseinfo/1448/) | AlucardEvil40, M9, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [ClimbMill](https://wger.de/api/v2/exerciseinfo/1449/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cobra Stretch](https://wger.de/api/v2/exerciseinfo/1450/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Torso rotation stretch](https://wger.de/api/v2/exerciseinfo/1451/) | hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Knee to Chest Stretch](https://wger.de/api/v2/exerciseinfo/1452/) | Davidgj32, hpmbala@gmail.com, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Towel Superman](https://wger.de/api/v2/exerciseinfo/1455/) | Yderkone, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Press Around](https://wger.de/api/v2/exerciseinfo/1457/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cross-Body Cable Y-Raise](https://wger.de/api/v2/exerciseinfo/1458/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [No Leg Drive Dumbbell Chest Press](https://wger.de/api/v2/exerciseinfo/1461/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [punches](https://wger.de/api/v2/exerciseinfo/1462/) | lh1701 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Underhand Dead Row](https://wger.de/api/v2/exerciseinfo/1463/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pause Hack Squats](https://wger.de/api/v2/exerciseinfo/1464/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Spider Curl](https://wger.de/api/v2/exerciseinfo/1465/) | Moffi, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calf Raise using Hack Squat Machine](https://wger.de/api/v2/exerciseinfo/1466/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Close Grip Barbell Bench Press](https://wger.de/api/v2/exerciseinfo/1467/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Floor Skull Crusher](https://wger.de/api/v2/exerciseinfo/1468/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent over Cable Flye](https://wger.de/api/v2/exerciseinfo/1469/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [1-Arm Half-Kneeling Lat Pulldown](https://wger.de/api/v2/exerciseinfo/1470/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kroc Row](https://wger.de/api/v2/exerciseinfo/1471/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Shrug-In](https://wger.de/api/v2/exerciseinfo/1472/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Cable Flye](https://wger.de/api/v2/exerciseinfo/1473/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [W-Raise](https://wger.de/api/v2/exerciseinfo/1474/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Black Widow Knee Slides](https://wger.de/api/v2/exerciseinfo/1475/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Butterfly Sit Up](https://wger.de/api/v2/exerciseinfo/1476/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Corkscrew](https://wger.de/api/v2/exerciseinfo/1477/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Levitation Crunch](https://wger.de/api/v2/exerciseinfo/1478/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sit Up Elbow Thrust](https://wger.de/api/v2/exerciseinfo/1479/) | Moffi, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Triceps Extensions](https://wger.de/api/v2/exerciseinfo/1480/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Drag Pushdown](https://wger.de/api/v2/exerciseinfo/1481/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Cheat Curl](https://wger.de/api/v2/exerciseinfo/1482/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bizeps Curls Trifecta](https://wger.de/api/v2/exerciseinfo/1483/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Omni Cable Cross-over](https://wger.de/api/v2/exerciseinfo/1484/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rocking Triceps Pushdown](https://wger.de/api/v2/exerciseinfo/1485/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternating High Cable Row](https://wger.de/api/v2/exerciseinfo/1486/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hyper Y W Combo](https://wger.de/api/v2/exerciseinfo/1487/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plank Jacks](https://wger.de/api/v2/exerciseinfo/1489/) | jayninja | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Triceps Kickback](https://wger.de/api/v2/exerciseinfo/1490/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High Row](https://wger.de/api/v2/exerciseinfo/1492/) | aahuja | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bayesian Curl](https://wger.de/api/v2/exerciseinfo/1493/) | aahuja | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [DB Upper Chest Variation](https://wger.de/api/v2/exerciseinfo/1496/) | JohnPreston, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [DB Underhand bench press](https://wger.de/api/v2/exerciseinfo/1497/) | JohnPreston | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elbows Tucked DB Bench Press](https://wger.de/api/v2/exerciseinfo/1498/) | JohnPreston | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternative DB Gorilla rows](https://wger.de/api/v2/exerciseinfo/1501/) | JohnPreston, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [DB Cross Body Hammer Curls](https://wger.de/api/v2/exerciseinfo/1502/) | JohnPreston | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Frog Press](https://wger.de/api/v2/exerciseinfo/1503/) | JohnPreston | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Bradford press](https://wger.de/api/v2/exerciseinfo/1504/) | JohnPreston, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High-Incline Smith Machine Press](https://wger.de/api/v2/exerciseinfo/1508/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Tricep Kickback](https://wger.de/api/v2/exerciseinfo/1509/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neutral Grip Lat Pulldown](https://wger.de/api/v2/exerciseinfo/1510/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kong Curl](https://wger.de/api/v2/exerciseinfo/1511/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Drop Curl](https://wger.de/api/v2/exerciseinfo/1512/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Overhead Cable Tricep Extension](https://wger.de/api/v2/exerciseinfo/1513/) | Expenses7000, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lateral Walk](https://wger.de/api/v2/exerciseinfo/1514/) | cozyGalvinism, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg Press Toe Press](https://wger.de/api/v2/exerciseinfo/1515/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Handstand](https://wger.de/api/v2/exerciseinfo/1516/) | Fittness69 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Overhead Triceps Extension](https://wger.de/api/v2/exerciseinfo/1519/) | benjamin.yildiz@proton.me, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pendular hack](https://wger.de/api/v2/exerciseinfo/1521/) | admin, polloperro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sled Push](https://wger.de/api/v2/exerciseinfo/1523/) | flanny, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Battle Ropes](https://wger.de/api/v2/exerciseinfo/1524/) | flanny, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ball Slams](https://wger.de/api/v2/exerciseinfo/1525/) | flanny, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ski Machine](https://wger.de/api/v2/exerciseinfo/1526/) | flanny, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pendulum Squat](https://wger.de/api/v2/exerciseinfo/1527/) | schweezer | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute Drive](https://wger.de/api/v2/exerciseinfo/1528/) | schweezer, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Toes to bar](https://wger.de/api/v2/exerciseinfo/1529/) | admin, florian.bussmann, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Dumbbell Curls](https://wger.de/api/v2/exerciseinfo/1530/) | Moffi, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Curls](https://wger.de/api/v2/exerciseinfo/1531/) | Brigade7938 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Delt Stretch](https://wger.de/api/v2/exerciseinfo/1536/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pull-up Isometric Hold](https://wger.de/api/v2/exerciseinfo/1537/) | DiscoCop | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Archer Pull Up](https://wger.de/api/v2/exerciseinfo/1545/) | Antsy6277, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Larsen Press](https://wger.de/api/v2/exerciseinfo/1546/) | Expenses7000 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Stair Master](https://wger.de/api/v2/exerciseinfo/1548/) | MisterPinnacle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Push-Up](https://wger.de/api/v2/exerciseinfo/1551/) | Settebello, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clap Push-UP](https://wger.de/api/v2/exerciseinfo/1554/) | Settebello, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Devil’s Press](https://wger.de/api/v2/exerciseinfo/1556/) | Settebello, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternating dumbbell hammer curl](https://wger.de/api/v2/exerciseinfo/1567/) | Mariano_O, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bird Dog](https://wger.de/api/v2/exerciseinfo/1572/) | Settebello, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ab wheel](https://wger.de/api/v2/exerciseinfo/1573/) | lhegedus, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Schwimmen](https://wger.de/api/v2/exerciseinfo/1574/) | delta@romeo | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Dowel Shoulder press](https://wger.de/api/v2/exerciseinfo/1575/) | mountain.potato | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Snap Down](https://wger.de/api/v2/exerciseinfo/1576/) | mountain.potato, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bretzel stretch](https://wger.de/api/v2/exerciseinfo/1577/) | mountain.potato, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip hinge](https://wger.de/api/v2/exerciseinfo/1578/) | mountain.potato, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bronco](https://wger.de/api/v2/exerciseinfo/1579/) | MU5H, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Perpendicular Unilateral Landmine Row](https://wger.de/api/v2/exerciseinfo/1580/) | CptnFatbeard, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Trap press](https://wger.de/api/v2/exerciseinfo/1581/) | CptnFatbeard, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side-laying interior rotation](https://wger.de/api/v2/exerciseinfo/1582/) | CptnFatbeard, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supine press](https://wger.de/api/v2/exerciseinfo/1583/) | CptnFatbeard | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [March or jog in place](https://wger.de/api/v2/exerciseinfo/1584/) | MrAlfaRobot, admin, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg and hip stretch](https://wger.de/api/v2/exerciseinfo/1589/) | MrAlfaRobot | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Arm and neck stretch](https://wger.de/api/v2/exerciseinfo/1590/) | MrAlfaRobot, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Deep breathing (standing or seated)](https://wger.de/api/v2/exerciseinfo/1591/) | MrAlfaRobot | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Guided or free meditation](https://wger.de/api/v2/exerciseinfo/1592/) | MrAlfaRobot, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Smith Machine Split Squat](https://wger.de/api/v2/exerciseinfo/1593/) | wger.de, workout@rooven.anonaddy.me | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Scaption](https://wger.de/api/v2/exerciseinfo/1602/) | wger.de, zdelko | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg curl with elastic](https://wger.de/api/v2/exerciseinfo/1603/) | clafal | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sliding Lateral Lunge](https://wger.de/api/v2/exerciseinfo/1604/) | RiccaBaro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Copenhagen Adduction Exercise](https://wger.de/api/v2/exerciseinfo/1605/) | RiccaBaro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Arm Raises (T/Y/I)](https://wger.de/api/v2/exerciseinfo/1606/) | WiNNiE, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Typewriter Pull-ups](https://wger.de/api/v2/exerciseinfo/1607/) | tenebrizz, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bodyweight Biceps Curl](https://wger.de/api/v2/exerciseinfo/1608/) | tenebrizz, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [kettlebell sumo deadlift](https://wger.de/api/v2/exerciseinfo/1612/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [rubber band glute kickback](https://wger.de/api/v2/exerciseinfo/1613/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Treadmill Cardio](https://wger.de/api/v2/exerciseinfo/1615/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell donkey kick](https://wger.de/api/v2/exerciseinfo/1616/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Stationary bike cardio](https://wger.de/api/v2/exerciseinfo/1618/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Dumbbell Calf Raise](https://wger.de/api/v2/exerciseinfo/1620/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Unilateral Cable row](https://wger.de/api/v2/exerciseinfo/1621/) | Rottekongen, technofer, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Blaze](https://wger.de/api/v2/exerciseinfo/1630/) | ricwheatley, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rope Pullover/row](https://wger.de/api/v2/exerciseinfo/1634/) | Rottekongen, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Modified pulldown](https://wger.de/api/v2/exerciseinfo/1635/) | Rottekongen | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single arm row](https://wger.de/api/v2/exerciseinfo/1637/) | Rottekongen, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Clean and press](https://wger.de/api/v2/exerciseinfo/1638/) | Rottekongen, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Bent Over Face Pull](https://wger.de/api/v2/exerciseinfo/1639/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Front Squat](https://wger.de/api/v2/exerciseinfo/1640/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kettlebell One Legged Deadlift](https://wger.de/api/v2/exerciseinfo/1641/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Hip Thrust](https://wger.de/api/v2/exerciseinfo/1642/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Weighted Crunch](https://wger.de/api/v2/exerciseinfo/1648/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Side Bend](https://wger.de/api/v2/exerciseinfo/1650/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Rear Lunge](https://wger.de/api/v2/exerciseinfo/1651/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Romanian Deadlift](https://wger.de/api/v2/exerciseinfo/1652/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Side Squat](https://wger.de/api/v2/exerciseinfo/1653/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Lateral Raise](https://wger.de/api/v2/exerciseinfo/1654/) | roneydya, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Chest Press - Decline](https://wger.de/api/v2/exerciseinfo/1656/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Preacher Curl - Internally Rotated](https://wger.de/api/v2/exerciseinfo/1657/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Preacher Curl - Externally Rotated](https://wger.de/api/v2/exerciseinfo/1658/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lat Pulldown - Cross Body Single Arm](https://wger.de/api/v2/exerciseinfo/1659/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Chest Press - Incline](https://wger.de/api/v2/exerciseinfo/1660/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Triceps Press](https://wger.de/api/v2/exerciseinfo/1661/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Tri Extension - Internal Rotation](https://wger.de/api/v2/exerciseinfo/1662/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Curl  - With Shoulder Elevated](https://wger.de/api/v2/exerciseinfo/1666/) | Shiladree, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One Arm Overhead Cable Tricep Extension](https://wger.de/api/v2/exerciseinfo/1668/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg Swings (Front–Back)](https://wger.de/api/v2/exerciseinfo/1670/) | Jhonatan, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Hip Abduction](https://wger.de/api/v2/exerciseinfo/1672/) | Iko, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Angels](https://wger.de/api/v2/exerciseinfo/1679/) | bbayuwega, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [seated figure four](https://wger.de/api/v2/exerciseinfo/1680/) | ricardodavidrd, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Zottman curl](https://wger.de/api/v2/exerciseinfo/1683/) | meldun, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Thruster](https://wger.de/api/v2/exerciseinfo/1684/) | meldun, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute Bridge Single-Arm Press](https://wger.de/api/v2/exerciseinfo/1686/) | meldun, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bear crawl pull through](https://wger.de/api/v2/exerciseinfo/1687/) | meldun, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kickstand RDL](https://wger.de/api/v2/exerciseinfo/1688/) | eriktrinkle | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Fly Middle Chest](https://wger.de/api/v2/exerciseinfo/1689/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Fly Upper Chest](https://wger.de/api/v2/exerciseinfo/1690/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Fly Lower Chest](https://wger.de/api/v2/exerciseinfo/1691/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Static Hold](https://wger.de/api/v2/exerciseinfo/1693/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Flat Machine Press](https://wger.de/api/v2/exerciseinfo/1694/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pull-Ups (Wide Grip)](https://wger.de/api/v2/exerciseinfo/1695/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pull-Ups (Neutral Grip)](https://wger.de/api/v2/exerciseinfo/1696/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Row (Overhand)](https://wger.de/api/v2/exerciseinfo/1698/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Row (Underhand)](https://wger.de/api/v2/exerciseinfo/1699/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Romanian Deadlift (RDL)](https://wger.de/api/v2/exerciseinfo/1700/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One-Arm Heavy Row](https://wger.de/api/v2/exerciseinfo/1701/) | daiben, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jalón al pecho con agarre ancho](https://wger.de/api/v2/exerciseinfo/1702/) | Mariano_O, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Patadas traseras](https://wger.de/api/v2/exerciseinfo/1703/) | Mariano_O, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Tuck L-sit](https://wger.de/api/v2/exerciseinfo/1704/) | clafal, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bulgarian Squat with Dumbbells](https://wger.de/api/v2/exerciseinfo/1706/) | AlucardEvil40, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elevación lateral polea](https://wger.de/api/v2/exerciseinfo/1707/) | polloperro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Fly Standing](https://wger.de/api/v2/exerciseinfo/1709/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Butchers Block Stretch](https://wger.de/api/v2/exerciseinfo/1710/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sleeper Stretch](https://wger.de/api/v2/exerciseinfo/1711/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Horizontal Shoulder Flexion Stretch](https://wger.de/api/v2/exerciseinfo/1712/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Doorway Pectoral Stretch](https://wger.de/api/v2/exerciseinfo/1713/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Dumbbell Pendular Exercise](https://wger.de/api/v2/exerciseinfo/1714/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder External Rotation with Dumbbell](https://wger.de/api/v2/exerciseinfo/1715/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline Shoulder Press Up](https://wger.de/api/v2/exerciseinfo/1716/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neck extension](https://wger.de/api/v2/exerciseinfo/1717/) | polloperro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Remo alto polea alta](https://wger.de/api/v2/exerciseinfo/1718/) | polloperro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Jalon caballero unialteral](https://wger.de/api/v2/exerciseinfo/1719/) | polloperro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute Kickback (Machine)](https://wger.de/api/v2/exerciseinfo/1723/) | barry | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing Adduction (Cable)](https://wger.de/api/v2/exerciseinfo/1724/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Row (Machine)](https://wger.de/api/v2/exerciseinfo/1725/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Straight-Arm Pulldown (Cable)](https://wger.de/api/v2/exerciseinfo/1726/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Straight-Arm Pulldown (Cable)](https://wger.de/api/v2/exerciseinfo/1727/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Internal Rotation (Cable)](https://wger.de/api/v2/exerciseinfo/1728/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder External Rotation (Cable)](https://wger.de/api/v2/exerciseinfo/1729/) | barry, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side Lateral Raise (Cable)](https://wger.de/api/v2/exerciseinfo/1730/) | barry | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front Raise (Cable)](https://wger.de/api/v2/exerciseinfo/1731/) | barry | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Face pulls with yellow/green band](https://wger.de/api/v2/exerciseinfo/1732/) | 54str, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Isometric Squat to Failure](https://wger.de/api/v2/exerciseinfo/1733/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Leg Lunge with Kettlebell:](https://wger.de/api/v2/exerciseinfo/1734/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-leg side glute press](https://wger.de/api/v2/exerciseinfo/1735/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Leg Deadlift with Dumbbell](https://wger.de/api/v2/exerciseinfo/1736/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Assisted chin-ups](https://wger.de/api/v2/exerciseinfo/1737/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neutral-grip pull-ups or TRX rows](https://wger.de/api/v2/exerciseinfo/1738/) | 54str, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shrimp Squad](https://wger.de/api/v2/exerciseinfo/1739/) | Happy | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single Leg Glute Bridge](https://wger.de/api/v2/exerciseinfo/1740/) | Happy | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [L-Sit Pull-ups](https://wger.de/api/v2/exerciseinfo/1741/) | Happy | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Back Lever](https://wger.de/api/v2/exerciseinfo/1742/) | Happy | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Windshield Wipers](https://wger.de/api/v2/exerciseinfo/1743/) | Happy, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Side Lateral Raises](https://wger.de/api/v2/exerciseinfo/1744/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Front Raise with a small bar](https://wger.de/api/v2/exerciseinfo/1745/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Smith machine squat](https://wger.de/api/v2/exerciseinfo/1747/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Hip Abduction](https://wger.de/api/v2/exerciseinfo/1748/) | Tierrasverdes, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable pull through](https://wger.de/api/v2/exerciseinfo/1751/) | manuher89, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side lateral raise - Front (Cable)](https://wger.de/api/v2/exerciseinfo/1752/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side lateral raise - Back (Cable)](https://wger.de/api/v2/exerciseinfo/1753/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [45° lateral raises](https://wger.de/api/v2/exerciseinfo/1754/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shoulder Y-pull cable](https://wger.de/api/v2/exerciseinfo/1755/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plank Reach](https://wger.de/api/v2/exerciseinfo/1766/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wrist curl, cable](https://wger.de/api/v2/exerciseinfo/1771/) | eufvksruh, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse crunch](https://wger.de/api/v2/exerciseinfo/1772/) | eufvksruh, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Legend Incline Bench Press](https://wger.de/api/v2/exerciseinfo/1773/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Chair dips](https://wger.de/api/v2/exerciseinfo/1774/) | tinman, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pec deck rear delt fly](https://wger.de/api/v2/exerciseinfo/1775/) | eufvksruh, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Suitcase Carry](https://wger.de/api/v2/exerciseinfo/1776/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Deficit Push ups](https://wger.de/api/v2/exerciseinfo/1777/) | Rottekongen | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supino inclinado](https://wger.de/api/v2/exerciseinfo/1778/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Landmine Rotation](https://wger.de/api/v2/exerciseinfo/1779/) | aboksz, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [unilateral cross body cable pull down](https://wger.de/api/v2/exerciseinfo/1795/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Full Squat](https://wger.de/api/v2/exerciseinfo/1801/) | Workout Guru, fabrice, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Trap Bar Squat](https://wger.de/api/v2/exerciseinfo/1803/) | kmcalderwood, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [ankle dorsiflexion rocks](https://wger.de/api/v2/exerciseinfo/1804/) | Davidgj32, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Behind the Back Cable Lateral Raise](https://wger.de/api/v2/exerciseinfo/1807/) | LEBRERO, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Parallel Bar Hold](https://wger.de/api/v2/exerciseinfo/1808/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Hyperextension](https://wger.de/api/v2/exerciseinfo/1809/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Sphinx](https://wger.de/api/v2/exerciseinfo/1810/) | Joculari, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Open Book](https://wger.de/api/v2/exerciseinfo/1822/) | teus_ergaster, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clamshell](https://wger.de/api/v2/exerciseinfo/1823/) | teus_ergaster, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbell Tate Press](https://wger.de/api/v2/exerciseinfo/1824/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Chest-Supported Rear Delt Raise](https://wger.de/api/v2/exerciseinfo/1825/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Band pull-apart with external rotation](https://wger.de/api/v2/exerciseinfo/1826/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Double-Leg Abdominal Press](https://wger.de/api/v2/exerciseinfo/1827/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Abdominal Draw-In](https://wger.de/api/v2/exerciseinfo/1828/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Landmine Squat to Press](https://wger.de/api/v2/exerciseinfo/1829/) | beagle, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Step Back Lunge](https://wger.de/api/v2/exerciseinfo/1830/) | hans, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hammerstrength Decline Chest Press](https://wger.de/api/v2/exerciseinfo/1831/) | hans, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ring Support Hold](https://wger.de/api/v2/exerciseinfo/1832/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Floor Glider Hamstring Curls](https://wger.de/api/v2/exerciseinfo/1833/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Trap-3 Raise](https://wger.de/api/v2/exerciseinfo/1834/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [External Rotation Stretch](https://wger.de/api/v2/exerciseinfo/1835/) | Croak6728, Nick E, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Shoulder Drills](https://wger.de/api/v2/exerciseinfo/1838/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Solo Hip Flexor Stretch](https://wger.de/api/v2/exerciseinfo/1839/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent-Leg Hamstring Stretch](https://wger.de/api/v2/exerciseinfo/1840/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Shoulder Extension Stretch](https://wger.de/api/v2/exerciseinfo/1841/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Clamshell](https://wger.de/api/v2/exerciseinfo/1842/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Butterfly Stretch](https://wger.de/api/v2/exerciseinfo/1843/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Frog Stretch](https://wger.de/api/v2/exerciseinfo/1844/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Pancake Good Morning](https://wger.de/api/v2/exerciseinfo/1845/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Horse Stance (Side Splits)](https://wger.de/api/v2/exerciseinfo/1846/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Straddle L-Sit](https://wger.de/api/v2/exerciseinfo/1847/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [L-sit](https://wger.de/api/v2/exerciseinfo/1852/) | Croak6728, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [L-Sit (Foot Supported)](https://wger.de/api/v2/exerciseinfo/1853/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Calves foam roller](https://wger.de/api/v2/exerciseinfo/1854/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hamstring Foam roller](https://wger.de/api/v2/exerciseinfo/1855/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roller Anterior tibialis](https://wger.de/api/v2/exerciseinfo/1856/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roller Iliotibial band](https://wger.de/api/v2/exerciseinfo/1857/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roller quadriceps](https://wger.de/api/v2/exerciseinfo/1858/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roller Gluteus](https://wger.de/api/v2/exerciseinfo/1859/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roller Adductors](https://wger.de/api/v2/exerciseinfo/1860/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side stretch](https://wger.de/api/v2/exerciseinfo/1861/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Circles](https://wger.de/api/v2/exerciseinfo/1862/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Crossover](https://wger.de/api/v2/exerciseinfo/1863/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Ankle Roll](https://wger.de/api/v2/exerciseinfo/1864/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Ankle Mobility](https://wger.de/api/v2/exerciseinfo/1865/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Flexor Stretch](https://wger.de/api/v2/exerciseinfo/1867/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lunge with Twist Stretch](https://wger.de/api/v2/exerciseinfo/1868/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Figure Four Stretch](https://wger.de/api/v2/exerciseinfo/1869/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lying Hamstring Stretch with Band](https://wger.de/api/v2/exerciseinfo/1870/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pigeon Stretch](https://wger.de/api/v2/exerciseinfo/1872/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quad Stretch](https://wger.de/api/v2/exerciseinfo/1873/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Runners Lunge Stretch](https://wger.de/api/v2/exerciseinfo/1874/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Standing IT Band Stretch](https://wger.de/api/v2/exerciseinfo/1875/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supported Calf Stretch](https://wger.de/api/v2/exerciseinfo/1876/) | Davidgj32 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Scapular Retraction](https://wger.de/api/v2/exerciseinfo/1877/) | hurr99, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Incline DB Y-Raise](https://wger.de/api/v2/exerciseinfo/1879/) | Deflation, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [DB Wrist Extension](https://wger.de/api/v2/exerciseinfo/1881/) | Deflation, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [High-Cable Lateral Raise](https://wger.de/api/v2/exerciseinfo/1882/) | Deflation, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Shinbox IR Stretch](https://wger.de/api/v2/exerciseinfo/1884/) | teus_ergaster, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [YTWL Exercise](https://wger.de/api/v2/exerciseinfo/1885/) | teus_ergaster, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supine Hip Abduction](https://wger.de/api/v2/exerciseinfo/1886/) | teus_ergaster, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Decline Bench Leg Raise](https://wger.de/api/v2/exerciseinfo/1889/) | nishant0712, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Overhead Barbell Press](https://wger.de/api/v2/exerciseinfo/1893/) | nishant0712, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Tricep Rope Pushdowns](https://wger.de/api/v2/exerciseinfo/1900/) | nishant0712, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clean and Press](https://wger.de/api/v2/exerciseinfo/1901/) | nishant0712, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Weighted push-ups](https://wger.de/api/v2/exerciseinfo/1902/) | nishant0712, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pec Deck](https://wger.de/api/v2/exerciseinfo/1904/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pullback](https://wger.de/api/v2/exerciseinfo/1905/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Bridge](https://wger.de/api/v2/exerciseinfo/1906/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Unilateral Lunges](https://wger.de/api/v2/exerciseinfo/1907/) | cybro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Butterfly Superman](https://wger.de/api/v2/exerciseinfo/1908/) | cybro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg Wheel](https://wger.de/api/v2/exerciseinfo/1909/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kneeling Superman](https://wger.de/api/v2/exerciseinfo/1910/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cat Plank](https://wger.de/api/v2/exerciseinfo/1911/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Core Rotation](https://wger.de/api/v2/exerciseinfo/1912/) | cybro, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Unilateral Hip Thrust](https://wger.de/api/v2/exerciseinfo/1913/) | cybro | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Isometria alle parallele](https://wger.de/api/v2/exerciseinfo/1914/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quadruped Hip Abduction](https://wger.de/api/v2/exerciseinfo/1915/) | treder, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Tuck planche](https://wger.de/api/v2/exerciseinfo/1916/) | ISSACS | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Legend Chest Press](https://wger.de/api/v2/exerciseinfo/1918/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Extreme Pec Stretch](https://wger.de/api/v2/exerciseinfo/1919/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Extreme Shoulder Stretch](https://wger.de/api/v2/exerciseinfo/1920/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Extreme Lat Stretch](https://wger.de/api/v2/exerciseinfo/1921/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Cable chest fly](https://wger.de/api/v2/exerciseinfo/1922/) | shushu, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [3008 Abdominal Crunch](https://wger.de/api/v2/exerciseinfo/1924/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Barbell Silverback Shrug](https://wger.de/api/v2/exerciseinfo/1925/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Inverted Lat Pull Down](https://wger.de/api/v2/exerciseinfo/1927/) | amaesc, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated V-Grip Row](https://wger.de/api/v2/exerciseinfo/1928/) | amaesc, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Assisted Pull-Up](https://wger.de/api/v2/exerciseinfo/1929/) | amaesc, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Curl](https://wger.de/api/v2/exerciseinfo/1931/) | amaesc, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Abdominal Crunch](https://wger.de/api/v2/exerciseinfo/1933/) | amaesc, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Belt Squat](https://wger.de/api/v2/exerciseinfo/1935/) | wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cable Rear-Delt Fly (single arm)](https://wger.de/api/v2/exerciseinfo/1936/) | Dulive, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cat-Cow](https://wger.de/api/v2/exerciseinfo/1938/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Neck CARs](https://wger.de/api/v2/exerciseinfo/1939/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Diaphragmatic Breathing](https://wger.de/api/v2/exerciseinfo/1940/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [dumbbell snatch](https://wger.de/api/v2/exerciseinfo/1947/) | Aleid, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [1 Leg Box Squat](https://wger.de/api/v2/exerciseinfo/1948/) | jesusd, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Limber 11](https://wger.de/api/v2/exerciseinfo/1949/) | Pete-E automation, Pete-E automation probe, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Foam Roll IT Band](https://wger.de/api/v2/exerciseinfo/1950/) | Pete-E automation | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [SMR Glutes (lax ball)](https://wger.de/api/v2/exerciseinfo/1952/) | Pete-E automation | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent-knee Iron Cross](https://wger.de/api/v2/exerciseinfo/1953/) | Pete-E automation | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Roll-overs into V-sits](https://wger.de/api/v2/exerciseinfo/1954/) | Pete-E automation | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Fire Hydrant Circles](https://wger.de/api/v2/exerciseinfo/1956/) | Pete-E automation | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Piriformis Stretch](https://wger.de/api/v2/exerciseinfo/1959/) | Pete-E automation, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Rear-foot-elevated Hip Flexor Stretch](https://wger.de/api/v2/exerciseinfo/1960/) | Pete-E automation, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Step Jack](https://wger.de/api/v2/exerciseinfo/1962/) | Anon#2, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Slow Squat](https://wger.de/api/v2/exerciseinfo/1963/) | Anon#2, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wide Push-Up](https://wger.de/api/v2/exerciseinfo/1964/) | Anon#2, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Marching High Knees](https://wger.de/api/v2/exerciseinfo/1965/) | Anon#2, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [1/2 Kneeling Thoracic Rotation](https://wger.de/api/v2/exerciseinfo/1966/) | amwang4, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [lento avanti seduto](https://wger.de/api/v2/exerciseinfo/1967/) | Cf | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-arm dumbbell shoulder press](https://wger.de/api/v2/exerciseinfo/1968/) | evtimovgeorg, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-arm cable pushdown](https://wger.de/api/v2/exerciseinfo/1969/) | evtimovgeorg, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kettlebell sumo high pull](https://wger.de/api/v2/exerciseinfo/1970/) | wger.de, wgerpott | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Mentzer Pulldown](https://wger.de/api/v2/exerciseinfo/1971/) | Athlean-X, Mike Mentzer, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Arm Lat Pulldown](https://wger.de/api/v2/exerciseinfo/1972/) | evtimovgeorg, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip Airplane](https://wger.de/api/v2/exerciseinfo/2447/) | TobiasFalk, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse Clamshell](https://wger.de/api/v2/exerciseinfo/2448/) | TobiasFalk, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Clamshell to Reverse Clamshell](https://wger.de/api/v2/exerciseinfo/2449/) | TobiasFalk, wger.de | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Curl De Muñeca Con Barra](https://wger.de/api/v2/exerciseinfo/2452/) | xWan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [YTW Raises](https://wger.de/api/v2/exerciseinfo/2454/) | probablyforging | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute-Ham Raise](https://wger.de/api/v2/exerciseinfo/2478/) | personal use | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Easy Continuous Swim (Freestyle)](https://wger.de/api/v2/exerciseinfo/2480/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kick with Board](https://wger.de/api/v2/exerciseinfo/2481/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bobbing Exhale Drill](https://wger.de/api/v2/exerciseinfo/2482/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall-Hold Rotation](https://wger.de/api/v2/exerciseinfo/2483/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Side-Kick Breathing (Kickboard)](https://wger.de/api/v2/exerciseinfo/2484/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Stroke-and-Roll Drill](https://wger.de/api/v2/exerciseinfo/2485/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Recovery Bobbing](https://wger.de/api/v2/exerciseinfo/2486/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Cool-Down Swim](https://wger.de/api/v2/exerciseinfo/2487/) | Imported from swim plan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Posterior Pelvic Tilt](https://wger.de/api/v2/exerciseinfo/2488/) | Raj | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Band Terminal Knee extension](https://wger.de/api/v2/exerciseinfo/2494/) | Knickers1833, Rehab Hero | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Serratus Wall Slide Stretch](https://wger.de/api/v2/exerciseinfo/2523/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Couch Stretch](https://wger.de/api/v2/exerciseinfo/2525/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Long Lunge Pulse Stretch](https://wger.de/api/v2/exerciseinfo/2526/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Front Split Stretch](https://wger.de/api/v2/exerciseinfo/2527/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Squat Sky Reach Stretch](https://wger.de/api/v2/exerciseinfo/2528/) | Croak6728 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [explosive push ups](https://wger.de/api/v2/exerciseinfo/2529/) | ege | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Russian Push Ups](https://wger.de/api/v2/exerciseinfo/2530/) | ege | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [elbow lever](https://wger.de/api/v2/exerciseinfo/2531/) | ege | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Planche Lean Hold](https://wger.de/api/v2/exerciseinfo/2532/) | ege | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Arch Hang](https://wger.de/api/v2/exerciseinfo/2533/) | wintercyan | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Leg Extension Isometric](https://wger.de/api/v2/exerciseinfo/2535/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bench Press Isometric](https://wger.de/api/v2/exerciseinfo/2536/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Overhead Press Isometric](https://wger.de/api/v2/exerciseinfo/2537/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lateral Raise Isometric](https://wger.de/api/v2/exerciseinfo/2538/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Preacher Curl Isometric](https://wger.de/api/v2/exerciseinfo/2539/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lat Pulldown Isometric](https://wger.de/api/v2/exerciseinfo/2540/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Triceps Pushdown Isometric](https://wger.de/api/v2/exerciseinfo/2541/) | HexoctusEngineering | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Boxing](https://wger.de/api/v2/exerciseinfo/2542/) | SAH | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wrist circles](https://wger.de/api/v2/exerciseinfo/2543/) | Awlex | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Retro Treadmill Walking](https://wger.de/api/v2/exerciseinfo/2549/) | Personal routine | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Kegel Exercise](https://wger.de/api/v2/exerciseinfo/2555/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supported Split Squat](https://wger.de/api/v2/exerciseinfo/2557/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [90/90 Breathing](https://wger.de/api/v2/exerciseinfo/2564/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [90/90 Hip Switches](https://wger.de/api/v2/exerciseinfo/2613/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Adductor Rock Backs](https://wger.de/api/v2/exerciseinfo/2614/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Elevated Hamstring Stretch](https://wger.de/api/v2/exerciseinfo/2615/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-leg BOSU balance](https://wger.de/api/v2/exerciseinfo/2616/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quad Sets](https://wger.de/api/v2/exerciseinfo/2617/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Hip-Out and Hip-In Lateral Steps](https://wger.de/api/v2/exerciseinfo/2618/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Leg Soft-Landing Holds](https://wger.de/api/v2/exerciseinfo/2619/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Reverse V-Squat](https://wger.de/api/v2/exerciseinfo/2620/) | aboksz | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Box Handstand Push-up](https://wger.de/api/v2/exerciseinfo/2621/) | Jarda | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Front Raise](https://wger.de/api/v2/exerciseinfo/2622/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Plate-Loaded Lat Pulldown](https://wger.de/api/v2/exerciseinfo/2623/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Lean-Away Cable Lateral Raise](https://wger.de/api/v2/exerciseinfo/2624/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Baby Breathing](https://wger.de/api/v2/exerciseinfo/2625/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Seated Leg Curl](https://wger.de/api/v2/exerciseinfo/2626/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Chest Press](https://wger.de/api/v2/exerciseinfo/2627/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Seated Calf Raise](https://wger.de/api/v2/exerciseinfo/2628/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Controlled Kegels](https://wger.de/api/v2/exerciseinfo/2629/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pelvic Endurance Hold](https://wger.de/api/v2/exerciseinfo/2630/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Lat Pulldown](https://wger.de/api/v2/exerciseinfo/2631/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Incline Chest Press](https://wger.de/api/v2/exerciseinfo/2632/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Preacher Curl Machine](https://wger.de/api/v2/exerciseinfo/2633/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Machine Dip or Triceps Extension](https://wger.de/api/v2/exerciseinfo/2634/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Band Row](https://wger.de/api/v2/exerciseinfo/2635/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [FlexBar Wrist Extension](https://wger.de/api/v2/exerciseinfo/2636/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [FlexBar Wrist Flexion](https://wger.de/api/v2/exerciseinfo/2637/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [FlexBar Tyler Twist](https://wger.de/api/v2/exerciseinfo/2638/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [roman chair RDLS](https://wger.de/api/v2/exerciseinfo/2639/) | kbk | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Quick Kegels](https://wger.de/api/v2/exerciseinfo/2640/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pelvic Wave](https://wger.de/api/v2/exerciseinfo/2641/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [One-Arm Dumbbell Row](https://wger.de/api/v2/exerciseinfo/2642/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Bent-Over Reverse Fly](https://wger.de/api/v2/exerciseinfo/2643/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell or Machine Calf Raise](https://wger.de/api/v2/exerciseinfo/2644/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Squat -> Stand Coordination](https://wger.de/api/v2/exerciseinfo/2645/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Supported Deep Squat Breathing](https://wger.de/api/v2/exerciseinfo/2646/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Pelvic Tilts](https://wger.de/api/v2/exerciseinfo/2647/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [90/90 Hamstring / Barre-Style Stretch](https://wger.de/api/v2/exerciseinfo/2648/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Glute Stretch](https://wger.de/api/v2/exerciseinfo/2649/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Soleus / Achilles Stretch](https://wger.de/api/v2/exerciseinfo/2650/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Wall Calf Stretch](https://wger.de/api/v2/exerciseinfo/2651/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Extended Arm Child's Pose](https://wger.de/api/v2/exerciseinfo/2652/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Gentle Thoracic Rotation](https://wger.de/api/v2/exerciseinfo/2653/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Gentle Upward-Facing Dog / Cobra](https://wger.de/api/v2/exerciseinfo/2654/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Gentle Reverse Kegels](https://wger.de/api/v2/exerciseinfo/2655/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Happy Baby](https://wger.de/api/v2/exerciseinfo/2656/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Relaxed Diaphragmatic Breathing](https://wger.de/api/v2/exerciseinfo/2657/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Lateral Raise](https://wger.de/api/v2/exerciseinfo/2658/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternating Dumbbell Curl](https://wger.de/api/v2/exerciseinfo/2659/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent-Over Dumbbell Triceps Extension](https://wger.de/api/v2/exerciseinfo/2660/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Dumbbell Calf Raise](https://wger.de/api/v2/exerciseinfo/2661/) | wger contributors | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Paused Squats](https://wger.de/api/v2/exerciseinfo/2662/) | bbk | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Arm Cable Row /w Rotation (floor)](https://wger.de/api/v2/exerciseinfo/2663/) | bbk | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Seated Knee Extension with Overpressure](https://wger.de/api/v2/exerciseinfo/2664/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Banded Monster Walk](https://wger.de/api/v2/exerciseinfo/2665/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Step Calf Stretch](https://wger.de/api/v2/exerciseinfo/2666/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Leg Balance with Eyes Closed](https://wger.de/api/v2/exerciseinfo/2667/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Single-Leg Balance with Kettlebell Circles](https://wger.de/api/v2/exerciseinfo/2668/) | trs1800 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Bent Over Dumbbell Rows (Two Arms)](https://wger.de/api/v2/exerciseinfo/2669/) | karthikrrk | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Alternate Walking](https://wger.de/api/v2/exerciseinfo/2670/) | Mamo2604 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |
| [Radio Taiso](https://wger.de/api/v2/exerciseinfo/2671/) | Mamo2604 | [CC-BY-SA 4](https://creativecommons.org/licenses/by-sa/4.0/deed.en) |

<!-- exercise-credits:end -->

### Chakras

Source: TBD. The outline, additional associations requested by the user, and the existing anatomical nerve/organ relationships provide this hierarchy. Human Atlas preserves the source chakra names and adds anatomy selectors; these associations are separate from the anatomical Systems classification.

## Libraries and fonts

The Systems browser follows the major organ systems in [Wikipedia's List of systems of the human body](https://en.wikipedia.org/wiki/List_of_systems_of_the_human_body). TA98 codes, THA entity numbers, FMA cross references, and Latin preferred terms are matched against the [Terminologia Anatomica 1998 pages maintained by IFAA/FIPAT](https://ifaa.unifr.ch/Public/EntryPage/ViewTA98New.html), using the [TA98 SQLite extract](https://github.com/mhalle/ta98-sqlite) by Mark Halle (database and parser MIT licensed). The compact concordance is generated by `npm run build:terminology`. HRA FMA and UBERON identifiers are retained from the original GLB node metadata; their side-specific FMA identifiers take precedence over generic TA98 cross references. Synthetic browser groupings and ambiguous atlas labels have no asserted TA98 identifier and retain stable local IDs instead.

Identifier links use the following reference pages:

- **TA98 and THA:** the corresponding IFAA/FIPAT [TA98 entity record](https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/05.5.01.001%20Entity%20TA98%20EN.htm), which lists both the TA98 code and THA entity number.
- **Latin:** the corresponding IFAA/FIPAT [Latin terminology record](https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Latin%20TA98/05.5.01.001%20Latin%20TA98.htm), when a TA98 correspondence exists.
- **FMA:** [NCBO BioPortal's Foundational Model of Anatomy class browser](https://bioportal.bioontology.org/ontologies/FMA?p=classes&conceptid=http%3A%2F%2Fpurl.org%2Fsig%2Font%2Ffma%2Ffma67115). The [FMA development repository](https://github.com/uw-sig/FMA) is maintained by the University of Washington Structural Informatics Group.
- **UBERON:** [EMBL-EBI Ontology Lookup Service](https://www.ebi.ac.uk/ols4/ontologies/uberon/classes?obo_id=UBERON%3A0000945), displaying the identifier's Uberon record.
- **Atlas and HA-G:** a permalink to the selected Human Atlas item or grouping. Curated Latin labels without an external terminology correspondence also link to this local record.

- [three.js](https://github.com/mrdoob/three.js): MIT, Three.js Authors.
- **Quest VR controls and rendering:** [WebXR input events and target rays](https://immersive-web.github.io/webxr/input-explainer.html); [three.js WebXR framebuffer and foveation controls](https://threejs.org/docs/pages/WebXRManager.html); [three.js alpha hash material behavior](https://threejs.org/docs/pages/Material.html).
- [meshoptimizer](https://github.com/zeux/meshoptimizer): MIT, Arseny Kapoulkine.
- [html-to-image](https://github.com/bubkoo/html-to-image): MIT, W.Y. and contributors. Renders the atlas interface into a local canvas for PNG and video exports, including embedded fonts.
- [fflate](https://github.com/101arrowz/fflate): MIT, Arjun Barrett. Compresses large saved views into browser-only URL fragments; [URI fragment documentation](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment) describes why fragments are not sent in HTTP requests.
- [Roboto Condensed](https://github.com/googlefonts/roboto-classic): SIL Open Font License 1.1, Copyright 2011 The Roboto Project Authors.
- [IBM Plex](https://github.com/IBM/plex): SIL Open Font License 1.1, IBM Corp.

## Browser caching references

- [MDN Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria): localStorage limits, browser-managed IndexedDB quotas and eviction.
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API): asynchronous storage of large files and cache metadata.
- [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB): Apache-2.0, David R. Miller and contributors. Used only in cache tests; no runtime dependency.

## Recording references

- [W3C MediaStream Recording specification](https://www.w3.org/TR/mediastream-recording/): browser recording options and the target encoding bitrate.
- [MDN MediaRecorder constructor](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/MediaRecorder): codec selection and `videoBitsPerSecond` configuration.
- [MDN canvas captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream) and [requestFrame](https://developer.mozilla.org/en-US/docs/Web/API/CanvasCaptureMediaStreamTrack/requestFrame): recording cadence and explicit capture after composing a frame, with automatic capture as a compatibility fallback.

## Connect hosting references

- [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages): static hosting capabilities and the need for a separate live relay.
- [Cloudflare Durable Objects WebSockets documentation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/): hibernating WebSocket lifecycle and socket attachment persistence used by the hosted relay.
- [Cloudflare SQLite-backed Durable Objects](https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/): Free-plan-compatible namespace configuration and SQLite storage APIs.
- [Cloudflare Durable Object State](https://developers.cloudflare.com/durable-objects/api/state/) and [Alarms](https://developers.cloudflare.com/durable-objects/api/alarms/): transport reconstruction and host-disconnection cleanup.
- [Cloudflare Wrangler commands](https://developers.cloudflare.com/workers/wrangler/commands/) and [workers.dev routing](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/): account authorization, deployment and hosted HTTPS addresses.
- [Cloudflare Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/): Free-plan limits and WebSocket message billing.

The viewer is for education and reference. It is not intended for clinical decisions. Preserve the applicable source credits, component licenses, and modification notices when sharing anatomy or derived images.

## Embryo 3month: 3D Atlas of Human Embryology and separate HRA context

Source: [3D Atlas of Human Embryology](https://www.3dembryoatlas.com/blank), © 2016 Department of Medical Biology, Academic Medical Center, University of Amsterdam; Bernadette S. de Bakker and the atlas project team. Carnegie stage 23, specimen 9226, 56–60 days after fertilization, stated specimen length 30 mm. The research is described in [de Bakker et al., Science (2016)](https://doi.org/10.1126/science.aag0053). Source content retains [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/), including its noncommercial and no-derivatives terms and disclaimer of warranties. No endorsement by the source authors is implied.

The publication candidate retains all 166 CS23 source meshes, all 1,072,606 source triangles and original source material colors. Technical browser packing, coordinate conversion and one common rigid placement are recorded in the model release manifest. The earlier local review junction clipped three CS23 meshes; those clipped versions are excluded from this publication candidate. The CS23 source is displayed alongside separately selectable HRA placenta and cord objects, without welding, clipping or reconstructing CS23 tissue.

Placental context: Kristen Browne and Heidi Schlehlein / HuBMAP, [Human Reference Atlas united-female](https://purl.humanatlas.io/ref-organ/united-female/v1.10), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes to the HRA context include independent placement, cord-end fitting, display colors, volume fitting and placental flattening. These changes do not alter the CS23 source meshes. These datasets retain separate licenses; the application code license does not replace either dataset license.

“Embryo 3month” is the requested display name, not a revised source-stage claim. The placental source represents a different developmental stage. Open reference surfaces, contact/overlap at the separate cord interface, inherited defects and wall/lumen continuity remain provisional. This candidate does not establish complete or anatomically accepted assembly geometry.

## Local rectal donor and wall construction — October 2026

The locally supplied native female rectum is the carrier for the corrected female rectal wall and the resized, fitted male donor. Source-face ancestry and shared sigmoid interfaces are recorded in the rectal donor construction and installation reports. Human Atlas generates finite wall fields, procedural coat appearance and tissue-only caps from that carrier. The local source's redistribution rights have not been established; these derived assets remain in `.local-models` and are excluded from public delivery. This does not attribute the donor to the separate BodyParts3D rectum or to the independently registered HRA rectum, both of which are replaced as active rectal alternatives in the corresponding local views.

## Local TA98 heart reconstruction

The finite cardiac wall and chamber/septal territories derive from the local
Z-Anatomy chamber surfaces (CC BY-SA 4.0; source and contributors above). Native
leaflets, papillary tissues and vessel roots retain their per-part source
credits. BodyParts3D FJ2420/FJ2421 supply the registered anterior atrioventricular
cusps, and FJ2418 supplies a partial anterolateral papillary head (CC BY 4.0;
DBCLS attribution above). Human Atlas repairs/partitions the shared wall, adds
finite procedural tissue coats, and places the same geometry bank in the female
atlas through one uniform similarity. Regional boundaries and fine attachments
remain provisional. The pulmonary-vein roots additionally use finite source-course
walls with reciprocal atrial interfaces; their distal recipient joins remain
provisional. These revisions and unverified local recipient references
remain local; this work does not authorize their public redistribution.

The five native atrioventricular source meshes already contain branching
chordal strands. Human Atlas separates their leaflet and chordal ownership
with reciprocal finite neck surfaces, preserves the original exterior and
texture coordinates, and repairs thirteen nonoutward source normal corners.
The same small attribute bank is instanced in both local models. No third-party
illustration or proprietary Complete Anatomy geometry is copied for this split.

The subsequent fifteen-part apparatus repair retains those native source
courses and establishes reciprocal papillary insertions. Explicit ownership
removes inherited overlaps while preserving the source union; new face-corner
UV/normal fields interpolate the corresponding source faces. Leaflet
coaptation is not fused. A separate five-face repair closes a small breach in
the native right pulmonary cusp using existing controls. Both local atlases
reuse the same repaired banks; no new proprietary source or image is added.

The coupled attachment stage additionally resolves source overlap between the
cardiac wall, native papillary bases and AV leaflets through reciprocal charts.
Six exterior controls select existing source facets; they do not add copied
images or duplicate tissue. The SVC finite wall derives from its Z-Anatomy
source sections, with section centres/areas preserved and proper section
rotations correcting the folded end. The same bank is reused in both local
models. Wall dimensions, regional boundaries and fine fibrous histology remain
provisional.

The right and left annular supports are original finite partitions of that
myocardial volume at measured peripheral leaflet attachments. They add no
overlapping torus or filled orifice. The supplied local `Male_2024.glb` was
consulted for named anatomical landmarks and shape only; its meshes and
textures were not copied into these annular assets. Both recipients reuse one
checked geometry bank through proper uniform placements. These constructions
remain local, with provisional histological boundaries.

## Brainstem arousal nuclei (Female TA98)

Harvard Ascending Arousal Network Atlas v2.0 (Brian L. Edlow, Hannah C. Kinney et al.; Zenodo [8161638](https://zenodo.org/records/8161638); [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)): ten brainstem nuclei labelled in MNI152 space. They were turned into smooth closed surfaces and carried into the female brain with the Allen registration (affine plus thin-plate spline on structure centroids), then centred on the midline. Added as female parts: median raphe nucleus, periaqueductal grey substance, caerulean nucleus (locus coeruleus), parabrachial nuclei, pedunculopontine tegmental nucleus and oral pontine reticular nucleus, each mapped to the TA98 term of that name; and dorsal raphe nucleus, ventral tegmental area, laterodorsal tegmental nucleus and mesencephalic reticular formation, labelled with the atlas name because TA98 has no term of that name. Unreviewed; positions are within a few millimetres at best.

## Detailed brain model (brain-ta98)

The detailed brain model (public/models/brain-ta98) holds the brain meshes of the Female and Male TA98 bodies and, in addition, every structure of these open atlases, registered into the female brain (changes were made; unreviewed):
- Allen Human Reference Atlas - 3D, 2020 (Allen Institute for Brain Science; S.-L. Ding et al.), CC BY 4.0: all 141 annotated structures, both sides, registered by affine plus thin-plate warp and smoothed.
- Brainder "Brain for Blender" (Anderson M. Winkler; https://brainder.org/brain-for-blender), CC BY-SA 3.0: the 74 Destrieux et al. (2010) pial cortex parcels of each hemisphere, fitted by an affine transform on subcortical structures.
- BundleParc atlases (https://zenodo.org/records/19670151), CC BY 4.0: 70 of the 71 bundle masks (the parieto-occipito-pontine tract is drawn as its parietal and occipital parts from HCP-1065), including corpus callosum segments, cerebellar peduncles, optic radiation, fornix, anterior commissure and striatal fibres.
- Ginkgo Chauvel's deep white matter atlas (https://zenodo.org/records/7308510), CC BY 4.0: dorsal and parahippocampal cingulum, frontal aslant tract, ventral visual stream fibres, hypothalamic-subthalamic fibres.
- MRI atlas of the human hypothalamic region (C. Neudorfer et al., Sci Data 2020; https://zenodo.org/records/3942115), CC BY 4.0: all 23 bilateral labels.
- Julich-Brain Atlas 3.1 (K. Amunts, H. Mohlberg, S. Bludau, K. Zilles et al., Forschungszentrum Juelich; EBRAINS, https://search.kg.ebrains.eu/instances/f1fe19e8-99bd-44bc-9616-a52850680777; cite Amunts et al., Science 369, 988-992, 2020), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): all 207 cytoarchitectonic areas of each hemisphere from the MNI152 maximum probability maps, surfaced and registered into the female brain. Non-commercial use only; adaptations are shared under the same licence.
- HCP-MMP1.0 multi-modal cortical parcellation (M. F. Glasser, T. S. Coalson, E. C. Robinson et al., Nature 536, 171-178, 2016; Human Connectome Project, WU-Minn Consortium), in the volumetric MNI152 ICBM2009a projection by A. Horn (figshare, https://doi.org/10.6084/m9.figshare.3501911), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): the temporal areas, clipped to the temporal cortex Julich-Brain leaves unmapped (GapMap), surfaced and registered into the female brain.
- Yeo 2011 resting-state networks, 7- and 17-network parcellations (B. T. T. Yeo, F. M. Krienen, J. Sepulcre et al., J Neurophysiol 106, 1125-1165, 2011), split components in FSL MNI152 1 mm from the CBIG repository (https://github.com/ThomasYeoLab/CBIG), MIT License, Copyright (c) 2016 Computational Brain Imaging Group: carried into the female brain with the Allen registration and drawn as the Yeo 7 and Yeo 17 layers under Areas in the detailed brain.
- HCP-1065 tractography atlas (Fang-Cheng Yeh, "Population-based tract-to-region connectome of the human brain and its hierarchical topology", Nat Commun 13, 4933, 2022; https://brain.labsolver.org/hcp_trk_atlas.html), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): medial lemniscus, reticulospinal fibres, dentatorubrothalamic tract, corticonuclear (corticobulbar) fibres, acoustic radiation, parietopontine and occipitopontine fibres, extreme capsule, vertical occipital fasciculus and parietal aslant tract, each side; bundle masks in ICBM 2009a space, surfaced and registered into the female brain. Data were provided in part by the Human Connectome Project, WU-Minn Consortium (Principal Investigators: David Van Essen and Kamil Ugurbil; 1U54MH091657) funded by the 16 NIH Institutes and Centers that support the NIH Blueprint for Neuroscience Research; and by the McDonnell Center for Systems Neuroscience at Washington University. Adaptations are shared under the same licence.
- Cranial arachnoid mater and the subarachnoid cisterns are not drawn by any source: they are derived from the outline of the brain model's own structures (brain_csf.py) and share their licences.
- Cerebellar fissures (precentral to posterolateral) are not drawn by any source: each is traced where the lobule meshes TA98 places on its two sides meet, so it shares the lobules' licence.
Each structure states its source; one with no TA98 term of its own sits under its TA98 parent group.

## Hypothalamic nuclei (Female TA98)

Medial preoptic, paraventricular, ventromedial, dorsomedial, arcuate, periventricular, suprachiasmatic and tuberomammillary nuclei, lateral hypothalamic area, basal nucleus, diagonal band, and the labelled-only dorsal periventricular hypothalamic nucleus and supraoptic hypothalamic nucleus come from the MRI atlas of the human hypothalamic region by C. Neudorfer, J. Germann, G. J. B. Elias, R. Gramer, A. Boutet and A. M. Lozano (Scientific Data 7, 305, 2020; https://zenodo.org/records/3942115), licensed CC BY 4.0. The MNI152 label volume was surfaced and registered into the female brain; changes were made and the parts are unreviewed.

## White-matter tracts (Female TA98)

Corticospinal, frontopontine, anterior and central thalamic radiations, uncinate, inferior occipitofrontal, inferior longitudinal, superior longitudinal (I-III), arcuate and middle longitudinal fasciculi, cingulum, thalamoparietal and other thalamocortical tracts come from the BundleParc atlases (https://zenodo.org/records/19670151), licensed CC BY 4.0: bundles of the TractSeg set (Wasserthal, Neher, Maier-Hein, NeuroImage 2018) obtained on 105 Human Connectome Project subjects and registered to MNI152. The bundle masks were surfaced and registered into the female brain; changes were made and the parts are unreviewed.

## Frontal aslant tract and hypothalamic-subthalamic fibres (Female TA98)

The frontal aslant tract and the hypothalamic-subthalamic fibres come from Ginkgo Chauvel's deep white matter atlas of the human brain (https://zenodo.org/records/7308510), licensed CC BY 4.0: 39 bundles built with the Ginkgo toolbox (CEA NeuroSpin) on Human Connectome Project data in MNI ICBM152 2009c space. The streamlines were rasterised, surfaced and registered into the female brain; changes were made and the parts are unreviewed.

## Scala tympani, scala vestibuli and external acoustic meatus (Female TA98)

Scala tympani, scala vestibuli and the external acoustic meatus come from the OpenEar library of 3D models of the human temporal bone (D. Sieber, P. Erfurt, S. John et al., Scientific Data 6, 180297, 2019; https://zenodo.org/records/1473724), licensed CC BY 4.0, specimen EPSILON. The meshes were fitted into the female ear (scaled, rotated and translated; the right side is mirrored); changes were made and the parts are unreviewed.

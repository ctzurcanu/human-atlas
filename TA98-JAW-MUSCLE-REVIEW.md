# Jaw and muscle interface review

This extends the [ethmoid and mandible inventory](TA98-SKULL-DRAW-REVIEW.md). The authority is the local TA98 database. The tables record direct source memberships before this pass. An empty entry means no direct representation in that model. A named group does not establish fascia, an attachment footprint or a tissue partition.

## Masticatory muscles

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A04.1.04.001 | A04.1.00.001 | masticatory muscles | `ZA:Deep part of masseter.l:Flexion`, `ZA:Deep part of masseter.l:Tendon`, `ZA:Deep part of masseter.r:Flexion`, `ZA:Deep part of masseter.r:Tendon`, `ZA:Inferior head of lateral pterygoid muscle.l`, `ZA:Inferior head of lateral pterygoid muscle.r`, `ZA:Medial pterygoid muscle.l`, `ZA:Medial pterygoid muscle.r`, `ZA:Superficial part of masseter.l:Flexion`, `ZA:Superficial part of masseter.l:Tendon`, `ZA:Superficial part of masseter.r:Flexion`, `ZA:Superficial part of masseter.r:Tendon`, `ZA:Superior head of lateral pterygoid muscle.l`, `ZA:Superior head of lateral pterygoid muscle.r`, `ZA:Temporalis muscle.l:Flexion`, `ZA:Temporalis muscle.l:Tendon`, `ZA:Temporalis muscle.r:Flexion`, `ZA:Temporalis muscle.r:Tendon` | `BDF:female:human_20_female_muscular_system-left_deep_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_inferior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_superficial_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_superior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_deep_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_inferior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_superficial_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_superior_lateral_pterygoid_ID`, `LOCAL:female:l_masseter_deep:639`, `LOCAL:female:l_masseter_superior:640`, `LOCAL:female:l_temporalis:637`, `LOCAL:female:r_masseter_deep:606`, `LOCAL:female:r_masseter_superior:607`, `LOCAL:female:r_temporalis:604` |
| A04.1.04.002 | A04.1.04.001 | masseter | `ZA:Deep part of masseter.l:Flexion`, `ZA:Deep part of masseter.l:Tendon`, `ZA:Deep part of masseter.r:Flexion`, `ZA:Deep part of masseter.r:Tendon`, `ZA:Superficial part of masseter.l:Flexion`, `ZA:Superficial part of masseter.l:Tendon`, `ZA:Superficial part of masseter.r:Flexion`, `ZA:Superficial part of masseter.r:Tendon` | `LOCAL:female:l_masseter_deep:639`, `LOCAL:female:l_masseter_superior:640`, `LOCAL:female:r_masseter_deep:606`, `LOCAL:female:r_masseter_superior:607` |
| A04.1.04.003 | A04.1.04.002 | superficial part | `ZA:Superficial part of masseter.l:Flexion`, `ZA:Superficial part of masseter.l:Tendon`, `ZA:Superficial part of masseter.r:Flexion`, `ZA:Superficial part of masseter.r:Tendon` | `LOCAL:female:r_masseter_superior:607`, `LOCAL:female:l_masseter_superior:640` |
| A04.1.04.004 | A04.1.04.002 | deep part | `ZA:Deep part of masseter.l:Flexion`, `ZA:Deep part of masseter.l:Tendon`, `ZA:Deep part of masseter.r:Flexion`, `ZA:Deep part of masseter.r:Tendon` | `LOCAL:female:l_masseter_deep:639`, `LOCAL:female:r_masseter_deep:606` |
| A04.1.04.005 | A04.1.04.001 | temporalis | `ZA:Temporalis muscle.l:Flexion`, `ZA:Temporalis muscle.l:Tendon`, `ZA:Temporalis muscle.r:Flexion`, `ZA:Temporalis muscle.r:Tendon` | `LOCAL:female:l_temporalis:637`, `LOCAL:female:r_temporalis:604` |
| A04.1.04.006 | A04.1.04.001 | lateral pterygoid | `ZA:Superior head of lateral pterygoid muscle.l`, `ZA:Inferior head of lateral pterygoid muscle.l`, `ZA:Superior head of lateral pterygoid muscle.r`, `ZA:Inferior head of lateral pterygoid muscle.r` | `BDF:female:human_20_female_muscular_system-left_inferior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_superior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_inferior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_superior_lateral_pterygoid_ID` |
| A04.1.04.007 | A04.1.04.006 | upper head | `ZA:Superior head of lateral pterygoid muscle.l`, `ZA:Superior head of lateral pterygoid muscle.r` | `BDF:female:human_20_female_muscular_system-right_superior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_superior_lateral_pterygoid_ID` |
| A04.1.04.008 | A04.1.04.006 | lower head | `ZA:Inferior head of lateral pterygoid muscle.l`, `ZA:Inferior head of lateral pterygoid muscle.r` | `BDF:female:human_20_female_muscular_system-right_inferior_lateral_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_inferior_lateral_pterygoid_ID` |
| A04.1.04.009 | A04.1.04.001 | medial pterygoid | `ZA:Medial pterygoid muscle.l`, `ZA:Medial pterygoid muscle.r` | `BDF:female:human_20_female_muscular_system-left_deep_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-left_superficial_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_deep_head_medial_pterygoid_ID`, `BDF:female:human_20_female_muscular_system-right_superficial_head_medial_pterygoid_ID` |

## Suprahyoid muscles

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A04.2.03.001 | A04.2.00.001 | suprahyoid muscles | `ZA:Anterior belly of digastric muscle.l`, `ZA:Posterior belly of digastric muscle.l`, `ZA:Intermediate tendon of digastric muscle.l`, `ZA:Anterior belly of digastric muscle.r`, `ZA:Posterior belly of digastric muscle.r`, `ZA:Intermediate tendon of digastric muscle.r` | `BDF:female:human_20_female_muscular_system-left_anterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-left_posterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-right_anterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-right_posterior_belly_of_digastric_muscle_ID`, `LOCAL:female:l_geniohyoid:241`, `LOCAL:female:l_stylohyoid:633`, `LOCAL:female:r_geniohyoid:254`, `LOCAL:female:r_stylohyoid:600`, `ZSPLIT:mylohyoid:left`, `ZSPLIT:mylohyoid:right` |
| A04.2.03.002 | A04.2.03.001 | digastric | `ZA:Anterior belly of digastric muscle.l`, `ZA:Posterior belly of digastric muscle.l`, `ZA:Intermediate tendon of digastric muscle.l`, `ZA:Anterior belly of digastric muscle.r`, `ZA:Posterior belly of digastric muscle.r`, `ZA:Intermediate tendon of digastric muscle.r` | `BDF:female:human_20_female_muscular_system-left_anterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-left_posterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-right_anterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-right_posterior_belly_of_digastric_muscle_ID` |
| A04.2.03.003 | A04.2.03.002 | anterior belly | `ZA:Anterior belly of digastric muscle.l`, `ZA:Anterior belly of digastric muscle.r` | `BDF:female:human_20_female_muscular_system-right_anterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-left_anterior_belly_of_digastric_muscle_ID` |
| A04.2.03.004 | A04.2.03.002 | posterior belly | `ZA:Posterior belly of digastric muscle.l`, `ZA:Posterior belly of digastric muscle.r` | `BDF:female:human_20_female_muscular_system-right_posterior_belly_of_digastric_muscle_ID`, `BDF:female:human_20_female_muscular_system-left_posterior_belly_of_digastric_muscle_ID` |
| A04.2.03.005 | A04.2.03.001 | stylohyoid | `ZA:Stylohyoid muscle.l`, `ZA:Stylohyoid muscle.r` | `LOCAL:female:l_stylohyoid:633`, `LOCAL:female:r_stylohyoid:600` |
| A04.2.03.006 | A04.2.03.001 | mylohyoid | `ZA:Mylohyoid muscle.l`, `ZA:Mylohyoid muscle.r` | `ZSPLIT:mylohyoid:left`, `ZSPLIT:mylohyoid:right` |
| A04.2.03.007 | A04.2.03.001 | geniohyoid | `ZA:Geniohyoid muscle.l`, `ZA:Geniohyoid muscle.r` | `LOCAL:female:l_geniohyoid:241`, `LOCAL:female:r_geniohyoid:254` |

## Tongue

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A05.1.04.001 | A05.1.00.001 | tongue | `TA98TONGUE:male:mucosa`, `TA98TONGUE:male:aponeurosis`, `TA98TONGUE:male:intrinsic:superior-longitudinal`, `TA98TONGUE:male:intrinsic:inferior-longitudinal-left`, `TA98TONGUE:male:intrinsic:inferior-longitudinal-right`, `TA98TONGUE:male:intrinsic:transverse-vertical-shared`, `TA98TONGUE:male:styloglossus:left`, `TA98TONGUE:male:styloglossus:right`, `ZA:Genioglossus muscle.l`, `ZA:Genioglossus muscle.r`, `ZA:Hyoglossus muscle.l`, `ZA:Hyoglossus muscle.r` | `LOCAL:female:tongue:1089` |
| A05.1.04.002 | A05.1.04.001 | body of tongue | — | — |
| A05.1.04.003 | A05.1.04.001 | root of tongue | — | — |
| A05.1.04.004 | A05.1.04.001 | dorsum of tongue | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.005 | A05.1.04.004 | anterior part | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.006 | A05.1.04.004 | posterior part | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.007 | A05.1.04.001 | inferior surface of tongue | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.008 | A05.1.04.007 | fimbriated fold | — | — |
| A05.1.04.009 | A05.1.04.001 | margin of tongue | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.010 | A05.1.04.001 | apex of tongue | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.011 | A05.1.04.001 | mucous membrane of tongue | `TA98TONGUE:male:mucosa` | — |
| A05.1.04.012 | A05.1.04.001 | frenulum of tongue | — | — |
| A05.1.04.013 | A05.1.04.001 | papillae of tongue | — | — |
| A05.1.04.014 | A05.1.04.013 | filiform papillae | — | — |
| A05.1.04.015 | A05.1.04.013 | fungiform papillae | — | — |
| A05.1.04.016 | A05.1.04.013 | vallate papillae | — | — |
| A05.1.04.017 | A05.1.04.013 | foliate papillae | — | — |
| A05.1.04.018 | A05.1.04.001 | midline groove of tongue | — | — |
| A05.1.04.019 | A05.1.04.001 | terminal sulcus of tongue | — | — |
| A05.1.04.020 | A05.1.04.001 | foramen caecum of tongue | — | — |
| A05.1.04.021 | A05.1.04.020 | thyroglossal duct | — | — |
| A05.1.04.024 | A05.1.04.001 | lingual septum | — | — |
| A05.1.04.025 | A05.1.04.001 | lingual aponeurosis | `TA98TONGUE:male:aponeurosis` | — |

## Muscles of tongue

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A04.1.05.001 | A04.1.00.001 | muscles of tongue | `ZA:Genioglossus muscle.l`, `ZA:Genioglossus muscle.r`, `ZA:Hyoglossus muscle.l`, `ZA:Hyoglossus muscle.r`, `TA98TONGUE:male:intrinsic:superior-longitudinal`, `TA98TONGUE:male:intrinsic:inferior-longitudinal-left`, `TA98TONGUE:male:intrinsic:inferior-longitudinal-right`, `TA98TONGUE:male:intrinsic:transverse-vertical-shared`, `TA98TONGUE:male:styloglossus:left`, `TA98TONGUE:male:styloglossus:right` | — |
| A05.1.04.101 | A04.1.05.001 | genioglossus | `ZA:Genioglossus muscle.l`, `ZA:Genioglossus muscle.r` | `ZSPLIT:genioglossus:left`, `ZSPLIT:genioglossus:right` |
| A05.1.04.102 | A04.1.05.001 | hyoglossus | `ZA:Hyoglossus muscle.l`, `ZA:Hyoglossus muscle.r` | `LOCAL:female:l_hyoglossus:242`, `LOCAL:female:r_hyoglossus:255` |
| A05.1.04.103 | A05.1.04.102 | chondroglossus | — | — |
| A05.1.04.104 | A05.1.04.102 | ceratoglossus | — | — |
| A05.1.04.105 | A04.1.05.001 | styloglossus | `TA98TONGUE:male:styloglossus:left`, `TA98TONGUE:male:styloglossus:right` | `LOCAL:female:l_styloglossus:243`, `LOCAL:female:r_styloglossus:256` |
| A05.1.04.106 | A04.1.05.001 | superior longitudinal muscle | `TA98TONGUE:male:intrinsic:superior-longitudinal` | — |
| A05.1.04.107 | A04.1.05.001 | inferior longitudinal muscle | `TA98TONGUE:male:intrinsic:inferior-longitudinal-left`, `TA98TONGUE:male:intrinsic:inferior-longitudinal-right` | — |
| A05.1.04.108 | A04.1.05.001 | transverse muscle | `TA98TONGUE:male:intrinsic:transverse-vertical-shared` | — |
| A05.1.04.109 | A04.1.05.001 | vertical muscle | `TA98TONGUE:male:intrinsic:transverse-vertical-shared` | — |

## Pharyngeal muscles

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A04.2.06.001 | A04.2.00.001 | pharyngeal muscles | `ZA:Inferior pharyngeal constrictor.l`, `ZA:Inferior pharyngeal constrictor.r`, `ZA:Middle pharyngeal constrictor.l`, `ZA:Middle pharyngeal constrictor.r`, `ZA:Palatopharyngeus muscle.l`, `ZA:Palatopharyngeus muscle.r`, `ZA:Stylopharyngeus muscle.l`, `ZA:Stylopharyngeus muscle.r`, `ZA:Superior pharyngeal constrictor.l`, `ZA:Superior pharyngeal constrictor.r` | — |

## Upper limb compartments

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A03.5.11.405 | A04.6.01.001 | interosseous metacarpal spaces | — | — |
| A04.6.01.001 | A04.6.00.001 | compartments | — | — |
| A04.6.01.002 | A04.6.01.001 | anterior compartment of arm | `ZA:Brachialis muscle.l:Flexion`, `ZA:Brachialis muscle.l:Tendon`, `ZA:Brachialis muscle.r:Flexion`, `ZA:Brachialis muscle.r:Tendon`, `ZA:Coracobrachialis muscle.l:Flexion`, `ZA:Coracobrachialis muscle.l:Tendon`, `ZA:Coracobrachialis muscle.r:Flexion`, `ZA:Coracobrachialis muscle.r:Tendon`, `ZA:Long head of biceps brachii.l:Biarticular`, `ZA:Long head of biceps brachii.l:Tendon`, `ZA:Long head of biceps brachii.r:Biarticular`, `ZA:Long head of biceps brachii.r:Tendon`, `ZA:Short head of biceps brachii.l:Biarticular`, `ZA:Short head of biceps brachii.l:Tendon`, `ZA:Short head of biceps brachii.r:Biarticular`, `ZA:Short head of biceps brachii.r:Tendon` | — |
| A04.6.01.003 | A04.6.01.001 | posterior compartment of arm | `ZA:Lateral head of triceps brachii.l:Extension`, `ZA:Lateral head of triceps brachii.l:Tendon`, `ZA:Lateral head of triceps brachii.r:Extension`, `ZA:Lateral head of triceps brachii.r:Tendon`, `ZA:Long head of triceps brachii.l:Extension`, `ZA:Long head of triceps brachii.l:Tendon`, `ZA:Long head of triceps brachii.r:Extension`, `ZA:Long head of triceps brachii.r:Tendon`, `ZA:Medial head of triceps brachii.l:Extension`, `ZA:Medial head of triceps brachii.l:Tendon`, `ZA:Medial head of triceps brachii.r:Extension`, `ZA:Medial head of triceps brachii.r:Tendon` | — |
| A04.6.01.004 | A04.6.01.001 | anterior compartment of forearm | `ZA:Deep head of pronator teres.l:Internal rotator`, `ZA:Deep head of pronator teres.l:Tendon`, `ZA:Deep head of pronator teres.r:Internal rotator`, `ZA:Deep head of pronator teres.r:Tendon`, `ZA:Flexor carpi radialis.l:Flexion hand/foot`, `ZA:Flexor carpi radialis.l:Tendon`, `ZA:Flexor carpi radialis.r:Flexion hand/foot`, `ZA:Flexor carpi radialis.r:Tendon`, `ZA:Flexor digitorum profundus.l:Flexion fingers`, `ZA:Flexor digitorum profundus.l:Tendon`, `ZA:Flexor digitorum profundus.r:Flexion fingers`, `ZA:Flexor digitorum profundus.r:Tendon`, `ZA:Flexor pollicis longus.l:Flexion fingers`, `ZA:Flexor pollicis longus.l:Tendon`, `ZA:Flexor pollicis longus.r:Flexion fingers`, `ZA:Flexor pollicis longus.r:Tendon`, `ZA:Humeral head of flexor carpi ulnaris.l:Flexion hand/foot`, `ZA:Humeral head of flexor carpi ulnaris.l:Tendon`, `ZA:Humeral head of flexor carpi ulnaris.r:Flexion hand/foot`, `ZA:Humeral head of flexor carpi ulnaris.r:Tendon`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Tendon`, `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Tendon`, `ZA:Palmaris longus muscle.l:Flexion hand/foot`, `ZA:Palmaris longus muscle.l:Tendon`, `ZA:Palmaris longus muscle.r:Flexion hand/foot`, `ZA:Palmaris longus muscle.r:Tendon`, `ZA:Pronator quadratus.l:Internal rotator`, `ZA:Pronator quadratus.l:Tendon`, `ZA:Pronator quadratus.r:Internal rotator`, `ZA:Pronator quadratus.r:Tendon`, `ZA:Radial head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.l:Tendon`, `ZA:Radial head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.r:Tendon`, `ZA:Superficial head of pronator teres.l:Internal rotator`, `ZA:Superficial head of pronator teres.l:Tendon`, `ZA:Superficial head of pronator teres.r:Internal rotator`, `ZA:Superficial head of pronator teres.r:Tendon`, `ZA:Ulnar head of flexor carpi ulnaris.l:Flexion hand/foot`, `ZA:Ulnar head of flexor carpi ulnaris.l:Tendon`, `ZA:Ulnar head of flexor carpi ulnaris.r:Flexion hand/foot`, `ZA:Ulnar head of flexor carpi ulnaris.r:Tendon` | — |
| A04.6.01.005 | A04.6.01.004 | superficial part | — | — |
| A04.6.01.006 | A04.6.01.004 | deep part | — | — |
| A04.6.01.007 | A04.6.01.001 | posterior compartment of forearm | `ZA:Abductor pollicis longus.l:Abductor`, `ZA:Abductor pollicis longus.l:Tendon`, `ZA:Abductor pollicis longus.r:Abductor`, `ZA:Abductor pollicis longus.r:Tendon`, `ZA:Anconeus muscle.l:Extension`, `ZA:Anconeus muscle.l:Tendon`, `ZA:Anconeus muscle.r:Extension`, `ZA:Anconeus muscle.r:Tendon`, `ZA:Brachioradialis muscle.l:Flexion`, `ZA:Brachioradialis muscle.l:Tendon`, `ZA:Brachioradialis muscle.r:Flexion`, `ZA:Brachioradialis muscle.r:Tendon`, `ZA:Extensor carpi radialis brevis.l:Extension hand/foot`, `ZA:Extensor carpi radialis brevis.l:Tendon`, `ZA:Extensor carpi radialis brevis.r:Extension hand/foot`, `ZA:Extensor carpi radialis brevis.r:Tendon`, `ZA:Extensor carpi radialis longus.l:Extension hand/foot`, `ZA:Extensor carpi radialis longus.l:Tendon`, `ZA:Extensor carpi radialis longus.r:Extension hand/foot`, `ZA:Extensor carpi radialis longus.r:Tendon`, `ZA:Extensor digiti minimi.l:Extensor extremities`, `ZA:Extensor digiti minimi.l:Tendon`, `ZA:Extensor digiti minimi.r:Extensor extremities`, `ZA:Extensor digiti minimi.r:Tendon`, `ZA:Extensor digitorum.l:Extensor extremities`, `ZA:Extensor digitorum.l:Tendon`, `ZA:Extensor digitorum.r:Extensor extremities`, `ZA:Extensor digitorum.r:Tendon`, `ZA:Extensor indicis.l:Extensor extremities`, `ZA:Extensor indicis.l:Tendon`, `ZA:Extensor indicis.r:Extensor extremities`, `ZA:Extensor indicis.r:Tendon`, `ZA:Extensor pollicis brevis.l:Extensor extremities`, `ZA:Extensor pollicis brevis.l:Tendon`, `ZA:Extensor pollicis brevis.r:Extensor extremities`, `ZA:Extensor pollicis brevis.r:Tendon`, `ZA:Extensor pollicis longus.l:Extensor extremities`, `ZA:Extensor pollicis longus.l:Tendon`, `ZA:Extensor pollicis longus.r:Extensor extremities`, `ZA:Extensor pollicis longus.r:Tendon`, `ZA:Humeral head of extensor carpi ulnaris.l:Extension hand/foot`, `ZA:Humeral head of extensor carpi ulnaris.l:Tendon`, `ZA:Humeral head of extensor carpi ulnaris.r:Extension hand/foot`, `ZA:Humeral head of extensor carpi ulnaris.r:Tendon`, `ZA:Supinator.l`, `ZA:Supinator.r`, `ZA:Ulnar head of extensor carpi ulnaris.l:Tendon`, `ZA:Ulnar head of extensor carpi ulnaris.l:Trapezius`, `ZA:Ulnar head of extensor carpi ulnaris.r:Tendon`, `ZA:Ulnar head of extensor carpi ulnaris.r:Trapezius` | — |
| A04.6.01.008 | A04.6.01.007 | lateral part | — | — |

## Lower limb compartments

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A03.6.10.705 | A04.7.01.001 | intermetatarsal spaces | — | — |
| A04.7.01.001 | A04.7.00.001 | compartments | — | — |
| A04.7.01.002 | A04.7.01.001 | anterior compartment of thigh | `ZA:Lateral patellar retinaculum.l`, `ZA:Lateral patellar retinaculum.r`, `ZA:Medial patellar retinaculum.l`, `ZA:Medial patellar retinaculum.r`, `ZA:Rectus femoris muscle.l:Biarticular`, `ZA:Rectus femoris muscle.l:Tendon`, `ZA:Rectus femoris muscle.r:Biarticular`, `ZA:Rectus femoris muscle.r:Tendon`, `ZA:Sartorius muscle.l:Adductor`, `ZA:Sartorius muscle.l:Tendon`, `ZA:Sartorius muscle.r:Adductor`, `ZA:Sartorius muscle.r:Tendon`, `ZA:Vastus intermedius muscle.l:Extension`, `ZA:Vastus intermedius muscle.l:Tendon`, `ZA:Vastus intermedius muscle.r:Extension`, `ZA:Vastus intermedius muscle.r:Tendon`, `ZA:Vastus lateralis muscle.l:Extension`, `ZA:Vastus lateralis muscle.l:Tendon`, `ZA:Vastus lateralis muscle.r:Extension`, `ZA:Vastus lateralis muscle.r:Tendon`, `ZA:Vastus medialis muscle.l:Extension`, `ZA:Vastus medialis muscle.l:Tendon`, `ZA:Vastus medialis muscle.r:Extension`, `ZA:Vastus medialis muscle.r:Tendon` | — |
| A04.7.01.003 | A04.7.01.001 | posterior compartment of thigh | `ZA:Gracilis muscle.l:Adductor`, `ZA:Gracilis muscle.l:Tendon`, `ZA:Long head of biceps femoris.l:Flexion`, `ZA:Long head of biceps femoris.l:Tendon`, `ZA:Long head of biceps femoris.r:Flexion`, `ZA:Long head of biceps femoris.r:Tendon`, `ZA:Semimembranosus muscle.l:Flexion`, `ZA:Semimembranosus muscle.l:Tendon`, `ZA:Semimembranosus muscle.r:Flexion`, `ZA:Semimembranosus muscle.r:Tendon`, `ZA:Semitendinosus muscle.l:Flexion`, `ZA:Semitendinosus muscle.l:Tendon`, `ZA:Semitendinosus muscle.r:Flexion`, `ZA:Semitendinosus muscle.r:Tendon`, `ZA:Short head of biceps femoris.l:Flexion`, `ZA:Short head of biceps femoris.l:Tendon`, `ZA:Short head of biceps femoris.r:Flexion`, `ZA:Short head of biceps femoris.r:Tendon` | — |
| A04.7.01.004 | A04.7.01.001 | medial compartment of thigh | `ZA:(Adductor minimus).l`, `ZA:(Adductor minimus).r`, `ZA:Adductor brevis.l`, `ZA:Adductor brevis.r`, `ZA:Adductor longus.l:Adductor`, `ZA:Adductor longus.l:Tendon`, `ZA:Adductor longus.r:Adductor`, `ZA:Adductor longus.r:Tendon`, `ZA:Adductor magnus.l:Adductor`, `ZA:Adductor magnus.l:Tendon`, `ZA:Adductor magnus.r:Adductor`, `ZA:Adductor magnus.r:Tendon`, `ZA:Gracilis muscle.r:Adductor`, `ZA:Gracilis muscle.r:Tendon`, `ZA:Obturator externus.r`, `ZA:Pectineus muscle.l:External rotation`, `ZA:Pectineus muscle.l:Tendon`, `ZA:Pectineus muscle.r:External rotation`, `ZA:Pectineus muscle.r:Tendon` | — |
| A04.7.01.005 | A04.7.01.001 | anterior compartment of leg | `ZA:Extensor digitorum longus.l:Extensor extremities`, `ZA:Extensor digitorum longus.l:Tendon`, `ZA:Extensor digitorum longus.r:Extensor extremities`, `ZA:Extensor digitorum longus.r:Tendon`, `ZA:Extensor hallucis longus.l:Extensor extremities`, `ZA:Extensor hallucis longus.l:Tendon`, `ZA:Extensor hallucis longus.r:Extensor extremities`, `ZA:Extensor hallucis longus.r:Tendon`, `ZA:Fibularis tertius muscle.l:Extension hand/foot`, `ZA:Fibularis tertius muscle.l:Tendon`, `ZA:Fibularis tertius muscle.r:Extension hand/foot`, `ZA:Fibularis tertius muscle.r:Tendon`, `ZA:Tendon of extensor digitorum longus.l`, `ZA:Tendon of extensor digitorum longus.r`, `ZA:Tibialis anterior muscle.l:Flexion hand/foot`, `ZA:Tibialis anterior muscle.l:Tendon`, `ZA:Tibialis anterior muscle.r:Flexion hand/foot`, `ZA:Tibialis anterior muscle.r:Tendon` | `LOCAL:female:l_tibialis_anterior:434`, `LOCAL:female:r_tibialis_anterior:399`, `LOCAL:female:l_extensor_hallucis_longus:429`, `LOCAL:female:r_extensor_hallucis_longus:394`, `LOCAL:female:l_extensor_digitorum_longus:425`, `LOCAL:female:r_extensor_digitorum_longus:390`, `LOCAL:female:l_peroneus_tertius:468`, `LOCAL:female:r_peroneus_tertius:467` |
| A04.7.01.006 | A04.7.01.001 | posterior compartment of leg | `ZA:Lateral head of gastrocnemius.l:Biarticular`, `ZA:Lateral head of gastrocnemius.l:Tendon`, `ZA:Lateral head of gastrocnemius.r:Biarticular`, `ZA:Lateral head of gastrocnemius.r:Tendon`, `ZA:Medial head of gastrocnemius.l:Biarticular`, `ZA:Medial head of gastrocnemius.l:Tendon`, `ZA:Medial head of gastrocnemius.r:Biarticular`, `ZA:Medial head of gastrocnemius.r:Tendon`, `ZA:Soleus muscle.l:Extension hand/foot`, `ZA:Soleus muscle.l:Tendon`, `ZA:Soleus muscle.r:Extension hand/foot`, `ZA:Soleus muscle.r:Tendon`, `ZA:Plantaris muscle.l:Biarticular`, `ZA:Plantaris muscle.l:Tendon`, `ZA:Plantaris muscle.r:Biarticular`, `ZA:Plantaris muscle.r:Tendon`, `ZA:Calcaneal tendon.l`, `ZA:Calcaneal tendon.r`, `ZA:Popliteus muscle.l:External rotation`, `ZA:Popliteus muscle.l:Tendon`, `ZA:Popliteus muscle.r:External rotation`, `ZA:Popliteus muscle.r:Tendon`, `ZA:Tibialis posterior muscle.l:Extension hand/foot`, `ZA:Tibialis posterior muscle.l:Tendon`, `ZA:Tibialis posterior muscle.r:Extension hand/foot`, `ZA:Tibialis posterior muscle.r:Tendon`, `ZA:Flexor digitorum longus.l:Flexion fingers`, `ZA:Flexor digitorum longus.l:Tendon`, `ZA:Flexor digitorum longus.r:Flexion fingers`, `ZA:Flexor digitorum longus.r:Tendon`, `ZA:Flexor hallucis longus.l:Flexion fingers`, `ZA:Flexor hallucis longus.l:Tendon`, `ZA:Flexor hallucis longus.r:Flexion fingers`, `ZA:Flexor hallucis longus.r:Tendon` | `LOCAL:female:l_gastrocnemius_lateral:459`, `LOCAL:female:r_gastrocnemius_lateral:455`, `LOCAL:female:l_gastrocnemius_medial:458`, `LOCAL:female:r_gastrocnemius_medial:454`, `LOCAL:female:l_plantaris:461`, `LOCAL:female:r_plantaris:457`, `LOCAL:female:l_soleus_muscle1:452`, `LOCAL:female:r_soleus_muscle:453`, `BDF:female:human_20_female_muscular_system-left_calcaneal_tendon_ID`, `BDF:female:human_20_female_muscular_system-right_calcaneal_tendon_ID`, `LOCAL:female:l_popliteus:448`, `LOCAL:female:r_popliteus:412`, `LOCAL:female:l_tibialis_posterior:433`, `LOCAL:female:r_tibialis_posterior:398`, `LOCAL:female:l_flexor_digitorum_longus:428`, `LOCAL:female:r_flexor_digitorum_longus:393`, `LOCAL:female:l_flexor_hallucis:427`, `LOCAL:female:r_flexor_hallucis:392` |
| A04.7.01.007 | A04.7.01.006 | superficial part | `ZA:Lateral head of gastrocnemius.l:Biarticular`, `ZA:Lateral head of gastrocnemius.l:Tendon`, `ZA:Lateral head of gastrocnemius.r:Biarticular`, `ZA:Lateral head of gastrocnemius.r:Tendon`, `ZA:Medial head of gastrocnemius.l:Biarticular`, `ZA:Medial head of gastrocnemius.l:Tendon`, `ZA:Medial head of gastrocnemius.r:Biarticular`, `ZA:Medial head of gastrocnemius.r:Tendon`, `ZA:Soleus muscle.l:Extension hand/foot`, `ZA:Soleus muscle.l:Tendon`, `ZA:Soleus muscle.r:Extension hand/foot`, `ZA:Soleus muscle.r:Tendon`, `ZA:Plantaris muscle.l:Biarticular`, `ZA:Plantaris muscle.l:Tendon`, `ZA:Plantaris muscle.r:Biarticular`, `ZA:Plantaris muscle.r:Tendon`, `ZA:Calcaneal tendon.l`, `ZA:Calcaneal tendon.r` | `LOCAL:female:l_gastrocnemius_lateral:459`, `LOCAL:female:r_gastrocnemius_lateral:455`, `LOCAL:female:l_gastrocnemius_medial:458`, `LOCAL:female:r_gastrocnemius_medial:454`, `LOCAL:female:l_plantaris:461`, `LOCAL:female:r_plantaris:457`, `LOCAL:female:l_soleus_muscle1:452`, `LOCAL:female:r_soleus_muscle:453`, `BDF:female:human_20_female_muscular_system-left_calcaneal_tendon_ID`, `BDF:female:human_20_female_muscular_system-right_calcaneal_tendon_ID` |
| A04.7.01.008 | A04.7.01.006 | deep part | `ZA:Popliteus muscle.l:External rotation`, `ZA:Popliteus muscle.l:Tendon`, `ZA:Popliteus muscle.r:External rotation`, `ZA:Popliteus muscle.r:Tendon`, `ZA:Tibialis posterior muscle.l:Extension hand/foot`, `ZA:Tibialis posterior muscle.l:Tendon`, `ZA:Tibialis posterior muscle.r:Extension hand/foot`, `ZA:Tibialis posterior muscle.r:Tendon`, `ZA:Flexor digitorum longus.l:Flexion fingers`, `ZA:Flexor digitorum longus.l:Tendon`, `ZA:Flexor digitorum longus.r:Flexion fingers`, `ZA:Flexor digitorum longus.r:Tendon`, `ZA:Flexor hallucis longus.l:Flexion fingers`, `ZA:Flexor hallucis longus.l:Tendon`, `ZA:Flexor hallucis longus.r:Flexion fingers`, `ZA:Flexor hallucis longus.r:Tendon` | `LOCAL:female:l_popliteus:448`, `LOCAL:female:r_popliteus:412`, `LOCAL:female:l_tibialis_posterior:433`, `LOCAL:female:r_tibialis_posterior:398`, `LOCAL:female:l_flexor_digitorum_longus:428`, `LOCAL:female:r_flexor_digitorum_longus:393`, `LOCAL:female:l_flexor_hallucis:427`, `LOCAL:female:r_flexor_hallucis:392` |
| A04.7.01.009 | A04.7.01.001 | lateral compartment of leg | `ZA:Fibularis brevis muscle.l:Extension hand/foot`, `ZA:Fibularis brevis muscle.l:Tendon`, `ZA:Fibularis brevis muscle.r:Extension hand/foot`, `ZA:Fibularis brevis muscle.r:Tendon`, `ZA:Fibularis longus muscle.l:External rotation`, `ZA:Fibularis longus muscle.l:Tendon`, `ZA:Fibularis longus muscle.r:External rotation`, `ZA:Fibularis longus muscle.r:Tendon` | `LOCAL:female:l_peroneus_longus:435`, `LOCAL:female:r_peroneus_longus:400`, `LOCAL:female:l_peroneus_brevis:426`, `LOCAL:female:r_peroneus_brevis:391` |

## Planned interfaces

Keep each side separate. Test the complete superficial masseter including its tendon and the complete inferior head of lateral pterygoid. Resolve localized folded triangles only. Keep the original orientation and volume sign, the source muscle–tendon seam and the existing handle of the superficial masseter under review. The inferior head should remain one closed genus-zero surface. Do not merge the two heads, conflate fascia with muscle or construct a blind cap on the open female parts. The other head, fascia, disc, mandible, zygomatic arch, sphenoid and neighbouring vessels, nerves and soft tissues are fixed. Treat these relations as adjacent-unjoined until confirmed. No new opposing face may be intersected.

For the mandible, preserve both canals, all socket mouths, root walls, tooth relationships, cartilage and joint position. Assess paired genial tubercles against the superior genioglossus and inferior geniohyoid origins. Keep the floor of the mouth, sublingual tissues, adjacent digastric and mylohyoid attachments fixed. The [lateral pterygoid insertion](https://pmc.ncbi.nlm.nih.gov/articles/PMC11676357/) may extend onto the medial neck. Restrict fovea identification to the anterior concavity with insertion evidence. Do not infer an attachment from a bounding box.

Compartment groups refer to existing muscles and associated tendons. Do not create enclosing fascia. For [forearm groupings](https://www.ncbi.nlm.nih.gov/books/NBK536975/) use the [two-level anterior convention](https://pmc.ncbi.nlm.nih.gov/articles/PMC6704193/) and the [lateral group](https://www.ncbi.nlm.nih.gov/books/NBK539784/) within the posterior group.

The paired superior and smaller inferior tubercles follow a documented [genial tubercle pattern](https://pmc.ncbi.nlm.nih.gov/articles/PMC6682497/). The male relief will share the original posterior symphyseal rim, with distinct high points above the geniohyoid origins. The female geniohyoid, genioglossus and mylohyoid surfaces already cross this region. A male relief transfer is excluded.

The topology audit traced one tiny triangular loop in each deep and superficial male masseter tendon near the zygomatic origin. Check for intervening structures and an actual through-route before removing any folded bridge. Preserve the exterior perimeter and fixed muscle–tendon seam. Require one genus-zero surface per head after any bridge removal. Test the complete belly plus tendon in every case. Female masseters have no corresponding handle.

## Female muscular bank

Audit independent surfaces in the female muscle bank. Treat splenius capitis and cervicis separately on each side and preserve both insertions. Remove only zero-area faces with intact remaining vertex links or replace local folds within their original perimeter. Keep belly, tendon, fascia and adjacent skeleton separate. No new positive-volume tissue, joins, changes of position or reconstructed attachments are planned. Require one closed genus-zero component per repaired source and unchanged UVs. Test local contacts against nearby anatomical surfaces. Sources without a passing repair retain their original geometry.

| TA98 | Parent | Term | Male sources | Female sources |
|---|---|---|---|---|
| A04.1.03.021 | A04.1.03.001 | auricularis superior | — | `LOCAL:female:auricularis_superior:587`, `LOCAL:female:l_auricularis_superior:620` |
| A04.3.02.102 | A04.3.02.101 | splenius | `ZA:Splenius capitis muscle.l:Abductor`, `ZA:Splenius capitis muscle.l:Tendon`, `ZA:Splenius capitis muscle.r:Abductor`, `ZA:Splenius capitis muscle.r:Tendon`, `ZA:Splenius colli muscle.l`, `ZA:Splenius colli muscle.r` | `LOCAL:female:l_splenius_capitis:301`, `LOCAL:female:l_splenius_cervicis:289`, `LOCAL:female:r_splenius_capitis:281`, `LOCAL:female:r_splenius_cervicis:270` |
| A04.3.02.103 | A04.3.02.101 | splenius capitis | ZA:Splenius capitis muscle.l:Abductor, ZA:Splenius capitis muscle.l:Tendon, ZA:Splenius capitis muscle.r:Abductor, ZA:Splenius capitis muscle.r:Tendon | LOCAL:female:l_splenius_capitis:301, LOCAL:female:r_splenius_capitis:281 |
| A04.3.02.104 | A04.3.02.101 | splenius cervicis | ZA:Splenius colli muscle.l, ZA:Splenius colli muscle.r | LOCAL:female:l_splenius_cervicis:289, LOCAL:female:r_splenius_cervicis:270 |
| A04.6.02.016 | A04.6.02.013 | bicipital aponeurosis | `O3M:Bicipital aponeurosis.l`, `O3M:Bicipital aponeurosis.r` | `LOCAL:female:l_bicipital_aponeurosis:501`, `LOCAL:female:r_bicipital_aponeurosis:471` |
| A04.7.02.038 | A04.7.02.001 | extensor digitorum longus | `ZA:Extensor digitorum longus.l:Extensor extremities`, `ZA:Extensor digitorum longus.l:Tendon`, `ZA:Extensor digitorum longus.r:Extensor extremities`, `ZA:Extensor digitorum longus.r:Tendon`, `ZA:Tendon of extensor digitorum longus.l`, `ZA:Tendon of extensor digitorum longus.r` | `LOCAL:female:l_extensor_digitorum_longus:425`, `LOCAL:female:r_extensor_digitorum_longus:390` |
| A04.2.02.005 | A04.2.02.001 | rectus capitis posterior minor | `ZA:Rectus posterior minor capitis muscle.l`, `ZA:Rectus posterior minor capitis muscle.r` | `LOCAL:female:l_rectus_capitis_posterior_minor:246`, `LOCAL:female:r_rectus_capitis_posterior_minor:259` |
| A04.3.02.014 | A04.3.02.010 | longissimus capitis | `ZA:Longissimus capitis muscle.l`, `ZA:Longissimus capitis muscle.r` | `LOCAL:female:l_longissimus_capitis:295`, `LOCAL:female:r_longissimus_capitis:276` |
| A04.1.03.019 | A04.1.03.001 | depressor supercilii | — | `LOCAL:female:l_depressor_supercilii:625`, `LOCAL:female:r_depressor_supercilii:592` |

## Installed surfaces

The male mandible received a local subdivision on the lingual side of the chin. Ten original faces became 692 triangles. The posterior relief follows the paired origins using the local jaw frame. Columns of the two heights are checked by sagittal rays. The repaired surface remains a single closed genus-six mandible. The paired spines are reconstructed. Small clearances and existing intersections with nearby soft tissue preclude a claim of exact muscle attachment. Existing female soft-tissue intersections would make the same reconstruction unreliable.

| Assembly | Faces per side after repair | Changes |
|---|---:|---|
| Male superficial masseter | 1,396 | Removed a folded three-face fan and a pinched tendon bridge on each side |
| Male deep masseter | 986 | Removed a small tendon bridge on each side |
| Male inferior head of lateral pterygoid | 324 | Replaced a folded fan on each side |
| Female splenius capitis | 324 | One position corrected per side by 0.25 mm |
| Female splenius cervicis | 458 | Two triangles retriangulated per side |
| Female longissimus capitis | 1,076 | One position corrected per side by 0.12 mm |
| Female rectus capitis posterior minor | 44 | Left side only, one position corrected by 0.48 mm |
| Female depressor supercilii | 96 | Two triangles retriangulated per side |
| Female bicipital aponeurosis | 260 | Two collapsed faces removed per side |
| Female auricularis superior | 62 left, 64 right | Six and four collapsed faces removed respectively |

The six male and thirteen female repaired muscle and tendon surfaces each have one connected component, genus zero, positive volume, matched normals at used coincident positions and no detected self-intersections. For each side of the male masseter the full material assembly includes its tendon. Neither triangular tendon loop contained a crossing neighbour. The female masseters already have genus zero. The female lateral pterygoid source is an open partition. Its lower head did not match the condylar insertion, so its anatomy was not used to set a female fovea.

The evidence includes exact-coordinate topology, CGAL self-intersections, changed-face comparisons with adjacent anatomy, unpacked bank replay, opposing views and local sections. The jaw was also checked in the browser. Local comparisons found no newly intersected opposing face in the selected repairs. Residual contacts include the zygomatic interface, platysma, vascular structures, gum, floor of the mouth and spinal muscles. Full containment and clinical fit have not been demonstrated. The first single-vertex extensor digitorum longus trials crossed neighbouring tissue. The accepted repair below subdivides both opposed slips and checks the packed result.

The forearm hierarchy now distinguishes the two anterior groups and the lateral part of the posterior group. Thigh selections include gracilis and obturator externus on both medial sides. Retinacula are excluded from muscle groups. The female auditory selection includes tensor tympani only. The female tongue group lacks intrinsic fibres. Direct coverage for chapter A04 is 466 male and 435 female entries. No group count implies a newly created tissue.

## Reproduction

The [edits](geometry/ta98-skull-repairs.json) bind source bank hashes and original indices. The [verifier](geometry/verify_ta98_skull.py) checks the installed assemblies. The local preview and female system packages use identical corrected arrays with different offsets. Hashes below refer to uncompressed banks.

| Model | System | Original SHA-256 | Installed SHA-256 |
|---|---|---|---|
| male | skeletal | `4666018733e463a0f62196ad7e0ca16bd06117a46fab96ccef06ff9665794629` | `ffdcbc60888a5fb223bcd8ce0e0e4774025a7e2d9acbbc3ca24a8b34f9c012ce` |
| female | connective | `f6fa0742cb93be438756bd6a1ee408bd29e62dbcb4e41f54284548ba45c00e53` | `868ab4f904a38f5c120b749ca3f57e68bdbb85cb9f1266e70eccf0239418c6ed` |
| male | arterial | `7a185eaf43724643dd8b877a6f79802afcb707c44918631ed7f753a80fcada05` | `1620c830aaa69489118f54fe6b9402b9adfcf89df930ee533117afae2203f3e2` |
| male | fascia | `157a9416eaec2d5f4d0d1893ea6028f5339ca2dd44e31fbf19c0caa20bc5d178` | `3940b718e4f306f75b504b51e5a37c1b9734b3f8fa4fe6f22d8314076d58101a` |
| male | muscular | `7c1dbaa4222cd518914d5a0371ab3f7ded211036f692f0a7e5e611f31dab14e6` | `061f378da3e437ae509adede5fcc7bc57c9f7c698744d0024a436e2a3514fc64` |
| male | muscular | `6a9760de17f6b32c106a54412aa2a68300ac46f5e512b56c3c940b7b42cfc028` | `7d2dc7f5a57e8e53b9d87ddf222f11ea40e25839174db727adfdce5f2bab600a` |
| male | muscular | `25852a8def9465bc2f18e7d6c33c6efa5de87b12b8eacfa7637119a31228139d` | `589a18c6754e861b6c1808d6155abea85c95fe975ba226caa15d066836fbff74` |
| male | muscular | `2cabf0c4aa6660c3cc3a52ede43da475b99680dbc6aa75dfc45c1ef409c5a16d` | `f5a47c15d5bdc4a18ea16671da968490fa33d1f6d79b46bacba84e21a288e2c4` |
| male | muscular | `cd1eb4d6ea8475d1a5e3662096870a6f27904f3b5ec4321e3d7fa4a5ec42ac3d` | `3df92fe1d4ba98e36eb90bd14c7fede41a8f8c0da255e47884d03d935d0911ca` |
| male | muscular | `d59def0305f37f3571641fadb1b6905df3e4745b478e8042d8123ec0bc0ba146` | `6beb2ff8179c4b0e6308039c69e970bbd4dfd296e92f1bafffd19f6abf00798d` |
| male | muscular | `d0bfe5a2cc29ff4ca4f37d0ad4aeab4896e2e02bddf63bdddcc94ba7ee94ef00` | `50f66d3d0d3e91034a50f6b970799d1810c83df7bf41c10ce337bee4720cac24` |
| male | muscular | `47776ef493431e2aa6c49366c28c39f72c664f4fd11f405bb1e748d3e9882ed9` | `2943828d8fb054059cd81ce7969e10a53fbbf979f6aaa133faa126fbfc10b76f` |
| male | muscular | `955a5b61a4656cc98ed842086b7826e98374cb755d5f1239f3c9c72cb22c5a73` | `4cf3990d3d8a9f9478eb4ab7da3f696c5b40f5dd15c91663a25504dd49cbf9e9` |
| male | muscular | `95f650754f9001e5e6ba7b8efb5978e70eed992060ed988fc4d0451b0d8de072` | `482e34d03477b5e785ec43fd61b84fa9e10d48b1feda7a7f151573654896649d` |
| male | skeletal | `bac99589e18e061cb0e386aac7c9c0234d84045859dfe061205e09ac5ccb6207` | `291de9070f736dcbe138263325f3a7769114314bdd120d097e32ffd746fdcb1d` |
| male | skeletal | `cdae0ef2a344bdc93891a548d5087e7e4017cc6e71f5d42b617a4cf9294e7671` | `d6620dda86370f5b1a1fe7683f08c3cd6c1abfd5c2483f6257e9dca406ea6265` |
| male | muscular | `f8cbb9d2a0abeeba83d580a2eb467ca84b5a40ba6387b1d1d3e7e5bf810030a1` | `6423e14f765f3f108e38204e44c96d0f5290ddcd701a780faf3bb9ac194905f4` |
| female | muscular | `6b59ddcfd39d2b8370cb4531ba98ac662c275d5a951d34e8662a9d50cb904fc7` | `658b36e4b8b03788d7f39cd6896bf71da552d9523543bffd13bba77ccc572218` |
| female | muscular | `64ae531289806835735b9302ecc318537ec3cfd5bd38828cb5eaed703d01e1df` | `35bed82f85908aea2359f3340b992d5c363ddc2264a12f82a878208bd19d8dfd` |
| female | skeletal | `816f265f590a605498007113e320ff3f8660775cebd2b241cda1eb7bb8f427d3` | `ca9709e127aaee5dbd6cd3f21e41b305d10c1bbc9ded05f13d2b920377135b05` |
| female | skeletal | `aa606e87830c5382e941fc9ae9aaa6b34cd778fbd4b085fee03f215fe75d0b7a` | `d291a16f317aad9d600d0a1e96b1c6f2ebe9432d528fceff2318b59f9e70e39d` |

```sh
python3 -m geometry_tools.runtime --seconds 45 -- node server/ta98-skull-repairs.mjs
python3 -m geometry_tools.runtime --seconds 115 -- .local-models/geometry-tools-env/bin/python geometry/verify_ta98_skull.py
python3 -m geometry_tools.runtime --seconds 40 -- node --test server/pages-models.test.mjs
```

## Distal extensor follow-up

The A04.7.02.038 row above inventories the complete extensor digitorum longus and its native sources. The muscle and distal tendon slips form one continuous surface per female side. The male sources retain their original separate muscle and tendon material regions. Preserve the tibial and fibular origins, tendon courses, branches and distal insertions. Do not close the open male attachment interfaces. The opposed surfaces of adjacent slips must remain separate without a bridge across them. Do not move the common sheath, superficial fibular nerve, lymphatics, vessels or retinacula. Check the changed area against all active neighbouring surfaces in the model frame, including these pre-existing contacts, and reject new crossings. Require one closed genus-zero female mesh per side and exact coordinate and normal agreement at all material and UV copies. For any male repair preserve the original boundary edges, components and Euler characteristic. Review longitudinal and transverse sections before installation.

### Male tendon interface

A04.7.02.038 has no separate TA98 descendants. Its six sources are listed above. Per side the two muscle materials have one 24-edge distal rim. The separate tendon record has four slips, each with one 12-edge proximal and one 12-edge distal rim. The upper ends overlap one another and intersect the distal muscle rim. Treat their shared tissue as one outer surface from the existing junction through the four branches. Keep four unchanged distal interfaces and their original courses. Preserve the unaffected muscle faces. Construction caps must be removed from the final assembly. Require common coordinates and normals, one component without handles, no new intersections with opposing anatomy, no self-intersections and reviewed sections at the branches.


### Installed extensor surfaces

| Side | Source problem | Installed result | Nearby surfaces tested |
|---|---|---|---|
| Female left | 10 self-intersections | 830 triangles, maximum local displacement 0.295 mm rounded up | 19 |
| Female right | 10 self-intersections | 830 triangles, maximum local displacement 0.266 mm rounded up | 19 |
| Male left and right | 7 proximal crossings, two unintended handles, 347 crossings between slips and 27 across the ankle junction per side | 8,374 triangles per three-material assembly, four open distal rims | 4 near each proximal repair and 26 at each distal junction |

Both female surfaces are closed, connected and genus zero. Serial cuts through the two slips show separate contours. Each new triangle retains a parent face for contact testing. No new pair of parent face and neighbouring triangle appeared after packing. Existing contacts include dorsal fascia, cutaneous nerves, the common sheath and lymphatics. The surrounding tissues remain fixed.

The male proximal repairs replace two tangled patches on each side. At the ankle the exterior of the overlapping tendon slips was extracted, the temporary construction caps discarded and the junction joined to the original 24-edge rim. The model preserves the four original 12-edge distal loops. The reconstructed junction is an interpretation of the available tissue envelope. Serial oblique sections show one stem dividing into four slips. Each assembled side has one connected component, Euler characteristic −2 and zero detected self-intersections. The reworked areas intersect no additional opposing triangles. This comparison does not establish clearance from tissues already in contact.

### Muscle selections

The compartment parents use four upper-limb and six lower-limb groups with no duplicate members. Interosseous spaces have no dedicated surface. Twenty-seven general terms on each model use named examples of muscle shape, parts, number of heads, action, fascia or a pulley. The female package also has separate rectus abdominis tendinous intersections. The [muscle architecture reference](https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems) describes the distinction between external form and fascicle arrangement. These selections demonstrate existing examples without claiming fibre geometry. A04.7.02.038 and its TA98-prefixed link resolve the complete bilateral assembly independently of the general extensor example.

## Neck, back and orbital muscle interface plan

The table shows direct source membership before repair. Each muscle is a leaf unless its children are listed in the table. A dash means missing direct representation. No other descendants occur in the authority.

| Term | Parent | Name | Male sources | Female sources |
|---|---|---|---|---|
| A04.2.04.007 | A04.2.04.001 | thyrohyoid | `ZA:Thyrohyoid muscle.l`, `ZA:Thyrohyoid muscle.r` | `LOCAL:female:l_thyrohyoid:617`, `LOCAL:female:r_thyrohyoid:584` |
| A04.3.01.011 | A04.3.00.001 | serratus posterior superior | `ZA:Serratus posterior superior muscle.l:External rotation`, `ZA:Serratus posterior superior muscle.l:Tendon`, `ZA:Serratus posterior superior muscle.r:External rotation`, `ZA:Serratus posterior superior muscle.r:Tendon` | `ZSPLIT:serratus_posterior_superior:left`, `ZSPLIT:serratus_posterior_superior:right` |
| A04.3.01.006 | A04.3.00.001 | latissimus dorsi | `O3M:Latissimus dorsi.l`, `O3M:Latissimus dorsi.r`, `ZA:Latissimus dorsi muscle.l:Adductor`, `ZA:Latissimus dorsi muscle.l:Tendon`, `ZA:Latissimus dorsi muscle.r:Adductor`, `ZA:Latissimus dorsi muscle.r:Tendon` | `LOCAL:female:l_latissimus_dorsi:216`, `LOCAL:female:r_latissimus_dorsi:212` |
| A04.6.02.029 | A04.6.02.001 | palmaris longus | `ZA:Palmaris longus muscle.l:Flexion hand/foot`, `ZA:Palmaris longus muscle.l:Tendon`, `ZA:Palmaris longus muscle.r:Flexion hand/foot`, `ZA:Palmaris longus muscle.r:Tendon` | `LOCAL:female:l_palmaris_longus:563`, `LOCAL:female:r_palmaris_longus:545` |
| A04.0.00.049 | A04.0.00.000 | muscular trochlea | — | — |
| A15.2.07.016 | A04.1.01.001 | superior oblique | `ZA:Superior oblique muscle.l`, `ZA:Superior oblique muscle.r` | `LOCAL:female:l_superior_oblique:611`, `LOCAL:female:r_superior_oblique:578` |
| A15.2.07.017 | A15.2.07.016 | trochlea | `ZA:Trochlea of superior oblique muscle.l`, `ZA:Trochlea of superior oblique muscle.r` | — |
| A15.2.07.018 | A15.2.07.016 | tendinous sheath of superior oblique | — | — |

The two unassigned orbital trochlea sources are LOCAL:female:l_trochlea:615 and LOCAL:female:r_trochlea:582. They show the pulley region only. Preserve the superior oblique course and the orbital wall. A sheath and a traversable tunnel require independent evidence. Remove only collapsed source faces and match normals at coincident UV vertices. Preserve the closed single component per side. For thyrohyoid keep the thyroid cartilage and hyoid attachment surfaces fixed. For serratus posterior superior keep the paired origin boundary uncapped and the rib insertions in place. Check closed genus-zero topology on the joined source. Preserve sternum, vertebrae, intercostals, fascia, vessels and nerves. For latissimus and palmaris inspect every material and donor piece before considering edits. Do not join overlapping sources or cap unknown ends. Exclude any trial introducing additional crossings.

## Inferior pharyngeal constrictor interface plan

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A05.3.01.111 | A05.3.01.001 | inferior constrictor | `ZA:Inferior pharyngeal constrictor.l`, `ZA:Inferior pharyngeal constrictor.r` | `BDF:female:human_20_female_muscular_system-left_inferior_pharyngeal_constrictor_ID`, `BDF:female:human_20_female_muscular_system-right_inferior_pharyngeal_constrictor_ID` |
| A05.3.01.112 | A05.3.01.111 | thyropharyngeal part | — | — |
| A05.3.01.113 | A05.3.01.111 | cricopharyngeal part | — | `BDF:female:human_20_female_muscular_system-left_lower_part_of_cricopharyngeus_ID`, `BDF:female:human_20_female_muscular_system-right_lower_part_of_cricopharyngeus_ID` (lower part only) |

Both descendants are muscle regions. Neither supplies the lumen wall. Preserve the paired male muscles as separate closed surfaces. Correct only the two small folds near the thyroid cartilage. Keep the pharyngeal raphe, cricoid, thyroid, pharynx, oesophagus, opposing constrictors, vessels and nerves in place. Reject any new crossing. Do not infer a subdivision from the defect or close the open female sources.

## Installed neck, back and orbital changes

| Source | Before | Delivered geometry |
|---|---|---|
| Male thyrohyoid | Three intersecting pairs per side | One 0.04 mm adjustment per side, 700 triangles each |
| Male inferior constrictor | Six intersecting pairs per side | One mirrored 0.13 mm adjustment per side, 3,696 triangles each |
| Female serratus posterior superior | Five intersecting pairs per side | One 0.12 mm adjustment per side, 572 triangles together. The two 12-edge midline rims share positions and normals. |
| Female orbital trochleae | Two collapsed triangles per side | Only the collapsed faces were removed. Each pulley retains 188 triangles. |

Each closed assembly above has one component, genus zero, consistent winding and no self-intersections. Local sections and exterior views were inspected. For every moved muscle vertex the [verifier](geometry/verify_ta98_skull.py) compares each incident triangle against nearby tissue before and after packing. No new source-face crossing was detected. Existing contact elsewhere is outside this test.

The left and right female orbital pulleys meet the respective superior oblique surfaces near their anterior bends. The [orbital course](https://pmc.ncbi.nlm.nih.gov/articles/PMC3335518/) supports A15.2.07.017 and the muscular trochlea example A04.0.00.049. The geometry does not establish a traversable passage. Both models also use the forearm extensor digitorum, rectus femoris and deltoid for examples of [pennate arrangements](https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems). The [rectus femoris](https://pubmed.ncbi.nlm.nih.gov/7573663/) has regional variation. The examples show the whole source muscles. Additional selections use the [rotatores](https://www.kenhub.com/en/library/anatomy/rotatores-muscles), fascia lata and an external sphincter. The latter uses the male external anal sphincter and the [female external urethral sphincter](https://www.ncbi.nlm.nih.gov/sites/books/NBK482438/) because the female source lacks an assigned external anal sphincter.

The following pass addresses the previously deferred female inferior constrictors, latissimus dorsi and palmaris longus.

### Female muscle reconstruction plan

The tables above inventory A04.3.01.006 and A04.6.02.029, both leaves in the installed TA98 hierarchy, and A05.3.01.111 with its two descendants. Retain separate left and right tissue ownership. Require one connected outward surface with no handle per reconstructed side. Preserve original texture seams, avoid duplicated faces, and compare opposing triangles before and after decoding the installed precision.

* Palmaris longus runs from the medial epicondyle toward the flexor retinaculum and palmar aponeurosis. Preserve the proximal belly and continuous tendon. Reconstruct the broken distal tendon flank where three detached strips meet a six-edge hole. Keep the median nerve, wrist flexors, vessels, retinaculum and aponeurosis fixed.
* Latissimus dorsi spans the lower thoracic and lumbar back and iliac origin to the humeral insertion. Preserve the sheet, costal slips and axillary turn. Repair each of five holes using its own oriented boundary. Inspect the detached strips against these rims. Preserve the adjacent vertebrae, humerus, ribs, iliac crest, fascia, bursae, vessels, nerves, serratus, teres and other muscles.
* Inferior constrictor has opposed surfaces from its laryngeal attachments to the posterior midline. Retain the pharyngeal side, fit the outer surface and tapered edges within the available envelope and keep both sides of the lumen open. Respect the existing separately assigned lower cricopharyngeus, thyroid, cartilage, middle constrictor, pharynx, oesophagus, vessels and nerves. Keep the two TA98 regions undivided unless the boundary can be established.

**Distal ownership clarification before reconstruction.** Inspection showed that the broken six-edge flank lies in a broad distal fan extending to y = 778 mm, beyond the actual tendon. A second, dedicated palmar aponeurosis occupies y = 775–850 mm on each side. Preserve that fascia as the only owner of the palmar fan. Retain the continuous tendon up to its flare at the retinaculum and fit its terminal margin to the proximal aponeurosis. Verify both tissues together. See [palmaris longus attachments](https://www.kenhub.com/en/library/anatomy/palmaris-longus-muscle), [latissimus course](https://www.kenhub.com/en/library/anatomy/latissimus-dorsi-muscle) and [pharynx anatomy](https://www.ncbi.nlm.nih.gov/sites/books/NBK544271/).

**Back interface revision.** The disconnected strips matched by texture coordinates still produced 226 left and 556 right intersections with previously unaffected opposing faces. Reject these placements. Use the continuous deep contour of each individual muscle, retaining its own humeral, iliac and vertebral limits. Fit the superficial envelope using the span to the original opposing faces and the surrounding constraints. Check both reconstructed muscles against each other at the midline. Inspect reconstructed thickness in section. Record lost detail and local thinning explicitly.

### Male forearm and pectoral repair plan

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A04.6.02.033 | A04.6.02.001 | flexor digitorum superficialis | `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Tendon`, `ZA:Radial head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.r:Tendon`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Tendon`, `ZA:Radial head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.l:Tendon` | `LOCAL:female:l_flexor_digitorum_superficialis:562`, `LOCAL:female:r_flexor_digitorum_superficialis:544` |
| A04.6.02.034 | A04.6.02.033 | humero-ulnar head | `O3M:Flexor digitorum superficialis humero-ulnar head.l`, `O3M:Flexor digitorum superficialis humero-ulnar head.r`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.l:Tendon`, `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Humero-ulnar head of flexor digitorum superficialis.r:Tendon` | — |
| A04.6.02.035 | A04.6.02.033 | radial head | `O3M:Flexor digitorum superficialis radial head.l`, `O3M:Flexor digitorum superficialis radial head.r`, `ZA:Radial head of flexor digitorum superficialis.l:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.l:Tendon`, `ZA:Radial head of flexor digitorum superficialis.r:Flexion fingers`, `ZA:Radial head of flexor digitorum superficialis.r:Tendon` | — |
| A04.4.01.002 | A04.4.00.001 | pectoralis major | `O3M:Pectoralis major.l`, `O3M:Pectoralis major.r` | `LOCAL:female:l_pectoralis_major:203`, `LOCAL:female:r_pectoralis_major:204` |
| A04.4.01.003 | A04.4.01.002 | clavicular head | `ZA:Clavicular head of pectoralis major muscle.l:Adductor`, `ZA:Clavicular head of pectoralis major muscle.l:Tendon`, `ZA:Clavicular head of pectoralis major muscle.r:Adductor`, `ZA:Clavicular head of pectoralis major muscle.r:Tendon` | — |
| A04.4.01.004 | A04.4.01.002 | sternocostal head | `ZA:Sternocostal head of pectoralis major muscle.l:Adductor`, `ZA:Sternocostal head of pectoralis major muscle.l:Tendon`, `ZA:Sternocostal head of pectoralis major muscle.r:Adductor`, `ZA:Sternocostal head of pectoralis major muscle.r:Tendon` | — |
| A04.4.01.005 | A04.4.01.002 | abdominal part | `O3M:Abdominal head of pectoralis major muscle.l`, `O3M:Abdominal head of pectoralis major muscle.r`, `ZA:(Abdominal part of pectoralis major muscle).l:Adductor`, `ZA:(Abdominal part of pectoralis major muscle).l:Tendon`, `ZA:(Abdominal part of pectoralis major muscle).r:Adductor`, `ZA:(Abdominal part of pectoralis major muscle).r:Tendon` | — |

Both sets of descendants are muscle regions. Use only the four folded O3M head surfaces. Keep the separate whole-muscle sources, tendon slips, insertions, pectoral fascia, ribs, elbow, nerve, vessel and adjacent flexor surfaces fixed. Test each affected face and its neighbours on the decoded geometry. The female whole-muscle sources have no separately identified heads. Do not cut them at arbitrary planes.


### First reconstruction and limits

All ten installed meshes are single, closed, consistently oriented genus-zero components. The verifier welds only identical positions for topology, checks seam normals and tests for self-intersections. Exterior views and transverse sections were reviewed. Measurements describe these meshes only.

| Muscle | Initial defect per side, left / right | Installed triangles, left / right | Neighbour meshes checked, left / right |
|---|---|---|---|
| Male humero-ulnar head | 4 / 4 self-intersections | 3,674 / 3,674 | 4 / 7 |
| Male abdominal part of pectoralis major | 4 / 4 self-intersections | 698 / 698 | 7 / 7 |
| Female inferior constrictor | 102 / 204 open edges and 80 / 39 self-intersections | 5,016 / 5,104 | 102 / 98 |
| Female latissimus dorsi | 214 / 214 open edges and 12 / 5 self-intersections | 17,604 / 17,548 | 1,120 / 1,169 |
| Female palmaris longus | 20 / 20 open edges and 5 / 5 self-intersections | 252 / 228 | 310 / 312 |

The forearm edits move one welded vertex by 0.12 mm on each side. The chest edits split the two folded triangles along their shared diagonal and displace the new midpoint by 0.69 mm. A direct diagonal flip would have crossed an additional left neighbour. Neither edit changes the other head surfaces.

The female constrictors follow the intact pharyngeal surfaces up to the posterior midline. The old sides intersected in 237 triangle pairs. The reconstructed sides clear one another. The superior edges taper earlier where the original sheets crossed. Their height, the raphe interface and the boundary between the two TA98 parts remain provisional. The separate lower cricopharyngeus is unchanged. These muscles alone cannot establish lumen continuity.

The back uses the connected deep surface with an outer surface fitted to the surviving sheet and available tissue space. The two sides remain separate. Sections show local thinning and uneven relief, particularly near the lumbar region. The lateral fold and attachment margins remain estimates. The initial volumes of 123.49 and 125.18 mL should not be used as physiological estimates. Palmaris longus retains the belly and tendon up to the wrist. Its distal fan now belongs to the existing palmar aponeurosis. The estimated tendon ends differ by about 6.5 mm in height. They do not establish a separate insertion footprint.

For a full reconstruction the contact test compares the set of intersected triangles on each opposing tissue against the original bank, using the installed coordinates. No previously clear opposing triangle became intersected. Contacts within already intersected triangles can change. Suppressed sources, reference geometry and duplicate surface overlays are excluded. The [replacement files](geometry/ta98-muscles) contain packed positions, normals, triangle indices and optional texture coordinates. Replay verifies the source and replacement hashes and restores the same installed banks.

Both models use the [posterior crico-arytenoids](https://www.ncbi.nlm.nih.gov/sites/books/NBK513252/) for A04.0.00.029 and [fibularis longus and brevis](https://www.ncbi.nlm.nih.gov/books/NBK539705/table/article-32230.table1/) for A04.0.00.030. These examples illustrate glottic dilation and the muscular contents of the lateral leg compartment. They add no new tissue or fascial walls.

### Attachment, thickness and back muscle review

The preceding inventory for A05.3.01.111, A04.3.01.006 and A04.6.02.029 still applies. These are continuous tissues, with no new regional cuts, openings or microscopic compartments. Additional TA98 families reviewed before editing follow.

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A04.3.01.001 | A04.3.00.001 | trapezius | `O3M:Trapezius muscle.l`, `O3M:Trapezius muscle.r` | `ZSPLIT:trapezius:left`, `ZSPLIT:trapezius:right` |
| A04.3.01.002 | A04.3.01.001 | descending part | `ZA:Descending part of trapezius muscle.l:External rotation`, `ZA:Descending part of trapezius muscle.l:Tendon`, `ZA:Descending part of trapezius muscle.r:External rotation`, `ZA:Descending part of trapezius muscle.r:Tendon` | — |
| A04.3.01.003 | A04.3.01.001 | transverse part | `ZA:Transverse part of trapezius muscle.l:External rotation`, `ZA:Transverse part of trapezius muscle.l:Tendon`, `ZA:Transverse part of trapezius muscle.r:External rotation`, `ZA:Transverse part of trapezius muscle.r:Tendon` | — |
| A04.3.01.004 | A04.3.01.001 | ascending part | `ZA:Ascending part of trapezius muscle.l:Abductor`, `ZA:Ascending part of trapezius muscle.l:Tendon`, `ZA:Ascending part of trapezius muscle.r:Abductor`, `ZA:Ascending part of trapezius muscle.r:Tendon` | — |
| A04.2.01.004 | A04.2.00.001 | scalenus anterior | `ZA:Scalenus anterior muscle.l`, `ZA:Scalenus anterior muscle.r` | `LOCAL:female:l_scalene_anterior:286`, `LOCAL:female:r_scalene_anterior:267` |

Retain the complete left and right muscle surfaces. Expect one closed genus-zero mesh per edited source. The trapezius regions describe parts of one muscle. Retain existing named sources without inventing internal cut planes. Untangle folded triangles near the occipital and nuchal origin of the male trapezius and the posterior midline of latissimus. Preserve the scapular and clavicular insertions and the humeral tendon. For anterior scalene preserve the cervical origins, first rib attachment and neighbouring plexus, subclavian vessels and phrenic nerve.

Measure the two female sheet surfaces separately. Use the original ray spans and installed tissue envelope to guide local expansion. Require independent checks against the previous repair and original bank. Treat the [latissimus insertion](https://pubmed.ncbi.nlm.nih.gov/19377654/) at the proximal humerus, the [constrictor origins](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/icon.htm) on laryngeal cartilage and the [wrist tendon](https://pmc.ncbi.nlm.nih.gov/articles/PMC4378718/) at the aponeurosis as attachment regions. Keep existing fascia, cartilage, bony landmarks, vessels and nerves fixed. Separate tissue ownership applies at every interface. The available raphe ends superior to the reconstructed constrictors. A projection to it would invent a bridge.

#### Installed geometry

The previous female surfaces are retained as hashed comparison inputs. The [verifier](geometry/verify_ta98_skull.py) checks both generations against the original banks. For the back and constrictors the recipe records each split face's child count. Each child can intersect only a neighbour face its parent already intersected. The wrist test compares opposing faces and intersection counts per tissue after changing the terminal contour. Edited surfaces are closed, connected and genus zero with consistent winding, continuous seam normals and no self-intersections. Review included both sides, two exterior angles, transverse sections and sampled Blender containment between counterparts.

| Mesh | Left / right triangles | Findings |
|---|---|---|
| Male latissimus dorsi | 2,104 / 2,104 | Corrected 10 self-intersections per side. Two points moved on each side, by less than 0.18 mm each. |
| Male trapezius | 2,450 / 2,460 | Corrected 22 self-intersections per side. The right occipital fold needed a six-triangle local patch. |
| Female scalenus anterior | 664 / 664 | Corrected 14 self-intersections per side while retaining cervical slips. Three vertices adjusted on each side. |
| Female latissimus dorsi | 20,084 / 20,460 | Local refinement at thin regions, including the posterior lumbar surface. |
| Female inferior constrictor | 5,712 / 5,480 | Added local resolution around narrow areas and fitted the two surfaces independently. |
| Female palmaris longus | 252 / 232 | Recontoured the tips and removed six short right rim edges. The palmar aponeuroses retain their own geometry. |

The bilateral male back sources overlap at the midline. The same 112 latissimus and 428 trapezius triangle pairs intersect before and after the repair in the exact triangle test. A trial moving the left edges away from the midline was rejected because it newly crossed two neighbouring meshes for latissimus and 28 for trapezius. Blender's tolerance-based test also detected the original overlaps and found samples inside the opposite trapezius. No female counterpart pair intersected. Some Blender containment rays were inconclusive.

#### Female attachment and thickness evidence before the interface repairs

Each value below is a geometric separation in millimetres from outer vertices to the closest deep triangle. Percentiles use the same original vertices before and after subdivision. The final column includes all new vertices. These samples cannot establish an anatomical thickness or a continuous lower bound.

| Muscle | First percentile before → after | Median before → after | Smallest final sample |
|---|---|---|---|
| Left latissimus | 0.077 → 0.203 | 2.099 → 2.255 | 0.0076 |
| Right latissimus | 0.058 → 0.195 | 2.077 → 2.241 | 0.0031 |
| Left inferior constrictor | 0.056 → 0.130 | 0.317 → 0.404 | 0.0375 |
| Right inferior constrictor | 0.068 → 0.129 | 0.460 → 0.575 | 0.0674 |

* Palmaris longus no longer intersects the palmar aponeurosis on either side. The closest sampled vertex distances are 0.010 and 0.016 mm. This is adjacent, unjoined tissue. The fascia itself has 375 open edges per side and intersects itself. It cannot certify a shared insertion surface. Existing contacts with the common flexor sheath and retinaculum remain. The number of distinct intersected opposing faces near the wrists fell from 87 to 84 on the left and 81 to 54 on the right.
* Back muscle thickness remains provisional where fascia, nerves and vessels crowd the lumbar region and axillary fold. The humeral interface still intersects 42 opposing bone faces on each side. No new humeral face was crossed. Neither the source envelope nor the surviving attachment margins establish a complete footprint.
* The inferior constrictors still intersect thyroid cartilage on both sides and cricoid cartilage on the right. The superior and posterior attachments and the boundary with the separately supplied lower cricopharyngeus remain unresolved. The fixed neighbouring meshes preclude treating the fitted thickness as measured anatomy.

#### Selection evidence

Both packages add the transversalis fascia example for A04.0.00.034, the investing cervical layer for A04.0.00.039 and [temporal fascia](https://pubmed.ncbi.nlm.nih.gov/3941846/) over temporalis for A04.0.00.040. A04.0.00.038 contains both child sets. The male temporal fascia example includes only its supplied superficial layer. These are four selectable terms per model using existing tissues.

The [brachialis](https://www.ncbi.nlm.nih.gov/books/NBK551630/) markings were also checked against the humerus and ulna. The 192 origin faces per side lie within 0.266 mm of the humerus at sampled vertices and the 67 insertion faces per side within 0.001 mm of the ulna. These are attachment annotations. They remain outside the TA98 tissue tree and its coverage totals.

### Muscle attachment interfaces and opposing tissues

The preceding inventory for A05.3.01.111, A04.3.01.006 and A04.6.02.029 still applies. These are continuous tissues, with no new regional cuts, openings or microscopic compartments. Additional TA98 families reviewed before editing follow.

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A02.4.04.001 | A02.4.03.001 | humerus | `ZA:Humerus.l:Bone`, `ZA:Humerus.l:Cartilage`, `ZA:Humerus.r:Bone`, `ZA:Humerus.r:Cartilage` | `BONE:LOCAL_female_l_humerus_957:A02.4.04.027`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.029`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.005`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.006`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.007`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.002`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.003`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.004`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.020`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.014`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.016`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.019`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.024`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.025`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.026`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.022`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.023`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.013`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.011`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.012`, `BONE:LOCAL_female_l_humerus_957:A02.4.04.010`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.027`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.029`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.005`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.006`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.007`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.002`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.003`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.004`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.020`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.014`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.016`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.019`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.024`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.025`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.026`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.022`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.023`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.013`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.011`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.012`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.010` |
| A02.4.04.002 | A02.4.04.001 | head | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.002`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.002` |
| A02.4.04.003 | A02.4.04.001 | anatomical neck | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.003`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.003` |
| A02.4.04.004 | A02.4.04.001 | surgical neck | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.004`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.004` |
| A02.4.04.005 | A02.4.04.001 | greater tubercle | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.005`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.005` |
| A02.4.04.008 | A02.4.04.005 | crest of greater tubercle | — | — |
| A02.4.04.006 | A02.4.04.001 | lesser tubercle | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.006`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.006` |
| A02.4.04.009 | A02.4.04.006 | crest of lesser tubercle | — | — |
| A02.4.04.007 | A02.4.04.001 | intertubercular sulcus | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.007`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.007` |
| A02.4.04.010 | A02.4.04.001 | shaft of humerus | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.010`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.010` |
| A02.4.04.011 | A02.4.04.010 | anteromedial surface | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.011`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.011` |
| A02.4.04.012 | A02.4.04.010 | anterolateral surface | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.012`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.012` |
| A02.4.04.013 | A02.4.04.010 | posterior surface | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.013`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.013` |
| A02.4.04.014 | A02.4.04.013 | radial groove | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.014`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.014` |
| A02.4.04.015 | A02.4.04.010 | medial border | — | — |
| A02.4.04.016 | A02.4.04.015 | medial supraepicondylar ridge | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.016`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.016` |
| A02.4.04.017 | A02.4.04.015 | supracondylar process | — | — |
| A02.4.04.018 | A02.4.04.010 | lateral margin | — | — |
| A02.4.04.019 | A02.4.04.018 | lateral supraepicondylar ridge | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.019`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.019` |
| A02.4.04.020 | A02.4.04.010 | deltoid tuberosity | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.020`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.020` |
| A02.4.04.021 | A02.4.04.001 | condyle of humerus | — | — |
| A02.4.04.022 | A02.4.04.021 | capitulum | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.022`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.022` |
| A02.4.04.023 | A02.4.04.021 | trochlea | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.023`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.023`, `BDF:female:human_20_female_connective_tissue-right_trochlea_ID` |
| A02.4.04.024 | A02.4.04.021 | olecranon fossa | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.024`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.024` |
| A02.4.04.025 | A02.4.04.021 | coronoid fossa | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.025`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.025` |
| A02.4.04.026 | A02.4.04.021 | radial fossa | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.026`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.026` |
| A02.4.04.027 | A02.4.04.001 | medial epicondyle | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.027`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.027` |
| A02.4.04.028 | A02.4.04.027 | groove for ulnar nerve | — | — |
| A02.4.04.029 | A02.4.04.001 | lateral epicondyle | — | `BONE:LOCAL_female_l_humerus_957:A02.4.04.029`, `BONE:LOCAL_female_r_humerus_952:A02.4.04.029` |
| A06.2.02.002 | A06.2.02.001 | thyroid cartilage | `ZA:Thyroid cartilage` | `LOCAL:female:thyroid_cartilage:1079` |
| A06.2.02.003 | A06.2.02.002 | laryngeal prominence | — | — |
| A06.2.02.004 | A06.2.02.002 | lamina | — | — |
| A06.2.02.005 | A06.2.02.002 | superior thyroid notch | — | — |
| A06.2.02.006 | A06.2.02.002 | inferior thyroid notch | — | — |
| A06.2.02.007 | A06.2.02.002 | superior thyroid tubercle | — | — |
| A06.2.02.008 | A06.2.02.002 | inferior thyroid tubercle | — | — |
| A06.2.02.009 | A06.2.02.002 | oblique line | — | — |
| A06.2.02.010 | A06.2.02.002 | superior horn | — | — |
| A06.2.02.011 | A06.2.02.002 | inferior horn | — | — |
| A06.2.02.012 | A06.2.02.002 | thyroid foramen | — | — |
| A06.2.03.001 | A06.2.02.001 | cricoid cartilage | `CRICOID:male:arch`, `CRICOID:male:lamina-remainder`, `CRICOID:male:arytenoid-articular:left`, `CRICOID:male:arytenoid-articular:right`, `CRICOID:male:thyroid-articular:left`, `CRICOID:male:thyroid-articular:right` | `LOCAL:female:cricoid_cartilage:1072` |
| A06.2.03.002 | A06.2.03.001 | arch of cricoid cartilage | `CRICOID:male:arch` | — |
| A06.2.03.003 | A06.2.03.001 | lamina of cricoid cartilage | `CRICOID:male:lamina-remainder`, `CRICOID:male:arytenoid-articular:left`, `CRICOID:male:arytenoid-articular:right`, `CRICOID:male:thyroid-articular:left`, `CRICOID:male:thyroid-articular:right` | — |
| A06.2.03.004 | A06.2.03.003 | arytenoid articular surface | `CRICOID:male:arytenoid-articular:left`, `CRICOID:male:arytenoid-articular:right` | — |
| A06.2.03.005 | A06.2.03.003 | thyroid articular surface | `CRICOID:male:thyroid-articular:left`, `CRICOID:male:thyroid-articular:right` | — |
| A04.3.02.501 | A04.3.00.001 | thoracolumbar fascia | `ZA:Anterior layer of thoracolumbar fascia.l`, `ZA:Anterior layer of thoracolumbar fascia.r`, `ZA:Middle layer of thoracolumbar fascia.l`, `ZA:Middle layer of thoracolumbar fascia.r`, `ZA:Posterior layer of thoracolumbar fascia.l`, `ZA:Posterior layer of thoracolumbar fascia.r` | `BDF:female:human_20_female_fascia-anterior_layer_of_left_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-anterior_layer_of_right_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-middle_layer_of_left_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-middle_layer_of_right_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-posterior_layer_of_left_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-posterior_layer_of_right_thoracolumbar_fascia_ID` |
| A04.3.02.502 | A04.3.02.501 | posterior layer | `ZA:Posterior layer of thoracolumbar fascia.l`, `ZA:Posterior layer of thoracolumbar fascia.r` | `BDF:female:human_20_female_fascia-posterior_layer_of_right_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-posterior_layer_of_left_thoracolumbar_fascia_ID` |
| A04.3.02.503 | A04.3.02.501 | middle layer | `ZA:Middle layer of thoracolumbar fascia.l`, `ZA:Middle layer of thoracolumbar fascia.r` | `BDF:female:human_20_female_fascia-middle_layer_of_right_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-middle_layer_of_left_thoracolumbar_fascia_ID` |
| A04.3.02.504 | A04.3.02.501 | anterior layer | `ZA:Anterior layer of thoracolumbar fascia.l`, `ZA:Anterior layer of thoracolumbar fascia.r` | `BDF:female:human_20_female_fascia-anterior_layer_of_left_thoracolumbar_fascia_ID`, `BDF:female:human_20_female_fascia-anterior_layer_of_right_thoracolumbar_fascia_ID` |
| A05.3.01.101 | A05.3.01.001 | pharyngeal raphe | — | `BDF:female:human_20_female_muscular_system-left_pharyngeal_raphe_ID`, `BDF:female:human_20_female_muscular_system-right_pharyngeal_raphe_ID` |
| A05.3.01.108 | A05.3.01.001 | middle constrictor | `ZA:Middle pharyngeal constrictor.l`, `ZA:Middle pharyngeal constrictor.r` | `BDF:female:human_20_female_muscular_system-right_middle_pharyngeal_constrictor_ID`, `BDF:female:human_20_female_muscular_system-left_middle_pharyngeal_constrictor_ID` |
| A05.3.01.109 | A05.3.01.108 | chondropharyngeal part | — | — |
| A05.3.01.110 | A05.3.01.108 | ceratopharyngeal part | — | — |
| A05.3.01.116 | A05.3.01.001 | buccopharyngeal fascia | — | `BDF:female:human_20_female_fascia-left_buccopharyngeal_fascia_ID`, `BDF:female:human_20_female_fascia-right_buccopharyngeal_fascia_ID` |

Keep all bony landmarks, cartilage, nerves and vessels fixed. Inspect the actual carriers of the intertubercular sulcus, thyroid laminae and lateral cricoid before fitting. The [humeral tendon](https://pubmed.ncbi.nlm.nih.gov/19377654/) and [thyroid attachment](https://pubmed.ncbi.nlm.nih.gov/2042750/) should approach these structures without extending into their volume. The [inferior constrictor](https://pmc.ncbi.nlm.nih.gov/articles/PMC3718952/) also has a cricoid origin. Test only the extramural muscle as a solid. The two original thyroid cartilage openings require independent review. Any temporary closure for distance measurement stays outside the catalogue. Do not seal the airway, bridge the missing raphe, duplicate a bone surface or use a generic fascial shell. Expect one closed genus-zero muscle per side. Reject disconnected remnants, new intersections with surrounding anatomy and changes to unaffected parts.

### Pelvic fascia and palmar interossei review

The preceding inventory for A05.3.01.111, A04.3.01.006 and A04.6.02.029 still applies. These are continuous tissues, with no new regional cuts, openings or microscopic compartments. Additional TA98 families reviewed before editing follow.

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A04.5.03.001 | A04.5.00.001 | pelvic fascia | — | `BDF:female:human_20_female_fascia-left_tendinous_arch_of_pelvic_fascia_ID`, `BDF:female:human_20_female_fascia-right_tendinous_arch_of_pelvic_fascia_ID`, `BDF:female:human_20_female_fascia-left_obturator_fascia_ID`, `BDF:female:human_20_female_fascia-left_piriformis_fascia_ID`, `BDF:female:human_20_female_fascia-right_obturator_fascia_ID`, `BDF:female:human_20_female_fascia-right_piriformis_fascia_ID`, `BDF:female:human_20_female_fascia-superior_fascia_of_pelvic_diaphragm_ID` |
| A04.5.03.002 | A04.5.03.001 | visceral pelvic fascia | — | — |
| A04.5.03.003 | A04.5.03.002 | fascia of individual organ | — | — |
| A04.5.03.004F | A04.5.03.002 | rectovaginal fascia | — | `BDF:female:human_20_female_fascia-rectovaginal_fascia_ID` |
| A04.5.03.004M | A04.5.03.002 | rectoprostatic fascia | — | — |
| A04.5.03.005 | A04.5.03.001 | extraperitoneal fascia | — | — |
| A04.5.03.006 | A04.5.03.005 | extraperitoneal ligament | — | — |
| A04.5.03.007 | A04.5.03.001 | parietal pelvic fascia | — | `BDF:female:human_20_female_fascia-left_obturator_fascia_ID`, `BDF:female:human_20_female_fascia-left_piriformis_fascia_ID`, `BDF:female:human_20_female_fascia-right_obturator_fascia_ID`, `BDF:female:human_20_female_fascia-right_piriformis_fascia_ID`, `BDF:female:human_20_female_fascia-superior_fascia_of_pelvic_diaphragm_ID` |
| A04.5.03.008 | A04.5.03.007 | fascia of individual organ | — | — |
| A04.5.03.009 | A04.5.03.007 | obturator fascia | — | `BDF:female:human_20_female_fascia-left_obturator_fascia_ID`, `BDF:female:human_20_female_fascia-right_obturator_fascia_ID` |
| A04.5.03.010 | A04.5.03.009 | tendinous arch of pelvic fascia | — | `BDF:female:human_20_female_fascia-left_tendinous_arch_of_pelvic_fascia_ID`, `BDF:female:human_20_female_fascia-right_tendinous_arch_of_pelvic_fascia_ID` |
| A04.5.03.011 | A04.5.03.007 | piriformis fascia | `ZA:Piriformis fascia.l`, `ZA:Piriformis fascia.r` | `BDF:female:human_20_female_fascia-right_piriformis_fascia_ID`, `BDF:female:human_20_female_fascia-left_piriformis_fascia_ID` |
| A04.5.03.012 | A04.5.03.007 | superior fascia of pelvic diaphragm | — | `BDF:female:human_20_female_fascia-superior_fascia_of_pelvic_diaphragm_ID` |
| A04.5.03.013F | A04.5.03.012 | medial pubovesical ligament | — | — |
| A04.5.03.013M | A04.5.03.012 | pubovesical ligament | — | — |
| A04.5.03.014 | A04.5.03.012 | pubovesicalis | `BLADDER:male:neck:pubovesical-left`, `BLADDER:male:neck:pubovesical-right` | — |
| A04.5.03.015F | A04.5.03.012 | lateral pubovesical ligament | — | — |
| A04.5.03.015M | A04.5.03.012 | puboprostatic ligament | — | — |
| A04.5.03.016 | A04.5.03.012 | lateral ligament of bladder | — | — |
| A04.5.03.017 | A04.5.03.016 | rectovesicalis | — | — |
| A04.5.03.018 | A04.5.03.007 | presacral fascia | — | `BDF:female:human_20_female_fascia-presacral_fascia_ID` |
| A04.5.03.019 | A04.5.03.007 | rectosacral fascia | — | `BDF:female:human_20_female_fascia-rectosacral_fascia_ID` |
| A04.5.03.020 | A04.5.03.007 | inferior fascia of pelvic diaphragm | — | `BDF:female:human_20_female_fascia-inferior_fascia_of_pelvic_diaphragm_ID` |
| A04.6.02.067 | A04.6.02.001 | palmar interossei | `O3M:1st palmar interosseus of hand.l`, `O3M:1st palmar interosseus of hand.r`, `O3M:2nd palmar interosseus of hand.l`, `O3M:2nd palmar interosseus of hand.r`, `O3M:3rd palmar interosseus of hand.l`, `O3M:3rd palmar interosseus of hand.r`, `ZA:Palmar interossei muscles.l`, `ZA:Palmar interossei muscles.r` | `BDF:female:human_20_female_muscular_system-first_palmar_interosseous_muscle_of_left_hand_ID`, `BDF:female:human_20_female_muscular_system-first_palmar_interosseous_muscle_of_right_hand_ID`, `BDF:female:human_20_female_muscular_system-second_palmar_interosseous_muscle_of_left_hand_ID`, `BDF:female:human_20_female_muscular_system-second_palmar_interosseous_muscle_of_right_hand_ID`, `BDF:female:human_20_female_muscular_system-third_palmar_interosseous_muscle_of_left_hand_ID`, `BDF:female:human_20_female_muscular_system-third_palmar_interosseous_muscle_of_right_hand_ID` |

Edit only the paired male piriformis fascia and the third palmar interosseous of each female hand. Each is an independent closed genus-zero mesh. Preserve fascial attachment to the piriformis surface and the hand muscle course from metacarpal to little finger, including neighbouring tendons and neurovascular structures. Leave the other interossei and pelvic floor untouched. Keep the recorded pelvic fascia subgroups distinct. Missing leaf surfaces remain unavailable.

### Lower cricopharyngeus interface trial

The two lower sheets listed under A05.3.01.113 in the inferior constrictor inventory are separate fragments of the muscle. Each source has six components, 70 open edges and a continuous 48-triangle surface with no self-crossings. The opposing 44-triangle surface folds into itself. Test a reconstruction within the observed span. Use the inferior constrictors above and the posterior median plane to guide the margins. Keep the airway, trachealis, oesophagus, thyroid, fascia, lymph nodes, nerves and vessels fixed. Preserve the partial scope of these meshes. Check connectedness, winding, self-intersection, lumen patency and surrounding tissues. Do not extend across the unsupported distance to the cricoid or identify the remaining constrictor as a separate thyropharyngeal part.

Transverse sections through 1472–1481 mm show both lower surfaces traversing all seven native oesophageal layers and entering the lumen. The right main inferior muscle also cuts the wall near its inferior margin. The original dominant patches cannot safely determine the muscle course. Test a curved band along the posterior and lateral exterior of the native wall, guided by the preserved posterior and lateral extrema and the [horizontal fibres of cricopharyngeus](https://www.nature.com/gimo/contents/pt1/full/gimo12.html). Test the lower right constrictor margin separately. Reject any intraluminal geometry. The oesophageal wall itself stays fixed.


### Installed attachment interfaces

These measurements supersede the humerus, thyroid and cricoid findings in the earlier thickness review. Distances below are minima from packed muscle **vertices** to triangles on the named surface, in mm. They are numerical clearances for rendering. Neither those distances nor the fitted volumes measure the subject's actual enthesis or tissue thickness.

| Female interface | Left / right triangle pairs before | After | Left / right nearest sample |
|---|---:|---:|---:|
| Latissimus to humerus, all partitions | 99 / 99 | 0 / 0 | 0.024 / 0.024 |
| Latissimus to intertubercular sulcus A02.4.04.007 | 0 / 0 | 0 / 0 | 0.025 / 0.025 |
| Latissimus to anterior circumflex humeral artery | 61 / 72 | 0 / 0 | — |
| Inferior constrictor to thyroid cartilage | 127 / 116 | 0 / 0 | 0.029 / 0.006 |
| Inferior constrictor to cricoid | 0 / 164 | 0 / 0 | 0.055 / 0.027 |
| Inferior constrictor to thyroid gland, corresponding lobe | 152 / 112 | 0 / 0 | — |
| Inferior constrictor to same-side lower cricopharyngeus | 109 / 156 | 0 / 0 | 0.014 / 0.063 |
| Lower cricopharyngeus to oesophageal epithelium | 133 / 152 | 0 / 0 | — |

The shoulder correction follows the humeral surface and clears all 42 previously crossed bone faces per side. Sixteen terminal samples per side are within 0.15 mm of the sulcus. Surface fitting used the local cortical contour and an envelope around the anterior circumflex artery. No part of the bone or vessel was moved. Trial cuts for the posterior circumflex and axillary arteries introduced tunnels and were discarded. Splitting existing triangles changed raw pair counts against the posterior vessels from 34/36 to 37/40 and against the right axillary artery from 96 to 98. All map to previously intersecting pairs on the parent muscle and vessel meshes.

The throat fit used an envelope along the margin of each muscle. Temporary closures of incomplete cartilage and gland surfaces served only to constrain candidate shapes. Checks against the delivered, unmodified tissues also exclude the fan ligament. The last right-sided adjustment moved vertices by at most 0.967 mm and kept the same faces. It removed the remaining cuts through the oesophageal wall, including 40 pairs on the epithelium. Both inferior muscles and both lower segments now clear all seven native oesophageal layers. The lower bands use the outermost wall intersections of radial rays and taper within the available space at the trachealis and cervical nodes. They are bounded reconstructions of the **lower** segments only.

| Edited pair | Left / right faces | Evidence |
|---|---:|---|
| Female latissimus | 20,274 / 20,664 | 128.02 / 129.75 mL. The full footprints and thickness remain provisional. |
| Female inferior constrictor | 5,564 / 4,792 | 0.394 / 0.429 mL. The posterior raphe and superior boundary remain incomplete. |
| Female lower cricopharyngeus | 1,436 / 1,436 | Replaced six fragments on each side. Eliminated 39 / 44 self-intersections and 64 inter-side pairs. No remaining intersections against the tested neighbours. |
| Male piriformis fascia | 926 / 926 | One vertex moved by 0.083 mm per side. Five self-intersections per side removed. |
| Female third palmar interosseous | 324 / 324 | One vertex moved by 0.037 / 0.036 mm. Four self-intersections per side removed. |

The [packed geometry verifier](geometry/verify_ta98_skull.py) checks the actual banks against original and intermediate geometry, including parent pairs for the retriangulated attachments. All ten changed surfaces are connected, closed and genus zero, with no self-intersections or invalid vertex links. The two delivered banks together add 2,234 triangles and 8,591 compressed bytes. They reuse existing materials. The female preview carries the same edited arrays.

Review included exterior renders, transverse sections at the shoulder and larynx and eight sections through the lower bands from 1473 to 1484 mm. Blender found no intersections among the four throat meshes. Some containment rays disagreed and two samples of the right lower band were classified inside the left. Their actual x ranges are disjoint with 0.050 mm clearance. Independent winding tests of every vertex against each of the other throat surfaces gave absolute values below 2 × 10⁻¹⁶. No intraluminal segment was visible.

**Before the next pass.** The posterior thoracolumbar fascia still crossed the back muscles. The left fascia alone has 106 components, 838 open edges and 541 self-intersections. The original middle constrictors and buccopharyngeal fascia also intersect the main inferior muscles. The available raphe ends superior to the needed margin. The lower segments approach the main muscle laterally, with visible separation posteriorly. Pushing that edge farther crossed the fascia. No full cricoid footprint, complete posterior continuity or thyropharyngeal boundary is asserted.

### A04 selection checks

The male pelvic and parietal pelvic fascia selections show only the two available piriformis fasciae. The female selections include the named wall and diaphragm fasciae, tendinous arches, presacral and rectosacral fascia. The visceral selection is limited to the rectovaginal fascia. Female iliopsoas fascia includes both psoas and iliac sheets. The abdominal and lower-limb iliac fascia entries use the same meshes. Both female pharyngeal muscle and inferior constrictor parents include the two lower segments once. Direct TA98 selections at this stage numbered 2,633 male and 2,790 female, including 481 and 451 in A04. These are navigation counts.

### Constrictor, fascial and vascular interfaces

A04.3.02.501–504, A05.3.01.108–110, A05.3.01.111–113, A05.3.01.116 and A04.3.01.006 use the inventories above. Neither middle constrictor subdivision has a separate surface. Assess each whole muscle before considering either subdivision. The artery and pelvic floor inventories below describe fixed neighbours and possible selections. A dash means no direct representation.

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A12.2.09.002 | A12.2.08.001 | axillary artery | `BDM:male:human_20_male_cardiovascular_system-left_axillary_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_axillary_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_axillary_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_axillary_artery_ID` |
| A12.2.09.003 | A12.2.09.002 | subscapular branches | — | — |
| A12.2.09.004 | A12.2.09.002 | superior thoracic artery | `BDM:male:human_20_male_cardiovascular_system-left_superior_thoracic_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_superior_thoracic_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_superior_thoracic_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_superior_thoracic_artery_ID` |
| A12.2.09.005 | A12.2.09.002 | thoraco-acromial artery | `BDM:male:human_20_male_cardiovascular_system-left_thoracoacromial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_thoracoacromial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_thoracoacromial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_thoracoacromial_artery_ID` |
| A12.2.09.006 | A12.2.09.005 | acromial branch | `BDM:male:human_20_male_cardiovascular_system-acromial_branch_of_left_thoracoacromial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-acromial_branch_of_right_thoracoacromial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-acromial_branch_of_right_thoracoacromial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-acromial_branch_of_left_thoracoacromial_artery_ID` |
| A12.2.09.007 | A12.2.09.005 | acromial anastomosis | — | — |
| A12.2.09.008 | A12.2.09.005 | clavicular branch | `BDM:male:human_20_male_cardiovascular_system-clavicular_branch_of_right_thoracoacromial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-left_clavicular_branch_of_thoracoacromial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-clavicular_branch_of_right_thoracoacromial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_clavicular_branch_of_thoracoacromial_artery_ID` |
| A12.2.09.009 | A12.2.09.005 | deltoid branch | `BDM:male:human_20_male_cardiovascular_system-deltoid_branch_of_left_thoracoacromial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-deltoid_branch_of_right_thoracoacromial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-deltoid_branch_of_right_thoracoacromial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-deltoid_branch_of_left_thoracoacromial_artery_ID` |
| A12.2.09.010 | A12.2.09.005 | pectoral branches | `BDM:male:human_20_male_cardiovascular_system-pectoral_branch_of_left_thoracoacromial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-pectoral_branch_of_right_thoracoacromial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-pectoral_branch_of_right_thoracoacromial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-pectoral_branch_of_left_thoracoacromial_artery_ID` |
| A12.2.09.011 | A12.2.09.002 | lateral thoracic artery | `BDM:male:human_20_male_cardiovascular_system-left_lateral_thoracic_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_lateral_thoracic_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_lateral_thoracic_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_lateral_thoracic_artery_ID` |
| A12.2.09.012 | A12.2.09.011 | lateral mammary branches | — | `BDF:female:human_20_female_cardiovascular_system-lateral_mammary_branch_of_left_lateral_thoracic_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-lateral_mammary_branch_of_right_lateral_thoracic_artery_ID` |
| A12.2.09.013 | A12.2.09.002 | subscapular artery | `BDM:male:human_20_male_cardiovascular_system-left_subscapular_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_subscapular_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_subscapular_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_subscapular_artery_ID` |
| A12.2.09.014 | A12.2.09.013 | thoracodorsal artery | `BDM:male:human_20_male_cardiovascular_system-left_thoracodorsal_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_thoracodorsal_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_thoracodorsal_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_thoracodorsal_artery_ID` |
| A12.2.09.015 | A12.2.09.013 | circumflex scapular artery | `BDM:male:human_20_male_cardiovascular_system-left_circumflex_scapular_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_circumflex_scapular_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_circumflex_scapular_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_circumflex_scapular_artery_ID` |
| A12.2.09.016 | A12.2.09.002 | anterior circumflex humeral artery | `BDM:male:human_20_male_cardiovascular_system-left_anterior_circumflex_humeral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_anterior_circumflex_humeral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_anterior_circumflex_humeral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_anterior_circumflex_humeral_artery_ID` |
| A12.2.09.017 | A12.2.09.002 | posterior circumflex humeral artery | `BDM:male:human_20_male_cardiovascular_system-left_posterior_circumflex_humeral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_posterior_circumflex_humeral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_posterior_circumflex_humeral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_posterior_circumflex_humeral_artery_ID` |
| A12.2.09.018 | A12.2.09.002 | brachial artery | `BDM:male:human_20_male_cardiovascular_system-left_brachial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_brachial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_brachial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_brachial_artery_ID` |
| A12.2.09.019 | A12.2.09.018 | superficial brachial artery | — | — |
| A12.2.09.020 | A12.2.09.018 | profunda brachii artery | `BDM:male:human_20_male_cardiovascular_system-left_deep_brachial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_deep_brachial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_deep_brachial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_deep_brachial_artery_ID` |
| A12.2.09.021 | A12.2.09.020 | humeral nutrient arteries | — | — |
| A12.2.09.022 | A12.2.09.020 | deltoid branch | — | — |
| A12.2.09.023 | A12.2.09.020 | medial collateral artery | `BDM:male:human_20_male_cardiovascular_system-left_medial_collateral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_medial_collateral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_medial_collateral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_medial_collateral_artery_ID` |
| A12.2.09.024 | A12.2.09.020 | radial collateral artery | `BDM:male:human_20_male_cardiovascular_system-left_radial_collateral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_radial_collateral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_radial_collateral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_radial_collateral_artery_ID` |
| A12.2.09.025 | A12.2.09.018 | superior ulnar collateral artery | `BDM:male:human_20_male_cardiovascular_system-left_superior_ulnar_collateral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_superior_ulnar_collateral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_superior_ulnar_collateral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_superior_ulnar_collateral_artery_ID` |
| A12.2.09.026 | A12.2.09.018 | inferior ulnar collateral artery | `BDM:male:human_20_male_cardiovascular_system-left_inferior_ulnar_collateral_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_inferior_ulnar_collateral_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_inferior_ulnar_collateral_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_inferior_ulnar_collateral_artery_ID` |
| A12.2.09.027 | A12.2.09.018 | radial artery | `BDM:male:human_20_male_cardiovascular_system-left_radial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_radial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_radial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_radial_artery_ID` |
| A12.2.09.028 | A12.2.09.027 | radial recurrent artery | `BDM:male:human_20_male_cardiovascular_system-left_radial_recurrent_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_radial_recurrent_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_radial_recurrent_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_radial_recurrent_artery_ID` |
| A12.2.09.029 | A12.2.09.027 | nutrient artery of radius | — | — |
| A12.2.09.030 | A12.2.09.027 | palmar carpal branch | — | — |
| A12.2.09.031 | A12.2.09.027 | superficial palmar branch | — | — |
| A12.2.09.032 | A12.2.09.027 | dorsal carpal branch | `BDM:male:human_20_male_cardiovascular_system-left_dorsal_carpal_branch_of_radial_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_dorsal_carpal_branch_of_radial_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_dorsal_carpal_branch_of_radial_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_dorsal_carpal_branch_of_radial_artery_ID` |
| A12.2.09.033 | A12.2.09.032 | dorsal carpal arch | `BDM:male:human_20_male_cardiovascular_system-left_dorsal_carpal_arch_ID`, `BDM:male:human_20_male_cardiovascular_system-right_dorsal_carpal_arch_ID` | `BDF:female:human_20_female_cardiovascular_system-right_dorsal_carpal_arch_ID`, `BDF:female:human_20_female_cardiovascular_system-left_dorsal_carpal_arch_ID` |
| A12.2.09.034 | A12.2.09.032 | dorsal metacarpal arteries | `BDM:male:human_20_male_cardiovascular_system-left_dorsal_metacarpal_arteries_ID`, `BDM:male:human_20_male_cardiovascular_system-right_dorsal_metacarpal_arteries_ID` | `BDF:female:human_20_female_cardiovascular_system-right_dorsal_metacarpal_arteries_ID`, `BDF:female:human_20_female_cardiovascular_system-left_dorsal_metacarpal_arteries_ID` |
| A12.2.09.035 | A12.2.09.032 | dorsal digital arteries | `BDM:male:human_20_male_cardiovascular_system-left_dorsal_digital_arteries_ID`, `BDM:male:human_20_male_cardiovascular_system-right_dorsal_digital_arteries_ID` | `BDF:female:human_20_female_cardiovascular_system-right_dorsal_digital_arteries_ID`, `BDF:female:human_20_female_cardiovascular_system-left_dorsal_digital_arteries_ID` |
| A12.2.09.036 | A12.2.09.027 | princeps pollicis artery | `BDM:male:human_20_male_cardiovascular_system-left_princeps_pollicis_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_princeps_pollicis_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_princeps_pollicis_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_princeps_pollicis_artery_ID` |
| A12.2.09.037 | A12.2.09.027 | radialis indicis artery | `BDM:male:human_20_male_cardiovascular_system-left_radialis_indicis_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_radialis_indicis_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_radialis_indicis_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_radialis_indicis_artery_ID` |
| A12.2.09.039 | A12.2.09.037 | palmar metacarpal arteries | `BDM:male:human_20_male_cardiovascular_system-left_palmar_metacarpal_arteries_ID`, `BDM:male:human_20_male_cardiovascular_system-right_palmar_metacarpal_arteries_ID` | `BDF:female:human_20_female_cardiovascular_system-right_palmar_metacarpal_arteries_ID`, `BDF:female:human_20_female_cardiovascular_system-left_palmar_metacarpal_arteries_ID` |
| A12.2.09.040 | A12.2.09.037 | perforating branches | — | — |
| A12.2.09.038 | A12.2.09.027 | deep palmar arch | `BDM:male:human_20_male_cardiovascular_system-left_deep_palmar_arch_ID`, `BDM:male:human_20_male_cardiovascular_system-right_deep_palmar_arch_ID` | `BDF:female:human_20_female_cardiovascular_system-right_deep_palmar_arch_ID`, `BDF:female:human_20_female_cardiovascular_system-left_deep_palmar_arch_ID` |
| A12.2.09.041 | A12.2.09.018 | ulnar artery | `BDM:male:human_20_male_cardiovascular_system-left_ulnar_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_ulnar_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_ulnar_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_ulnar_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_ulnar_artery1_ID` |
| A12.2.09.042 | A12.2.09.041 | ulnar recurrent artery | `BDM:male:human_20_male_cardiovascular_system-right_anterior_recurrent_ulnar_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_posterior_ulnar_recurrent_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-left_posterior_ulnar_recurrent_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-left_anterior_ulnar_recurrent_artery_ID` | — |
| A12.2.09.043 | A12.2.09.042 | anterior branch | `BDM:male:human_20_male_cardiovascular_system-left_anterior_ulnar_recurrent_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_anterior_recurrent_ulnar_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_anterior_recurrent_ulnar_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_anterior_ulnar_recurrent_artery_ID` |
| A12.2.09.044 | A12.2.09.042 | posterior branch | `BDM:male:human_20_male_cardiovascular_system-left_posterior_ulnar_recurrent_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_posterior_ulnar_recurrent_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_posterior_ulnar_recurrent_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_posterior_ulnar_recurrent_artery_ID` |
| A12.2.09.045 | A12.2.09.041 | cubital anastomosis | — | — |
| A12.2.09.046 | A12.2.09.041 | nutrient artery of ulna | — | — |
| A12.2.09.047 | A12.2.09.041 | common interosseous artery | `BDM:male:human_20_male_cardiovascular_system-left_common_interosseous_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_common_interosseous_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_common_interosseous_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_common_interosseous_artery_ID` |
| A12.2.09.048 | A12.2.09.047 | anterior interosseous artery | `BDM:male:human_20_male_cardiovascular_system-left_anterior_interosseous_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_anterior_interosseous_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_anterior_interosseous_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_anterior_interosseous_artery_ID` |
| A12.2.09.049 | A12.2.09.048 | median artery | — | — |
| A12.2.09.050 | A12.2.09.047 | posterior interosseous artery | `BDM:male:human_20_male_cardiovascular_system-left_posterior_interosseous_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_posterior_interosseous_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_posterior_interosseous_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_posterior_interosseous_artery_ID` |
| A12.2.09.051 | A12.2.09.050 | perforating branch | — | — |
| A12.2.09.052 | A12.2.09.050 | recurrent interosseous artery | `BDM:male:human_20_male_cardiovascular_system-left_recurrent_interosseous_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_recurrent_interosseous_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_recurrent_interosseous_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_recurrent_interosseous_artery_ID` |
| A12.2.09.053 | A12.2.09.041 | dorsal carpal branch | `BDM:male:human_20_male_cardiovascular_system-left_dorsal_carpal_branch_of_ulnar_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_dorsal_carpal_branch_of_ulnar_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-right_dorsal_carpal_branch_of_ulnar_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-left_dorsal_carpal_branch_of_ulnar_artery_ID` |
| A12.2.09.054 | A12.2.09.041 | palmar carpal branch | — | — |
| A12.2.09.055 | A12.2.09.041 | deep palmar branch | — | — |
| A12.2.09.056 | A12.2.09.041 | superficial palmar arch | `BDM:male:human_20_male_cardiovascular_system-left_superficial_palmar_arch_ID`, `BDM:male:human_20_male_cardiovascular_system-right_superficial_palmar_arch_ID` | `BDF:female:human_20_female_cardiovascular_system-right_superficial_palmar_arch_ID`, `BDF:female:human_20_female_cardiovascular_system-left_superficial_palmar_arch_ID` |
| A12.2.09.057 | A12.2.09.041 | common palmar digital arteries | `BDM:male:human_20_male_cardiovascular_system-left_common_palmar_digital_arteries_ID`, `BDM:male:human_20_male_cardiovascular_system-right_common_palmar_digital_arteries_ID` | `BDF:female:human_20_female_cardiovascular_system-right_common_palmar_digital_arteries_ID`, `BDF:female:human_20_female_cardiovascular_system-left_common_palmar_digital_arteries_ID` |
| A12.2.09.058 | A12.2.09.057 | proper palmar digital arteries | `BDM:male:human_20_male_cardiovascular_system-left_proper_palmar_digital_arteries_ID`, `BDM:male:human_20_male_cardiovascular_system-right_proper_palmar_digital_arteries_ID` | `BDF:female:human_20_female_cardiovascular_system-right_proper_palmar_digital_arteries_ID`, `BDF:female:human_20_female_cardiovascular_system-left_proper_palmar_digital_arteries_ID` |
| A04.5.04.001 | A04.5.00.001 | pelvic diaphragm | `ZA:Coccygeus muscle.l`, `ZA:Coccygeus muscle.r`, `ZA:Iliococcygeus muscle.l`, `ZA:Iliococcygeus muscle.r`, `ZA:Pubo-analis muscle.l`, `ZA:Pubo-analis muscle.r`, `ZA:Pubococcygeus muscle.l`, `ZA:Pubococcygeus muscle.r` | — |
| A04.5.04.002 | A04.5.04.001 | levator ani | `ZA:Iliococcygeus muscle.l`, `ZA:Iliococcygeus muscle.r`, `ZA:Pubo-analis muscle.l`, `ZA:Pubo-analis muscle.r`, `ZA:Pubococcygeus muscle.l`, `ZA:Pubococcygeus muscle.r` | `LOCAL:female:l_pubococcygeus:235`, `LOCAL:female:r_pubococcygeus:237`, `ZSPLIT:puborectalis:left`, `ZSPLIT:puborectalis:right`, `ZSPLIT:iliococcygeus:left`, `ZSPLIT:iliococcygeus:right` |
| A04.5.04.003 | A04.5.04.002 | pubococcygeus | `ZA:Pubococcygeus muscle.l`, `ZA:Pubococcygeus muscle.r` | `LOCAL:female:l_pubococcygeus:235`, `LOCAL:female:r_pubococcygeus:237` |
| A04.5.04.004 | A04.5.04.003 | puboperinealis | — | — |
| A04.5.04.005F | A04.5.04.003 | pubovaginalis | — | — |
| A04.5.04.005M | A04.5.04.003 | puboprostaticus | — | — |
| A04.5.04.006 | A04.5.04.003 | pubo-analis | `ZA:Pubo-analis muscle.l`, `ZA:Pubo-analis muscle.r` | — |
| A04.5.04.007 | A04.5.04.002 | puborectalis | — | `ZSPLIT:puborectalis:left`, `ZSPLIT:puborectalis:right` |
| A04.5.04.008 | A04.5.04.002 | iliococcygeus | `ZA:Iliococcygeus muscle.l`, `ZA:Iliococcygeus muscle.r` | `ZSPLIT:iliococcygeus:left`, `ZSPLIT:iliococcygeus:right` |
| A04.5.04.009 | A04.5.04.002 | tendinous arch of levator ani | `ZA:Tendinous arch of levator ani.l`, `ZA:Tendinous arch of levator ani.r` | `BDF:female:human_20_female_fascia-right_tendinous_arch_of_levator_ani_ID`, `BDF:female:human_20_female_fascia-left_tendinous_arch_of_levator_ani_ID` |
| A04.5.04.010 | A04.5.04.001 | urogenital hiatus | — | — |
| A04.5.04.011 | A04.5.04.001 | ischiococcygeus | `ZA:Coccygeus muscle.l`, `ZA:Coccygeus muscle.r` | `ZSPLIT:coccygeus:left`, `ZSPLIT:coccygeus:right` |
| A04.5.04.016 | A04.5.04.001 | anococcygeal body | — | — |
| A04.5.04.017 | A04.5.04.016 | pubococcygeal tendon | — | — |
| A04.5.04.018 | A04.5.04.016 | iliococcygeal raphe | — | — |
| A04.5.04.019 | A04.5.04.016 | attachment of superficial external anal sphincter | — | — |
| A04.5.04.012 | A09.5.00.003 | external anal sphincter | `ZA:External anal sphincter.l`, `ZA:External anal sphincter.r` | — |
| A04.5.04.013 | A04.5.04.012 | subcutaneous part | — | `BDF:female:human_20_female_muscular_system-subcutaneous_part_of_external_anal_sphincter_muscle_ID` |
| A04.5.04.014 | A04.5.04.012 | superficial part | — | `BDF:female:human_20_female_muscular_system-superficial_part_of_external_anal_sphincter_muscle_ID` |
| A04.5.04.015 | A04.5.04.012 | deep part | — | `BDF:female:human_20_female_muscular_system-deep_part_of_external_anal_sphincter_muscle_ID` |

Each [middle constrictor](https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-neck/middle-pharyngeal-constrictor/22222) should form one closed genus-zero sheet from hyoid and stylohyoid region to the posterior midline. The inferior muscle overlaps its lower margin superficially. Keep the pharyngeal passage open. Respect the hyoid, raphe, superior and inferior constrictors, fascia, cervical skeleton, airway, nerves and vessels. Treat the opposing muscles as disjoint. Incomplete attachment borders remain adjacent and unjoined.

The [posterior layer of thoracolumbar fascia](https://pubmed.ncbi.nlm.nih.gov/6729580/) includes a superficial contribution from the latissimus aponeurosis. Retain each native fascial extent where reconstructible, including the midline and iliac end. Avoid duplicating a shared tissue surface. Do not give an open sheet an arbitrary solid interior. Preserve the adjacent back muscles, skeleton, nerves and vessels. Check each side against both latissimi. The [axillary artery and circumflex branches](https://www.ncbi.nlm.nih.gov/books/NBK482174/) retain their courses and open junctions. Fit the complete muscle clear of the vessels while retaining the humeral attachment. Do not bore new tunnels in a muscle or cap a vessel. Preserve the main body frames and exterior. The pelvic diaphragm selection covers the available muscular floor only. A hiatus is an opening and receives no solid.

#### Fixed venous neighbours at the shoulder

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A12.3.08.005 | A12.3.08.002 | axillary vein | `BDM:male:human_20_male_cardiovascular_system-left_axillary_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_axillary_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_axillary_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_axillary_vein_ID` |
| A12.3.08.006 | A12.3.08.005 | subscapular vein | `BDM:male:human_20_male_cardiovascular_system-left_subscapular_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_subscapular_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_subscapular_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_subscapular_vein_ID` |
| A12.3.08.007 | A12.3.08.005 | circumflex scapular vein | `BDM:male:human_20_male_cardiovascular_system-left_circumflex_scapular_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_circumflex_scapular_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_circumflex_scapular_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_circumflex_scapular_vein_ID` |
| A12.3.08.008 | A12.3.08.007 | thoracodorsal vein | `BDM:male:human_20_male_cardiovascular_system-left_thoracodorsal_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_thoracodorsal_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_thoracodorsal_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_thoracodorsal_vein_ID` |
| A12.3.08.009 | A12.3.08.007 | posterior circumflex humeral vein | `BDM:male:human_20_male_cardiovascular_system-left_posterior_circumflex_humeral_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_posterior_circumflex_humeral_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_posterior_circumflex_humeral_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_posterior_circumflex_humeral_vein_ID` |
| A12.3.08.010 | A12.3.08.007 | anterior circumflex humeral vein | `BDM:male:human_20_male_cardiovascular_system-left_anterior_circumflex_humeral_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_anterior_circumflex_humeral_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_anterior_circumflex_humeral_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_anterior_circumflex_humeral_vein_ID` |
| A12.3.08.011 | A12.3.08.005 | lateral thoracic vein | `BDM:male:human_20_male_cardiovascular_system-left_lateral_thoracic_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_lateral_thoracic_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-left_lateral_thoracic_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-right_lateral_thoracic_vein_ID` |
| A12.3.08.012 | A12.3.08.005 | thoraco-epigastric veins | `BDM:male:human_20_male_cardiovascular_system-left_thoracoepigastric_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_thoracoepigastric_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_thoracoepigastric_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_thoracoepigastric_vein_ID` |
| A12.3.08.013 | A12.3.08.005 | areolar venous plexus | — | — |
| A12.3.08.018 | A12.3.08.014 | basilic vein | `BDM:male:human_20_male_cardiovascular_system-left_basilic_vein_ID`, `BDM:male:human_20_male_cardiovascular_system-right_basilic_vein_ID` | `BDF:female:human_20_female_cardiovascular_system-right_basilic_vein_ID`, `BDF:female:human_20_female_cardiovascular_system-left_basilic_vein_ID` |
| A12.3.08.029 | A12.3.08.028 | brachial veins | `BDM:male:human_20_male_cardiovascular_system-left_brachial_veins_ID`, `BDM:male:human_20_male_cardiovascular_system-right_brachial_veins_ID` | `BDF:female:human_20_female_cardiovascular_system-right_brachial_veins_ID`, `BDF:female:human_20_female_cardiovascular_system-left_brachial_veins_ID` |

The venous junctions remain open and stationary. Fit only the latissimus border where these vessels cross it. Keep its humeral footprint and the bridge between the two axillary margins. Reject detached muscle, new tunnels, vessel containment, newly crossed neighbouring triangles and loss of humeral contact.

### Installed posterior fascia, middle constrictors and shoulder margins

The [posterior layer review](https://pubmed.ncbi.nlm.nih.gov/22630613/) describes contributions from the aponeuroses of latissimus dorsi and serratus posterior inferior. The fit uses the back muscle contours and the inner limit of the available skin surfaces. The posterior sheets remain selectable separately from the muscular tissue. Their rims stay open in section views.

| Surface | Left / right triangles | Measured result in packed coordinates |
|---|---:|---|
| Male posterior thoracolumbar fascia | 9,061 / 9,061 | One open disk per side. No cuts into any tested neighbour. The prior O3M latissimus intersection count was 197 pairs on each side. |
| Female posterior thoracolumbar fascia | 17,971 / 18,325 | Two components per side, down from 106 / 85. No self-intersections, down from 541 / 540. No latissimus intersections, down from 1,872 / 1,723. |
| Male middle constrictor | 7,516 / 8,790 | 2.472 / 2.353 mL. No inferior constrictor cuts, down from 210 per side. Nearest sampled distance about 0.004 mm on each side. |
| Female middle constrictor | 7,168 / 5,090 | 0.378 / 0.349 mL. Removed 445 pairs against the two inferior muscles and 168 between the original middle muscles. Nearest ipsilateral inferior samples 0.010 / 0.002 mm. |
| Female latissimus dorsi | 20,622 / 21,148 | 127.63 / 129.38 mL. Humeral surface still has 110 samples within 0.15 mm on either side. Sixteen samples on each side approach the intertubercular sulcus within 0.15 mm. |

The male lumbar sheets taper below the trapezial tendon, about 11 mm short of the original superior tip. In the female model the superficial lumbar patch and the retained deeper thoracic patch overlap in projection and remain separate in depth. The superior margin ends around 1,414 mm. The fragmented tips to 1,461 mm were not reconstructed. The lumbar patches have 29 / 30 clearance openings at neurovascular intersections. These are provisional fits to the model, with no separate solids or TA terms. The reconstructed patches cross no surrounding triangles. The retained upper patches still meet 44 / 41 other parts including intercostal tissues, nerves and vessels. Each residual intersecting pair maps to an original intersecting pair. The two laminae and their junction are incomplete.

Both middle constrictors in each model clear the inferior pair, the oesophageal wall and the lingual and dorsal lingual vessels present at those interfaces. The male margins follow adjacent cervical and pharyngeal surfaces. The female sheets use a continuous source surface with an opposing surface and a closed rim. Thin edges, a cleft in the female lower contour and visible recesses at the male vessel margins remain provisional. Existing contacts include the superior constrictors, the male suprahyoid arteries and accompanying veins of the hypoglossal nerves. The female inferior muscles still intersect the external vertebral venous plexus. No new hyoid subdivision, raphe or attachment footprint is asserted.

At the female shoulders, the latissimi now clear the axillary and both circumflex humeral arteries, the posterior circumflex humeral veins, basilic veins and brachial veins. The artery and vein stages removed tissue locally and retained a continuous bridge to the insertion. The vessel beds leave conspicuous notches. Pre-existing interactions with the thoracodorsal and circumflex scapular vessels, fascia and nerves remain. Local triangulation changed the number of pairs on some already intersected triangles. No previously clear opposing triangle became intersected. The checks retain both intermediate fits as independent baselines.

All six edited muscles have a single closed orientable component, genus zero, positive volume and no self-intersections. Review included exterior renders and transverse sections of the back, throat and shoulder. Blender found no proper or coplanar intersection at the tested interfaces. Several near-contact containment rays disagreed, including apparent inside hits at the male constrictors and female axillary arteries. Exact surface tests and winding numbers evaluated at every vertex ruled out containment for the closed muscle pairs and vessel vertices inside the edited muscles. Open vessel junctions and fascial sheets have no assumed interior.

The four affected delivery banks add 27,906 male and 45,136 female triangles, or 404,629 and 486,429 compressed bytes. Replaying the repairs uses the original arrays and the stored replacement banks. The [geometry checks](geometry/verify_ta98_skull.py) also test the retained thoracic triangles against their parents, and keep the open fascial sheets out of solid section fills.

Both trunk fascia selections now include the available pelvic sheets. Both A04.5.04.001 selections resolve to the paired levator ani and coccygeus groups, eight muscle parts per model. The female visceral fascia example uses only the available rectovaginal fascia. The whole-body audit counts 2,633 male and 2,792 female direct terms, including 481 and 453 in A04.

### Attachment and upper thoracic review

The inventories for A04.3.02.501–504, A04.3.01.006 and A05.3.01.108–113 above still apply. Keep each whole constrictor and latissimus as a single closed, oriented volume without tunnels. Keep both fascia components as open surfaces. No wall layers, microscopic subdivisions or extra solids at openings. The table supplements the earlier vessel inventories. A dash indicates a missing direct representation.

| TA98 | Parent | Structure | Male sources | Female sources |
|---|---|---|---|---|
| A12.2.05.016 | A12.2.05.015 | suprahyoid branch | `BDM:male:human_20_male_cardiovascular_system-left_suprahyoid_artery_ID`, `BDM:male:human_20_male_cardiovascular_system-right_suprahyoid_artery_ID` | `BDF:female:human_20_female_cardiovascular_system-left_suprahyoid_artery_ID`, `BDF:female:human_20_female_cardiovascular_system-right_suprahyoid_artery_ID` |
| A12.3.05.011 | A12.3.05.009 | vena comitans of hypoglossal nerve | `BDM:male:human_20_male_cardiovascular_system-left_vena_comitans_of_hypoglossal_nerve_ID`, `BDM:male:human_20_male_cardiovascular_system-right_vena_comitans_of_hypoglossal_nerve_ID` | `BDF:female:human_20_female_cardiovascular_system-right_vena_comitans_of_hypoglossal_nerve_ID`, `BDF:female:human_20_female_cardiovascular_system-left_vena_comitans_of_hypoglossal_nerve_ID` |
| A12.3.07.019 | A12.3.07.018 | anterior external vertebral venous plexus | `BDM:male:human_20_male_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID` | `BDF:female:human_20_female_cardiovascular_system-anterior_external_vertebral_venous_plexus_ID` |

The [middle constrictor](https://www.kenhub.com/en/library/anatomy/middle-pharyngeal-constrictor) must retain the greater horn region medial to hyoglossus. Keep hyoid, airway and posterior pharyngeal space fixed. Preserve open branch mouths and vessel paths where feasible. Check the [external plexus](https://www.elsevier.com/resources/anatomy/cardiovascular-system/veins/anterior-external-vertebral-venous-plexus-cervical/21206) against both inferior muscles. Retain the shoulder insertion and skin contour. Recheck every previously cleared opposing triangle.

Fit the [thoracic sheet](https://www.ncbi.nlm.nih.gov/books/NBK539746/) over the spinal extensors, deep to the shoulder girdle muscles, between the spinous processes and rib angles. Preserve the lumbar sheet. Protect ribs, intercostals and the nerves and vessels traversing this region. Require disjoint opposing surfaces, open rims and no virtual caps. Treat incomplete or unverified attachments as adjacent and unjoined.

#### Paired arterial interface

The two A12.2.05.016 records above are terminal TA98 entries. The [suprahyoid branches](https://www.elsevier.com/resources/anatomy/cardiovascular-system/arteries/suprahyoid-branch-of-lingual-artery/17167) run along the upper hyoid border and communicate across the midline. Preserve the lateral ports to A12.2.05.015, the lingual arteries. Fit the branch paths as a pair, join the two six-vertex medial rims, and retain separate left and right selections. Check hyoid body and horns, tongue and floor of mouth, constrictors, digastric tendon, stylohyoid, nerves and other nearby vessels. Verify one continuous uncapped tube, two lateral boundary loops, identical seam coordinates and normals and no new opposing contacts. The model does not distinguish vessel wall layers.

#### Installed contours and residual contacts

| Surface, left / right | Triangles | Verification |
|---|---:|---|
| Male middle pharyngeal constrictors | 8,520 / 9,878 | 2.309 / 2.198 mL. No crossings with the hyoid, stylohyoid, hyoglossus, posterior digastric belly, intermediate tendon, suprahyoid arteries or companion veins of the hypoglossal nerves. |
| Male suprahyoid branches | 456 / 456 | One continuous surface across the midline, two open lateral ports. No self-intersections. All 437 original branch–hyoid triangle pairs cleared. Only the original contacts at the lingual artery junctions remain. |
| Female posterior thoracolumbar fascia | 40,078 / 34,920 | No triangle intersections in the tested neighbourhoods of 889 / 859 parts. Lumbar positions, normals and faces retained. |
| Female latissimus dorsi | 20,910 / 21,454 | 127.514 / 129.366 mL. No intersections with the paired circumflex scapular arteries and veins or subscapular veins. Humeral groove samples remain within 0.025 mm. |

The male middle constrictors retain 103 / 139 vertex samples within 0.15 mm of the greater horns and 80 / 90 near the lesser horns. The arterial surfaces share six positions and six normals across the former midline gap. Each side preserves the source indices and vertex signs. Recentring keeps each lateral port within 0.000002 mm of its original location. The two ends have the same intersecting triangle pairs as before at the origins. A common lumen at the parent vessel junctions remains unverified. The female arterial records follow a different course. Their medial ends lie around 1,517.6 mm, below the model's hyoid body at 1,524.8–1,538.6 mm. They cross the thyrohyoid muscles and membrane. The left branch also crosses the thyroid cartilage, stylohyoid ligament and palatopharyngeus. The female routes need review together with their parent vessels.

The reconstructed thoracic surfaces reach 1,460 mm. Each has one connected component. The fit leaves 32 / 21 internal openings at obstructed regions and neurovascular passages. These are clearance contours, and several margins remain irregular. The superior medial margin narrows where extrinsic and deep muscles occupy the same space. The two thoracic surfaces remain separate from the preserved lumbar surfaces. Attachment contours, fine perforations and the transition between laminae are provisional. Local simplification removed 17,546 upper-sheet triangles from the initial fit.

In the female model, the anterior external vertebral venous plexus still intersects both inferior constrictors (243 / 280 triangle pairs) and both middle constrictors (83 / 286). Moving only the muscles or only the plexus introduced contacts with nearby fascia, ligament, vertebrae or oesophageal tissues. Those candidates were excluded. Residual latissimus contacts include thoracodorsal and dorsal scapular vessels, intercostal branches and nerves. The shoulder recesses and male pharyngeal notches remain visible. Changes in triangulation can increase the number of intersecting triangle pairs on an already intersected vessel face. No previously clear opposing face was crossed. The number of affected thoracodorsal artery faces stayed at 72 / 64, vein faces changed from 65 / 72 to 65 / 71, and nerve faces stayed at 130 / 148.

The four updated banks add 2,092 male triangles and 39,296 female triangles, or 31,564 and 423,082 compressed bytes. Verification included local renders and sections, source replay, coordinate welding for topology, self-intersections, neighbouring triangle comparisons and all-vertex winding tests against closed surfaces. Blender reported zero proper or coplanar crossings on 18 selected interfaces. Initial ray classifications in world coordinates disagreed with winding tests at near contacts. Local-coordinate ray tests with unpadded bounds classified all sampled points outside the closed comparison surfaces. Open partitions have no assumed interior.

Both models add A04.0.00.003–005 as attachment examples using the [common tendinous ring](https://pubmed.ncbi.nlm.nih.gov/35058545/) and [calcaneal tendon](https://pubmed.ncbi.nlm.nih.gov/25274919/). The selections illustrate separate muscle groups. They do not delimit insertion footprints. The direct counts are 2,636 male and 2,795 female terms, including 484 and 456 in A04.

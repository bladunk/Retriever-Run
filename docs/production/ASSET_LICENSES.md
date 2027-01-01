# Production asset provenance

Each manifest group points to a license record in this register. Existing license terms remain attached to their assets when cached, repackaged or redistributed.

| License reference | Runtime files and source | Treatment and obligations |
| --- | --- | --- |
| original | Game-authored rock meshes, Phase 02 supported timber, Phase 03 rooted timber, snowmobile, architecture, tree forms and landforms, wildlife, grasses, `forest-needles.webp`, UI, Field Notes paraphrases, forest-green temporary icon | Original project files. The temporary icon is a generic Labrador illustration. The approved Boyd artwork is pending. [Foliage atlas provenance](../../src/assets/environment/ATTRIBUTION.md) |
| code | Game-authored JavaScript and CSS, vendored npm output | Three.js and Supabase JS retain upstream MIT notices. The deployed game includes bundled dependencies through the reproducible lockfile |
| terrain-materials | Four mud/wood WebP maps from Poly Haven | CC0. Resized and packed into color and surface maps. [Material creators, source URLs and edits](../../PORTRAIT.md#asset-credits) |
| landscape-vegetation | Licensed tree cards and atlases from EFX and grass meshes and atlas from Nicholas-3D | CC BY 4.0. Preserve author names, links, change notices and license. [Files, source records and changes](../../src/assets/environment/ATTRIBUTION.md) |
| labrador | `src/assets/labrador.glb` and `src/assets/pointer.glb`, reshaped from the Labrador GLB by kenchoo and all of life, adapted via 3DPets, with retargeted Quaternius animation | CC BY 4.0 for both dog derivatives, CC0 motion. Phase 05 resculpted the bind meshes, exported larger embedded coats and added compatible retargeted clips. [Model source, changes and credit](../../PORTRAIT.md#asset-credits) |
| game-audio | Instrument recording bank, Canada Goose and Mallard recordings, procedural foley and score | Retain each recording’s own terms, including CC BY-SA for the edited mallard recording. [Track-level authors, source URLs, file paths and edits](../../AUDIO.md#recording-credits) |

The existing Settings credits link to model and recording credits. Asset inventory decisions in 5.3 stay part of the intake history. The supplied scans whose web redistribution rights remain unconfirmed stay outside the runtime. [5.3 asset inventory](../../ASSET-INVENTORY-5.3.md)

## Assignment 13 · Ozark Majesty

Original project geometry, colours and shaders in [ozark-valley.js](../../src/ozark-valley.js), Living Forest and the existing field and water passes. No new source download enters the runtime. Reused the installed forest, botany, masonry and earth maps without modifying files. The existing licenses, author links and digests still apply. [Study links](OZARK_MAJESTY.md#reference-study) point to NPS photographs used only for reference. The evidence contains project gameplay and two frames from the repository's experimental Waterworks film. All review media stays outside the content pack.

## Assignment 05 · Wilderness Encounters

`src/assets/encounter-banks.bin` is original project artwork generated with Three.js (MIT) and the existing Forge bench. Its 44 sections use the existing field texture layers and material credits. The bank shapes, brush, timber, planking, stone faces and farm structures are authored in `scripts/art/wilderness-banks.mjs`. Rebuild on Node 24 using `node scripts/art/obstacle-forge.mjs --banks`. The reviewed pack is 4,103,112 bytes with SHA-256 `cfcae5ca38bd6e89fe4064be7a5cc386e4a02257bc55f1d5c1243aab220424dd`. The offline manifest records it as original core content.

The field sheet and reel use local gameplay captures. DejaVu labels are baked into the review media. No font files, third-party models, new photographic sources or music were added.

## Assignment 04 · Obstacle Forge

`src/assets/obstacle-forge.bin` is original project geometry. The deterministic Node authoring script `scripts/art/obstacle-forge.mjs` uses Three.js (MIT), project timber profiles, fallen trees and low limbs. It builds the remaining pieces from splines, rings, cut faces, planks, leaf clusters, stone strata and steel fittings. The runtime reuses the field material and its existing texture credits below. No third-party meshes, new scans, generated pictures or reference photos were imported. Studio plates and the labeled field reel are review evidence only. The typeface in those baked labels is DejaVu, with no font files distributed.

Rebuild with `node scripts/art/obstacle-forge.mjs` on Node 24. The reviewed file has 3,482,452 bytes and SHA-256 `45c3709ea422d6765594532eecd79aa1e77ed2752c3e85d4626d4c8f0ea260d3`. The offline manifest identifies it as original.

## Intake and conversion

1. Record upstream title, creator, source URL, exact license and date checked, required attribution, original files and redistribution restrictions before converting. Save evidence with the asset review.
2. Clear public web distribution and repository redistribution. Honor share-alike for applicable adaptations and avoid incompatible attribution, trademark or character rights.
3. Record GLB/glTF skin, dimensions, animation channels and texture sizes. Optimize a local copy, preserve sources and note changes in the record. Keep raw packs and unnecessary binaries outside Git history.
4. Verify target triangle, decoded texture and draw-call costs. Export stable IDs, dependencies and territory membership. Publish the bytes through the Vite build so the manifest hashes what ships.
5. Inspect the asset on mobile-sized Chromium and WebKit and include physical device checks before final certification. Add the license record to this register and link the readable credits in the game.

## Application icons

The editable temporary SVG is `assets/source/temporary-retriever-icon.svg`. Approved artwork replaces the four PNGs below while the manifest identity, name, start URL and scope stay stable.

| Path in `public/icons` | Dimensions | Purpose |
| --- | ---: | --- |
| `retriever-192.png` | 192 × 192 | Standard |
| `retriever-512.png` | 512 × 512 | Standard |
| `retriever-maskable-512.png` | 512 × 512 | Maskable. Use opaque artwork and keep the head within the central 80% diameter safe circle |
| `apple-touch-icon.png` | 180 × 180 | iOS Home Screen |

Use the approved portrait on a deep forest-green background. Export square PNGs with density and crops appropriate to each size. Replace all four files, record owner approval and source, run the manifest/icon test and inspect the mask in installed views. These are stable public paths, and the generated content version changes when their hashes change.

Phase 03 uses original procedural geometry and the earlier licensed texture and foliage files listed above. Habitat references guided the modeling and contribute no downloaded artwork. No supplied scans without documented redistribution rights were included. [Habitat sources](TERRITORIES.md)

## Phase 03B field surfaces and original models

`field-surfaces` includes 20 scans acquired from Poly Haven. Each asset page showed CC0 1.0 Universal when checked on 2026-11-24. The source register lists the author or joint authors, individual download links, raw JPG byte counts and upstream MD5 checksums. Attribution is not required for these CC0 files. Original JPGs remain outside Git. The generated atlases use downsampling, tone equalization, wrapped padding and WebP encoding. Attribution for the earlier CC BY foliage remains under its own license. [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/) · [Provider terms](https://polyhaven.com/license) · [Individual source register](PHASE_03B_ASSET_SOURCES.json)

| Runtime output | Dimensions | Optimized bytes | In-game use |
| --- | ---: | ---: | --- |
| `src/assets/environment/field-surfaces/field-atlas-compact.webp` | 1,280 × 1,024 | 523,592 | Battery Saver, full territory route and structural finishes |
| `src/assets/environment/field-surfaces/field-atlas-full.webp` | 2,560 × 2,048 | 2,573,034 | Balanced and High, fine trail grain, shallow sediment, buildings, trees and selected hazard finishes |

Run `python scripts/prepare-field-atlases.py /path/to/original-jpgs src/assets/environment/field-surfaces` with Pillow to regenerate both variants. Place the 20 registered originals under their `id.jpg` names. The sources total **16,545,971 bytes** before conversion. WebP encodes raster detail only. Geometry is entirely project-authored and uses the existing optimized indexed/instanced formats.

Phase 03B original artwork includes log-course cabins and roof profiles, raised porches and braces, barn door framing, tractor lugs and fenders, conifer and cypress variants, and mountain buttresses. Their source lives in `src/migration-landmarks.js`, `src/expedition-props.js`, `src/art.js`, `src/forest-models.js` and `src/northern-horizon.js`. No new copy of an existing commercial model, photograph or branded object is bundled.

## Phase 04 Living Wilderness

All files are bundled locally for verified offline play. The redistribution sources below were individually checked for CC0, CC BY 4.0 or public-domain status. Credits for the new CC BY files also appear under **Living Wilderness credits** in Settings.

| Redistributed model | Author and license | Original and game sizes | Changes |
| --- | --- | ---: | --- |
| `src/assets/wildlife/living-mallard.glb` | vinish.dev · CC BY 4.0 | 2,408,260 → 371,508 bytes | Preserved six actions and field marks. Simplified 48,800 → 14,632 triangles. Meshopt and WebP at up to 512 px. [Source and license](https://vinish.dev/free-3d-models/birds) · [Source GLB](https://vinish-models.pages.dev/birds/mallard-duck.glb) |
| `src/assets/wildlife/living-eagle.glb` | vinish.dev · CC BY 4.0 | 2,999,668 → 419,060 bytes | Preserved six actions and wing markings. Simplified 60,783 → 17,619 triangles. Meshopt and WebP at up to 512 px. [Source and license](https://vinish.dev/free-3d-models/birds) · [Source GLB](https://vinish-models.pages.dev/birds/bald-eagle.glb) |
| Phase 04 deer, superseded in Phase 05 | Quaternius · CC0 1.0 | 1,007,564 → 148,876 bytes | Retained resting, grazing, walking, jumping and gallop clips. Removed duplicated and unused animations, batched materials and used Meshopt. [Model and license](https://poly.pizza/m/T6Cs7tmMHJ) · [Source GLB](https://static.poly.pizza/4b6c2a41-43c7-404c-ae37-e8c4645ff93b.glb) |
| `src/assets/wildlife/living-pheasant.glb` | warrenblyth · CC BY 4.0 | 4,662,264 → 494,560 bytes | Retained the rig and animation, re-encoded textures to WebP up to 1024 px, Meshopt. [Original and license](https://sketchfab.com/3d-models/f6d8887011314469b55f03a5807705db) · [Object file](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-048/f6d8887011314469b55f03a5807705db.glb) |
| `src/assets/wildlife/living-fern.glb` | Rob Tuytel and Rico Cilliers · CC0 1.0 | 1,146,361 → 161,356 bytes | 1K diffuse, packed AO and roughness, and normal maps. Simplified and repacked with Meshopt and WebP. [Source and license](https://polyhaven.com/a/fern_02) · [Original files](https://api.polyhaven.com/files/fern_02) |

The corresponding manifest references are `living-wildlife`, `living-vegetation` and `living-recordings`. Each recording below was converted to a compatible mono MP3 at 24 kHz. Settings exposes the names and sources.

| Game audio file | Author, source and treatment |
| --- | --- |
| `src/assets/audio/field-crane.mp3` | National Park Service Yellowstone Sound Library. Public domain. Trimmed to an eight-second excerpt. [Sandhill Crane recording](https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_Sandhill_Crane_-_001.mp3) |
| `src/assets/audio/field-pheasant.mp3` | US National Park Service recording archived with unknown individual credit. Public domain. [Common Pheasant recording](https://commons.wikimedia.org/wiki/File:Phasianus_colchicus.ogg) |
| `src/assets/audio/field-eagle.mp3` | US National Park Service Yellowstone recording. Public domain. [Bald Eagle recording](https://commons.wikimedia.org/wiki/File:Bald_Eagle_Yellowstone_National_Park.ogg) |
| `src/assets/audio/field-creek.mp3` | Fg2. Author dedicated the recording to the public domain. [Flowing water recording](https://commons.wikimedia.org/wiki/File:Flowing-water-100019.ogg) |

[CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/) · [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/)

## Phase 05 Deer Female

CDmir and TinyWorlds released the skinned doe and its embedded diffuse maps under CC0. Retriever Run converted the 5,359,688-byte Blender source into `src/assets/wildlife/living-deer.glb`, a 529,648-byte GLB with 4,784 triangles and two 1024-pixel WebP maps. The conversion recreated the diffuse material links, omitted the source camera, lights and ground, and kept baked idle, grazing and gallop clips. The rig is drawn as the leader of the existing deer encounter when prepared. Settings lists the original authors. CC0 permits redistribution and adaptation. [Creator's individual license and source](https://opengameart.org/content/deer-female) · [Blender source](https://opengameart.org/sites/default/files/doe.blend)

## Phase 05.1 Boyd and official branding

| File or family | Provenance and publication |
| --- | --- |
| Private photographic references | Six photos supplied by Boyd’s owner for approved visual derivation. Original photographs, backgrounds, personal inscriptions and metadata are excluded from the game and public evidence. Use the private intake policy for any additional photos. |
| `src/assets/boyd.glb` | A separate sculpt and coat treatment derived from the Phase 05 working Labrador’s existing CC BY 4.0 mesh. Retains the CC0 retargeted motion. Uses the licensed base coat atlas and project-authored color, pigment and fur shading. [Underlying mesh and animation credits](../../PORTRAIT.md#asset-credits) |
| Signature collar, Master Hunter vest and bandana | Project-authored geometry, material finishes and fitted variants. Collar hardware is visually referenced and left blank. |
| `public/icons/`, `public/branding/`, Phase 05.1 master and art studies | Original derived game illustrations based on the authorized dog references with image-assisted illustration. Marsh scenery, portrait compositions, and emblem were created for Retriever Run. Owner approval covers the final likeness and application artwork. Source photos remain private. |

## Phase 05.2 Gulf Coast art

| Input | Creator and terms | Runtime treatment |
| --- | --- | --- |
| [Stony Dirt Path](https://polyhaven.com/a/stony_dirt_path) | eye-candy.xyz, CC0 | Three 2K scans supply compact gravel color, normal XY and roughness |
| [Muddy Tracks](https://polyhaven.com/a/muddy_tracks) | Amal Kumar, CC0 | Three 2K scans supply damp trail and wheel-rut texture |
| [Damp Beach Sand 02](https://polyhaven.com/a/damp_beach_sand_02) | Dimitrios Savva, CC0 | Three 2K scans supply wet shoulder and shallow water-bed detail |
| [Dead Tree Trunk 02](https://polyhaven.com/a/dead_tree_trunk_02) | Jenelle van Heerden and Rico Cilliers, CC0 | Decimated shore debris. Blender bakes the diffuse scan into vertex pigment. The derivative shares the runtime field wood finish |
| Raised shelter, cattails, cordgrass and drake/hen forms | Original art scripted for Retriever Run | Blender meshes, quantized and merged or instanced in the field. The authored drake also replaces the simple mallard fallback body |

Poly Haven applies CC0 to these assets. Redistribution and adaptation are permitted, with credits retained here. The [input lock](../../art/gulf-inputs.json) records the exact source files, bytes and SHA-256 digests. `src/assets/environment/gulf-field-color.webp` and `gulf-field-pbr.webp` contain resized derivatives. `gulf-meshes.js` contains packed indexed meshes and baked pigments. Source scans, `.blend` work files and experimental KTX2 encodes remain in scratch. The existing prepared mallard, dog meshes, motion clips, Boyd derivatives, and their terms remain as previously registered. [Poly Haven license](https://polyhaven.com/license) · [Release intake procedure](ART_PIPELINE.md)

## Phase 05.3A Cypress canopy

The bald cypress, Spanish moss and palmetto geometry is original project artwork authored with `art/blender/cypress.py`. It reuses the existing forest foliage atlas and shared bark shading. The packed derivative is `src/assets/environment/cypress-meshes.js`. The source scene and intermediate GLBs stay outside the build. [Reproduction commands](../../art/README.md#reproduce-the-cypress-showcase)

## Phase 07 Lodge interiors and objects

The original illustrated interiors, decoy and pheasant carvings, study frames, maps, journals, medals, record plaques, rolled gear and stump are produced by `art/blender/lodge.py` with Blender 4.3.2. All geometry and materials are project-authored. `art/lodge-webp.py` converts the named render outputs into the 15 allowlisted `public/lodge/*.webp` derivatives. The migration chart is original Canvas 2D art. The Lodge reuses the approved derived Boyd portrait and emblem, fitted Kennel models and prior wildlife illustrations. [Reproduction commands](../../art/README.md#reproduce-the-evolving-lodge)

## Phase 08 Journal photographs

The `species-photos` content group contains three locally distributed WebP derivatives at 420 × 294. The published files have a portrait crop, orientation correction as needed, downsampling and WebP encoding. Image metadata was removed. The Journal credits link to each author’s Commons file and the license terms. The Phase 08 audit assigned stable keys and accurate category fallbacks to all 29 catalog species. The other 26 currently have schematic project-authored silhouettes. [Registry](../../src/species-artwork.js) · [Final portrait backlog](FINAL_VISUAL_BACKLOG.md#journal-portrait-queue)

| Runtime derivative | Artist and source | License |
| --- | --- | --- |
| `public/species/mallard.webp` · 30,702 bytes | Charles J. Sharp, [Mallard drake](https://commons.wikimedia.org/wiki/File:Mallard_drake_(anas_platyrhynchos).JPG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The standalone WebP derivative is redistributed under the same terms. |
| `public/species/wood-duck.webp` · 26,018 bytes | Arjan Haverkamp, [Wood Duck](https://commons.wikimedia.org/wiki/File:Aix_sponsa_-Ouwehands_Dierenpark-8a.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `public/species/alligator.webp` · 24,540 bytes | Judy Gallagher, [American Alligator](https://commons.wikimedia.org/wiki/File:American_Alligator_-_Alligator_mississippiensis,_Everglades_National_Park,_Homestead,_Florida,_January_31,_2022_(51858108563).jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

Phase 08’s wind, foliage, water and insect mix and its shorter reward cues are original runtime synthesis and composition. They use the existing cleared audio bank and creek recording. The identified recordings and their terms stay attached to the original files. [Recording credits](../../AUDIO.md#recording-credits)

### Opening Day Field Journal and field edges

- The 29 verified wildlife photographs have a per-file author, source, terms and transformation record. The catalog includes Creative Commons Attribution, Attribution-ShareAlike, CC0 and credited public-domain photographs. Derivatives retain the cited license, including ShareAlike on those photographs. The in-game Journal links to the author/source record and license. [Photo provenance registry](../../src/assets/journal-photos.json)
- The field-edge saltmeadow grass, prairie bunchgrass, buttonbush, willow scrub, exposed river rock and snowy talus are original project assets authored in Blender. Source geometry and vertex pigment are reproducible, and the packed project derivatives share an existing material. [Blender source](../../art/blender/opening-day.py)

## Southern Flyway RC.3

Original Retriever Run scenery authored in Blender from regional field references. The source and runtime derivatives are redistributable as part of Retriever Run. No source photographs, third-party meshes or new texture files entered the game. The forest atlas and other shared materials retain their existing attributions. [Southern Flyway provenance and build steps](WILDERNESS_SOUTHERN_FLYWAY_REPORT.md#asset-provenance-and-reproduction)

### Heartland RC.4

The PrairieSeedheads and WetlandRushes meshes are original Retriever Run assets. Source is in `art/blender/heartland.py`. The existing glTF Transform and Meshopt packer outputs `src/assets/environment/heartland-meshes.js` with 255 and 227 indexed triangles respectively. Regional photographs and survey imagery served as visual references. Runtime artwork uses original geometry, existing cleared materials and the existing terrain atlas. No reference photographs or author GLBs are distributed. Rebuild with `blender -b -t 2 --python art/blender/heartland.py -- <scratch>` and `node scripts/art/pack-gulf.mjs <scratch> <gltf-tooling> heartland`.

## Northern Frontier

`ShieldLichen` and `RockyMountainTalus` are original Retriever Run meshes. The [Blender authoring source](../../art/blender/northern-frontier.py) and [pack script](../../scripts/art/pack-gulf.mjs) reproduce the [runtime geometry](../../src/assets/environment/northern-frontier-meshes.js). No third-party meshes, photos, maps or recordings were copied from the [regional references](WILDERNESS_NORTHERN_FRONTIER_REPORT.md#territories). The two meshes use the existing terrain atlas. Forest silhouettes, the Reedwatch loon and landing, the layered ridges and shaders are original project art. Existing foliage and audio retain the earlier provenance and terms. The draft introduces no new texture or audio files.

## RC.6 Living World

The compact and detailed Ring-necked Pheasant meshes, crane flight silhouette, articulated wing panels, moose forms and motion routines are original project work, reproducible from [wildlife-art.js](../../src/wildlife-art.js) and [wildlife-motion.js](../../src/wildlife-motion.js). They use vertex-color materials and add no diffuse, roughness or normal textures. The archived CC BY 4.0 pheasant GLB remains covered by its Phase 04 credit. RC.6 no longer ships it in the offline package. The existing Mallard, Bald Eagle and doe rigs and their redistribution credits retain the asset records above. RC.6 holds animated horizontal root motion stationary relative to the encounter path and retimes selected clips. Existing legally cleared pheasant, crane and goose recordings are reused with spatial and cue timing changes. No research photo, video or recording was copied.

## RC.7 · Gun Dog

The signature Labrador is a further CC BY 4.0 sculpt of the game’s licensed working dog by kenchoo and all of life via 3DPets. Quaternius CC0 locomotion remains retargeted to the existing skeleton. The RC.6 runtime mesh was 893,212 bytes and the RC.7 runtime mesh is 953,856 bytes. Both use a 1536 × 1536 embedded coat. The material revision uses original anatomical pigment and short-fur shading. The Pointer and Boyd geometry, title and approved portrait derivatives retain their existing entries. [Model and motion sources](../../PORTRAIT.md#asset-credits)

The vest construction, textile shading, camouflage fields, collar details, bandana mesh and Kennel illustrations are original project work. Design reference photos and branded textile patterns are absent from the assets. These additions are generated from code and have no separately downloaded image, audio or mesh file. [Asset sizes and reference links](GUN_DOG_REPORT.md)

## RC.8 · Legacy interiors and exhibits

`public/lodge/interior-1.webp` through `interior-5.webp` are original ImageGen room compositions commissioned by Retriever Run. They were cropped to portrait, optimized from 1024 × 1536 to 960 × 1120 and encoded as WebP. Material and architecture references are listed in the art notes. No product logos or reference photographs are distributed with the room plates. [Art direction and derivative workflow](../../art/LEGACY_ART.md)

`bronze-flight.webp`, `skill-form.webp` and `certificate.webp` are original Blender renders by Retriever Run. The source models and their scene settings are in `art/blender/legacy-trophies.py`. `aurora-frame.webp` crops the project’s own in-game Northern Frontier renderer evidence. The existing Boyd imagery and Wildlife Journal photos retain their prior author and license entries.

## RC.9 · Masterpiece

| Asset | Source and author | License | Shipped form |
| --- | --- | --- | --- |
| Source Serif 4 | Adobe and contributors, designed by Frank Grießhammer. [Font source](https://github.com/adobe-fonts/source-serif) | SIL Open Font License 1.1 | Google Fonts Latin variable WOFF2, weights 400–700, 50,936 bytes. Original distributed binary, with offline [license text](../../src/assets/fonts/SOURCE-SERIF-OFL.txt). |
| Navigation line art | Original Retriever Run SVG paths | Repository terms | Inlined in the game JavaScript. |
| Marshland Run arrangements and synthesized foley | Original Retriever Run arrangement and synthesis | Repository terms | Uses the existing sample bank under the credits in [AUDIO.md](../../AUDIO.md). New sound beds and paw layers use generated PCM. |
| Field Journal photos, room plates, and wildlife calls | Existing photo, Legacy and Living World sources above | Existing licenses | Reused without replacing, modifying or re-encoding the underlying media. |

The review captures are documentation and add zero install bytes. RC.9 adds no source recordings, meshes or textures.

## RC.11 · Developer Command Center

Original project interface and test fixtures. Review screenshots and footage use existing licensed game assets and synthetic report data. Obstacle contact shadows now share the existing unit quad without changing the original material or textures. RC.11 introduced no third-party art, recordings, typefaces, meshes or textures. [Evidence index](evidence/command-center/REVIEW.md)

## RC.12 · Connected

Record cards and local photo compositions are original project code. They reuse the installed Lodge route drawing and already credited Lodge art and Kennel Labrador. The Kennel export includes the existing CC BY model attribution. No new third-party models, fonts, images or audio enter the installed package. [Visual evidence](evidence/connected/REVIEW.md)

## Wild Heritage additions

| Asset | Source and rights | Runtime use |
| --- | --- | --- |
| `forest-needles.webp` | Original Retriever Run foliage atlas. The original conifer and bark portions are retained. The original broadleaf branchlets are baked by `scripts/art/heritage-canopy.py`. No outside stock images enter the atlas. | One 1024² alpha WebP, 147,060 bytes. Shared cutout texture with a full RGBA mip estimate of 5.33 MiB. |
| `public/gear/*.webp` | 154 original in-engine studio renders made by `scripts/art/heritage-gear.mjs`. They incorporate existing approved Labrador/Boyd render assets and Retriever Run cosmetics. Existing canine source terms and Boyd reference restrictions above continue to apply. No photography, external marks or sampler metadata is embedded. | 360 × 248 WebP each, 1,690,136 bytes total. Individual SHA-256 hashes, bytes, paths and usage are included in the offline release manifest under `equipment-art`. |
| Forest branches, bank color and vest panels | Original project procedural geometry, shaders and construction detail. No imported mesh or texture. Existing environmental source attribution still applies. | Shared buffers, materials and current environment assets. |
| Photos, music and type | Existing licensed Journal artwork and sound library, with Source Serif 4 under OFL 1.1 and existing system fallback. | No new font, book images or audio package. |

## RC.12.1c · The Sporting Legacy

| Asset | Source and attribution | Published representation |
| --- | --- | --- |
| `public/lodge/sporting-room-1.webp` through `sporting-room-5.webp` | Original environmental plates generated for Retriever Run with OpenAI ImageGen. Art-directed for the five established tiers. | Five independently composed rooms, 1320 × 880 or 1152 × 768 WebP, with metadata stripped. Earned objects and Boyd’s existing authorized image are separate overlays. |
| `public/lodge/trophy-*.webp` | Original 16-object sporting collectible sheet generated for Retriever Run with OpenAI ImageGen. | Individual 256 × 220 transparent WebP derivatives, with separate species decoys, cast forms, plaques and medallion silhouettes. |
| `public/lodge/discovery-*.webp` | Original collectible illustrations generated for Retriever Run with OpenAI ImageGen from the project’s event and location descriptions. | Four clean WebP scene crops. The Journal’s licensed photography keeps its existing attribution. |
| `public/lodge/guide-*.mp4` and matching WebP posters | Retriever Run production renderer, guided on the local software WebKit fixture. Existing dog, animation and environment assets retain their entries in this ledger. | Five cropped H.264 demonstration clips and stills for offline instruction. Clips are silent. |

Generated artwork is listed by provenance and supplied as part of the requested game artwork. The previous Lodge plates stay in the Gauntlet rollback artifact. [Release report](SPORTING_LEGACY_REPORT.md)

## RC.12.2 · The Great Migration

| Deliverable | Origin and licensing |
| --- | --- |
| `public/cinematic/great-migration-1.mp4` and matching WebP poster | Original project edit and playback derivative of Retriever Run terrain, dog and animations, wildlife, fitted gear, medals and Sporting Legacy Lodge plates. The film is composed from real renderer captures and credited assets already distributed with the project. Source paths and capture instructions are in the release report. Existing source-asset terms and credit requirements still apply. |
| Opening score and foley | Original arrangement and sound design authored in `scripts/cinematic/score.py`. Steel guitar, plucked bass, banjo and drum use the CC0 samples already in `instruments.mp3`. The bow parts and movement foley are original synthesis. The U.S. National Park Service goose call and Fg2's public-domain creek recording are reused with fades and level adjustments. [Instrument and goose credits](../../AUDIO.md#recording-credits) · [Creek credit](#phase-04-living-wilderness) |
| Maps and typography | North America route plates derive from the original schematic in `src/lodge-map.js`. Caption glyphs are rasterized from Liberation Serif (SIL OFL 1.1) and DejaVu Sans (Bitstream Vera-derived license). No font binary is added to distribution for the film. |

The Labrador and animations retain their existing source attribution. [Labrador credits](../../PORTRAIT.md#asset-credits) · [Sporting Legacy rooms and objects](#rc121c--the-sporting-legacy)

## RC.12.2a · First Impressions

The master and `public/cinematic/first-impressions.mp4` are original project edits. The portrait poster is extracted from the actual Labrador render. Terrain, wildlife, fitted gear and Lodge footage retain the previously credited game source licenses. The field-map animation uses the existing route and schematic coastline. Rasterized caption type is Liberation Serif (SIL OFL 1.1) and DejaVu Sans (Bitstream Vera-derived license).

The cue in `scripts/first-impressions/score.py` is an original arrangement. It reuses the game's CC0 acoustic instrument bank, with original derived acoustic pads and stereo editing. The U.S. National Park Service Canada goose and Yellowstone sandhill crane recordings and Fg2's creek recording are public domain. [Audio sources](../../AUDIO.md#recording-credits) · [Living Wilderness recordings](#phase-04-living-wilderness)

## RC.12.3 · The Director’s Cut

- The opening uses the existing licensed terrain, wildlife, Labrador and fitted gear captured using Art Studio, the existing five Lodge room plates and earned exhibit fixtures, and a new schematic animation from the established route data. The actual Gauntlet section uses guided inputs in an isolated game renderer. These derivatives retain their source rights and attribution from this ledger. The edit, typography composition, animation and original score are game production assets.
- The score uses sustained cello and violin ensemble recordings from **VSCO 2 Community Edition** by Versilian Studios and contributors, dedicated under **CC0 1.0**. Six specific sources, a pinned upstream revision, conversion details and the full CC0 notice ship beside the score generator. The recordings are downsampled to lossless FLAC for reproduction, and pitched and mixed into the original cue. These source files are review assets outside the installed application. [Original upstream library](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) · [Exact source recordings](../../scripts/directors-cut/audio/SOURCE.md) · [CC0 dedication](../../scripts/directors-cut/audio/VSCO-LICENSE.txt)
- The cleared in-game instrumental bank supplies the acoustic guitar, bass and low percussion. Existing credited field recordings supply water, geese and cranes. Film typography is rasterized with Liberation Serif and DejaVu Sans. The raw font binaries are supplied by the capture environment and are absent from the deliverable.

## RC.12.3a · The Wilderness Awaits

| Asset | Source and production | Use and redistribution |
| --- | --- | --- |
| Marsh, Cypress Labrador, Platte floodplain, mountain lake and Labrador overlook | Original AI-generated cinematic artwork made for this release with OpenAI image generation. Five original plates are retained in the review evidence. The established yellow Labrador and title portrait informed art direction. | Used with the project’s rights in generated output. The new artwork represents cinematic scenes. No stock photo, outside photographer credit or live-renderer asset was added. |
| The Flyway atlas | Natural Earth II shaded relief, 1:50m, `NE1_50M_SR_W`. The editor reprojects the raster, grades it for paper and adds its own typography, graticule and fictional territory route. | Natural Earth data are public domain. [Dataset download](https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR_W.zip) · [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) |
| Crane and distant waterfowl movement, camera, atmosphere, title and editorial | New motion layers and compositions in `scripts/wilderness-awaits/`. C059 from the installed URW Base35 fonts and DejaVu Sans are rasterized into the film. | Project-authored editorial and motion. No font binaries are shipped in the film package. [URW Base35 distribution terms](https://github.com/ArtifexSoftware/urw-base35-fonts/blob/master/LICENSE) · [DejaVu license](https://dejavu-fonts.github.io/License.html) |
| Original 44-second score and final stereo mix | New harmony, melody, sample performance and cue timing. Uses already cleared Retriever Run instruments and field recordings, plus previously documented VSCO Community Edition CC0 cello and violin recordings. | Source credits and the prior licenses apply to the individual recordings. [Prior sample credits](../../scripts/directors-cut/audio/SOURCE.md) · [Score production source](../../scripts/wilderness-awaits/score.py) |
| Room scenes, collectible art, fitted gear and gameplay | Existing Sporting Legacy Lodge interiors and trophies, actual fitted vest, collar and bandana art and new fixed-step footage using the existing Gauntlet renderer. | Existing asset permissions and attribution apply. Sampled artwork, release footage and final production encode are listed in the shot inventory. [Evidence](evidence/wilderness-awaits/REVIEW.md) |

The optional file `public/cinematic/wilderness-awaits.mp4` and its verified poster are the only new in-game cinematic media. Full-resolution development plates, route source, soundtrack workflow and screenshots live outside the installed game.

## Wild Frontier · RC.13.2

| Manifest reference | Source | Use |
| --- | --- | --- |
| original | [frontier-horizons.webp](../../src/assets/environment/frontier-horizons.webp) | Runtime derivative of four project-owned OpenAI image-generation plates from The Wilderness Awaits. [Packaging script](../../scripts/frontier-horizons.sh) crops the sky and terrain in marsh, cranes, boreal and summit. No third-party stock or new font. The same texture supplies distant light for water. |
| code | Forest mesh variation, storm timber detail, shader code, atmospheric blending and animation offsets | Project-authored changes to the existing renderer. Existing asset credits and licenses for the Labrador, models, scanned materials, vegetation and fitted gear continue to apply. |
| review only | [Wild Frontier captures](evidence/wild-frontier/README.md) | Application and offline renderer output. No soundtrack or third-party review footage added. Excluded from the game manifest. |

## Untamed · RC.13.3

- `src/assets/environment/untamed-botany.webp` is original procedural game artwork. [Authoring script](../../scripts/untamed-nursery.mjs) draws tree groups, sedges, seed stalks, low brush, stones, leaves and shale from a fixed seed using browser Canvas paths. No downloaded images or new third-party license. It is an sRGB WebP in the terrain group with credit ID `original`. The checked-in file is authoritative because encoders may vary.
- The terrain, water and sky shaders, storm timber details, riderless machinery trim, movement refinements and additional batches derive from this repository. Existing source licenses still apply to the underlying atlas, scans, rigs, textures, type and equipment. No new animal likeness or private source. The accepted cinematic files have matching SHA-256 digests.
- [Complete delivery inventory](evidence/untamed/inventory.md). Captures are silent output from the game. Preview videos and rollback files remain outside the installed package.

## RC.14.0 · Operation Photoreal

The shared botanical texture `src/assets/environment/untamed-botany.webp` was regenerated from the project's original drawing commands in `scripts/untamed-nursery.mjs` using local Chromium. The new sheet keeps the 2048 × 2048 layout, with revised stand silhouettes and boundaries. SHA-256 `6596e7d0f7cd31ef3e0d20984e56d5a8c6fa1ceb312fceb9f3aa246f5030b62c`, 831,934 bytes. The previous sheet is in ef99da4. Tree, bank, terrain and shader changes are original project code. Existing scan, mountain, wildlife, canine, fitted equipment and film terms remain unchanged. No raw private reference material or study GLB is included. External field and game references in the [audit](PHOTOREAL_AUDIT.md) are for observation only. Evidence in [the gallery](evidence/photoreal/README.md) derives from the game, its existing distribution and local inspection tools. [Per-file inventory](evidence/photoreal/inventory.md).


## Assignment 09 · Living Forest

The new indexed wood, crown, root and understory geometry in `src/living-tree.js`, `src/forest-models.js` and `src/forest-floor.js` is original project work. Redistribute on the same terms as the game. The near cypress uses this generator. The existing Blender distance and palmetto meshes, original forest-needles atlas and scanned surface materials retain the licenses above. No new imagery, scan, commercial model, font or other runtime dependency ships with this change.

The [botanical study list](evidence/living-forest/references.json) records the 15 iNaturalist Open Data photos marked CC0 in the reference pass. Photos informed silhouette, branching, bark and habit. No pixels from them enter the game or the checked-in renders. QA model and gameplay sheets are derived from the project. The film captions are rasterized DejaVu Sans using the runner's installed font.

## Assignment 10 · Natural Light

Original project shader code, worker-generated single-channel canopy data and analytic contact shading. No new source imagery, external model, font, sound, library or texture ships with this change. All comparison frames derive from the project's rendered Hunt on the Living Forest and Natural Light branches. DejaVu Sans labels are rasterized into review material only. [Review evidence](NATURAL_LIGHT.md) remains outside the game package. Existing asset licenses and restrictions still apply.

## Assignment 11B · Confluence

The bank field, wave texture, projected stands, shader, far crop LOD and splash treatment are project code and generated data. They adapt the [Waterworks study](../../tools/waterworks/REPORT.md) and reuse the existing horizon and ground atlases under their original terms above. No new downloaded textures, third-party code, models or redistribution rights are required. The two silent review edits and sheets in [Confluence](evidence/confluence/) are captures of the licensed game, with DejaVu Sans titles rasterized outside the gameplay frame. No fonts or review media enter the game package.

## Assignment 12 · Southern Wilderness

Original project work in `src/southern-reaches.js`, `src/southern-banks.js`, `src/landforms.js`, `src/bank-water.js` and the related terrain and material edits. The blades, grass shelves, plank pier, flying silhouettes, grain storage, buttresses, knees, moss, snags and floating leaves are procedurally built from vertices and colors. No downloaded mesh, sound, font, photo, new texture or third-party dependency entered the playable package. Existing vegetation, water, sky and wildlife retain the terms above. Git records the editable source and revisions.

The [review media](evidence/southern-wilderness/) are captures of project builds. The comparison sheet also uses frames at 4 and 22 seconds from [our Waterworks reel](../../tools/waterworks/evidence/Waterworks.mp4), with [its original credits](../../tools/waterworks/ASSETS.md). Existing DejaVu fonts were used to rasterize evidence labels only.

Photographs consulted for composition and geographic checks only. No pixels, textures or derived meshes from these images are redistributed here. Attribution and individual terms remain on the linked file pages.

* Gulf — [Bayou Sauvage, Louisiana](https://commons.wikimedia.org/wiki/File:Avian_Diversity_-2010_12_09_Bayou_Savauge_LA.jpg), broken ochre margins, openings and unevenly spaced birds.
* Cypress — [Atchafalaya Basin](https://commons.wikimedia.org/wiki/File:Atchafalaya_Basin.jpg) and [cypress detail](https://commons.wikimedia.org/wiki/File:Cypress_%285494219143%29.jpg), dark reflected canopy, islands of floating plants and trunk fluting.
* Delta — [US 49 in the Mississippi Delta](https://commons.wikimedia.org/wiki/File:US_49_in_the_Mississippi_Delta_001.jpg), low horizontal fields punctuated by farm structures.
* Timber — [Bayou DeView, Cache River National Wildlife Refuge](https://commons.wikimedia.org/wiki/File:Bayou_DeView_watershed_-_Cache_River_National_Wildlife_Refuge.jpg), upright trunks, root flares and narrow mirrored gaps.
* [Living Forest botanical reference index](evidence/living-forest/references.json) for cordgrass, bald cypress, water tupelo and white oak.

## Assignment 15 · Operation Northern Frontier

The lake basins, cliff strips, outer conifer forms, shoreline details and shading are original project code. The changes reuse the project’s [frontier horizon atlas](../../src/assets/environment/frontier-horizons.webp), forest cutouts, field surfaces, existing wildlife models and Labrador. No new runtime art files, fonts, recordings, downloaded meshes or additional licenses. The existing source, editing and attribution records above still apply.

The [review](NORTHERN_FRONTIER.md) links the photographic studies. They informed terrain, lighting and composition only. No photograph or traced geometry from the study is included. The lab sheet uses crops of our original [Horizon](evidence/horizon/rockies.webp) and [Waterworks](../../tools/waterworks/evidence/rockies-comparison.webp) review images. The other frames are project gameplay. DejaVu Sans is rasterized for captions. [Review assembly and music](../../scripts/northern-review.py) uses a new instrumental arrangement with synthesized sustained notes and the existing CC0 guitar, bass, drum and banjo samples in instruments.mp3, indexed by [the original film cue](../../scripts/cinematic/score.py). See [recording credits](../../AUDIO.md#recording-credits). The music is confined to the highlight edit.

## Assignment 16 · Operation Changing Seasons

The front schedule, seasonal tints, cloud shade, precipitation motion and visibility code are original project work. No new art, dependencies, fonts, audio or network requests ship with the game. Existing terrain maps, regional forest and crop meshes, needle atlas, water stamp and shared horizon plate retain their recorded sources and terms. Review media use local game captures. The silent edits contain no external footage or recordings. DejaVu Sans labels are rasterized only in the review sheets and comparison film. [Font license](https://dejavu-fonts.github.io/License.html)

## Assignment 18 · Wildlife Alive

The lofts, wing panels, field marks, limb forms, wakes and motion edits in
[wildlife-plumage.js](../../src/wildlife-plumage.js), [wildlife-art.js](../../src/wildlife-art.js),
[wildlife-motion.js](../../src/wildlife-motion.js), [living-wilderness.js](../../src/living-wilderness.js)
and [wildlife.js](../../src/wildlife.js) are original project code. Git retains the editable
source at 648f8a6 with the alligator correction at 7ebbcaa. No new model, map, font, audio,
dependency, paid service or reference media enters the game. The older Gulf drake mesh
remains available to the environment. The new procedural encounter drake has its own mesh.

The review media are silent captures of the game and local studies. Existing GLBs
retain their source terms above, including the edited [vinish.dev birds](https://vinish.dev/free-3d-models/birds)
(CC BY 4.0), CDmir and TinyWorlds doe (CC0), and the adapted Labrador by kenchoo
and all of life via 3DPets (CC BY 4.0) with CC0 Quaternius motion. [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/).
Existing environment credits continue to apply. [Observation references](WILDLIFE_ALIVE.md#references-and-review-method)
were consulted independently and are excluded from the repository.

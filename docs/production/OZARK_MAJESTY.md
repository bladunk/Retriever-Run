# Assignment 13 · Operation Ozark Majesty

[Draft #82 against main](https://github.com/bladunk/Retriever-Run/pull/82) · [Three matched runs](evidence/ozark-majesty/comparison.mp4) · [Close views](evidence/ozark-majesty/detail.jpg) · [Prototype and game](evidence/ozark-majesty/waterworks.jpg)

Watch the far bank at 0–7 s, then the left-hand gravel margin at 7–14 s and the opening into Farm Country at 14–21 s. The left column is Southern Wilderness, the right column is this draft. The most successful change is the scale of the valley. A narrow grey strip between evenly spaced trees has become a pool under pale cliffs. A second tier of trees sits above the river. Limestone still reads as squared blocks in places, especially along the bottom of the right wall. The wet trail can look straight and the green pools can show broad patches of reflection.

## Reference study

| Distance from trail | Photographic evidence and decision |
| --- | --- |
| Near, 4–10 m | [Buffalo gravel](https://www.nps.gov/common/uploads/grid_builder/buff/crop16_9/D52CB9FE-B289-AD70-CBE4C641429EA677.jpg) and [Current River](https://www.nps.gov/common/uploads/structured_data/3C818ACD-1DD8-B71B-0B91F9B923E1E7A7.jpg). Warm submerged shingle gives way to blue-green pools. Keep a dark wet toe, clusters of larger stones, roots draped over stones and broken foam where current passes across shallow ground. |
| Middle, 8–30 m | [Buffalo Point](https://www.nps.gov/common/uploads/grid_builder/buff/crop16_9/4A3A7BB9-C8F8-533F-C2BC7B315E1658DD.jpg) and [Skull Rock](https://www.nps.gov/common/uploads/structured_data/3C7AAF4E-1DD8-B71B-0B9952E34C998383.jpg). Dark vertical staining crosses beds of different thicknesses. Scrub colonizes seams and rounded debris collects below undercuts. |
| Woodland | [Arkansas forest](https://www.nps.gov/buff/learn/nature/images/vuajek83.jpg), [Current and Jacks Fork floating](https://www.nps.gov/common/uploads/structured_data/B31B4115-D6A6-D038-EEECBC5D84171EB0.jpg) and [Ozark fall trail](https://www.nps.gov/common/uploads/grid_builder/ozar/crop16_9/3C6D2942-A948-1472-58425DBF980D9E2B.jpg). Warm light, pale branches, yellow leaves and cool green understory coexist. Keep the darker side of the canopy and ferns at dry bank pivots. |
| Far, 30 m to skyline | [Riverways autumn bend](https://www.nps.gov/common/uploads/grid_builder/ozar/crop16_9/027280B7-DB83-44FC-2A1D1BD88A575205.jpg) and [Steel Creek](https://www.nps.gov/common/uploads/structured_data/3C7D6A90-1DD8-B71B-0BD085428D039686.jpg). Wooded hills overlap and flatten into cool haze, with intermittent views of pale rock at the water. |

[Buffalo National River](https://www.nps.gov/buff/index.htm) and [Ozark National Scenic Riverways](https://www.nps.gov/ozar/index.htm) photographs were used for visual research only. The Jacks Fork reference is the park's shared two-river caption. It does not identify the individual reach.

## Revision notes

1. Watched the [experimental Waterworks film](../../tools/waterworks/evidence/Waterworks.mp4) at 35–50 s. Its low, wide view and close pass along the water expose submerged rocks, broken reflections and a nearly uninterrupted foreground. The portrait camera has to reserve most of that area for the dog, treats and mandatory cues. First tried an open channel on both sides. During the recorded approach the trail became a causeway, green hills cut across the bluff and bright sky filled the river.
2. Raised the opposite bank and tucked the slope behind the folded stone surface. Seed 17 showed a much clearer opening, but exaggerated green-blue pools and tall, sharp crown cores competed with the crossing. Five seconds of Balanced motion peaked at 172,576 triangles.
3. Subdued the water and shortened the cores. The next seven-second pass peaked at 182,144 triangles. The first fracture treatment made a conspicuous masonry grid. A new mesh test also caught two overlapping exposures submitting 1,344 triangles in one tile.
4. Broke up and softened joints, shortened competing faces, added pockets of folded scrub and moved the closest stand back to give low branches space to spread. Rechecked moving frames at all three seeds. Seed 17 peaked at 178,562 triangles. A few narrow crowns and conspicuous cuts remain in silhouette. The green and copper rhythm is more convincing when moving than the isolated leaf shapes are close up.

The four exposures crest about 125, 295, 433 and 595 m into the region. Continuous elevations and cut geometry align across tile boundaries. Position and broad timing follow the existing curves. Seeded jointing, bars and trees vary around that profile. The habitat uses the existing worker batches, two forest instances per tile group, water grid and sun masks. The 3.08 m protected half-width, signed hazard water, chase camera, simulation, controls, save format and competition paths are unchanged.

The river shares Waterworks waves and the existing nearest-stem projections. Refraction samples the ground colour, with depth-dependent attenuation, directional crests and shallow riffles. Rock reflections approximate bank colours and can miss specific ledges. Foam follows depth and current, so individual boulders lack tracked wakes. Retained the existing fern, litter, brush, timber and young-tree systems. No planar render, new sampler or per-frame terrain rebuild. See the [license register](ASSET_LICENSES.md).

## Moving comparisons

[Matched traces and counters](evidence/ozark-majesty/matched.json) · [Contact, replay and lane surveys](evidence/ozark-majesty/surveys.json)

| Balanced · 320 × 568 | Peak calls, 12 → 13 | Median triangles | Peak triangles | Frames above 180k |
| --- | ---: | ---: | ---: | ---: |
| 17 · 126.5–133.5 s | 79 → 79 | 167,656 → 165,486 | 182,566 → 178,562 | 9 → 0 |
| 7 · 134–141 s | 75 → 74 | 164,443 → 161,042 | 183,900 → 178,065 | 4 → 0 |
| 31 · 144–151 s | 81 → 80 | 176,272 → 169,106 | 196,730 → 191,716 | 40 → 23 |

Captured 84 unique frames per side per seed, ticking from 10 to 840 at 120 Hz. Both builds received the same guided Wildcard input schedule and natural weather. Checked identical actions sent and executed, obstacle appearances, final ticks, distance and mode. Each pair matched 43 recent camera samples for time, distance, lateral position and yaw to 1e-10. Visibility counters for scenery may differ. Chromium software WebGL under Mesa, DPR 1, 12 captures per simulated second. This controls game speed during the recording. It provides no evidence of native frame rate. The Farm transition still deserves profiling.

## Verification and ownership

Codex owns the branch from main 184a7f7 through runtime 873278e. Browser build labels are 8de3f54 and 1241bce. [CI](https://github.com/bladunk/Retriever-Run/actions/runs/52764426152) passed 332 tests, build and production verification, with deployment skipped. Local manifest 99c08cb8137d3d75bf44 has 326 files and 30,777,420 required bytes. The deployment configuration changes build identifiers.

The two stress suites covered 10,000 sessions and 100,020 scenarios. Independent Gauntlet comparisons agreed through two hours. Terrain rays found no gap over 10 cm at 584 tree pivots including 45 Ozark samples. Both checkouts passed 16,530 observations across 114–156 s on three seeds in both detail settings, including 10,836 in Ozark itself. All three lane positions were modeled with comfort on. Zero blocked, clipped or never clear, minimum modeled margin 0.804 s. This includes solid and detail meshes plus nearby trees, excludes geese, and cannot establish player recognition, every root tip or device visibility.

## Physical iPhone acceptance still required

- [ ] Record model, iOS, Safari or Home Screen, battery, thermal state, preset, seed, comfort and build. Start cold, then replay warm.
- [ ] In portrait, check all three lanes through the Timber sign, cliff shadow, ford and Farm handoff. Try both comfort settings and last viable jumps, slides and lane changes. Look for clipped cues, pale leaf fringes and water mistaken for a playable hazard.
- [ ] Watch canopy and toe contact through turns at Low, Balanced and High. Check sun changes on the Labrador, auto-level transitions, frame percentiles, heat, sustained memory and battery over at least ten minutes.
- [ ] Back up local saves. Verify older progress, offline launch, background/resume, ten restarts, interrupted pack recovery and rollback on an approved build before release.

Assignment 14 should start with the Farm handoff counters and device traces. Profile the approach with crops, forest and encounter geometry before adding art. Revisit angular ledges, high-contrast leaves and proximity of river reflections to stones if the phone budget allows. Close the draft to retain main. No merge, deployment, external preview, service update or competition change.

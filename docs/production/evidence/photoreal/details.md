# Photoreal · close review

[Running views](README.md) · [Full assessment](../../PHOTOREAL_AUDIT.md) · [Benchmarks](bench/summary.md)

## Actual renderer

Watch [the entire Ozark bend](ozark.mp4) first. The same course is visible twice with Untamed at left. Look behind the root hazard, through the changing profile of the far shore and across the outside of the bend. Then [compare Low on the left to High on the right](presets.mp4) in the Gulf. The first difference is in foreground cover and the reaction of the ground to light. The loping Labrador and hazard times should agree.

These unscaled crops place the earlier image above the newer image. The stride, crossing and approach strips use moving gameplay frames. The ground strips use the matched High portraits in the gallery.

| Subject | Where to look |
|---|---|
| [Labrador stride](details/stride.png) | Ten steps in time from ticks 10–100. Check the light on the outside of the shoulders, separation from soil, the ears and gathering hind legs. |
| [Water, root and log shapes](details/crossings.png) | The edge of the crossing remains easy to identify. Some root silhouettes still repeat and the drivable area remains wide. |
| [Low banks and long sightlines](details/flyway.png) | The same four game ticks in open country. Compare grass layering and the slope. |
| [Soil](details/soil.png) | Gulf, Cypress, Delta, Farm and Sandhills. Inspect the breakup of the streaks across the width of the trail. |
| [Stone and snow](details/stone.png) | Boreal, Foothills, Wilderness, Larch basin and Subalpine meadow. Check the transition from moist earth to loose stone and ice. |

### Lighting found in motion

The four Low pairs here compare two Photoreal iterations. Left is e9b6fe9, right is e334f30. They isolate wet-bank glare. Neither is Untamed. The first angle is a control with no clipped whites in the measured band. The renderer skips the normal map on Low. The new roughness floor on wet gravel broadens the specular reflection on the bank, preserving the center track and water.

[125.025 s](studies/bank-15003.webp) · [128.175 s](studies/bank-15381.webp) · [139.2 s](studies/bank-16704.webp) · [147.075 s](studies/bank-17649.webp)

[![Wet bank in motion](studies/bank-16704.webp)](studies/bank-16704.webp)

At those four times respectively, the count of decoded pixels with luma ≥240 in the full x range and y 180–336 fell from 0, 6, 31 and 129 to zero in each case. That is a narrow image check including props. It cannot judge whether every surface looks natural.

## Wildlife in the game

These are WebKit High encounters. Untamed is on the left. The same planned encounter can resolve on a slightly different animation frame. They are useful for scene context and silhouette, not a synchronized motion comparison. The deer rig was preserved.

| Species | Approach | Encounter |
|---|---|---|
| Mallard | [Gulf](fauna/mallard-approach.jpg) | [Water](fauna/mallard-animal.jpg) |
| Deer | [Farm](fauna/deer-approach.jpg) | [Field](fauna/deer-animal.jpg) |
| Crane | [Platte](fauna/crane-approach.jpg) | [Air](fauna/crane-animal.jpg) |
| Eagle | [Foothills](fauna/eagle-approach.jpg) | [Ridge](fauna/eagle-animal.jpg) |

[Flight sequence in reading order](fauna/crane-flight.jpg). At this distance the group is clearer than individual feathers. The existing shot cannot establish the quality of every fallback.

## Fixed Art Studio inspections

These developer views are not normal running footage. They use Chromium High, 390 × 693, seed 7, one sample per second. Scene, light, offset and camera are held constant across a pair. See [settings and measurements](studies/settings.json). The after side for the two Ozark inspections includes the final mapping correction. The other after images document the stage before that correction.

| Pair | What to inspect |
|---|---|
| [Grove](studies/ozark-grove-0.webp) · [a second later](studies/ozark-grove-1.webp) | Original clipped flat stands at left, new rooted branches on a slope at right. The new crowns have better depth and still look angular. |
| [Rain by the Ozark river](studies/ozark-river-0.webp) | A crossing of the tree line, shore plants and a branch hazard. |
| [Coast dawn](studies/coast-dawn-0.webp) · [Delta mist](studies/delta-mist-0.webp) | Low rim light and depth through the cottonwoods. |
| [Prairie rain](studies/prairie-rain-0.webp) · [Boreal snow](studies/boreal-snow-0.webp) | The ground under the tree line. Look for an artificial boundary at the shoulders. |
| [Sunbreak](studies/mountain-sun-0.webp) · [Aurora](studies/aurora-0.webp) | Cloud shadow and intermediate relief. The rare aurora is deliberately selected here. |
| [Side gait](studies/side-run-0.webp) · [second sample](studies/side-run-1.webp) | Coat grazing light and ground shadow. The side framing cuts off part of the muzzle. Use the actual stride strip above for timing. |
| [Crane](studies/flight-0.webp) · [second sample](studies/flight-1.webp) | The shape of the primaries against a busy background. The local camera is much closer than the normal encounter. |

### What the side view caught

[Earlier](iterations/pc7-uv.jpg) · [Corrected](iterations/pc8-uv.jpg). The original ring mapping took two almost coincident arcs through the leaf texture and stretched the narrow gap over the entire side of each crown. The revised rings use two radii, with unchanged triangle count and vertex positions.

[![Grove study](studies/ozark-grove-0.webp)](studies/ozark-grove-0.webp)

[Working frames from the earlier iterations](iterations/). These are development records. Use the paired gallery and actual running capture to evaluate the current game.

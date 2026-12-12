# Photoreal · visual audit

[Implementation and limits](PHOTOREAL_REPORT.md) · [All matched views](evidence/photoreal/README.md) · [Ozark bend](evidence/photoreal/ozark.mp4) · [Iteration frames](evidence/photoreal/iterations/)

## Baseline judgment

The attractive parts of Untamed are already present at the first turn. There's a real sense of early light on water. The far mountains, low sky and the silhouette of the retriever sell the journey quickly. They also set a high bar for the things passing closest to the camera. That's where the illusion fails first.

* **Environment art.** Look past the gold. Many trees meet an almost level water plane with no intermediate bank. Several forest edges look like a hedge with a straight top. The Ozark portal at 133 s actually understates the problem. Watch the skyline separate into planes before and after it.
* **Technical art.** Making the foliage sheet larger would preserve the rectangular edge. Full trees were often excluded by elevation. Some surviving outer trees were intentionally reduced to cards. More detail in all batches is wasteful at game speed.
* **Nature photography.** The lighting in fog is too even across near, middle and far surfaces. The Labrador silhouette sometimes merges into ochre soil. Look for patches of sky between leaves, atmospheric layering, directional shade and a visible point of contact under each animal.
* **Game design.** A bright crossing is a decision. Similar light bands on the road create false cues. The shapes of the tall root ball and ankle-high log must read even behind spray and at the highest speeds. A visually empty corridor is useful only if it still feels part of the forest.
* **Graphics engineering.** A good-looking single position can mask transient silhouette changes, geometry peaks and overdraw. The GPU cost of extra leaf samples and opaque ground reads matters even when draw calls are unchanged.
* **First impression.** The coast and high country stand out. In between, the repeated road width, regular stump silhouettes and hollow expanses in the wetlands suggest scenery flanking a track. A photographically detailed skyline makes the sparse foreground more obvious.

## Ranked deficiency register

Rank reflects perceived prominence multiplied by how often the issue appears. Costs below are expected effects unless measured. Select the location to inspect the original render. **Reduced** means a visible issue still remains. **Open** is a remaining limitation or a risk to verify.

| Rank · severity | Location and evidence | Diagnosis | Response and residual | Cost or next check |
|---|---|---|---|---|
| 1 · high | [Ozark](evidence/photoreal/before/ozark-clean.jpg) at 120–150 s | Water rejection and outer placement leave isolated thin cards in front of a smooth scarp. | **Reduced.** Dry shelf, opposing bluff, root flares, real forks, alternate oaks and maples. Recessed distant cross stands still visible obliquely. | High +37,144 triangles at 133 s. Inspect midday heat. |
| 2 · high | [Delta](evidence/photoreal/before/flyway-clean.jpg), [Parklands](evidence/photoreal/before/parklands-clean.jpg), broadleaf groves | Clipped cell tops, crushed backfaces and opaque tufts read as flat clumps. | **Reduced.** Rebuilt sheet, uneven boughs, crossing sprays, light through foliage. Distant trees still share profiles. | Same texture dimensions. Alpha overdraw needs GPU inspection. |
| 3 · high | [Platte](evidence/photoreal/before/platte-clean.jpg) through [prairie](evidence/photoreal/before/prairie-clean.jpg) | Repeating bright transverse bands and uniform edges suggest bumps. | **Reduced.** Removed sine shading, broke up compaction with a rotated scan at a second scale and mixed organic margins. Road geometry remains regular. | Additional reads in non-board terrain, including boundary blend. |
| 4 · high | [Timber](evidence/photoreal/before/timber-clean.jpg), [Boreal](evidence/photoreal/before/boreal-clean.jpg) | Crown bases, ground and mist occupy similar values. Tile-local shade can stop abruptly. | **Reduced.** Baked root, trunk and crown terms, eased out at tile edges. Increased light separation, kept clear lanes. Cross-tile shadows still fade. | Worker vertex calculation, no shadow texture. Inspect contrast on phone. |
| 5 · high | [Sandhills](evidence/photoreal/before/sandhills-clean.jpg) and open country | Smooth mounds and sparse distant low silhouettes lack local relief. | **Partial.** Higher-resolution stand profiles and mineral breakup help. Dunes still smooth and grass cards can read as tufts. Next add irregular tussock clumps in a fixed buffer. | More silhouette vertices. Real grass also increases fill. |
| 6 · high | [Foothills](evidence/photoreal/before/foothills-clean.jpg) and [Rockies](evidence/photoreal/before/mountain-clean.jpg) | Foreground has less relief and illumination detail than mountain backdrop. | **Reduced.** Chutes, varied forest limit, rock tint and less granular ice. Valleys lack the distant plate’s geological detail. | Extra procedural relief math, no new plate. |
| 7 · medium | [Gulf](evidence/photoreal/before/gulf-clean.jpg), [Cypress](evidence/photoreal/before/cypress-clean.jpg) and running dog | Coat reads as flat ochre on similar ground. A fixed shadow and synchronized ears weaken weight. | **Reduced.** View-dependent guard light, phase ear and tail settling, drive and landing shadow. Foot slip at high speed remains unquantified. | Small per-fragment cost, same rig and skin. |
| 8 · medium | [Manitoba](evidence/photoreal/before/manitoba-clean.jpg), [Dakota](evidence/photoreal/before/dakota-clean.jpg) | Straight water margins and disconnected weeds. Reflected dark stands hold their shape too well. | **Partial.** Cross reeds follow the ground, open sky interrupts the reflected stand. Further work needs connected slough margins. | More margin vertices and a few water operations. No reflection render. |
| 9 · medium | [Farm](evidence/photoreal/before/farm-clean.jpg) during heavy rain | Road goes dark, field edges too regular and distant equipment tiny. | **Partial.** Sky fill, wet soil scale variation and groves. Add weathered machinery silhouettes near field entrances in another pass. | More assets would require culling. |
| 10 · medium | [Platte](evidence/photoreal/before/platte.jpg), waterfowl and raptors | Wings use similar timing. A flock can look synchronized in silhouette. | **Reduced.** Different short and broad-wing recovery, delayed tips and glides. Existing rigid silhouettes and authored deer unchanged. | Pose math only. Need high-rate footage. |
| 11 · medium | [Late pass](evidence/photoreal/before/alpine-8.jpg) | Faceted rocks and stump repetitions, occasional questionable ground contact. | **Open.** Reserve authored variants for a matched collider, visual center and contact review. No confirmed collision fault or changed hitbox. | Mesh and instance pools must stay bounded. |
| 12 · medium | [Cypress](evidence/photoreal/before/cypress.jpg), [shaded bends](evidence/photoreal/before/boreal.jpg) | Silhouette overlap, haze, possible LOD flashes, shimmer or seam leakage between samples. | **Open risk.** Preserve cameras and lane clearance, check timer and rays, verify on-device. No universal occlusion guarantee. | Add object ID and screen coverage in local captures. |
| 13 · medium | [Endless](evidence/photoreal/before/alpine-6.jpg) | Repeated plate in persistent high country. | **Open.** Nine landscapes retained. Vary the middle distance first. No change to route or weather logic. | More relief or matte layers require streaming. |
| 14 · low | [Wetland](evidence/photoreal/before/dakota.jpg) and [snow](evidence/photoreal/before/alpine-3.jpg) | Precipitation, mist and ice simplify at grazing angles. | **Partial.** Adjusted fog and ice relief. No new wind simulation, local volumetrics or particle contact solver. | Alpha blending, thermal cost and visibility risk. |

## Field direction

The [territory registry](TERRITORIES.md) defines the compressed geography. These are art references, never source files shipped in the game. Review included site imagery and habitat descriptions where available. The older USGS pages did not all return usable pages. A reserve is a regional analogue, not a claim that a specific landmark is on the route.

| Territory | Reference and visual rule |
|---|---|
| Gulf | [Breton](https://www.fws.gov/refuge/breton) · Light through straw-colored cordgrass, low islands and open golden tidal water. Keep the low sun. |
| Cypress | [D’Arbonne](https://www.fws.gov/refuge/darbonne) · Lift pale trunks and knees out of dark still water. Keep vertical gaps in the mist. |
| Delta | [Cat Island](https://www.fws.gov/refuge/cat-island) · Floodplain mud, high cottonwoods and low willow cover set back from the levee. |
| Timber | [Bottomland hardwood swamp](https://www.fws.gov/glossary/bottomland-hardwood-swamp) · Broad oak structure, leaf tannins, wet bark and flat waterlines. |
| Ozark | [Ozark National Scenic Riverways](https://www.nps.gov/ozar/index.htm) · Pale eroded bluff opposite low gravel deposits, oak and maple above clear water. |
| Farm | [Homestead](https://www.nps.gov/home/index.htm) · Broken crop margins against straight working fields. Dark tracks lead to recognizable farm structures. |
| Platte | [Rowe Sanctuary](https://rowe.audubon.org/) · Broad exposed pale sand, narrow moving water and negative sky space for cranes. |
| Sandhills | [Valentine](https://www.fws.gov/refuge/valentine) · Sweeping grassy dunes enclosing moist hollows. Reserve woody growth for sheltered ground. |
| Potholes | [Arrowwood](https://www.fws.gov/refuge/arrowwood) · Irregular pond rims and mixed grass at several heights. |
| Northern Dakota | [Des Lacs](https://www.fws.gov/refuge/des-lacs) · Colder sloughs and longer sky reflections, stubble and distant agricultural outlines. |
| Manitoba | [Oak Hammock](https://www.oakhammockmarsh.ca/) · Layered reeds broken by pools, broad horizon and reflected sky. |
| Parklands | [Riding Mountain](https://parks.canada.ca/pn-np/mb/riding) · Pale trunks in clustered golden aspen beside long grass. |
| Boreal | [Prince Albert](https://parks.canada.ca/pn-np/sk/princealbert) · Tall green-black conifers, sheltered lake, moss and exposed rock. Keep a readable corridor. |
| Foothills | [Waterton](https://www.parks.canada.ca/pn-np/ab/waterton/nature/environment/bas-haut-bottom-top) · Shift from rolling close slopes to stream cuts and exposed ridges. |
| Wilderness | [Banff](https://parks.canada.ca/pn-np/ab/banff) · Blue shadow under snow, glacial turquoise, distant stratified walls and an uneven conifer limit. |

[theHunter](https://callofthewild.thehunter.com/) provided a useful example of light catching an animal’s outline against a darker habitat. The Rockstar landing page did not supply comparable environmental frames in this session. Neither title supplied game assets, exact compositions or measured rendering targets.

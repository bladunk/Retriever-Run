# Assignment 08 · Operation Terra Nova

[Moving comparison](evidence/terra-nova/matched.mp4) · [Inputs and camera checks](evidence/terra-nova/shots.json) · [Main survey](evidence/terra-nova/before.json) · [Candidate survey](evidence/terra-nova/after.json) · [Physical acceptance](#physical-iphone-acceptance)

Codex owns the isolated terrain worktree on `codex/08-terra-nova`, RC.14.0. Base and rollback point are merged #70 `be917d8`. Runtime and survey checkpoint is `4d3aefe`. No imports from parallel assignments. Reconcile the progress entry and review any overlapping material or terrain edits with the integrator after peers land. To withdraw the candidate, close the draft. If integrating later, revert the terrain checkpoint as a unit and rebuild from the approved revision.

## Ranked gameplay audit

1. **The corridor dominates the lower half of the screen.** At dog height the fixed wet bands, farm-like double rut and repeated transition to dark grass reinforce two straight rails. The foreground scrolls past continuously while a landmark lasts seconds. Break up the apparent width first.
2. **The near shoulder has little relief before a sudden drop.** The same floor extends 3.08 m on either side. At the Ozark crossing the distant ridge cannot explain the level, dark strip underfoot. A pale shingle fan on one bank and rock shelves on the other anchor the ford and break the repeated composition. Keep the flat contact envelope for jump and slide timing.
3. **Soil contact fails on bends and steep banks.** Tree roots, rock patches and reed bases used the continuous height function even where the coarse drawn triangles bridged a depression. Some placements rotated their full lateral offset beyond the 5.5 m terrain warp limit. This was most severe on distant alpine slopes. A pivot gap flags a risk, not necessarily a visible air gap under every model.
4. **Surface scale repeats through obstacles.** Persistent paired ruts read as guidance marks. At speed, repeated gravel and identical left/right framing make the hazard appear pasted over the route. Retain the recognisable wet cues for High Water, vary wear and interrupt the return of turf, litter and sediment across the shoulders.
5. **Tile lighting can change across an otherwise closed join.** Adjacent positions matched on main. One-sided edge normals and a shadow fade measured after bending could disagree at the join. Check these on long wet views before attributing every line to cracked geometry.

### Territory review and reference guide

The audit combines the [existing territory gallery](evidence/untamed/after/), production code, a fresh 60-tile main survey and the gameplay samples below. The width column measures the first 50% soil-to-bank mask crossing on each side, summed in metres, P10–P90 over 240 half-metre rows per territory. It describes the material before fragment breakup. Lane spacing remains 2.3 m. Gaps count tree pivots more than 10 cm above the actual warped triangles on main. All candidate rows had zero above that threshold.

| Territory | Main → candidate width | Gaps | Dominant problem during approach and response |
|---|---|---:|---|
| Gulf Coast Marsh | 5.62–6.30 → 5.32–6.97 | 2 | Parallel wheel bands beside tidal water. Weaker tracks and low scalloped silt margins. |
| Southern Cypress Swamp | 5.63–6.30 → 4.00–6.06 | 15 | Raised brown causeway. Hummocks, low roots and dark recesses between knees. |
| Mississippi Delta | 5.61–6.31 → 6.32–8.27 | 3 | Both levee faces read alike. Broader splays of ochre sediment at drains. |
| Arkansas Flooded Timber | 5.62–6.32 → 4.30–6.43 | 21 | Straight duff boundaries detach trunks from the trail. Forking roots and litter enter in patches. |
| **Ozark River Country** | **5.62–6.29 → 5.16–7.19** | **16** | Brown road between repeated stone walls. Opposing gravel lip and bedded rock, broken pale bars and a changing bank toe. |
| Midwest Farm Country | 5.94–6.77 → 5.78–8.00 | 6 | Rut lines run through every ditch. Retain agricultural wear but vary the headland and outwash. |
| Platte River Valley | 5.99–6.82 → 5.66–8.06 | 11 | Broad uniform sand between channels. Light fans spread back from the braids. |
| Nebraska Sandhills | 6.04–6.80 → 4.22–6.35 | 2 | High dunes stop at a level shelf. Lower grass rolls meet the tread. |
| Dakota Prairie Potholes | 6.02–6.96 → 3.50–5.71 | 0 | Two straight grass lines divide the basins. Long turf incursions narrow the visible path. |
| Northern Dakota Wetlands | 6.02–6.84 → 5.07–7.29 | 5 | Level reed apron. Shallow cuts open the edge of the slough. |
| Manitoba Marshlands | 5.98–6.85 → 4.53–7.07 | 2 | Uniform approach to lake inlets. Low dark deposits and broad wet transitions. |
| Saskatchewan Parklands | 6.05–6.80 → 3.81–6.38 | 10 | Grove floor ends in a strip. Deeper rolling shoulders, roots and patchy litter. |
| Canadian Boreal Forest | 6.01–6.75 → 3.44–6.28 | 22 | Flat apron below spruce. Broken grey shore and a tighter duff edge. |
| Rocky Mountain Foothills | 5.98–6.81 → 4.95–7.69 | 16 | Smooth river terrace. Deeper cuts with graded loose stone beneath the slope. |
| Canadian Mountain Wilderness | 6.06–6.82 → 4.71–7.67 | 20 | Straight snow shelf and suspended distant trunks. Uneven moraine, broad snow tongues and mesh-seated trees. |

### Photographic studies

These are NPS photographs inspected for shapes and material relationships. They are geographic analogues where the route crosses a different region. No photograph ships with the game.

| Study | Field cue translated to terrain |
|---|---|
| [Buffalo River at Skull Rock](https://www.nps.gov/common/uploads/structured_data/3C7AAF4E-1DD8-B71B-0B9952E34C998383.jpg) and [Ozark shut-in](https://www.nps.gov/common/uploads/structured_data/6E2AC686-EDE8-155D-6E28E585994E956D.jpg) | Prioritize pale fragments underfoot, horizontal rock beds at the water and a wooded rise on the opposite bank. At a bend allow the open side to switch. |
| [Everglades pool](https://www.nps.gov/common/uploads/structured_data/9129B4B4-EA59-9DB9-4A5FCCA936E31FC8.jpg) | A dark wet rim is visible under a shallow turf shelf. Keep tidal relief small and vary the line around pools. |
| [Congaree floodplain](https://www.nps.gov/common/uploads/structured_data/1E4A1941-EF4F-C617-E6E802845527D9B9.jpg) and [root flare](https://www.nps.gov/common/uploads/structured_data/1E585A90-E69A-91CF-E766E47D418A6DFF.jpg) | Cypress and flooded hardwood bases widen into leaf-strewn ground. Expose short arcs that return into the soil. |
| [Steel Creek](https://www.nps.gov/common/uploads/structured_data/3C7D6A90-1DD8-B71B-0BD085428D039686.jpg) and [Camp Nelson fields](https://www.nps.gov/common/uploads/structured_data/119F3F0E-B0B2-A7CA-B9FAEA96181BD118.jpg) | Worn vehicle entrances interrupt a continuous grass plane. Keep wheel wear strongest on farm ground. |
| [Tallgrass Prairie trail](https://www.nps.gov/common/uploads/structured_data/3C79A6D7-1DD8-B71B-0BD8C3F1DF87DCC1.jpg) | Green tread and dry grass overlap. Bring the sod colour into the outer lanes without adding tall occluders. |
| [Voyageurs shoreline](https://www.nps.gov/common/uploads/structured_data/325E7D4A-919F-7E79-851567904D618FBF.jpg) and [Teton front](https://www.nps.gov/common/uploads/structured_data/769E01AF-98C8-ECA3-7799030A09A7F685.jpg) | Northern trees sit directly on broken grey rock. Layer low outwash, wooded foothills and high relief without moving the horizon or camera. |

## Integration and limits

The worker evaluates two continuous bank profiles per row. Changes at 12, 4.7 and 1.67 m scales vary both sides independently. Oblique cuts cross these profiles. Shoulder relief blends back to the existing basin by 10 m. The locked inner floor, water plane at −0.55 m, sampled water depths, puddle limits, obstacle shapes, encounter plan, controls, lighting and simulation stay in their current systems. High Water's shallow rut cue is retained. The paired decorative wheel treatment is strongest in fields.

Scenery height uses barycentric interpolation on the same diagonal as the indexed ground. Off-tile requests fall back to the continuous surface. Capped lateral warping aligns remote trunks, clumps and rocks. Height-dependent selection can change which plants appear. The ground grid still has 2,013 vertices and 3,840 triangles per tile. Centred normals and the unwarped row fade join independently prepared packets. Existing near batches hold stone, bank patches and segmented exposed roots. Shader breakup shares the existing region mask, atlas fetches and distance fade. No new textures, material variants, render passes or streaming slots. Operation Horizon had no findings on the inspected merged revision. Keep renderer decisions with that review.

## Performance and regression

The two local production builds used Node 24.22.3, locked dependencies and the same RC.14.0 package. Manifest verification passed on both. Required bytes went from 30,715,045 to 30,721,084 (+6,039), with 321 required files and an unchanged 146,809-byte shell. No source photographs, new asset downloads or media in the offline pack. Across 60 sampled tiles, mean packed ground, water, detail and solid triangles rose from 11,571 to 11,767 (+1.7%). This includes terrain-dependent dressing changes and excludes instances. It is distinct from the visible cost below.

Balanced, Wildcard seed 7, seven resident tiles, full atlas, 13 seconds into each territory. Each pair uses the same position, weather and drawing buffer. Values are main → candidate. These renderer counters come from five settled frames. The view names link to matched captures.

| View | Draws | Triangles | Geometries | Textures | Vegetation packs |
|---|---:|---:|---:|---:|---:|
| [mountain](evidence/terra-nova/views/mountain.webp) | 77 → 77 | 198,282 → 198,550 | 60 → 60 | 17 → 20 | 0 → 0 |
| [prairie](evidence/terra-nova/views/prairie.webp) | 60 → 60 | 147,018 → 145,170 | 56 → 56 | 16 → 17 | 0 → 0 |
| [ozark](evidence/terra-nova/views/ozark.webp) | 59 → 59 | 148,209 → 153,642 | 54 → 54 | 23 → 18 | 1 → 1 |
| [timber](evidence/terra-nova/views/timber.webp) | 73 → 72 | 181,809 → 190,897 | 59 → 59 | 19 → 19 | 3 → 3 |
| [gulf](evidence/terra-nova/views/gulf.webp) | 72 → 73 | 163,279 → 164,647 | 53 → 54 | 20 → 19 | 3 → 3 |
| median | 72 → 72 | 163,279 → 164,647 | 56 → 56 | 19 → 19 | 1 → 1 |
| peak | 77 → 77 | 198,282 → 198,550 | 60 → 60 | 23 → 20 | 3 → 3 |

Peak draws remain 77 against the 100-draw review level. Median submitted triangles rose 0.84%. Timber (+9,088) and mountain (+268) were already above 180,000 and remain above that review threshold. Ozark increased 5,433 and stayed below it. Treat timber as the first hardware profiling priority. Geometry residency peaked at 60 against 130, with seven tiles and at most three plant packs. Texture counts include asynchronously prepared objects and do not establish VRAM savings. Physical frame pacing and thermal budgets are unverified.

### Reproduction and checks

- In each checkout use `npm ci`, `npm run build`, `npm run verify:production`. From each root, run `node /path/to/candidate/scripts/terra-survey.mjs`. Four tiles per territory start at ceil(marker/30)+3, seed 7. Downward rays found 151 of 575 tree pivots over 10 cm high on main and 0 of 583 on the candidate. The largest positive Ozark gap dropped from 0.953 m to under 1 mm. This checks pivot support, not every root vertex, rock corner, plant card or snow overhang.
- `node --test test/terra-nova.test.js` checks the locked lane floor, asymmetric width variation, exact join colours, UVs, surface masks, quantized normal agreement and both halves of the mesh diagonal. The full pre-existing suite passed all 60 files via `npm test`. The three new checks passed separately in the focused file.
- `npm run stress -- 64` exercised 666,941 ticks, including free play and 354 pauses. `npm run stress:master -- 32` covered 960 scenarios, 664,176 ticks and reaction times of 0.32–0.47 s. [Encounter survey](evidence/terra-nova/encounters.json) via `node scripts/encounter-survey.mjs` checked 32 seeds over 635 s each. The plan-view test found a minimum 1.705 m horizontal gap to bank sections across 110,880 lines on 1,540 rows. Both guided routes on seeds 1, 8 and 9 finished 635, 1,800 and 3,600 seconds respectively without contact and matched their reference replays. The bank test covers section bounds. It cannot prove pixel visibility through every plant or camera pose.
- For each checkout set `FIELD_CHROMIUM` to a local Chromium launcher. We used Chromium 156 with ANGLE gl-egl and Mesa llvmpipe, headless, DPR 1, 320 × 568 portrait. Use the existing loopback-only harness and a fresh output directory per take. From the candidate run `python scripts/terra-film.py /path/to/main-shots /path/to/candidate-shots` with Pillow, DejaVu and FFmpeg.

```sh
for tuple in 17:130 12:100 1:252 22:427
do
  start=${tuple#*:}
  FIELD_QA_OUTPUT="$shots/$start" node scripts/phase-three-browser.mjs wildcard balanced small film-capture frames cinematic-motion seed=${tuple%:*} from-seconds=$start seconds=3 film-fps=15
done
FIELD_QA_OUTPUT="$shots/views" node scripts/phase-three-browser.mjs wildcard balanced small film-capture frontier-pairs only=ozark only=gulf only=timber only=prairie only=mountain
```

The Forge visual probe sampled lower foreground crops (x 32–287, y 470–555, ticks 24, 32 and 40 in four scenes). The largest row-change to median ratio was 1.88 on main and 1.90 here, both in prairie. Peak horizontal correlation often occurred at the smallest 8 px lag in both versions. These short samples do not establish removal of texture repetition. The shared-row tests provide stronger evidence on seams.

The reel uses 45 consecutive frames per side for each passage, ticks 8–360, with the HUD hidden. The clock advances at 120 simulation ticks/s. The film checks the same inputs, end state, hazard counts and sampled camera movement. Its playback speed is independent of software render throughput. At 0 s watch the right bank beside the Ozark creek, then the gravel to the left of the root. At 3 s check the exposed woodland shoulder under the low branch. At 6 s compare the grass line near the breach. At 9 s inspect the snowline and the outer-lane approach.

## Physical iPhone acceptance

Pending owner review on an approved build. Record device, iOS, Safari or Home Screen, battery, thermal state, build, tier, orientation, comfort setting, seed and timestamps.

- [ ] Compare cold start, warm restart and five replays on a smaller supported phone and a recent phone. Check verified offline launch and background/resume.
- [ ] Repeat the four takes at normal speed, both outer lanes and both comfort settings. At the Ozark ford verify the jump cue, water depth, sign, root and slide silhouette. Look for gaps under trees, stones and the bluff at bends.
- [ ] Inspect joins every 30 m through fades, rain and snow. Check shallow splash versus deep wash, paws and shadow contact, and any shoulder that suggests a blocked safe lane. Repeat in landscape.
- [ ] Play a complete migration and a sustained 60-minute session into Endless. Compare Adaptive, Battery Saver, Balanced and High. Record frame intervals p50/p95/p99, long tasks, memory, texture and geometry residency, draws, triangles and thermal drift. Check 16.7 ms target, 33.3 ms fallback and warm restart below 1 s. Investigate any missed cue or additional thermal drop before integration.
- [ ] Recheck on the integrator's combined build after peer work lands. Record owner decision separately. No deployment or merge is part of this handoff.

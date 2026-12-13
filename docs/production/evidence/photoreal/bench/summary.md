# Renderer counters

Matched High WebKit camera locations, seed 7, 390 × 844, DPR 0.70. The numbers are renderer submissions and tracked objects in the sampled frames. They include transient props or wildlife present when the renderer settled. The [paired images](../README.md) and [full counters](high.json) belong together.

| Location | Draws before → after | Triangles before → after | Geometries before → after | Textures before → after |
|---|---:|---:|---:|---:|
| mountain | 68 → 68 | 193791 → 194019 | 64 → 64 | 18 → 21 |
| foothills | 61 → 61 | 231178 → 231386 | 62 → 62 | 20 → 22 |
| boreal | 58 → 65 | 224300 → 259004 | 58 → 61 | 22 → 22 |
| parklands | 66 → 66 | 239944 → 242280 | 57 → 57 | 17 → 19 |
| manitoba | 54 → 58 | 154347 → 163526 | 54 → 53 | 20 → 19 |
| dakota | 68 → 68 | 163950 → 166168 | 58 → 61 | 20 → 22 |
| prairie | 67 → 67 | 164818 → 167018 | 59 → 59 | 21 → 20 |
| sandhills | 53 → 53 | 140215 → 142439 | 51 → 51 | 22 → 20 |
| platte | 69 → 65 | 162863 → 158286 | 60 → 57 | 20 → 16 |
| farm | 76 → 76 | 235859 → 238073 | 60 → 63 | 23 → 21 |
| ozark | 68 → 68 | 140726 → 177870 | 59 → 61 | 16 → 21 |
| timber | 71 → 71 | 248169 → 250411 | 58 → 58 | 23 → 22 |
| flyway | 69 → 69 | 198794 → 201080 | 58 → 58 | 20 → 22 |
| cypress | 64 → 64 | 172839 → 175033 | 51 → 51 | 18 → 18 |
| gulf | 72 → 71 | 175025 → 177155 | 59 → 58 | 22 → 26 |
| alpine-0 | 65 → 65 | 199779 → 199989 | 62 → 62 | 20 → 20 |
| alpine-1 | 58 → 58 | 179877 → 180029 | 60 → 63 | 20 → 19 |
| alpine-2 | 66 → 66 | 192245 → 192417 | 63 → 63 | 19 → 20 |
| alpine-3 | 63 → 63 | 198602 → 198774 | 62 → 62 | 20 → 19 |
| alpine-4 | 56 → 56 | 197563 → 197753 | 60 → 60 | 19 → 21 |
| alpine-5 | 68 → 68 | 204667 → 204877 | 64 → 64 | 19 → 23 |
| alpine-6 | 64 → 64 | 194341 → 194535 | 63 → 63 | 23 → 20 |
| alpine-7 | 67 → 67 | 200379 → 200583 | 63 → 63 | 24 → 20 |
| alpine-8 | 69 → 69 | 216756 → 216990 | 63 → 63 | 21 → 20 |
| Peak of each column | 76 → 76 | 248169 → 259004 | 64 → 64 | 24 → 26 |

## Continuous guided Low takes

WebKit software WebGL, 320 × 568, seed 7, offline with guided keyboard events, accelerated ticks and JPEG readback. Test machines and concurrent CPU loads differ. Timing includes software graphics and instrumentation. Do not infer a regression percentage, iPhone throughput, native input latency or GPU duration. Counts of tracked objects are not VRAM bytes.

| Measurement | Untamed cc79ad5 | Photoreal 3376aee |
|---|---:|---:|
| Simulated duration, seconds | 635.067 | 635.067 |
| Wall time including capture, rounded seconds | 1476 | 1173 |
| Recorded actions executed | 706 | 706 |
| Resource sample count | 1271 | 1271 |
| Max sampled draws / triangles | 81 / 204762 | 81 / 206964 |
| Max sampled tiles / packs | 7 / 2 | 7 / 2 |
| Per-hunt peak geometries / textures | 108 / 19 | 107 / 19 |
| Geometries at finish / title / next run | 98 / 98 / 95 | 97 / 97 / 94 |
| Peak geometry count on next short run | 107 | 106 |
| Rigged / fallback / procedural encounters | 0 / 16 / 126 | 0 / 16 / 126 |
| Discarded simulation samples | 0 | 0 |
| Software fps / presentation samples | 2.5 / 3614 | 3.1 / 3614 |
| Mean / max presentation interval, ms | 407.08 / 2184 | 321.04 / 1573 |
| Intervals over 20 / 33.3 / 50 / 100 ms | 3614 / 3614 / 3614 / 3613 | 3614 / 3614 / 3614 / 3613 |
| Mean / max CPU frame, ms | 269.33 / 1228 | 211.72 / 847 |
| Last 720 presentation median / p95 / p99, ms | 337 / 539 / 742 | 165 / 310 / 444 |
| Last 720 CPU median / p95 / p99, ms | 221 / 382 / 463 | 107 / 221 / 297 |

Resource peaks for draws, triangles, tiles and packs use roughly half-second samples. Geometry and texture peaks use hunt counters. Tail percentiles cover only the rolling window. The full-hunt maximum and all large intervals remain included.

[Summary data](takes.json) · [Previous take](../../untamed/bench/soak.json) · [New take](soak.json) · [Return and restart](return.json) · [Auto replay cycles](restart-cycles.json) · [High opening](high-opening.json)

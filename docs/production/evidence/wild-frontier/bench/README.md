# Restart and startup samples

Each pair ran the same seed, preset, input trace and 320 × 568 viewport in Linux WebKit with software GL at 0.32 device scale. The player starts offline after setup. Each file starts in a new browser with cold application resources. Subsequent runs use Play Again in the same document. This does not flush OS caches. The simulation advances 15 ticks per callback for the short route and 29 for the medium route. There is no recording readback in these measurements. The shared host ran other work during testing. These numbers cannot resolve native frame pacing or a causal speed difference.

Ready is elapsed time since navigation. Submit and next are measured from the restart trace. Next means the first presentation interval, not a physical display timestamp. All time values are milliseconds. FPS, mean CPU, peaks and drops come from the game’s per-hunt probe. The distribution and threshold columns use consecutive browser animation timestamps from the harness, up to the first 180 callbacks per run. This source includes the first and last transitions differently than the internal probe. The JSON includes both. Each group starts with a linked log.

| Preset and build | Hunt | Ready | Submit | Next | FPS | n | p50 | p95 | p99 | Max | >20 | >33.3 | >50 | >100 | CPU | Geom | Tex | Dropped |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [low base](low-wf-base.json) | 1 | 9289 | 2284 | 819 | 3.2 | 26 | 276 | 479 | 1728 | 1728 | 26 | 26 | 26 | 26 | 245.88 | 51 | 12 | 0 |
|  | 2 |  | 180 | 231 | 4.5 | 26 | 216 | 287 | 351 | 351 | 26 | 26 | 26 | 26 | 139.88 | 50 | 12 | 0 |
|  | 3 |  | 244 | 259 | 3.7 | 26 | 270 | 377 | 406 | 406 | 26 | 26 | 26 | 26 | 178.35 | 50 | 12 | 0 |
| [low final](low-wf-final.json) | 1 | 10627 | 1888 | 433 | 3.7 | 26 | 285 | 387 | 1797 | 1797 | 26 | 26 | 26 | 26 | 237.12 | 54 | 18 | 0 |
|  | 2 |  | 187 | 286 | 4.6 | 26 | 196 | 385 | 402 | 402 | 26 | 26 | 26 | 26 | 60.31 | 54 | 18 | 0 |
|  | 3 |  | 91 | 264 | 4.5 | 26 | 205 | 332 | 381 | 381 | 26 | 26 | 26 | 26 | 62.23 | 54 | 18 | 0 |
| [balanced base](balanced-wf-base.json) | 1 | 7355 | 941 | 495 | 3.2 | 26 | 299 | 418 | 952 | 952 | 26 | 26 | 26 | 26 | 227.19 | 56 | 24 | 0 |
|  | 2 |  | 186 | 385 | 4.2 | 26 | 207 | 408 | 423 | 423 | 26 | 26 | 26 | 26 | 64 | 56 | 24 | 0 |
|  | 3 |  | 2051 | 450 | 3.7 | 26 | 222 | 447 | 2385 | 2385 | 26 | 26 | 26 | 26 | 130.15 | 63 | 27 | 0 |
| [balanced final](balanced-wf-final.json) | 1 | 7135 | 629 | 409 | 3.7 | 26 | 246 | 435 | 601 | 601 | 26 | 26 | 26 | 26 | 167.12 | 57 | 23 | 0 |
|  | 2 |  | 93 | 262 | 3.9 | 26 | 260 | 343 | 376 | 376 | 26 | 26 | 26 | 26 | 50.65 | 58 | 23 | 0 |
|  | 3 |  | 556 | 349 | 4.1 | 26 | 233 | 319 | 589 | 589 | 26 | 26 | 26 | 26 | 68.08 | 58 | 26 | 0 |
| [high base](high-wf-base.json) | 1 | 6739 | 550 | 651 | 4.7 | 26 | 187 | 425 | 483 | 483 | 26 | 26 | 26 | 26 | 131.15 | 58 | 24 | 0 |
|  | 2 |  | 46 | 189 | 6.2 | 26 | 161 | 221 | 277 | 277 | 26 | 26 | 26 | 26 | 45.77 | 62 | 24 | 0 |
|  | 3 |  | 150 | 375 | 5.1 | 26 | 194 | 254 | 398 | 398 | 26 | 26 | 26 | 26 | 52.69 | 67 | 27 | 0 |
| [high final](high-wf-final.json) | 1 | 4965 | 358 | 217 | 5.1 | 26 | 172 | 362 | 475 | 475 | 26 | 26 | 26 | 26 | 135.35 | 59 | 21 | 0 |
|  | 2 |  | 132 | 192 | 5.4 | 26 | 189 | 268 | 278 | 278 | 26 | 26 | 26 | 26 | 42.08 | 59 | 21 | 0 |
|  | 3 |  | 103 | 312 | 3.6 | 26 | 285 | 391 | 412 | 412 | 26 | 26 | 26 | 26 | 63.5 | 59 | 26 | 0 |
| [auto base](auto-wf-base.json) | 1 | 7605 | 812 | 375 | 3.9 | 26 | 227 | 527 | 659 | 659 | 26 | 26 | 26 | 26 | 176.42 | 57 | 24 | 0 |
|  | 2 |  | 123 | 296 | 3.5 | 26 | 287 | 441 | 474 | 474 | 26 | 26 | 26 | 26 | 92.81 | 62 | 24 | 0 |
|  | 3 |  | 270 | 397 | 3.8 | 26 | 240 | 470 | 489 | 489 | 26 | 26 | 26 | 26 | 84.42 | 65 | 27 | 0 |
| [auto final](auto-wf-final.json) | 1 | 7674 | 960 | 850 | 2.7 | 26 | 321 | 562 | 1464 | 1464 | 26 | 26 | 26 | 26 | 231.54 | 57 | 23 | 0 |
|  | 2 |  | 293 | 311 | 3.3 | 26 | 288 | 389 | 396 | 396 | 26 | 26 | 26 | 26 | 204.31 | 58 | 24 | 0 |
|  | 3 |  | 188 | 378 | 3.3 | 26 | 296 | 402 | 404 | 404 | 26 | 26 | 26 | 26 | 197 | 58 | 26 | 0 |
| [low medium hunt base](medium-wf-base.json) | 1 | 4757 | 852 | 429 | 4.8 | 179 | 209 | 332 | 607 | 737 | 179 | 179 | 179 | 179 | 128.21 | 86 | 13 | 0 |
|  | 2 |  | 23 | 61 | 5.4 | 179 | 186 | 291 | 351 | 377 | 179 | 179 | 176 | 164 | 108.75 | 88 | 13 | 0 |
| [low medium hunt final](medium-wf-final.json) | 1 | 4903 | 1540 | 608 | 5.3 | 179 | 202 | 337 | 483 | 1409 | 179 | 179 | 179 | 175 | 117.35 | 90 | 18 | 0 |
|  | 2 |  | 76 | 37 | 5.6 | 179 | 174 | 251 | 307 | 316 | 179 | 175 | 173 | 162 | 106.21 | 92 | 17 | 0 |

## Continuous offline resource comparison

Seed 7 on Low with 27 ticks per callback. Both runs took the same checkpoint screenshots without recording each frame. Each cell gives the published and candidate peaks in that order. Samples are taken about twice per simulated second. The integration column gives the largest recorded tile integration slice among resident tiles at the sample, which may include work from an adjacent region. Use the full hunt counters for the geometry gate.

| Region | Samples | Geometries | Textures | Draws | Triangles | Tile integration ms |
|---|---:|---:|---:|---:|---:|---:|
| gulf | 60 | 76 / 78 | 13 / 17 | 64 / 65 | 136212 / 137574 | 52 / 14 |
| cypress | 60 | 83 / 85 | 13 / 17 | 68 / 68 | 145997 / 145953 | 51 / 8 |
| flyway | 60 | 87 / 91 | 13 / 17 | 67 / 68 | 148128 / 144489 | 38 / 8 |
| timber | 60 | 91 / 93 | 13 / 17 | 67 / 67 | 164190 / 165642 | 34 / 3 |
| ozark | 60 | 91 / 90 | 13 / 17 | 66 / 66 | 163186 / 163291 | 9 / 3 |
| farm | 60 | 97 / 96 | 13 / 15 | 77 / 77 | 201260 / 202695 | 9 / 4 |
| platte | 60 | 102 / 101 | 13 / 15 | 72 / 72 | 146259 / 153703 | 3 / 4 |
| sandhills | 60 | 101 / 100 | 13 / 15 | 60 / 61 | 120397 / 122436 | 5 / 2 |
| prairie | 60 | 101 / 100 | 13 / 15 | 62 / 64 | 118282 / 126648 | 7 / 2 |
| dakota | 60 | 101 / 101 | 13 / 15 | 63 / 64 | 116239 / 127341 | 6 / 1 |
| manitoba | 60 | 97 / 98 | 13 / 15 | 59 / 62 | 139588 / 144312 | 7 / 4 |
| parklands | 60 | 104 / 103 | 13 / 15 | 62 / 62 | 165315 / 167415 | 57 / 6 |
| boreal | 60 | 105 / 104 | 13 / 15 | 68 / 69 | 196067 / 195506 | 57 / 6 |
| foothills | 60 | 108 / 107 | 13 / 15 | 68 / 68 | 164691 / 167405 | 19 / 4 |
| mountain | 60 | 108 / 107 | 13 / 15 | 67 / 67 | 146256 / 146772 | 4 / 4 |
| Endless | 371 | 109 / 108 | 13 / 15 | 65 / 64 | 148710 / 150767 | 3 / 6 |

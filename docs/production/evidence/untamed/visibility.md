# Moving sightline audit

The camera follows the trail at 60 Hz with comfort enabled and the runner centered. The first visible sample is measured on a 15 Hz grid from 1.32 s before each hazard row until the estimated action deadline. The estimate uses the greater of the modeled lane setup time (130, 290 or 450 ms) and half the gate duration less 50 ms of grace. Targets use the row’s centerline for a wide crossing, the actual lane otherwise. Camera rays test actual near tree triangles within 20 m of the trail center. Alpha cutouts count as solid. Wind, dynamic birds, other obstacles, atmospheric contrast, handset display latency and the time needed to interpret a silhouette are outside the test. A negative margin denotes no clear sample.

Seeds 7 and 2530698129. The before and after builds use identical timing and camera layout. We recompute the following values from [raw samples](sightlines.json) for each model detail.

| Territory | Detail | Targets | Rays | Hit tree before | Hit tree after | Clipped after | Never clear before | Never clear after | Min clear lead beyond deadline after (s) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| gulf | Low | 45 | 673 | 0 | 0 | 0 | 0 | 0 | 0.817 |
| gulf | High | 45 | 673 | 0 | 0 | 0 | 0 | 0 | 0.817 |
| cypress | Low | 59 | 911 | 0 | 0 | 0 | 0 | 0 | 0.807 |
| cypress | High | 59 | 911 | 0 | 0 | 0 | 0 | 0 | 0.807 |
| flyway | Low | 76 | 1130 | 80 | 0 | 0 | 0 | 0 | 0.807 |
| flyway | High | 76 | 1130 | 245 | 0 | 0 | 6 | 0 | 0.807 |
| timber | Low | 64 | 935 | 58 | 0 | 0 | 0 | 0 | 0.806 |
| timber | High | 64 | 935 | 102 | 0 | 0 | 0 | 0 | 0.806 |
| ozark | Low | 86 | 1318 | 0 | 0 | 0 | 0 | 0 | 0.833 |
| ozark | High | 86 | 1318 | 0 | 0 | 0 | 0 | 0 | 0.833 |
| farm | Low | 110 | 1557 | 0 | 0 | 0 | 0 | 0 | 0.807 |
| farm | High | 110 | 1557 | 0 | 0 | 0 | 0 | 0 | 0.807 |
| platte | Low | 110 | 1688 | 0 | 0 | 0 | 0 | 0 | 0.805 |
| platte | High | 110 | 1688 | 0 | 0 | 0 | 0 | 0 | 0.805 |
| sandhills | Low | 82 | 1151 | 0 | 0 | 0 | 0 | 0 | 0.806 |
| sandhills | High | 82 | 1151 | 0 | 0 | 0 | 0 | 0 | 0.806 |
| prairie | Low | 83 | 1131 | 3 | 0 | 0 | 0 | 0 | 0.805 |
| prairie | High | 83 | 1131 | 3 | 0 | 0 | 0 | 0 | 0.805 |
| dakota | Low | 92 | 1257 | 0 | 0 | 0 | 0 | 0 | 0.804 |
| dakota | High | 92 | 1257 | 0 | 0 | 0 | 0 | 0 | 0.804 |
| manitoba | Low | 87 | 1187 | 0 | 0 | 0 | 0 | 0 | 0.804 |
| manitoba | High | 87 | 1187 | 0 | 0 | 0 | 0 | 0 | 0.804 |
| parklands | Low | 93 | 1254 | 0 | 0 | 0 | 0 | 0 | 0.805 |
| parklands | High | 93 | 1254 | 0 | 0 | 0 | 0 | 0 | 0.805 |
| boreal | Low | 103 | 1381 | 318 | 0 | 0 | 7 | 0 | 0.807 |
| boreal | High | 103 | 1381 | 413 | 0 | 0 | 12 | 0 | 0.807 |
| foothills | Low | 102 | 1388 | 38 | 0 | 0 | 1 | 0 | 0.810 |
| foothills | High | 102 | 1388 | 76 | 0 | 0 | 2 | 0 | 0.810 |
| mountain | Low | 114 | 1548 | 22 | 0 | 0 | 0 | 0 | 0.806 |
| mountain | High | 114 | 1548 | 32 | 0 | 0 | 0 | 0 | 0.806 |

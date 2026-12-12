# Visual inspection protocol

Capture baseline and candidate using the same browser harness, seed, distance,
weather, tier, camera, DPR, orientation and warmed assets. Use scripts/art/compare-views.py
for paired galleries. Retain originals, timestamps and crop coordinates. Exclude
HUD, dog and sky when comparing ground. For example, after checking coordinates

    magick frame.png -crop 240x120+60+420 +repage /tmp/ground.png
    python3 tools/forge/visual.py /tmp/ground.png

Compare metrics with accepted captures from the same scene. Rank outliers for
frame stepping. No universal threshold or automated release verdict.

| Question | Probe and review |
| --- | --- |
| Repetition | visual.py reports top horizontal normalized correlations at 8–256 px up to half width. Look for peaks at multiples persisting in adjacent depth bands. Perspective can hide repeats and broad gradients inflate scores. |
| Terrain seams | The same command compares strongest mean absolute luminance change between rows with the median. Inspect the reported lower row and neighboring frames at chunk crossings. Rotate a copy for vertical joins. Water edges and shadows can dominate. |
| Floating props | In a separate authoring scene transform support vertices to world space and raycast down to terrain. Compare positive gaps to known scale and root depth on slopes. Inspect side views for false contact shadows. Exclude intentionally airborne subjects. |
| Camera jumps | From timestamped transforms compute translation and shortest quaternion angle (2 acos of clamped absolute unit dot) per second. Rank changes in velocity and replay spikes. Segment cuts, pauses and dropped frames. |
| Vegetation | Compare aligned hazard masks with and without plants in an offline scene. Track fraction hidden until last safe input and longest hidden interval. Review each lane at portrait width. |
| Composition | Compare sky, ground and canopy area by thirds, horizon height and local hazard contrast against several approved examples per territory. Check season and geography manually before treating outliers as defects. |

Only the first two signals are implemented. Others need authoring data, masks,
transforms or labeled references. Screenshots alone cannot establish contact or
causality. Save seed, revision, frame, suspected cause and reviewed verdict.

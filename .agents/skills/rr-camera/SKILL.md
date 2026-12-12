---
name: rr-camera
description: Use when tuning cinematic lighting, comfort or follow camera behavior in Retriever Run.
---

# CAMERA review

Read AGENTS.md and the guidance under docs/production/ in ART_PIPELINE.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Lock seed, weather, exposure and aspect. Mark horizon, dog head, first hazard and vanishing point on approach, apex and exit.
2. Separate exposure changes from camera motion. Track angular velocity with wrapped angles and actual timestamps. Check damping through pause, frame drops and resume.
3. Compare comfort on/off in portrait and landscape under glare and fog. Report worst jerk timestamps and lost warning frames with matched clips.

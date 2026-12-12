---
name: rr-blender
description: Use when building Blender models, rigs or animation exports in Retriever Run.
---

# BLENDER review

Read AGENTS.md and the guidance under docs/production/ in ART_PIPELINE.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Work on a copy in metres. Record neutral pose, bone names, rest matrices, pivot and forward axis. Disable auto execution for intake.
2. Inspect flipped normals, UV seams, normalized weights and unused material slots. Bake constrained motion on a duplicate at known FPS. Keep named actions separate.
3. Reimport GLB into a clean scene and compare dimensions, contacts and first/last poses. Run tools/forge/assets.py and attach clip and triangle deltas.

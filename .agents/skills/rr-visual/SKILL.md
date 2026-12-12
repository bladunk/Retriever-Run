---
name: rr-visual
description: Use when inspecting visual quality, terrain seams, repetition or occlusion in Retriever Run.
---

# VISUAL review

Read AGENTS.md and the guidance under docs/production/ in PRODUCTION_TEST_MATRIX.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Use the six probes in tools/forge/VISUAL.md. Match seed, distance, tier, viewport, DPR and weather. Record loading state.
2. Use scripts/art/compare-views.py after checking its input paths. Review adjacent frames and isolate foreground, ground and sky.
3. Attach paired crops, timestamps and suspected causes. Label ambiguous evidence for manual review. Escalate any obscured mandatory cue before aesthetic tuning.

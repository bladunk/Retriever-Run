---
name: rr-three
description: Use when diagnosing Three.js rendering, shader compilation or material changes in Retriever Run.
---

# THREE review

Read AGENTS.md and the guidance under docs/production/ in ARCHITECTURE.md and PERFORMANCE_BUDGET.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Reproduce with a fixed camera and record renderer.info and WebGL errors after warmup. Isolate material, lights and geometry one at a time.
2. Check r180 shader chunks against the installed version. Decode color maps as sRGB, keep masks linear and apply output conversion once. Check instancing, normal spaces and fog.
3. Capture both shader logs, tier images and program counts before and after restart. Reject missing variants, NaNs or growing resource counts.

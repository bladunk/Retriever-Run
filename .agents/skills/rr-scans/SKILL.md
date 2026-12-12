---
name: rr-scans
description: Use when integrating photogrammetry scans or scanned PBR surfaces in Retriever Run.
---

# SCANS review

Read AGENTS.md and the guidance under docs/production/ in ASSET_LICENSES.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Follow tools/forge/SOURCES.md. Verify scale against a known feature. Reject unclear provenance, baked moving shadows and identifiable private material.
2. Crop floaters on a copy, rebuild contact base, retopologize and bake high to low with a cage. Inspect tangent convention, texel density and AO double shading.
3. Compare grazing and overhead views, tiling and LOD transitions. Supply input hash, bake settings, license and decoded memory delta.

---
name: rr-mobile
description: Use when profiling mobile GPU, CPU, memory or thermal regressions in Retriever Run.
---

# MOBILE review

Read AGENTS.md and the guidance under docs/production/ in PERFORMANCE_BUDGET.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Record physical device, OS, tier, resolution, charge state and seed. Separate cold load, warm run and repeated restarts.
2. Measure p50/p95/p99 frame intervals, long tasks, draws and resident textures. Lower resolution alone then isolate simulation workload. Use disjoint-safe GPU timing where supported.
3. Repeat after sustained heat and background recovery. Compare to documented budgets. Report missing counters and separate software Chromium evidence from device results.

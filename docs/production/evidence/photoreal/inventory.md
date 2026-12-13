# Package inventory

Build 3376aee uses [these exact paths, hashes, license references and cache policies](candidate-manifest.json). The comparison is the [retrieved published package](rollback/content-manifest.json). Values below are logical bytes before HTTP compression. A fresh device may request only the required set. For changes we count each candidate entry with a digest absent from the old set. This is a content comparison, not a network trace.

| Content group | Files | Required bytes | All bytes | Changed bytes |
|---|---:|---:|---:|---:|
| Opening film | 2 | 114,950 | 49,293,809 | 0 |
| Application shell | 7 | 146,664 | 146,664 | 54,324 |
| Game engine and trail | 12 | 2,753,258 | 2,753,258 | 1,864,588 |
| Terrain and vegetation | 7 | 1,575,326 | 1,575,326 | 831,934 |
| Territory vegetation | 3 | 117,772 | 117,772 | 0 |
| Surface scans and building finishes | 2 | 3,096,626 | 3,096,626 | 0 |
| Gulf Coast material scans | 2 | 1,710,044 | 1,710,044 | 0 |
| Forest and riverbank plants | 1 | 161,356 | 161,356 | 0 |
| Wetland wildlife | 1 | 371,508 | 371,508 | 0 |
| Fields and woodland wildlife | 1 | 529,648 | 529,648 | 0 |
| River and northern airspace | 1 | 419,060 | 419,060 | 0 |
| Wilderness field recordings | 4 | 249,346 | 249,346 | 0 |
| Field Journal photographs | 58 | 2,626,322 | 2,626,322 | 0 |
| Kennel equipment photography | 154 | 1,690,136 | 1,690,136 | 0 |
| Lodge interiors and display objects | 51 | 2,632,842 | 2,632,842 | 11,738 |
| Labrador and animations | 4 | 3,301,927 | 3,301,927 | 20,799 |
| Boyd artwork and icons | 7 | 1,233,421 | 1,233,421 | 0 |
| Music and wildlife audio | 3 | 376,980 | 376,980 | 0 |
| Developer diagnostics | 2 | 0 | 17,436 | 17,436 |
| **Total** | 322 | 23,107,186 | 72,303,481 | 2,800,819 |

Pages shared base 706b41b and the local candidate have different runtime configuration. The complete-build comparison includes those differences. See [production verification](bench/production.json), [local verification](bench/candidate.json) and [license ledger](../../ASSET_LICENSES.md). The 322 manifest entries exclude 196,251 bytes in two package files. Worker and manifest metadata, headers, filesystem blocks, rollback caches and browser storage overhead are outside these totals. An upgrade may temporarily hold both versions.

The regenerated shared 2048² botany sheet costs about 16 MiB decoded RGBA8 and 21.33 MiB including a complete mip chain if uploaded uncompressed. The old sheet had the same dimensions. This estimate excludes any browser surface copies, driver padding, transient decode buffers and render targets. The new fixed tree variant uses the existing batch split. No extra resident regional library, dynamic shadow map, display tier or remote dependency was added. Hidden and offscreen geometry still costs vertex work. See [performance analysis](../../PHOTOREAL_REPORT.md).

All other new binaries are review captures, derived study results or a rollback delta under documentation. They never enter the public game package.

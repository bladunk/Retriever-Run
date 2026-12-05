# RC.12.3 · The Director’s Cut

## Starting state

The implementation branches from main `99343141708d6da609027b6d3c5e5cac94d8f870`, the merge of First Impressions PR #57. At review start Pages served RC.12.2a, build `065a65d`, manifest `a7a4904a5ab5215f09e3`. The published archive was downloaded and all 320 manifest entries checked against their digests. The published site and its backend remain outside the candidate deployment. [Merged source](https://github.com/bladunk/Retriever-Run/commit/99343141708d6da609027b6d3c5e5cac94d8f870) · [Verified prior manifest](evidence/directors-cut/first-impressions-065a65d-manifest.json) · [Rollback digest](evidence/directors-cut/rollback.sha256)

## Film direction

First Impressions replaced the old capture jitter, but split 32 seconds across ten editorial units. Three sections read as field-journal layouts, with several simultaneous scene plates, captions and a map. At phone scale this leaves little time for focal details, and many of the places read as succession rather than an unfolding journey. The guitar-led score also holds a similar texture across several major cuts.

Three short camera and editing studies used the installed game assets. The adventure study establishes geography and a dog in motion. The Lodge study gives the reward system room to read, but needs an established reason to care about the destination. The expedition study communicates scale and makes the route legible, but an extended map opening puts off the companion. The selected edit starts with the journey and the Labrador, gives discovery and a single animated route their own moments, then shows the progression inside a matched Lodge frame. The ending moves from the high country through real guided gameplay to a portrait. [Adventure test](evidence/directors-cut/concepts/concept-a-sporting-adventure.mp4) · [Legacy test](evidence/directors-cut/concepts/concept-b-sporting-legacy.mp4) · [Expedition test](evidence/directors-cut/concepts/concept-c-expedition.mp4)

Source frames are requested on a fixed clock through Art Studio. The companion composition keeps both the head and fitted equipment in view. The first tight draft cut the muzzle on several strides and was replaced. The expanded route is a schematic of the established 15 territories, with animated progress, contour lines and an individually readable trail marker. The Lodge assets are actual room plates with the existing exhibit fixtures. A single sightline holds the progression so the Hunting Shack and Master Hunter’s Lodge anchor the sequence. The Gauntlet uses the real deterministic seed 7 in the game renderer. Its inputs were guided.

The original score uses sampled steel-string guitar, bass, recorded bowed cello and violins and low percussion. The new ensemble recordings are cleared under CC0. The theme begins with room for water and a distant call. Bowed phrases enter with the Labrador and resolve on the title. The field recordings for water, goose and cranes are already licensed in the game. The delivery has a separate portrait master, H.264 mobile encode and original source workflow. [Asset ledger](ASSET_LICENSES.md#rc123--the-directors-cut) · [Review evidence](evidence/directors-cut/REVIEW.md)

## Why Watch Intro disappeared

RC.12.2a calculated whether the title button could be shown from a one-time `offer` state. The player immediately set an in-memory flag and saved a `presented` preference when the film opened. Either condition made the button disappear. The same stored history could prevent the next fresh launch from playing the opening.

The title now offers Watch Intro whenever the ordinary title is visible. Every new application document makes one automatic attempt before importing the game renderer. In-page menus, Play Again, historic-view flags and player changes do not trigger playback. A suspended document keeps its existing state, including a paused video or active hunt. Back-forward cache restoration reuses that same document. A full reload, an update reload and a newly started Home Screen application create a new document. The new release ignores the old viewed and dismissed fields and never rewrites them or the player save.

The launch dialog exposes Skip immediately, including when waiting on integrity verification or an optional transfer. Automatic playback starts muted. Reduced-motion settings show a poster with a deliberate Play choice. Watch Intro tries audible playback during an active browser gesture if the player allows music. The player retries muted after an audio restriction and retains a separate sound control. A system interruption pauses and mutes the existing video without resetting its position. Video completion or Skip cancels preparation, drops the video source, revokes the object URL and restores title audio and focus. A failed fresh-launch attempt returns to the title. Watch Intro remains available with a clear status and retry. A missing or slow optional download cannot hold the launch indefinitely. The existing update guard still protects open hunts and an open film.

## Gameplay and competitive readiness

The Gauntlet course, collision, scoring, gear and save schema are unchanged. The terrain finishing pass softens continuous offshore highlights near wet banks and distorts the regular repetition in regional trail textures. It leaves hazard geometry and the readable wet surface of active crossings in place. Straight banks and angular alpine silhouettes remain visible in some regions. Wider regional art and native weather contrast remain acceptance items.

A read-only check against the published configuration returned HTTP 200 on both older leaderboard RPCs with the `migration-30-phase-05` board closed and zero ranked scores. The newer Connected standings RPC returned `PGRST202`. No production ticket or account was used. The candidate adds the Gauntlet season closed, behind an independent disabled Edge flag. The local isolated database and Edge integration test verified real replay-derived metrics, ticket ownership, expiry, retry, archived-board separation and the closed gate. Hosted verification remains blocked pending an owner-approved isolated staging project and credentials. Production operations are approval-gated. [Public read evidence](evidence/directors-cut/published-worldwide-read.json) · [Activation checklist](COMPETITIVE_ACTIVATION_CHECKLIST.md)

Deterministic guided simulations across seeds 7, 11 and 29 reached 10:35 and horizons of 30, 60 and 120 minutes. In-process verified terminal fixtures near 10:35, 30:00 and 59:41 used 868, 3,158 and 6,658 accepted inputs, respectively. The longest body was about 49.5 KB and used 1.83 seconds of process CPU. The hosted provider’s limit is 2 CPU seconds per worker. This leaves too little demonstrated margin to approve hosted verification from local results alone. The 120-minute test was a local simulation beyond ranked limits. [Stress and timed verifier data](evidence/directors-cut/long-stress.json)

## Encodes and installation

The film runs **35.5 seconds**. The 1080 × 1920 master and 720 × 1280 mobile file use a fixed 24 fps capture and editorial timeline. Most 3D takes are sampled at 540 × 960, with independently rendered high-resolution titles, cartography and room plates. The guided run uses a software-browser capture at the actual gameplay camera. The existing stylized models, rigging and terrain limit photorealism. The mobility encode uses H.264 Main level 3.1 with 852 frames and 48 kHz stereo AAC-LC. The finished soundtrack measures −16.7 LUFS integrated and −3.4 dB true peak. The review examined every section of both cuts and checked source-frame continuity. The second export replaces the two Lodge workprint panels that contained responsive dialog chrome.

The verified RC.12.3 build `e6052b8` is 51.70 MB, including the 29.68 MB optional film. Its required offline payload is 21.81 MB. From the published RC.12.2a manifest, 13 asset digests changed. Changed required bytes are 1.39 MB and all changed files total 31.09 MB. A slow or interrupted optional download can end the automatic attempt. Hunt remains available, and Watch Intro can finish downloading later. Verified cache storage is approximately the stored manifest payload plus browser overhead. Temporary hash buffers, video bytes and decoder memory vary by device.

[Film and master](evidence/directors-cut/REVIEW.md) · [Mobile encoding](evidence/directors-cut/mobile-encoding.json) · [Source cadence](evidence/directors-cut/source-cadence.json) · [Package verification](evidence/directors-cut/package-verification.json) · [Incremental bytes](evidence/directors-cut/upgrade-bytes.json)

## Physical iPhone review

1. Safari and Home Screen. Freshly open and confirm the film starts with immediate Skip. Check a completely downloaded airplane-mode launch as well.
2. Skip, confirm Watch Intro on the opening page, replay it, finish it and confirm the button remains. Turn down music in Settings and verify silence. Check the sound gesture, lock the phone during playback, then resume.
3. Start Hunt, return to the title after a hunt, visit the Lodge and Kennel, change profiles and verify intro playback does not interrupt any of these actions. Check Watch Intro again. Fully close and reopen the game to verify a new automatic attempt.
4. Judge the whole film, portrait framing, music and motion on speakers and headphones. Review safe areas in portrait and landscape.
5. Verify existing saves, equipment, Lodge, awards and discoveries. Play several unrecorded hunts, including Canada and the Gauntlet, then export voluntary native diagnostics. Record heat, battery and visible frame pacing.
6. Open sharing and feedback from the actual installed candidate. Keep independent distribution pending the owner’s decision and the hosted checklist.

## Launch package

The [launch runbook](LAUNCH_RUNBOOK.md) has backup, rollback, approvals and the proposed non-destructive fresh start. [Competitive activation](COMPETITIVE_ACTIVATION_CHECKLIST.md) has quotas, staged acceptance and the emergency stop. [Player instructions](PLAYER_QUICK_START.md) are ready for the approved initial group. [Proving Grounds](PROVING_GROUNDS_PROTOCOL.md) describes uncoached review. Production competition, backend deployment, resets and public distribution are unchanged.

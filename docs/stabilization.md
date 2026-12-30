# AutoSchema3D stabilization plan

**All five phases have local changes ready for review. New vehicles remain on hold.** See the [retest results](#stabilization-retest-december-30-2026). These five phases improve how people load, find, inspect and learn from vehicles already in the catalog. Corrections to existing models, artwork and tours remain in scope. Revisit catalog expansion after reviewing the results of Phase 5.

## Work order

| Phase | Focus | Outcome |
| --- | --- | --- |
| [1](#phase-1-performance-and-loading-reliability) | Performance and loading reliability | A fast swipe always has a visible result. Slow or failed loads explain what is happening. |
| [2](#phase-2-mobile-layout-and-component-selection) | Mobile layout and component selection | All controls stay reachable and each operating step selects the intended part. |
| [3](#phase-3-search-and-navigation) | Search and navigation | People can find a model, compare cars and return to their place. |
| [4](#phase-4-component-explanations-and-chapter-links) | Component explanations and chapter links | People can locate a small part and jump to its explanation without losing their view. |
| [5](#phase-5-animation-and-model-accuracy) | Animation and model accuracy | Tours, labels and existing assemblies tell the same mechanical story. |

### How to use this checklist

The [December 30, 2026 usability review](qa/AutoSchema3D-Usability-Review.html) records the original observations, reproduction steps and suggested fixes. Download the HTML file from GitHub and open it in a browser to filter the findings. The two-digit IDs below match that report. Use this checklist to track current work.

- **P1** blocks or misrepresents a core interaction. **P2** interrupts a task or loses progress. **P3** covers polish and narrower cases.
- Work in phase order, starting with the highest priority in each phase. Fix the zoom issue in Phase 2 so Phase 4 can build on it.
- Reproduce each finding on the current build before changing it. Mark it complete after a passing retest and record the commit, device or viewport, and result in the change description. Keep the original report unchanged.

## Phase 1. Performance and loading reliability

- [x] **01 · P1 · Empty showroom previews.** Start on a cold phone-sized page, swipe the large car right, then flick the thumbnail strip. Prioritize a matching low-resolution image and cancel or defer obsolete requests. Each settled selection must show the correct car or an explicit loading state, never a bare shadow or the previous model.
- [x] **06 · P2 · Slow 3D startup.** Keep a poster visible while the first frame loads. Show actual download progress where available and let the visitor return to the catalog. Repeat the cold-load measurements below and check that the RAV4 no longer appears stuck at 14%.
- [x] **16 · P2 · Failure recovery.** Disconnect before selecting an uncached vehicle, reconnect and retry. Separately test a missing module after a deployment and a graphics initialization failure. Each case should offer a useful recovery path without a reload loop.

## Phase 2. Mobile layout and component selection

- [x] **02 · P1 · Landscape controls.** Keep the component wheel, pager, close button and sliders reachable. Use the scrollable list when the wheel cannot fit. At 667 × 375, verify that the bottom sector and Transparency are accessible on the RAV4, Legacy and Model X.
- [x] **03 · P1 · Shared component targets.** In Electric drive, select Inverter and then Motor on the Model X and CR-V. In Friction brakes, select Pedal and then Hydraulics. A distinct step must never clear the view just because two steps share a mesh. Give the active step its own identity or label a combined assembly clearly.
- [x] **04 · P1 · Zoom loses the selected part.** At 390 × 844, pause the Elantra N in three-quarter view and select Turbocharger. Preserve the camera on selection. Mark the part and offer an explicit **Focus on part** action. Zooming in five times should keep the target visible. Returning should restore the original view.
- [x] **11 · P2 · Moving X-ray control.** Anchor the toolbar when Transparency appears. Tapping the original center of X-ray twice should turn it on and off. At 0%, restore the chosen paint and make the way back to door controls clear.
- [x] **17 · P3 · Clipped content.** Reach the final RAV4 ABS mode in Hindi at 320 × 568. Check that the catalog hint clears the toolbar and that the Elantra N wheel does not wrap the last letter of Turbocharger onto its own line.
- [x] **19 · P3 · Camera presets.** Make Front, 3/4 view, Side and Rear distinguishable without reading the labels. Compare the RAV4 with the CR-V and Model X. Reuse lightweight icons or existing images.

## Phase 3. Search and navigation

- [x] **07 · P2 · Search relevance.** Rank exact models first in both search surfaces. Check Elantra N, Tesla Model S, RS 3 and RS3. Support Chevy Corvette and use powertrain metadata for EV and Electric.
- [x] **08 · P2 · Localized queries.** Preserve Unicode and support localized make aliases. Compare 丰田 with Toyota, 特斯拉 and টেসলা with Tesla. 宝马3 should retain the make constraint.
- [x] **09 · P2 · Comparison history.** Filter to Toyota, search Corolla, open GR Corolla and go Back. Restore the query, make, visible card and focus even when the browser rebuilds the page. Verify reload separately.
- [x] **12 · P2 · First swipe.** In the audited build, a new visitor starts on Model Y at the end of the carousel. Make both initial directions useful and distinguish a tap to explore from a drag.
- [x] **15 · P2 · Keyboard focus.** Search for Juniper in the RAV4 picker. Enter should open the single match or focus the results. Escape from the picker, Specs and Viewer options should return focus to the opener.
- [x] **18 · P3 · Last vehicle.** Open the 4Runner, switch to RAV4 in the viewer and return via the logo. Remember the last successfully opened car on Home. Keep browser Back tied to its history entry.
- [x] **20 · P3 · First visit.** Lead with a localized instruction and an immediate way into 3D. Move development background to About while keeping accuracy and service guidance visible.

## Phase 4. Component explanations and chapter links

Build on **04** using the [Elantra N turbocharger](https://wyu6609.github.io/AutoSchema3D/elantran/exploded/) as the first end-to-end example.

- [x] Show the selected part's name and one sentence about what it does. Keep the chosen camera angle until the viewer asks to focus.
- [x] Offer **Watch chapter** only when there is a matching segment. Resolve the segment from tour metadata for the selected language. The English Turbocharger chapter starts at 0:16 in the audited build.
- [x] Return to the same component, camera, rotation preference and transparency. Keep the full tour available from the beginning.

## Phase 5. Animation and model accuracy

- [x] **05 · P2 · Recording compatibility.** Retest the Legacy and Elantra N in normal desktop Chrome and Edge. Verify a nonempty, playable MP4 with synchronized audio. When the encoder rejects the configuration, explain the limitation and restore the previous playback state.
- [x] **10 · P2 · Blocking dialogs.** Open the vehicle picker, language selector and settings for ten seconds during a tour. Pause as Specs already does. Resume only if the same tour was playing before the dialog opened.
- [x] **13 · P2 · Timeline keys.** Use meaningful displayed-time increments for arrow keys while keeping pointer scrubbing precise. Verify the clock and accessible value move together.
- [x] **14 · P2 · Chapter focus.** Tab to Camera coverage in the Model X tour while chapter 1 plays. The focused card should remain visible as the playing chapter changes.
- [x] **21 · P3 · Quality changes.** Pause the Model Y tour, change quality and apply. Recover the language, timestamp, captions and pause state after reload.
- [x] **22 · P3 · Divo turbo sequence.** In Four turbos, distinguish the first and second rotor pairs as the captions describe them. Check the timing across languages.
- [ ] **Existing-model review.** For each model touched, compare assembled, open, X-ray and exploded views with the available [modeling references](directory-references.md). Check panel gaps, windshield edges, cabin floors, wheel wells, independent part motion and label alignment. Verify the same assembly in its tour.

## Retest baseline

The 30-minute review covered the public site and local build [95c018e](https://github.com/wyu6609/AutoSchema3D/commit/95c018ec4cabf834c3c7a8feaf9e479ffcd9cf25). The live catalog grew from 95 to 103 vehicles during the session. Counts below describe the tested build, and interactive checks sampled individual vehicles.

| Check | Before stabilization |
| --- | --- |
| First visit and fast swipe at 390 × 844, 3× CPU slowdown | At 165 kB/s and 210 ms latency, 2 of 3 trials had empty previews for about 1.2 and 2.6 seconds. At 490 kB/s and 150 ms, 0 of 3 did. |
| Cold 3D loads at 490 kB/s, 150 ms latency and 3× CPU slowdown | Three runs per vehicle. Median readiness was 15.6 s for RAV4, 8.3 s for Model X and 7.1 s for GR Corolla. |
| Operating paths | 287 of 484 paths reused at least one component target. All 95 vehicles shared the Pedal and Hydraulics target. Mapping overlap alone does not establish a visible bug. |
| Vehicle switching | 15 consecutive local switches succeeded. The public site recovered from missing module files during one switch. Neither result establishes a memory leak. |

Repeat the affected journeys in desktop Chrome, with keyboard navigation, and in portrait and landscape. Include 320 × 568, 390 × 844, 667 × 375 and 844 × 390. The original mobile checks used touch emulation. Physical iPhone Safari and ordinary desktop MP4 encoding still need verification.

Preserve the behaviors that passed. Manual rotation should resume only when auto-rotation is enabled. Selecting another component should keep the current viewpoint. The turntable should remain clear, and returning to 0% transparency should restore paint. Check replay and language changes as well as first playback.

## Stabilization retest, December 30, 2026

The 22 numbered findings have local fixes on `agents/integration`, based on `94e92f3` (103 vehicles). Checked boxes reflect the specific tests below. The original exploratory report remains unchanged. Catalog expansion is still on hold.

### Loading and recovery

| Vehicle | Earlier review median | Cold runs in seconds | New median |
| --- | ---: | --- | ---: |
| Toyota RAV4 | 15.6 s | 12.78, 11.52, 11.58 | 11.58 s |
| Tesla Model X | 8.3 s | 7.03, 6.32, 6.27 | 6.32 s |
| Toyota GR Corolla | 7.1 s | 6.92, 6.51, 6.28 | 6.51 s |

The production build at `8ef7c84` ran in isolated Chrome contexts at 390 × 844 with 3× CPU slowdown, 490 kB/s, 150 ms latency, browser caching disabled and service workers blocked. Readiness meant the viewer had cleared its loading state and its canvas was visible. The earlier figures come from the original review. Timing varies with machine load.

| Findings | Change | Reproduction and result |
| --- | --- | --- |
| 01 | `97bf30a` | Three cold runs at 165 kB/s, 210 ms latency and 3× CPU slowdown. Swiped the hero then flicked the strip. All 238 samples had a draft, final image or explicit placeholder on the current slide and thumbnail. |
| 06 | `b1dd2ca` | The RAV4 previously spent about 7.6 s at 14%. The body download now reports received bytes and updates the meter. The catalog link worked during a stalled request at 320 × 568. |
| 16 | `b1dd2ca`, `bbf04b2`, `79c45b7` | An offline Legacy to Supra switch kept the last good choice. Returning to Legacy worked offline. On a separate run, reconnecting and retrying opened Supra. A blocked module reloaded once, then showed an asset error. Disabled WebGL produced a graphics message. |

### Interaction and navigation

| Findings | Change | Reproduction and result |
| --- | --- | --- |
| 02, 11, 17, 19 | `70f277b`, `c708e87` | Checked the list, last item and sliders in landscape across 667 × 375, 740 × 360, 844 × 390 and 932 × 430. The compact desktop simulation used 683 × 384 CSS pixels at 2× scale. Two taps at the same point toggled X-ray. At 0% the Full car button restored Doors. Hindi ABS was reachable at 320 × 568. The Elantra N wheel uses a short visible name with its full accessible name. Camera presets now use distinct silhouettes. |
| 03 | `70f277b` | Switching Inverter to Motor kept a single active step on Model X and CR-V. Model X Pedal and Hydraulics remained distinct. |
| 04 and Phase 4 | `70f277b`, `8ef7c84` | At 390 × 844 the Elantra N turbo pin stayed visible through five zoom steps. The part explanation linked to chapter 3 at 0:16 displayed time. Return restored the part, view, rotation preference and transparency. Guided Tour started at the beginning. |
| 07, 08, 15 | `71f0408`, `97f77ce`, `b1dd2ca` | Elantra N, Tesla Model S, RS 3, RS3 and Chevy Corvette ranked correctly. EV and Electric each found nine cars. Localized Toyota and Tesla queries matched the English results. 宝马3 returned one BMW. Enter opened Juniper and Escape restored keyboard focus in the picker, Specs and viewer options. |
| 09, 12, 17, 18, 20 | `71f0408`, `b1dd2ca` | Both first swipes worked and tapping the car opened 3D. Catalog Back and reload restored the four Toyota Corolla matches, GR Corolla focus and a separate Sienna scroll position. Returning Home after 4Runner to RAV4 restored RAV4, including after reload. At 390 × 844 the Chinese first visit had no blocking dialog and the catalog hint was unobscured. |

### Guided tours

| Findings | Change | Reproduction and result |
| --- | --- | --- |
| 05 | `66ec3ff` | Headed Windows Chrome and Edge on both Legacy and Elantra N. AAC failed despite a positive capability check. The preflight selected H.264 with Opus in MP4. All four short clips decoded with video and non-silent audio. Forced rejection preserved the 20 s position. |
| 10, 13, 14, 21 | `66ec3ff` | Model X dialogs held playback for ten seconds and preserved manual pause. Timeline arrows changed displayed time by five seconds, or one with Shift. Keyboard focus stayed visible across a chapter transition at 1366 × 768. Model Y quality reload restored the 54 s position, caption setting and playback state. |
| 22 | `66ec3ff` | At 390 × 844 the Divo segment highlighted the two rotor pairs in order. Checked the cue against all five caption tracks. The effect disappeared outside the chapter. |

### Verification limits

- The full automated suite passed 1,084 tests with no failures or skips. The production build succeeded. The final CSS adjustment keeps the recovery controls stationary.
- Phone checks used Chrome touch emulation. Physical iPhone Safari and browser-level 200% zoom remain unverified. Short MP4 playback checks do not measure synchronization drift over a complete tour.
- The Divo review covered assembled, open, X-ray and exploded views at 1060 × 790. A small red strip appears suspended near the rear with all panels open. Leave the broader geometry review open for a separate pass.

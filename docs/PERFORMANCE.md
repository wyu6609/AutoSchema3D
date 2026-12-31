# AutoSchema3D - Performance engineering

## Objective
Prioritize responsiveness, loading speed and stability across the existing catalog before adding vehicles or features. Preserve mechanical fidelity, independent component controls, exploded, X-ray, knolling, operating modes, narration and mobile/desktop utility. Coordinate with the existing [stabilization roadmap](stabilization.md).

## Phase 1: Establish a baseline
Use Node 22 or 24 and a production build:
```sh
npm ci
npm test
npm run build
npm run preview
```
Record commit SHA, browser version, device, viewport, DPR, quality profile, network and cache state. Test local production preview and GitHub Pages separately. Repeat each scenario at least three times; report median load time and p95 frame time. Never report unmeasured values as results.

| Metric | Initial target (proposed) |
| --- | --- |
| Desktop interactive rendering | 60 FPS / 16.7 ms frame budget |
| LG K51 interactive rendering | 30 FPS / 33.3 ms frame budget |
| Showroom usable | 2 seconds on broadband |
| Vehicle interactive | 3-5 seconds on broadband |
| Vehicle switching | No sustained resource growth or context loss |

Revisit targets after baseline measurement; track cold and warm loads separately.

## Phase 2: Profiling tools
- [Chrome DevTools](https://developer.chrome.com/docs/devtools/): Network (disable cache, inspect GLB/texture transfer and duplicate requests), Performance (15-second interaction traces, long tasks, frame timing), Memory (heap snapshots before/after repeated switches), Rendering (frame statistics).
- [Remote Android debugging](https://developer.chrome.com/docs/devtools/remote-debugging/): enable USB debugging on the K51, connect to desktop Chrome, open chrome://inspect/#devices. Desktop throttling does not reproduce its GPU.
- [Spector.js](https://spector.babylonjs.com/): capture WebGL frames, inspect draw calls, render passes and state changes.
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/): loading and main-thread responsiveness, not a substitute for 3D benchmarks.
- [glTF Transform](https://gltf-transform.dev/): inspect GLB geometry, materials and textures.
- [Playwright](https://playwright.dev/): repeatable navigation and regression tests.

## Phase 3: Internal performance inspector (planned)
Add an opt-in debug mode (?debug=perf), disabled by default. Collect FPS, median/p95 frame interval, renderer.info.render.calls and triangles, renderer.info.memory.geometries and textures, shader program count, asset transfer bytes, decode/load duration, time to first interactive frame, JS heap where supported and estimated texture/buffer bytes. Resource counts are not GPU memory measurements. Keep sampling overhead low; export JSON with commit and device metadata.

## Benchmark matrix
Run across every catalog vehicle, using the Model S Plaid, RAV4, BMW M3 and X6 as initial representative cases. Include desktop and actual K51 hardware.
- Cold/warm showroom load; rapid carousel flicks; scroll entire catalog and back.
- Direct vehicle route; orbit/zoom for 15 seconds; idle for 30 seconds.
- Explode/assemble, X-ray, knolling, component selection and moving panels.
- Narrated animation and operating modes; check audio/caption synchronization.
- Switch vehicles at least 20 times, revisit initial vehicle, inspect retained resources and context loss.
- Resize/orientation change; background and resume; verify quality settings.
- Verify images do not fade indefinitely, disappear or load all vehicles at once.

## Phase 4: Optimization priority
| Priority | Work |
| --- | --- |
| P0 | Fix lifecycle leaks: dispose unshared geometries, materials, textures, render targets and listeners; cancel obsolete requests/loops; respect shared ownership. |
| P0 | Load only selected vehicle; bounded cache and prefetch; lazy-load catalog assets. |
| P0 | Render on demand when idle; resume for controls, damping, animation and effects. |
| P1 | Deduplicate equivalent resources; batch static meshes within independently controlled component groups. |
| P1 | Evaluate Meshopt/Draco transfer compression and KTX2 GPU textures; measure decode cost and visual differences. |
| P1 | Adaptive DPR, shadows, reflections and post-processing with hysteresis; retain manual quality override. |
| P2 | Introduce measured LOD or simplification only where needed; preserve silhouettes, trim and mechanical detail. |
| P3 | Evaluate WebGPU only after current WebGL bottlenecks are addressed. |

Transfer size, decoded memory and rendering cost are separate metrics. Never blindly merge moving parts or apply lossy simplification across the catalog. Preserve approved showroom artwork.

## Phase 5: Regression gates and reporting
Record per vehicle: commit, route/mode, device, quality, cache, transferred bytes, load time, median/p95 frame time, draw calls, triangles, resource counts, errors, trace location and visual QA outcome. Rank worst offenders by measured bottleneck. Compare before/after under identical conditions. Investigate reproducible regressions above 10% as an initial review threshold, not an automatic failure until baselines are stable.

Automate asset budgets, loading, navigation, resource lifecycle and functional checks with Playwright/CI. Use consistent physical hardware for GPU/FPS acceptance; headless CI GPU timings are not equivalent. Keep existing tests passing.

## Definition of done
- [ ] Baseline captured for entire catalog and all supported views.
- [ ] Worst bottlenecks ranked and fixes measured.
- [ ] K51 and desktop targets verified or exceptions documented.
- [ ] No sustained memory growth, context loss or redundant vehicle loads.
- [ ] All existing controls, visual fidelity and narration preserved.
- [ ] Local production preview and deployed build checked.
- [ ] Before/after evidence recorded; review and approve changes before publishing.

Status: planning only. No performance measurements or implementation claims are made by this document.

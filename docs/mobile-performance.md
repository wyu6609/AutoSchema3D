# Mobile rendering and load plan

Prioritize responsive controls on Low, then spend the remaining graphics budget on detail. Use the LG K51 as the acceptance device. Start with Auto, repeat with Low, and use High on an iPhone as a visual regression check.

## What the browser measured

Production builds, a 360 × 780 CSS pixel touch viewport at device scale 2, and a constrained memory hint. The renderer tests used Chromium with software WebGL. The measurements describe submitted work and transfers. They cannot predict frame rates on a phone.

| Closed exterior | Previous triangles | Current triangles | Reduction |
| --- | ---: | ---: | ---: |
| Model S | 424,565 | 234,485 | 44.8% |
| Model X | 432,480 | 242,400 | 44.0% |
| Model Y Juniper | 1,794,610 | 1,281,430 | 28.6% |
| RAV4 | 1,090,236 | 943,832 | 13.4% |
| 4Runner | 376,175 | 376,175 | 0% |

These counts include the stage and exclude the final one-triangle still filter. The 4Runner saves startup work by skipping procedural body construction when the imported shell is available. The cabin stays interactive. The comparisons cover the standard production body, separate from the experimental 4Runner contour branch.

The previous Low preset disabled multisampling, allowed automatic rotation and drew as few as 270 × 255 pixels for a 360 × 341 viewer. Low phones now start stationary. While rotating, the drawing buffer starts at 324 × 306 and can scale down after six sustained slow frames. Once still, it reaches 630 × 596 in this viewport. Larger views are limited to 480,000 pixels or 1.75 times CSS resolution, whichever is smaller. FXAA smooths edges at rest. The phone still uses a lighter moving view during gestures, tours, X-ray and separation.

For the RS5, an ordinary painted frame used 348 draw calls and 315,106 triangles. Replaying the cached color and depth plus animated exhaust took 2 calls and 73 triangles per tick. A full render refreshes the cache on input and lighting changes. At the 480,000 pixel cap the three 4-byte cache surfaces cost about 5.5 MiB. Stationary electric cars stop submitting frames. Hybrids retain their engine clock while on battery and resume visible exhaust when combustion returns.

The production Juniper archive fell from 8,441,606 to 7,115,463 bytes. Decoded geometry fell from 44,291,988 to 40,763,652 bytes. It omits the imported wheel triangles already replaced by generated wheels. The source archive is untouched. The build test checks the directory and all retained mesh data. Each eligible deep link preloads the selected model only.

## All vehicles

The carousel and grid share a 147 KiB preview sheet covering all 104 vehicles. The grid favors visible cards, waits 90 ms after a fling to sharpen them and normally retains up to 24 individual images, plus any additional visible or in-flight cards. Slower connections get two download slots instead of four. Data Saver skips the sheet and uses the smaller images. A failed sheet still allows individual cards to load.

The scroll test used 3 Mbps down, 120 ms latency, 4× CPU throttling and a fresh browser context without a service worker. After 1.4 seconds it sampled 12 jumps to the bottom and back, with 57 ms between jumps. Each sample checked for a decoded photo or a loaded preview tile in each visible card. The previous grid missed 73 of 90 visible card samples on direct entry and 69 of 90 via the carousel. Both paths now showed a photo or preview in all 90 samples. A cold start can still show placeholders while the sheet downloads. Request counts depend on scroll speed and available CPU.

## Next work in priority order

1. **Measure the handset.** Use production assets and append `?debug=1` to a vehicle URL. Record five cold and five warm starts for Juniper, RAV4, Model X, RS5 and 4Runner. Capture first visible frame and first successful drag separately. Trace 20 seconds each of rotation, zoom, X-ray, panel opening, explosion and narration. Repeat after ten minutes to expose heat and memory problems. Measure motion separately from the deliberately slow exhaust clock and the stopped idle clock.
2. **Deliver lightweight exteriors first.** Begin with Juniper and RAV4. Both still submit nearly a million triangles or more. Generate offline Low meshes per movable part, preserving seams, silhouettes, glass, lamp surfaces and picking identifiers. Stream a small shell and wheels before allocating internals. Build the internal assemblies on demand around the X-ray, inspection, tour or explosion request. Keep the visible model interactive until the replacement is ready, and cancel work after switching cars. Existing culling saves draws but still allocates the full source geometry.
3. **Split the shared engineering code.** The 53 modules importing the directory builder can pull in an approximately 1.22 MB minified chunk (506 kB gzip) with other cars' hardware. Split per-vehicle implementations from common dimensions and assembly. Preserve the service worker's selected-vehicle dependency list and test offline re-entry.
4. **Budget texture and geometry memory.** Resize oversize donor maps offline for Low, deduplicate repeated materials, instance repeated hardware and merge only parts that share motion, paint and picking behavior. Track transient memory during model changes. Keep the single vehicle slot on phones.
5. **Gate changes on measured responsiveness.** Initial targets are 30 fps during ordinary rotation, a 95th percentile frame interval under 50 ms, no lost WebGL context after ten successive vehicle swaps, and a usable first view within 5 seconds on a cold 3 Mbps link. The last target requires a first-view payload well below 1.875 MB to allow for latency, decoding and assembly. Review silhouettes, legibility and edge shimmer on the handset before reducing moving resolution further.

## Verification

Run `npm test` and `npm run build`. With the production preview running, execute `node tools/showroom-check.mjs http://127.0.0.1:4173/` using the project's Playwright setup. Check filter changes, a jump from the first to last row and back, Data Saver, a failed preview sheet, a real gesture, rotation on and off, X-ray, night lighting and hybrid stop/restart. Keep the initial archive, first draw, GPU work and frame pacing separate in performance reports.

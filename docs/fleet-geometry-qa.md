# Fleet geometry review

Reviewed on December 30, 2026 using the imported exterior meshes, the app's mechanical assemblies and the supplied K5 GT rear reference. The review covers 20 existing fleet bodies, two additions and a separate K5 recheck. Dimensions and internal assemblies are illustrative. The Camry uses the supplied LE shell adapted to the XLE V6 trim. The [Elantra N source](../public/elantran/CREDITS.txt) carries a noncommercial, share-alike license.

## Changes by vehicle

| Vehicle | Viewer ID | Resolved findings and checks |
| --- | --- | --- |
| Kia K5 GT | `k5` | Matched the bumper paint, black valance, three-fin diffuser and paired chrome surrounds to the rear reference. Tapered the quad exhaust recesses and fitted the trunk liner. Checked the spoiler and lower trim in four colors. |
| Toyota 4Runner | `4runner` | Raised the liftgate pivot to the roof seam so the spoiler clears the roof. |
| Toyota bZ4X | `bz4x` | Split the central rear light strip from the fixed lenses. Anchored the rocker panels, rear quarters and cargo trim. |
| Toyota Sienna | `sienna` | Closed the wheelhouse gaps and corrected the hatch lamps, exhaust and sliding door trim. Reframed the open doors for portrait screens. |
| Toyota GR Corolla | `grcorolla` | Recessed the cargo floor, fitted the wheelhouses, realigned the triple exhaust and separated the hatch lamps from the quarters. |
| Toyota GR Yaris | `gryaris` | Recessed the cargo floor. Fitted the dual tips, rear lenses, bumper and hatch hinge. |
| Lexus GX 550 | `gx550` | Closed the wheelhouses, corrected the passenger lamp housing and separated the bumpers, rear quarters and running boards from moving panels. |
| Lexus IS 350 | `is350` | Aligned both exhaust sleeves inside the donor outlets. Separated the trunk from the rear glass and fixed the sills, hood liner and front wheelhouses. |
| Lexus LS 500h | `ls500h` | Separated the roof and rear glass, aligned the trunk pivot, lined the arches and adjusted both exhaust lips. |
| Lexus NX 350h | `nx350h` | Kept the grille, vents and bumper reflectors out of the lighting views. Moved the inner lenses with the liftgate, fixed the steps and sensors in place and closed the rear wheelhouses. |
| Honda Civic Type R FL5 | `civictyper` | Seated three outlets in the diffuser, retained the larger center pipe and corrected the fallback body alignment. Secured the sills, lined the front arches and attached the light bar to the hatch. |
| Honda Civic Type R FK8 | `fk8` | Reduced the center pipe diameter, cleared the lamp lenses and separated the bumper and skirts from moving panels. |
| Ford Everest | `everest` | Fixed both bumpers and the running boards in place. Tucked the exhaust under the valance and refitted the liftgate. |
| Ford F-150 Raptor | `raptor` | Lined the rear arches, recessed the tips and kept the grille and steps in place while opening the hood and doors. |
| Chevrolet Corvette ZR1 | `zr1` | Cleared the front fascia and opened the hood forward around the fixed supercharger cover. Corrected side glass, rear wing, wheel wells and exhaust. |
| Chevrolet Captiva XL | `captiva` | Separated the panoramic roof from the liftgate, anchored both bumpers and steps and tucked the exhaust behind the valance. |
| BMW M2 | `m2` | Aligned all four outlets, lined the wheelhouses and kept lamp surrounds and cargo trim fixed during panel motion. |
| Audi RS7-R | `rs7r` | Removed the inherited oval covers and fitted four staggered round tips. Corrected the rear glass, liftgate, lamp bar, sills and front wheelhouses. |
| Porsche 911 GT3 RS | `gt3rs` | Opened the carbon hood instead of the fenders. Refitted both wing endplates, radiator, wheelhouses and center outlets. |
| Mercedes-AMG GT3 | `amggt3` | Separated the hood, fixed wing, diffuser, lighting assemblies and rear quarters. Lined the rear arches. |
| BYD Seal | `seal` | Filled the roof opening with curved tinted glass and fitted the charge flap and socket to the right quarter. Anchored the rear window and added wheelhouse liners. |
| Hyundai Elantra N | `elantran` | Added the 2024 six-speed manual, fitted liners around both axles and separated the door cards, rear brace and twin exhaust. The Elantra SE remains available. |
| Toyota Camry XLE V6 | `camry2020` | New 2020 XLE V6 with front drive, an eight-speed automatic, 18-inch wheels and dual exhaust. Adapted from the supplied LE body. |

## Verification

- Opened all 23 viewer routes in Chromium, alternating desktop and portrait sizes. Each loaded its expected exterior file and displayed a visible canvas.
- Reviewed each car from the front, rear, both sides, four corners, above and below. Checked the open panels and the fully exploded view separately.
- Cycled panels and restored the assembled pose on the 22 fleet imports. Checked that fixed trim stayed in place and moving glass followed the associated panel. Tested the K5 rear separately with its trunk open and closed.
- Sampled the near-side body at 17 angles from 18 to 162 degrees at two clearances beyond each tire, 21 mm and 67 mm. All 2,992 samples across the 22 imports intersected geometry. These samples can detect gaps but cannot certify clearance under every suspension load.
- Checked the showroom art and component thumbnails. Isolating the lights exposed grille and bumper pieces on the NX and intake ducts on the AMG that were hard to see with the car assembled.
- Ran `npm test` with 657 passing tests and `npm run build` successfully.

## Follow-up review

The following work expands the first 23 vehicles to 26. Each follow-up used the same 12-view review. Panel tests covered opening, closing, the animation introduction, explosion, X-ray and reset. Checked the five language routes for captions, track selection, return to the viewer and panel controls.

| Vehicle | Viewer ID | Findings and changes |
| --- | --- | --- |
| BYD Yangwang U9 | `u9` | Fitted the sourced seats, carbon wing and butterfly doors to the quad-motor chassis. Removed floating seat guides and separated lighting from bumper trim. |
| Toyota Camry TRD | `camry` | Adapted the supplied 2023-labeled Blender geometry to the existing 2024 TRD. Reconstructed material finishes, tucked the exhaust sleeves into the valance, closed the wheelhouses and checked the rear wing and trunk motion. |
| Hyundai Elantra N | `elantran` | Rechecked the existing entry. Separated the moving rear LED bridge from the fixed high stop lamp, returned sensors to the bumpers and corrected trunk and door trim movement. |
| [Lexus IS 500 Ultimate Edition](references/is500-ultimate.md) | `is500` | Adapted the IS 350 geometry and added the V8, transmission and rear differential details. Resolved a radiator cap protruding through the headlight, obstructed rear outlets, wheel tub interference and a missing transmission annotation at 45 seconds. |

The combined follow-up build passed all 762 tests. A direct visit to the IS 500 initially lost the imported body after going offline. The service worker now recovers the shared decoder, selected variant modules and donor mesh. A fresh Chromium profile successfully loaded the imported IS 500 after an offline reload. The Lexus checks include the hood and liner, cooling pack, all four exhaust outlets, damper mounts, transmission animation and a full 720-degree V8 cycle.

## Repeat the visual check

Use the project's normal Node setup with Playwright and Chromium. Set `PLAYWRIGHT_PATH` and `CHROME_PATH` when using external installations. From the repository root, run `node tools/fleet-review.mjs` to generate the full set or pass viewer IDs for a subset.

```sh
node tools/fleet-review.mjs k5 nx350h camry2020 elantran camry u9 is500
```

Each sheet in `dist-frames/fleet-review/` has 12 views in the order listed above. Cells are cropped independently for inspection. Check framing and control clearance in the actual viewer. For isolation checks, use the headlights, taillights, exhaust and body selectors and compare them against the assembled view.

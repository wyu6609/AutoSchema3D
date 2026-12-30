# Opening panels and reset check

The December 30 review covered 95 viewer IDs in Chromium. Each sheet has nine frames. Read across each row.

| Row | First | Second | Third |
| --- | --- | --- | --- |
| 1 | Closed | Doors from the passenger side | Doors from the driver side |
| 2 | Hood and rear panel | Animation at 3 seconds | Animation at 8.5 seconds |
| 3 | Exploded at 70% | X-ray | Closed after reset |

Run `node tools/check-panel-views.mjs dist-frames/panels` from the repository root. Append vehicle IDs to limit the review. Set `PLAYWRIGHT_PATH` and `CHROME_PATH` for external installations. The command writes one WebP per vehicle and a JSON summary. It returns a failing exit code for render errors, unexpected fallback bodies, blank views, missing front-door motion or a failed reset.

The table records the sampled results after repairs and targeted reruns. A pass covers rendering and pose reset. Inspect the two open side views and the raised lids for parts that move with the wrong assembly. The checks sample fixed poses and cannot establish clearance at every intermediate angle.

| Viewer ID | Render and reset | Findings and changes |
| --- | --- | --- |
| `rav4` | Pass | No new panel issue seen in the sampled views. |
| `juniper` | Pass | No new panel issue seen in the sampled views. |
| `elantran` | Pass | No new panel issue seen in the sampled views. |
| `fk8` | Pass | Kept rocker, roofline strip, bumper and outer lamp sections fixed. |
| `captiva` | Pass | Fixed running-board pads, aperture liners, spoiler, defroster and hatch pivot. |
| `gt3rs` | Pass | Separated rocker, window surround, side graphic and painted door skin. |
| `f150` | Pass | No new panel issue seen in the sampled views. |
| `crv` | Pass | Attached belt trim and spoiler to the corresponding panels. |
| `camry2020` | Pass | No new panel issue seen in the sampled views. |
| `camry` | Pass | Checked the new TRD import. Fixed wing, plate recess, inner lamp and glazing attachments in the fallback. |
| `camryhybrid` | Pass | No new panel issue seen in the sampled views. |
| `f90` | Pass | No new panel issue seen in the sampled views. |
| `g90` | Pass | Attached the trunk return, inner lights and front door cards. |
| `x6` | Pass | Moved the center return and inner lamp sections onto the liftgate. |
| `supra` | Pass | No new panel issue seen in the sampled views. |
| `m3` | Pass | Attached front door cards and lighting to the moving doors. |
| `rs5` | Pass | No new panel issue seen in the sampled views. |
| `rs3` | Pass | No new panel issue seen in the sampled views. |
| `4runner` | Pass | No new panel issue seen in the sampled views. |
| `sienna` | Pass | Set the liftgate pivot at the upper seam. Checked sliding doors. |
| `k5` | Pass | No new panel issue seen in the sampled views. |
| `miata` | Pass | Attached cockpit caps to the doors and spoiler and antenna to the trunk. |
| `grcorolla` | Pass | Confirmed both full-length rockers stay on the shell at 0:03. Separated the nose trim and fitted the hatch wing. |
| `models` | Pass | No new panel issue seen in the sampled views. |
| `civictyper` | Pass | Separated fixed fascia, cargo floor and lamps. Set the roof pivot. |
| `bz4x` | Pass | Separated front trim, rear glass and split spoiler. Checked roof and sills. |
| `gryaris` | Pass | No new panel issue seen in the sampled views. |
| `g700` | Pass | No new panel issue seen in the sampled views. |
| `amggt3` | Pass | Kept the side exhaust and its fairing on the chassis. |
| `u9` | Pass | No new panel issue seen in the sampled views. |
| `seal` | Pass | Separated the lower bumper from the hood. Checked for a single roof panel. |
| `ls500h` | Pass | No new panel issue seen in the sampled views. |
| `nx350h` | Pass | No new panel issue seen in the sampled views. |
| `gx550` | Pass | Set the hatch pivot at the upper seam. Checked fixed steps. |
| `m2` | Pass | Separated the side skirt, window trim, nose and lamp sections. Attached interior door cards. |
| `rs7r` | Pass | Kept sill extensions, cargo anchors and rear bumper fixed. |
| `raptor` | Pass | No new panel issue seen in the sampled views. |
| `everest` | Pass | No new panel issue seen in the sampled views. |
| `zr1` | Pass | Separated rear quarter glass, rocker and intake from the door. |
| `modelx` | Pass | No new panel issue seen in the sampled views. |
| `model3` | Pass | Kept liners and wheel arches on the rear quarters. |
| `cybertruck` | Pass | No new panel issue seen in the sampled views. |
| `civic` | Pass | No new panel issue seen in the sampled views. |
| `accord` | Pass | No new panel issue seen in the sampled views. |
| `corolla` | Pass | Attached the painted trunk return to the deck. |
| `altima` | Pass | Attached the center return, plate, badge, bridge and inner lights. |
| `sentra` | Pass | No new panel issue seen in the sampled views. |
| `elantra` | Pass | Attached the lamp garnish to the trunk. |
| `mazda3` | Pass | No new panel issue seen in the sampled views. |
| `rogue` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `tucson` | Pass | Attached the rear script to the gate. |
| `sportage` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `cx5` | Pass | Attached door garnish and rear emblem to their panels. |
| `cx50` | Pass | No new panel issue seen in the sampled views. |
| `forester` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `outback` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `highlander` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `pilot` | Pass | Kept stationary cabin and quarter trim off the doors. |
| `telluride` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `palisade` | Pass | Separated stationary cabin trim and attached the rear plate, camera and badge. |
| `explorer` | Pass | No new panel issue seen in the sampled views. |
| `mustang` | Pass | Kept the fixed cockpit pieces off the opening doors. |
| `hrv` | Pass | Attached interior trim to its door. |
| `passport` | Pass | Kept stationary cabin and quarter trim off the doors. |
| `corollacross` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `grandhighlander` | Pass | No new panel issue seen in the sampled views. |
| `cx30` | Pass | No new panel issue seen in the sampled views. |
| `kicks` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `murano` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `pathfinder` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `crosstrek` | Pass | Matched window frames to the corresponding doors. |
| `ascent` | Pass | No new panel issue seen in the sampled views. |
| `kona` | Pass | Attached the rear plate, camera, lettering and badge. |
| `seltos` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `forte` | Pass | No new panel issue seen in the sampled views. |
| `cx9` | Pass | No new panel issue seen in the sampled views. |
| `soul` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `venue` | Pass | No new panel issue seen in the sampled views. |
| `edge` | Pass | No new panel issue seen in the sampled views. |
| `broncosport` | Pass | No new panel issue seen in the sampled views. |
| `sorento` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `versa` | Pass | No new panel issue seen in the sampled views. |
| `impreza` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `legacy` | Pass | No new panel issue seen in the sampled views. |
| `wrx` | Pass | No new panel issue seen in the sampled views. |
| `brz` | Pass | Attached the trunk return, plate recess and emblem. |
| `gr86` | Pass | No new panel issue seen in the sampled views. |
| `corollahatch` | Pass | No new panel issue seen in the sampled views. |
| `santafe` | Pass | Attached the defroster and rear lettering. |
| `sonata` | Pass | No new panel issue seen in the sampled views. |
| `sonatahybrid` | Pass | Separated the center return and inner lights from the fixed lamp corners. |
| `k4` | Pass | No new panel issue seen in the sampled views. |
| `mazda3hatch` | Pass | Attached the lower painted gate and its hardware. Kept bumper corners fixed. |
| `is500` | Pass | No new panel issue seen in the sampled views. |
| `is350` | Pass | Verified sills, jambs and liner movement. Updated the display and English narration to 2025. |

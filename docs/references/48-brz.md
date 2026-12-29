# 48. 2024 Subaru BRZ Premium 6MT, US

## Sources

- [2024 US brochure, drawings on PDF page 10](https://cdn.dealereprocess.org/cdn/brochures/subaru/2024-brz.pdf#page=10). The exterior and cabin photos plus equipment matrix distinguish the Premium body-color mirrors, 17-inch gray wheels, red-stitched cloth, manual lever, 8-inch center display, 7-inch cluster and conventional vented brakes from the tS package.
- [Subaru technical specifications, Premium column](https://www.sube.net/media/wysiwyg/landing_pages/brz/2024_BRZ_Specifications.pdf). 12.5 compression, direct and port injection, 4.100 final drive and dimensional checks.
- [Subaru of America trim comparison](https://www.subaru.com/services/vehicles/pdf/trimComparison/2024/BRZ). Cross-check of equipment, power and dimensions.
- [Car and Driver Premium manual](https://www.caranddriver.com/subaru/brz/specs/2024/subaru_brz_subaru-brz_2024). Rounded six forward gear ratios and 17 x 7.5 wheels.

## Reconstruction

The side illustration spans about 502 pixels, with hubs at 181 and 494 and ground at row 307. The rising hood reaches the screen near column 247. The windshield header at 326 and roof peak near 374 lead to a short quarter window, a broad painted sail panel and a raised trunk edge near 577. The plan and two elevations constrain the inboard sweep of the lamp housings, the low six-bar inlet, side ducts, diffuser and twin round exhausts. Side cutlines run between the front fender outlet and the rear haunch. The low rocker rises just ahead of the rear wheel.

The model uses nominal 4,265 x 1,775 x 1,310 mm with a 2,575 mm wheelbase, 1,520 / 1,550 mm tracks and 2,016.8 mm over the mirrors (79.4 inches). Subaru lists 33.9 and 32.9 inches of front and rear overhang. Their sum with 101.4 inches of wheelbase exceeds the listed length of 167.9 inches by 0.3 inches. Hold the nose at 861 mm and close the tail at 829 mm. Model the 215/45R17 tire at 312.65 mm radius. The 11.6 / 11.4 inch vented rotors use two front pistons and one rear per side.

The tunnel clears the longitudinal manual gearbox. The propeller shaft runs under the raised rear bench to the final drive. The differential is illustrative and does not simulate torque bias. Contours, optical internals, spring pockets, brake castings, seat shapes and dashboard graphics are estimated. The wheel uses the renderer's ten-spoke alloy. This is an educational reconstruction.

## Checks

Use node tools/check-directory-fit.mjs brz for Low and High (109 mechanical and 57 exterior or cabin groups), node --test tests/brz-body.test.js for trim and dimensional checks and node tools/chassis-check.mjs brz for visual registration. The [rendered gallery](../vehicles/brz.html) includes both sides, cockpit, seats and mechanical views.

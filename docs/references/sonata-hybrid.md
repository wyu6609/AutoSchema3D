# 2026 Hyundai Sonata Hybrid Blue FWD

[Explore the model](https://wyu6609.github.io/AutoSchema3D/sonatahybrid/exploded/) | [Play the tour](https://wyu6609.github.io/AutoSchema3D/sonatahybrid/animation/en/)

The US Blue trim uses the `sonatahybrid` identifier. The 2024 SEL gasoline sedan keeps `sonata`. Blue denotes the equipment grade. The deep blue finish is an illustration choice.

## Verified dimensions and ratings

| Parameter | Value | Reference |
| --- | --- | --- |
| Length, width, height | 4,910 x 1,860 x 1,445 mm | [Hyundai dimensions](https://ownersmanual.hyundai.com/full_webhelp/DN8HEV/2026/en_US/id86a9c619564.html) |
| Wheelbase, front and rear track | 2,840 mm, 1,633 mm and 1,640 mm | Same manual, 16-inch wheel row |
| Tires, clearance | 205/65R16, 5.3 in | [Hyundai US trim comparison](https://www.hyundaiusa.com/us/en/vehicles/2026-sonata-hev/compare-specs) |
| Engine | 1,999 cc inline four, 81 x 97 mm bore and stroke, 1-3-4-2 firing order | [Hyundai engine data](https://ownersmanual.hyundai.com/full_webhelp/DN8HEV/2026/en_US/idf8adbad7d6b.html) |
| Hybrid system | 192 hp combined, 39 kW motor, 270 V battery, six-speed automatic, FWD | Hyundai US trim comparison |
| City, highway, combined | 47, 56 and 51 MPG | Hyundai US trim comparison, Blue Hybrid |
| Torque | 139 lb-ft engine, 151 lb-ft motor | [US brochure](https://cdn.dealereprocess.org/cdn/brochures/hyundai/2026-sonatahybrid.pdf#page=13) and trim comparison. Each rating is shown separately. |

The nominal tire diameter is 406.4 + 2 x 205 x 0.65 = 672.9 mm. Axle centers use the published wheelbase and track. The 2,070 mm total overhang is divided using an estimated front fraction of 0.458, giving about 948 mm front and 1,122 mm rear.

## Geometry and motion

- [Side reference](https://www.ivauto.com/viewdetails/new/kmhl24jj2ta136601/2026-hyundai-sonata-hybrid-4dr-car) and [rear reference](https://www.kengarff.com/inventory/new-2026-hyundai-sonata-hybrid-blue-fwd-4dr-car-kmhl24jj9ta151824/) guide the roof, belt line, grille, lamps and wheel faces. The model uses a solid roof, cloth seats and a column selector. Panel sections, cabin offsets and wheel details are photo estimates.
- [Hyundai hybrid component layout](https://ownersmanual.hyundai.com/full_webhelp/DN8HEV/2026/en_US/topic_cpz_qsz_rvb.html) places the battery under the rear seat and the power electronics in the engine compartment. [Hyundai's hybrid overview](https://www.hyundai.com/worldwide/en/brand-journal/lifestyle/new-hybrid) explains the transmission-mounted motor and engine disconnect. The animation shows electric drive, combined drive and energy returning to the pack during braking.
- The gearbox demonstration holds a direct fifth gear and uses a [3.51 final drive](https://www.claycooley.com/ez-vdp-classic/KMHL24JJ0TA151257/2026--Hyundai--Sonata_Hybrid--Mesquite--TX/). It omits shifts between ratios. Battery modules, high-voltage cable routing, clutch internals, gear teeth and belt paths are schematic.
- The [rear suspension parts diagram](https://www.hyundaipartsdeal.com/parts-list/2026-hyundai-sonata_hybrid/chassis/rear_suspension_control_arm.html) informs the multi-link layout. Pivot coordinates and suspension travel are estimates. The model is for visual instruction. It lacks factory CAD and service dimensions.

## Checks

Run `node --test tests/sonata-hybrid-*.test.js tests/vehicles.test.js` and `node tools/check-directory-fit.mjs sonatahybrid`. In the built app search for both Sonatas, check motor and battery focus, and seek through all nine chapters. The later chassis refinement pass remains open as #70 in the [queue](../../CHASSIS_REALISM_PROGRESS.md).

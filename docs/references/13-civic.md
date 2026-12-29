# 13 · 2024 Honda Civic LX · US four-door sedan · FE2

## Locked dimensions and trim

Use the LX column of [Honda US][spec] and [features by trim][lx]. This is the pre-facelift 158 hp naturally aspirated 1,996 cc four with multi-point injection, DOHC i-VTEC, 86 × 85.9 mm bore and stroke, front drive and M-CVT. Forward range 2.526 to 0.408, final drive 3.941. Front struts and rear multi-link. No turbo, hybrid hardware, paddles, fog lamps, Sport wheels, roof opening or deck spoiler.

| Datum | US value | Metric |
| --- | --- | --- |
| Length, body width, height | 184.0, 70.9, 55.7 in | 4,673.60, 1,800.86, 1,414.78 mm |
| Wheelbase | 107.7 in | 2,735.58 mm |
| Front / rear track | 60.9 / 62.0 in | 1,546.86 / 1,574.80 mm |
| Front ventilated / rear solid discs | 11.1 / 10.2 in | 281.94 / 259.08 mm |
| Steel wheels with full covers | 16 in, 215/55R16 93H | 406.4 mm rim, nominal tire diameter 642.9 mm |
| Compact spare | T125/80D16 97M | 606.4 mm nominal outside diameter |
| Stabilizers | front tubular / rear solid | 26.5 × 4.5 / 17 mm |
| Variable ratio EPS | 11.3:1, 2.30 turns | 36.1 ft turning circle (11.00 m) |

The decimal digits preserve inch conversion. They are not manufacturing tolerances.

## Measurements and limits

- The [Honda Canada MY24 specification PDF][ca] lists 2,081 mm mirrors open, 1,900 folded, 134 mm ground clearance unladen and 4,673 / 4,655 mm with / without front plate bracket. Mirror spans, clearance and 18 mm bracket projection are estimates for the US LX. US approach, departure and breakover angles remain unavailable.
- [NHTSA O20225304][test], 2022 Civic LX four-door, data sheet 9, printed p.18, pre-test column only. The measured 2,740 mm wheelbase and 943 / 962 mm axle-to-end distances give 4,645 mm at centerline. Preserve the measured split on the US body less the bracket. Estimated front = 18 + (4,673.60 - 2,735.58 - 18) × 943 / 1,905 = 968.44 mm, rear = 969.58 mm. With origin midway between axles, X increases rearward, road Y = 0, left Z positive. Axles ±1.36779 m, front extremity −2.33623 m, rear +2.33737 m. No claim of a US factory overhang specification.
- Reference only from that pre-test car, in mm above the road. Front and rear bumper bottoms 162 / 259, sill at front wheel 166, front door 156, center pillar 167, rear wheel 170, aft 221. Window base 704 above sill, front window opening 419. Width at center pillar 1,796. Use the US MY24 track and axle dimensions over those of the test car.
- No fully dimensioned factory roof or body tooling drawings located. Use [Honda's plan cutaway][plan] and [three elevations][elev] with the test report photographs A-2 onward (003, 005, 007, 009, 011). The elevation car has Sport details. Only use it for shell proportions. Panel vertices, transitions, glass curvature, part thickness, suspension pivots, routing, interior and underside locations are illustrative estimates.

## Trace notes

- [Plan][plan] at 512 px. Front at right. Centerline y≈255, body edges 129 / 382, mirror tips 101 / 409. Cowl apex x≈376 retreats to 321 at the outer corners. Hood channels start near (336, 155) and (336, 356) and converge toward the tip, with rounded nose corners. The rear half of this crop is incomplete.
- [Side][elev] at 512 px, front and rear hubs (118,201) / (396,201), road y≈235, crown 94. Use axle spacing inside the wheelbase and rescale each overhang separately. Cowl x≈161, windshield header 237, B-pillar 280–292, rear door cut 377, fixed quarter light tip 414. Painted handles below the sharp shoulder near x=260 and 356. Use a long shallow crown, distinct curved sail panel, slim bright upper surround, black center and division bars, door-mounted mirror on a dark ascending foot. Round rolled arch lips, swept rear cut into the arch, low rising rocker rebate fading into the rear door. [LX oblique][silver] shows the cover blades and separate cap / base on the mirrors.
- Front center x≈356, corners x≈265 / 448, road y≈476. Low shallow upper grille with narrow dark slats, centered H, wide LED housings under a hood brow with amber outboard reflectors. Broad lower mouth with horizontal slats, diagonal painted bridges, unlit corner inserts and a lower black skirt. Separate [bumper components][bumper]. No exposed race tow hook.
- Rear center x≈163. Use the [actual LX rear][back] for the clean deck lip, split red horizontal blade and outboard dogleg with clear insert, dark under-lamp wedge, central sloping plate scallop, slim separate reflectors at the corner crease and plain black valance. Conceal the outlet. [2.0 exhaust catalog][ex] shows the separate A pipe and muffler.
- [US LX cabin][cab] shows the 7-inch freestanding screen with two knobs, honeycomb vent strip and center hazard switch, three climate knobs, shifter to the driver's side of two tandem cup holders, cloth bolsters and a three-spoke wheel.

**Windshield and cowl.** The [sedan profile][elev] and [second profile](https://img.sm360.ca/ir/w770h435c/images/newcar/ca/2024/honda/civic-berline/lx-b/sedan/main/2024_honda_civic-berline_lx-b_MAIN.png) place the recess ahead of the A pillars. The estimated centre station is X = -1.035 m, 94 mm ahead of the pillar feet. The header and the base of the glass both wrap forward. The dark border, camera housing and mirror arm follow that rake. [Front blade lengths](https://www.hondapartsnow.com/parts-list/2024-honda-civic--4_door_2_0l_lx-cvt/electrical_exhaust_heater_fuel/front_windshield_wiper.html) are 600 mm driver and 475 mm passenger. The second profile is a Canadian sedan used for contours only. The firewall references the dashboard rather than the slope of the glass.

## Additional construction references and QA

- [Steel wheel fitment][wheel] supports 16 × 7 in, 5 × 114.3 and +45 mm offset. The [front][frontrotor] and [rear][rearrotor] replacement rotor thicknesses of 23 and 9 mm are fitment references. Honda's nominal diameters control.
- [Tank catalog][tank] shows the single molded tank under the rear bench. [Engine bay][bay] provides the relative locations of battery, airbox and intake for the 2.0 L. The tank shell, illustrated CVT movement, hidden pipe bend and fastener placements are approximations.
- Compare the [LX rear elevation][rear] with the [LX rear three-quarter photo][rx] for the inner lamp cut and plate recess. The [instrument panel][dash] confirms left-hand drive, the physical climate knobs and compact display.
- Run `node tools/check-directory-fit.mjs civic` to check for triangle crossings between mechanical groups and the exterior or cabin in the static assembled pose. Low, Medium and High reported zero crossing pairs across 100 mechanical and 81 body or cabin groups. This does not establish production clearance, containment, freedom from coplanar overlap or clearance during full suspension travel.

[wheel]: https://www.roadreadywheels.com/products/2016-2025-16x7-honda-civic-steel-wheel-rim
[frontrotor]: https://www.bremboparts.com/america/en/catalogue/disc/09-D881-11
[rearrotor]: https://www.bremboparts.com/america/en/catalogue/disc/08-D698-11
[tank]: https://www.hondapartsnow.com/parts-list/2024-honda-civic--4_door_2_0l_lx-cvt/electrical_exhaust_heater_fuel/fuel_tank.html
[bay]: https://images.dealersync.com/2554/Photos/921910/20230104204934404_11A115A0-0104-4092-A871-15D07E70E313.jpeg?_=0221196ea27152640ebfd6455a5399e9631f9152
[rear]: https://platform.cstatic-images.com/in/v2/stock_photos/0fddd6b2-6a44-4452-bc4d-92b0ac4debb1/2684468e-1400-4bc0-807c-511f886ba85c.png
[rx]: https://vehicle-images.dealerinspire.com/4ec7-110008103/2HGFE2F2XRH521303/c836953bfe47cb04a5fcf94fcc58a9b3.png
[dash]: https://photos.dealerimagepro.com/lib/g1-boardwalk-honda-864/02.27.2026/USED/%28Honda%20-%20Civic%292HGFE2F21RH521738/2HGFE2F21RH521738--06.jpg?ver=1772212018
[spec]: https://hondanews.com/en-US/releases/release-5003aaa39c009393f5d06d620f091c7d-2024-honda-civic-sedan-specifications-features
[lx]: https://www.hondainfocenter.com/2024/Civic-Sedan/Feature-Guide/Features-by-Trim/
[ca]: https://www.honda.ca/-/media/Brands/Honda/Models/CIVIC-SEDAN/2024/PDF_Files/2024-Honda-Civic-Sedan-Specifications.pdf?rev=d9e0179817f64bc9b5ec67a7b28f2663#page=3
[test]: https://lindseyresearch.com/wp-content/uploads/2022/05/NHTSA-2021-0049-0011-O20225304-2022-Honda-Civic-LX-4-Door-Sedan-Side-NCAP-Pole-Final-Report.pdf#page=22
[plan]: https://integration.honda.ca/Content/honda.ca/adfba504-d19a-4888-8b50-499f8d52f108/Gallery_Interior_GA/04B_my22_civic_sedan_interior_gallery_02.jpg
[elev]: https://www.carsized.com/en/cars/honda-civic-2021-sedan.jpg
[silver]: https://www.glakeshonda.com/viewdetails/cpo/2hgfe2f20rh521780/2024-honda-civic-sedan
[back]: https://www.hondaofvalleystream.com/inventory/new-2024-honda-civic-sedan-2-0l-4d-lx-front-wheel-drive-4dr-car-2hgfe2f2xrh521303/
[cab]: https://www.platinumhondatx.com/used-Denison-2024-Honda-Civic-LX-2HGFE2F27RH570586
[bumper]: https://www.hondapartsnow.com/parts-list/2024-honda-civic--4_door_2_0l_lx-cvt/interior_bumper/front_bumper.html
[ex]: https://www.hondapartsnow.com/parts-list/2024-honda-civic--4_door_2_0l_lx-cvt/electrical_exhaust_heater_fuel/exhaust_pipe_muffler.html

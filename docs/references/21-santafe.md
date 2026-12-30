# 21 · 2024 Hyundai Santa Fe SE FWD · US MX5a

## Interactive model

The viewer uses the [supplied Santa Fe model](../../public/santafe/CREDITS.txt).
Run `node tools/import-santafe.mjs path/to/2024_hyundai_santa_fe.glb` with
the meshoptimizer setup described in the importer to rebuild its 45 groups.
The SE adaptation includes a solid roof, light gray cloth, a three-place
second row and a folded third row. The mechanical model supplies the FWD
running gear, wheels, brakes and single right-hand outlet.

The measurements below guided the fit. The original panel traces and
clearance scan describe the procedural body. For the imported body,
`tests/santafe-import.test.js` checks the envelope, filler and exhaust
clearance, brake line height, hinges and lighting.

## Reference configuration

Target the seven-seat 2.5T with 18-inch alloys, front drive, a painted steel roof and light gray cloth. Compare the [US brochure][brochure], [equipment matrix][trim] and [SE FWD factory sticker][sticker] against [silver SE 5NMP14GL2RH026468][vin] and [gray SE 5NMP14GL1RH013274][dark]. Keep the showroom paint. Exclude HTRAC, the hybrid battery, XRT lift, roof rails, sunroofs, roof-access pull, mirror repeaters, wireless pads and second-row captain's chairs.

| Measurement | Value | Basis |
| --- | --- | --- |
| Length / body width / height | 4830 / 1900 / 1720 mm | [US manual][dims], 18-inch without roof rack |
| Wheelbase | 2815 mm | US manual |
| Front / rear track | 1646 / 1656 mm | US manual, 18-inch |
| Front / rear overhang | 915 / 1100 mm | [Hyundai Europe][eu] and [Dutch elevations][drawing], US [product guide][guide] rounded to 36.0 / 43.3 in |
| Width across open mirrors | 2145 mm estimated | [ADAC MX5 hybrid][width], US SE width unverified |
| Ground clearance | 178 mm rounded | [US 7.0 in][us] = 177.8 mm, EU 177 mm |
| Approach / departure / ramp breakover | 17.4° / 20.3° / 17.0° | [US gasoline model table][hma], [approach and departure cross-check][angles] |
| Road tire / alloy | 235/60R18 / 7.5J × 18 | [US manual][wheels], nominal OD 739.2 mm |
| Temporary spare | T135/90D17 / 4.0B × 17 | US manual, nominal OD 674.8 mm |
| Front / rear discs | 325 × 30 / 305 × 11 mm | [Front drawing][disc1] and [rear drawing][disc2] |
| Curb / GVWR | 4343 / 5534 lb | US 2.5T FWD |
| Headroom | 41.1 / 40.6 / 37.7 in | US solid roof, front / middle / third |
| Legroom | 44.4 / 42.3 / 30.0 in | US gasoline |
| Shoulder room | 59.5 / 58.1 / 53.5 in | US |
| Hip room | 56.5 / 54.9 / 42.7 in | US |
| Cargo behind rows 1 / 2 / 3 | 79.6 / 40.5 / 14.6 ft³ | US gasoline |

- **Datum.** Axles at X ±1407.5 mm, +X rearward, +Y up, +Z driver side. Front and rear limits -2322.5 and +2507.5 mm. Wheel centers 369.6 above road, half tracks 823 / 828. Body half-width 950, estimated open mirror limit 1072.5. The inch marketing table says 65.1 rear. Use the US manual's explicit 1656 mm (65.20 in). Ignore hybrid, 21-inch and XRT tables. Use the published angles as context for lower lips, independent of nominal tire radius and ride compression.
- **Limits.** No US SE factory CAD, dimensioned roof plan, crash hard-point survey or exact skin sections found. All pixels below are estimates read from the indicated previews with origin at upper left. Register the axles and envelope before interpolating, since the photos have perspective and the printed arrows do not all align with the wheel centers. Surface depths, fillets, joints, component thicknesses, mechanical packaging and cabin hard points are illustrative. Parts diagrams clarify separation and routing, with some illustrations covering multiple trims.

## Exterior traces

- **Elevations.** [Hyundai Netherlands, p. 12][drawing] rendered at 1684 × 1191. Front contour x403–682, crown y134, windscreen foot y209, lights y232–259, intakes y274–291 and y309–331, contact y375. Side tips x945–1589, axles near (1061,322) and (1447,322). Hood edge (959,234) through (1018,220) to (1106,216), windshield to (1212,150), painted header and roof y137–150, spoiler (1576,154), dark tail glass to (1580,204). Rear outline x407–686 at y602–641, glass base y549, lamps y602–621, bumper reflectors y645–651 and right tip y681. Use the US photos for the bare roof, wheels, lower trim, reflectors and bumper details.
- **Plan.** [Overhead][top], 1000 × 562, nose left, centerline y272. Corners from (116,270) to (131,182), (166,138), (232,123). Pair of hood folds near y181/361 spreading to y173/370 at the cowl. Windshield foot bows from (322,132) through (287,270) to (322,407). Header corners near (440,159) and (438,383) with midpoint (417,272). Mirrors around x385. Roof narrows to y181–362 at x830. Four longitudinal rib positions near y218/254/290/327, fin centered x801. Spoiler at (872,147), tail center x894. Cross-check [Hyundai oblique][oblique]. Exclude both glass panels and raised rails on the photographed trim. Exact pressings of the solid SE lid unverified.
- **Sides.** [Driver profile][side], 1000 × 750. Axles near (161,501) and (756,514), ground y579/592. Hood creases above lamp at (38,375), cowl (252,345), header (403,243), roof y219–229, shark fin (827,210), spoiler (950,241). Belt rises from (260,346) through (492,337) to (965,323). A-post runs to (418,245), black B x474–519 at belt, rear glazing divider x650, broad dark C x721–772, D descends from (936,246) to (965,323). Privacy tint from B back. First cut (266,346) through (260,395) to (265,478), middle at x493–486, rear from (721,242) to (728,406). Body-colored pulls at (449,362) and (683,355) in dark pockets. Rounded driver-side fuel flap x769–819 y349–389. Black triangular trim x234–262 y366–395. Painted cap x297–326 y313–343 on a dark raked stalk to (290,366). Verify opposite side in [passenger profile][profile].
- **Arches.** [Front quarter][quarter] and driver profile. Flat-topped bevels with diagonal ends, rounded tire-facing liners. Front outer ridge (32,433) to (76,381) through (220,375) into the door crease at (292,445). Dark flare below (56,445), (92,410), (209,407), (258,445), amber strip x64–91 y417–444. Rear rise from (613,445) through (673,384), (719,375), (834,375) blending into lamp return at (906,428). Dark flare (650,447), (692,408), (827,405), (871,445) with red marker x830–861 y415–438. Two-level rocker top y478–472, fine ledge at y495, black return y525. Rear light wrap x880–967 y399–430.
- **Front.** [Head-on][front], 1000 × 750. Body width x251–749. Flat H at (495,383), hood creases at x337/654. Black rectangular grille x338–655 y394–449 with five recessed silver blocks in each of two rows, slim continuous center bar at y419–427. [Center lamp 92209-R6000][lamps] appears dim in daylight. Bright H shapes x270–338 and x655–729 with segmented uprights, bridge y417, main optics above and short elements below. [Diagonal return][wrap] has a small amber lens distinct from the flare marker. Painted strip y450–475, split cooling flaps x320–670 y476–511, broad H bumper bridge, dark lower louvers y542–584 and silver lip y585–597. See [grille and shutter diagram][grille]. Check [plate-free bumper][nose] for the radar shield x451–535 y586–618, narrow vertical air slots with three ties and sonar circles near (197,482), (321,560), (668,572), (798,504). No distinct fog bezel or exposed recovery hook seen. [Wiper arms][arms] park behind the cowl with [26 / 18 inch blades][wipers].
- **Rear.** [Straight rear][aft], 1000 × 750, axis x489. Painted spoiler conceals wiper, stop strip x443–536 y211–217. Glass y220–326, emblem (488,354), folded ledge y382, spaced SANTA FE x336–633 y405. Low H lamps x255–391 and x587–732 y429–467, black bridge, camera and pull x442–534 y451–465. [Power liftgate][gate] includes the painted strip below. Separate pointed [outer lens][outside] and wrap as seen in [rear quarter][rear]. [Bumper][bumper] red strips y510–524, four parking sensors below, plate at (489,538), clear reverse pair (363,570) and (617,574). One bright passenger-side trapezoid outlet centered (677,582), about 41 × 23 px. No left outlet or bright lower guard.

## Cabin and running gear

- **Driver station.** [Dash][dash], 1000 × 750, straight black binnacle to x590 at y112–222 with a 12.3-inch center display. [4.2-inch cluster][dials] between blue and bronze arcs. Light storage panel at right, long divided vent y229–261, start button (385,246). [Four-spoke wheel][steer], 768 × 576, rectangular light hub centered (395,308), four dots, black switch packs, silver U lower spokes, paddles and right column D/N/R selector. [Console][console] has physical media knobs flanking a hazard switch, manual single-zone climate dials at y144, drive mode row, USB-C sockets, plain ribbed trays split at x403, connected cup wells and raised padded storage.
- **Seats.** [Front buckets][seats] in light gray cloth with dark bases, six-way driver. [Second row][bench] slides and folds [60/40][middle], larger driver-side section, three restraints with a short center one. [Cargo view][cargo], 1000 × 750, [third-row backs][back] and [pad][pad] fold 50/50. Carpet backs (201,272) to (247,514) and (808,272) to (763,514), division x502, two restraints and two pull straps near x294/711. Center cargo floor pull y597, ribbed sill y626–703 with central latch and belt guides on D pillars. Rear vents and outlets for row two. Omit third-row climate controls.
- **Engine.** [US engine spec][motor] and [underhood photo][engine]. Transverse aluminum Smartstream 2497 cc 2.5T I4, dual injection, DOHC 16-valve, 88.5 × 101.5 mm, 1-3-4-2, 277 hp at 5800 rpm and 311 lb-ft at 4000 rpm. [Two accessory belts][pump], one for the water pump, the other alternator and A/C. [Single fan and round tank][fan], [snorkel and rectangular airbox][air], [rear turbo][turbo], [close-coupled catalyst][manifold] and [vertical intercooler][cooler]. [Exhaust routing][exhaust] through flex, small tube and ribbed mid can to a bent pipe and passenger-side muffler with one tip. Fuel tank 17.7 US gal.
- **Transaxle.** D8LF1 wet eight-speed dual clutch. US forward ratios 3.429 / 2.217 / 2.217 / 1.621 / 0.860 / 0.673 / 0.791 / 0.653, reverse 3.697. US table gives 3.316 final. [Australian MX5 2.5T][dct] lists both 4.846 and 3.316. Assigning 4.846 to 1/2/5/6/R and 3.316 to 3/4/7/8 is an inference from an [earlier DCT table][ratios] and is unverified for the US SE. Front halfshafts only.
- **Rolling gear.** [Wheel close-up][wheel], 1000 × 750. Dark five-spoke alloy with machined stepped perimeter, pentagonal windows and five lugs. [52910-R6110][rim] and [fitment data][offset] for 49.5 mm offset, 67.1 mm bore, 5 × 114.3. [Underfloor spare and chain][spare]. [Driven front hubs][hub] and [2WD rear hubs][rearhub]. [Disc pair][rotors] 51712-R5000 vented front and 58411-R5000 solid rear with 48.3 / 35 mm overall disc heights. Floating [front calipers][caliper] and [rear electric parking brakes][epb]. Front MacPherson with powered rack (13.7, 2.6 turns, 37.9 ft turning diameter), rear [multi-link arms and antiroll bar][links] with separate [coils and gas dampers][spring].

## Checkpoint verification

Reviewed the assembled and separated panels at Low and High against the exterior photographs and elevations. The [12 inspection renders](../vehicles/santafe.html) include both flanks, the four H-shaped lights, the plain roof, cabin, wheels, underbody and turbo four. All 12 images decoded and fit at 390 and 1440 px. Corrected the gallery framing and checked the local production showroom across 70 entries.

The initial static fit scan identified interference at the front wheel liners, rear towers, rockers, brake booster, filler and heat shielding. After adjusting the returns, mounts, cap and shields, the final scan found zero triangle crossings between 124 mechanical and 125 cabin or body groups at Low, Medium and High. A fine seam remains at the lower front apron. These checks exclude enclosed volumes, touching faces and suspension travel under load.

The tests include the envelope, axles, flares, flat arch crowns, unobstructed tires, split bench widths, driver-side fuel door, lamp visibility, front drive, wheel and brake sizes, and dual-clutch gearing. The mirror span and gearbox shaft assignments remain estimates. No factory tooling accuracy is implied.

[dims]: https://ownersmanual.hyundai.com/full_webhelp/MX5a/2024/en_US/id70d45014823.html
[hma]: https://manuals.plus/m/6772af8138f474943da9118abde55d2c9797fb52eb0a5ff9f65f9c120df4dda0
[trim]: https://device.report/m/cdf2713c9f59ce86dcdc1d30a323582319f7958abce9ef8f18dab3373ca563fc.pdf
[brochure]: https://cdn.dealereprocess.org/cdn/brochures/hyundai/2024-santafe.pdf#page=8
[us]: https://www.new-cars.com/hyundai/santa-fe/2024/specs.html
[guide]: https://manuals.plus/m/ea6413d8f303f13fb2cf913fcd5d758c9c62ee64184480c0c1e2ad981aa11f68.pdf#page=51
[angles]: https://www.edmunds.com/hyundai/santa-fe/2024/features-specs/
[drawing]: https://autocatalogarchive.com/wp-content/uploads/2024/07/Hyundai-Santa-Fe-2024-NL.pdf#page=12
[eu]: https://www.hyundai.news/newsroom/dam/eu/press-kits/20240807_press_kit_santa_fe/20240823-technical-data-santa-fe.pdf#page=2
[width]: https://www.adac.de/rund-ums-fahrzeug/autokatalog/marken-modelle/hyundai/santa-fe/5generation/336320/
[vin]: https://www.bobbell.com/inventory/used-2024-hyundai-santa-fe-se-fwd-4d-sport-utility-5nmp14gl2rh026468/
[dark]: https://www.beaverchevrolet.com/inventory/used-2024-hyundai-santa-fe-se-fwd-4d-sport-utility-5nmp14gl1rh013274/
[sticker]: https://www.bcautoplex.com/resrc/hyundaiwindowsticker/getByVIN/?vin=5NMP14GLXRH050677
[front]: https://vehicle-images.carscommerce.inc/f6c1-110007528/5NMP14GL2RH026468/27e214233d4f11f9dd6e4ba206c1444c.webp
[quarter]: https://vehicle-images.carscommerce.inc/2339-110007528/5NMP14GL2RH026468/e78158c71cf73dabecb01447c877db71.webp
[side]: https://vehicle-images.carscommerce.inc/5f67-110007528/5NMP14GL2RH026468/b13a0c89d0ace7a34926ae50c8f04102.webp
[profile]: https://vehicle-images.carscommerce.inc/a272-110007528/5NMP14GL2RH026468/550e07a16112d1dd6620d8697f24fabc.webp
[aft]: https://vehicle-images.carscommerce.inc/ac37-110007528/5NMP14GL2RH026468/56b37677114292ed623518ef6cfea562.webp
[rear]: https://vehicle-images.carscommerce.inc/64ba-110007528/5NMP14GL2RH026468/83fef46132d135156846541d2d706c4d.webp
[seats]: https://vehicle-images.carscommerce.inc/2015-110007528/5NMP14GL2RH026468/7924b4a3ae2fb9b047a9822ff6741a39.webp
[dash]: https://vehicle-images.carscommerce.inc/3a89-110007528/5NMP14GL2RH026468/ed80a9ce832078cb650e119432779027.webp
[steer]: https://vehicle-images.carscommerce.inc/8335-110007528/5NMP14GL2RH026468/a7ceefc590ebd0a839564d82a486fba8.webp
[dials]: https://vehicle-images.carscommerce.inc/6f9d-110007528/5NMP14GL2RH026468/8b2153da2a7cdb78f171e0ebbfb15a19.webp
[console]: https://vehicle-images.carscommerce.inc/5771-110007528/5NMP14GL2RH026468/852e02debce8fce8d6a0c2a7fe361c53.webp
[engine]: https://vehicle-images.carscommerce.inc/b247-110007528/5NMP14GL2RH026468/11f779eb0872e8d00b39363ea9f4a43f.webp
[wheel]: https://vehicle-images.carscommerce.inc/1185-110007528/5NMP14GL2RH026468/f199e23e132f3aad1a5ccda9d35ace4c.webp
[bench]: https://vehicle-images.carscommerce.inc/ecdf-110007528/5NMP14GL2RH026468/e57dd9700bd2c697c4eafb1cd80a54b7.webp
[cargo]: https://vehicle-images.carscommerce.inc/91f9-110007528/5NMP14GL2RH026468/c3903916474080e818fd43654740dddd.webp
[nose]: https://vehicle-images.carscommerce.inc/8f6e-110006622/5NMP14GL1RH013274/0b8b830c422dd49416a9ade8bb33546c.jpg
[wrap]: https://vehicle-images.carscommerce.inc/d736-110006622/5NMP14GL1RH013274/81432693c5ae7201b169f8f0dc2dc4b9.jpg
[top]: https://images.squarespace-cdn.com/content/v1/55c2347ae4b00645a8e6e502/1710257459241-S86QHI9T97KRWCAWI30M/shortstache_Hyundai_SantaFE-2.jpg
[oblique]: https://www.hyundai.com/content/dam/hyundai/ww/en/images/find-a-car/pip/suv/santa-fe-mx5-2023/social/santafe-2023-design-social-original.jpg
[grille]: https://hyundai.oempartsonline.com/v/2024/hyundai/santa-fe/body--grille-and-components
[lamps]: https://hyundai.oempartsonline.com/v/2024/hyundai/santa-fe/electrical--headlamp-components
[arms]: https://hyundai.oempartsonline.com/v/2024/hyundai/santa-fe/body--wiper-and-washer-components
[wipers]: https://www.boschautoparts.com/documents/647135/656897/2025%2BBosch%2BWiper%2BBlade%2BCatalog.pdf/5e6dc4e9-1fc1-8168-e9d0-691c07945690?download=true#page=122
[gate]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/body/tail_gate.html
[outside]: https://www.hyundaipartsdeal.com/genuine/hyundai-lamp-assy-rear-comb-outside-rh~92402-r6000.html
[bumper]: https://www.partshyundai.com/v/2024/hyundai/santa-fe/body--bumper-and-components-rear
[middle]: https://www.hyundaioempartsdirect.com/v/2024/hyundai/santa-fe/body--seats?assembly=9
[back]: https://www.hyundaipartsdeal.com/genuine/hyundai-frame-assy-3rd-s-back-rh~89a41-r6010-nnb.html
[pad]: https://www.hyundaipartsdeal.com/genuine/hyundai-pad-assy-3rd-seat-back-lh~89a35-r6000.html
[wheels]: https://ownersmanual.hyundai.com/full_webhelp/MX5a/2024/en_US/idd3cc6aba339.html
[motor]: https://ownersmanual.hyundai.com/full_webhelp/MX5a/2024/en_US/idb934e9ef82a.html
[rim]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/wheel_cap.html
[offset]: https://www.hubcaphaven.com/p/28662/alyia077-hyundai-santa-fe-wheel-rim-black-machined-52910-r6110.html
[hub]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/front_axle.html
[rearhub]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/rear_axle.html
[rotors]: https://www.hyundaipartsdeal.com/oem-2024-hyundai-santa_fe-brake_disc.html
[disc1]: https://www.aydtr.com/Uploads/media/NewtoRange/Passenger_Vehicles/2025/01/ayd-newtorangebrakediscs-january-2025i.pdf#page=17
[disc2]: https://aydtr.com/Uploads/media/NewtoRange/Passenger_Vehicles/2025/08/ayd-newtorangebrakediscs-august-2025.pdf#page=17
[links]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/rear_suspension_control_arm.html
[spring]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/rear_spring_strut.html
[exhaust]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/muffler_exhaust_pipe.html
[cooler]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/turbocharger_intercooler.html
[turbo]: https://www.hyundaioemautoparts.com/v/2024/hyundai/santa-fe/exhaust--exhaust-manifolds
[dct]: https://www.hyundai.com/content/dam/hyundai/au/en/models/santa-fe-ice/docs/Santa-Fe-MX5-Specification-Sheet.pdf#page=2
[ratios]: https://www.hyundai.com/content/dam/hyundai/au/en/models/santa-fe/docs/Hyundai_Santa_Fe_Brochure.pdf#page=13
[spare]: https://ownersmanual.hyundai.com/full_webhelp/MX5a/2024/en_US/topic_qgv_5d3_5yb.html
[pump]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/coolant_pump.html
[fan]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/engine_cooling_system.html
[manifold]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/exhaust_manifold.html
[air]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/engine/air_cleaner.html
[caliper]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/front_wheel_brake.html
[epb]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-santa_fe/chassis/rear_wheel_brake.html

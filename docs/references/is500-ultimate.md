# 2025 Lexus IS 500 F SPORT Performance Ultimate Edition

The [Lexus USA Ultimate Edition release][ultimate] identifies the North American model. Its Wind light metallic gray body, matte black forged BBS wheels, red six-piston front calipers, red belts, Circuit Red and Black upholstery, analog clock with red detailing and console plaque distinguish the edition. The 2025 cabin retains the 8-inch instrument cluster.

## Viewer and inspection

[Open the IS 500](https://wyu6609.github.io/AutoSchema3D/is500/exploded/) or compare the [IS 350](https://wyu6609.github.io/AutoSchema3D/is350/exploded/). Open the hood to see the intake, strut towers, battery and service items. The transmission view demonstrates direct sixth gear with C2 and C4 engaged. The specifications include all eight forward ratios below.

![IS 500 front, hood, engine compartment and rear under studio lighting](lexus-is/is500-detail.jpg)

The [12-view sheet](lexus-is/is500-after.jpg) also shows the sides, roof, underside, opening panels and exploded assembly. These images come from the viewer geometry.

## Dimensions and chassis

The [2025 Lexus Canada specification sheet][spec] gives the IS 500 dimensions and drivetrain data. The Ultimate Edition release supersedes the standard IS 500 front brake and wheel specifications.

| Feature | Reference |
| --- | --- |
| Length, width, height | 4,758 x 1,840 x 1,435 mm |
| Front overhang, wheelbase, rear overhang | 923 / 2,800 / 1,035 mm |
| Front and rear track | 1,580 / 1,575 mm |
| Ground clearance | 140 mm |
| Front and rear tires | 235/40R19 and 265/35R19 |
| Front brakes | 380 mm pillar-fin ventilated rotors, opposed six-piston Brembo calipers |
| Rear brakes | 323 x 20 mm ventilated rotors from the standard IS 500 specification |
| Suspension | Double wishbones at the front, multiple links at the rear, adaptive dampers |

[Lexus USA][launch] describes the Torsen limited-slip rear differential, adaptive suspension and Yamaha rear body damper. [Lexus Japan][jp] identifies the additional transverse damper at the front. The [crossmember drawing][brace] shows front damper 48691-53020 spanning the underbody braces. These structural dampers have a separate function from the four wheel dampers.

## Exterior fit

The fitted [IS 350 F Sport donor][donor] supplies the shared panels. The existing IS 350 fit has 885 mm of front overhang, so the IS 500 adds 38 mm ahead of the front axle. The same-year 2025 IS 350 has 875 mm of front overhang. This explains the 48 mm difference in the Lexus Canada sheet.

- The [front view][front] and [launch description][launch] show the raised hood with two diverging creases, extended fenders, dark chrome window trim and black rear lip.
- The [rear close-up][rear] shows the gloss-black diffuser and its four center fins. Each polished pair has an upper inboard outlet and a lower outboard outlet.
- The [trunk script][script] sits below the right lamp. A single Lexus oval sits above the central light bar. The [fender plaque][fender] has a satin metallic F and surround with a black inset and dark SPORT text.

## Engine and transmission

The longitudinal, naturally aspirated 2UR-GSE V8 displaces 4,969 cm³. Lexus specifies a 94.0 mm bore, 89.5 mm stroke, 12.3:1 compression, 472 hp at 7,100 rpm and 395 lb-ft at 4,800 rpm. Each bank carries two camshafts. Intake timing uses VVT-iE and exhaust timing uses VVT-i.

- [Lexus service bulletin L-SB-0188-09, page 4][banks] places cylinder 1 at the front of the vehicle's left bank. The odd cylinders occupy bank 1. The [2UR-GSE service manual][firing] gives the firing order 1-8-4-3-6-5-7-2.
- The [camshaft drawing][timing] shows two long crank-to-cam chains, two short cam-to-cam chains and an intake timing motor for each bank. The [fuel system drawing][fuel] identifies eight port and eight direct injectors, with a high-pressure pump on each bank.
- The [engine bay photo][engine], [overhead photo][bay], [air cleaner][air] and [manifold drawing][manifold] show the vertical filter, curved intake feeding a single front throttle, central runner opening, dark cover and separate shielded exhaust manifolds with close-coupled catalysts. The [underfloor pipe diagram][exhaust] shows two rear mufflers and four finishers.
- The AA80E uses a torque converter with lockup, a front reduction gearset, a rear Ravigneaux gearset, clutches C1 through C4, brakes B1 and B2, and one one-way clutch. See the [AA80E technical description][aa80e] and [GEARS transmission overview][gears].
- [Lexus Canada][spec] lists forward ratios of 4.596, 2.724, 1.863, 1.464, 1.231, 1.000, 0.824 and 0.685. Reverse is 2.176. The [rear gear listing][diff] specifies 47 ring gear teeth and 15 pinion teeth for a 3.133 final drive.

## Modeling assumptions

The production dimensions constrain the donor fit. Hood curvature, badge outlines, exhaust offsets, paint response, underhood routing and bracket positions are visual estimates. The blank US display plate follows the fitted deck recess. The parts drawings establish component relationships. Internal clearances, detailed mounting dimensions and shift behavior remain illustrative.

[ultimate]: https://pressroom.lexus.com/2025-lexus-is-500-ultimate-edition-the-culmination-of-greatness/
[spec]: https://toyotacanada.scene7.com/is/content/toyotacanada/2025%20Lexus%20IS%20specifications%20TCI%20ENpdf
[launch]: https://pressroom.lexus.com/2022-lexus-is-500-a-new-breed-of-f-sport-performance/
[jp]: https://global.toyota/jp/newsroom/lexus/37835132.html
[brace]: https://img.partsouq.com/i/e5cc05c3f3c804771ca5e4449b8f6c4fa8df01f8c50dfc1152f577988bea9da7.webp
[donor]: ../../public/is350/CREDITS.txt
[front]: https://global.toyota/pages/news/images/2022/08/25/1330_IS500/001.jpg
[rear]: https://global.toyota/pages/news/images/2022/08/25/1330_IS500/002.jpg
[script]: https://lexusenthusiast.com/images/weblog/2021-02-21-lexus-is-500-gallery-1.jpg
[fender]: https://lexusenthusiast.com/images/weblog/2021-02-21-lexus-is-500-gallery-2.jpg
[banks]: https://alflash.com.ua/Learn/banksengine10l.pdf#page=4
[firing]: https://charm.li/Lexus/2012/IS%20F%20V8-5.0L%20%282UR-GSE%29/Repair%20and%20Diagnosis/Specifications/Mechanical%20Specifications/Firing%20Order/
[timing]: https://img.partsouq.com/i/389a42f11c5d7d1bb4ce1f333d2584d8f978b91b1723f011d68ec671e9881d28.webp
[fuel]: https://img.partsouq.com/i/1b6723e4ac862b4453572d1223a3f88b8bcfe4197caff85ce3f82d7b765983c1.webp
[engine]: https://images.carexpert.com.au/resize/3000/-/cms/v1/media/2021-02-lexus-is500-f-sport-performance-3.jpg
[bay]: https://www.edmunds.com/assets/m/cs/blt3096c96b0016b8a9/66a3a676d5f5c85261f072fb/2024_Lexus_IS_500_F_Sport_engine_05132024_05_edmunds_1600.jpg
[air]: https://img.partsouq.com/i/15ba7791bf33dd6e1dc14d17804d76ac5a744d458eb7099ba642641f04ab0e4d.webp
[manifold]: https://img.partsouq.com/i/c1488f93cd5e40e19a6738b379346f4bdfc0f2bf6068417b34c85411b7c49d7f.webp
[exhaust]: https://img.partsouq.com/i/fd172ef604e8f5d3570e90c3610e9f91779b792b7421bfffa8d9a66ac1594e18.webp
[aa80e]: https://akpphelp.ru/assets/template/redesign/files/guidelines/aa80e-rukovodstvo-manual.pdf#page=9
[gears]: https://gearsmagazine.com/magazine/a-closer-look-at-the-lexus-8-speed-transmission/
[diff]: https://partsouq.com/catalogs/lexus/diagram/vin/jthap1d21s5007870/cwo2/chassis-driveline-s1e5tu/rear-axle-housing-differential-d1e7uq/plain/

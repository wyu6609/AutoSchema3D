# Imported body surface review

The review covered 38 vehicles using 37 imported bodies. Both Lexus IS variants were checked after the variant-specific changes. The comparison uses the same paint, lighting and camera poses on both sides.

![Before and after crops of the Raptor doors, GR Corolla hood, IS 350 rear quarter and Model S glass](paint-comparison.jpg)

## What changed

- The F-150 Raptor doors and GR Corolla hood had broad highlights that picked up the direction of narrow returns at panel edges. The importers now fit outlying paint normals to the surrounding sheet, retaining split seams and sharp edges.
- The 4Runner, GR Corolla and both Lexus IS variants get an extra pass over curved sides to smooth reflections around the wheel arches. The IS 500 keeps its raised hood.
- The Model S body had been fitted to the car without rotating and scaling its lighting normals. Its decoder now transforms those directions for the body, glass and other fitted surfaces.
- Both passenger doors on the GX 550 and a 4Runner roof section had reversed triangle winding. The import step corrects those faces.
- The Camry TRD, GR Yaris, GX 550 and Seal keep the original shading on selected panels where refitting introduced ripples. The Cybertruck retained its original angular surfaces.

The repairs leave the exterior vertex positions alone. This keeps the door gaps, embossed lines, wheel opening profiles and intentional recesses. Showroom and directory previews were refreshed where the framing matched. Custom compositions were retained.

## Checks

Compared with `06a2cce`, the number of samples over 7° fell from **135,699 to 13,853** across 3,777,967 locally flat paint samples. The Model S accounted for much of the change. Excluding it, the count fell from **43,585 to 13,813**.

Each vehicle had four studio views and five depth projections (left, right, top, front and rear). On a 6 mm grid, the check compared the interpolated lighting normal with the slope measured 30 mm to either side. It excluded panel boundaries, depth jumps over 25 mm and opposite sample pairs whose mean depth differed from the center by over 1 mm. The table counts sample locations above 7° and shows the mean angle across all eligible samples. Several samples can belong to a single feature. Some pressed ribs and recesses still register. These measurements do not count physical dents or validate OEM dimensions.

| Vehicle | Viewer ID | Above 7° before | Above 7° after | Mean before | Mean after |
| --- | --- | ---: | ---: | ---: | ---: |
| Audi RS 3 | `rs3` | 74 | 31 | 0.505° | 0.494° |
| Audi RS 5 | `rs5` | 1,150 | 534 | 1.252° | 1.139° |
| Audi RS7-R | `rs7r` | 880 | 136 | 0.798° | 0.682° |
| BMW M2 | `m2` | 869 | 60 | 0.662° | 0.507° |
| BMW M5 Competition | `f90` | 792 | 742 | 0.839° | 0.796° |
| BYD Seal | `seal` | 748 | 748 | 0.803° | 0.663° |
| BYD Yangwang U9 | `u9` | 737 | 138 | 1.198° | 1.006° |
| Chevrolet Captiva XL | `captiva` | 443 | 387 | 0.497° | 0.488° |
| Chevrolet Corvette ZR1 | `zr1` | 821 | 16 | 2.105° | 1.749° |
| Ford Everest | `everest` | 2,897 | 2,770 | 0.739° | 0.673° |
| Ford F-150 Raptor | `raptor` | 13,530 | 1,537 | 2.231° | 0.796° |
| Honda Civic | `civic` | 373 | 99 | 0.394° | 0.337° |
| Honda Civic Type R FK8 | `fk8` | 173 | 173 | 0.604° | 0.496° |
| Honda Civic Type R FL5 | `civictyper` | 309 | 190 | 0.620° | 0.581° |
| Hyundai Elantra N | `elantran` | 1,603 | 212 | 1.096° | 0.827° |
| Kia K5 GT | `k5` | 154 | 126 | 0.513° | 0.508° |
| Lexus GX 550 | `gx550` | 399 | 397 | 0.470° | 0.469° |
| Lexus IS 350 | `is350` | 1,653 | 154 | 0.649° | 0.426° |
| Lexus IS 500 | `is500` | 1,483 | 128 | 0.632° | 0.412° |
| Lexus LS 500h | `ls500h` | 705 | 207 | 0.389° | 0.322° |
| Lexus NX 350h | `nx350h` | 1,002 | 165 | 0.460° | 0.332° |
| Mercedes-AMG GT3 | `amggt3` | 2,312 | 555 | 0.861° | 0.607° |
| Porsche 911 GT3 RS | `gt3rs` | 97 | 15 | 0.897° | 0.709° |
| Tesla Cybertruck | `cybertruck` | 0 | 0 | 0.199° | 0.199° |
| Tesla Model 3 | `model3` | 181 | 169 | 0.424° | 0.423° |
| Tesla Model S Plaid | `models` | 92,114 | 40 | 57.337° | 0.577° |
| Tesla Model X Plaid | `modelx` | 271 | 241 | 0.470° | 0.470° |
| Tesla Model Y Juniper | `juniper` | 139 | 111 | 0.512° | 0.466° |
| Toyota 4Runner | `4runner` | 1,231 | 358 | 0.938° | 0.598° |
| Toyota bZ4X | `bz4x` | 48 | 44 | 0.446° | 0.416° |
| Toyota Camry Hybrid | `camryhybrid` | 829 | 729 | 0.463° | 0.410° |
| Toyota Camry TRD | `camry` | 232 | 219 | 0.496° | 0.490° |
| Toyota Camry V6 | `camry2020` | 170 | 161 | 0.460° | 0.448° |
| Toyota GR Corolla | `grcorolla` | 4,687 | 32 | 1.650° | 0.588° |
| Toyota GR Supra | `supra` | 249 | 248 | 0.988° | 0.869° |
| Toyota GR Yaris | `gryaris` | 143 | 143 | 0.478° | 0.468° |
| Toyota RAV4 Hybrid | `rav4` | 235 | 180 | 0.590° | 0.507° |
| Toyota Sienna | `sienna` | 1,966 | 1,658 | 0.567° | 0.444° |

All 38 vehicles also passed the [nine-pose viewer check](panel-review.md). Run `node --test tests/panel-normals.test.js tests/model-s-import.test.js` for the targeted regression checks on real panels, packed normals and split edges.

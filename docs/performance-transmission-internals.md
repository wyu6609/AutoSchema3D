# Performance and truck transmissions

The 17 vehicles in this pass use selectable assemblies and the existing drivetrain mounts. The diagrams establish shaft arrangements, shift elements and the path to the differential. The meshes are new, with illustrative housing sections, diameters, tooth counts, friction plate counts, hydraulic passages and exploded spacing. The moving cutaways show the relative motion of component groups. Planetary stages demonstrate individual fixed-ring reductions. They do not calculate a complete shift schedule, oil pressure, control software or clutch slip.

## Longitudinal automatics

- **F90 M5, G80 M3 and RS5** share the four planetary units, A and B brakes, C, D and E clutches, pump, park pawl and valve block of the 8HP family. The F90 retains the existing xDrive front coupling and the RS5 its center differential. The M3 drives the rear axle. The electric variants reuse this core with their own input modules. See the [8HP70 exploded layout][zf], [M5 mechatronics][bmw], [M3 mechatronics][bmw3], [RS5 parts catalog][audi] and [Audi technical training][zf8]. The older 8HP70 drawing is a family reference for the internal stack.
- **F-150, 2020 Raptor and Everest** have a 10R80 layout with four gearsets, two holding brakes, four rotating clutches, a CDF cylinder, one-way clutch, gear-driven pump and separate hydraulic controls. The pickups retain their inclined chassis-mounted gearbox, now with a separate turbine, stator and front clutch. The shared 10R60 view for the Explorer uses the same architecture at illustrative scale. See the [Ford stick diagram][ford], [assembly drawing][fordc], [pump section][fordp] and [10R60 and 10R80 valve body layouts][fordv].
- The **Mercedes-AMG G 63** uses a nine-speed automatic. The 725.0 family has four sets, B08, B05 and B06 brakes, K81, K38 and K27 clutches, a chain-driven main pump and M42 electric pump. See the [Daimler section on page 8][mer] and [Mercedes G63 release][g63].
- **GX 550** uses three planetary units. Its AJA0F has long and short front pinions, a common middle and rear sun shaft, C1 through C4 and B1 and B2. See the [GX application][gx], [AJA0F geartrain with element table][gxplanet] and [front pump][gxpump]. The Toyota J300 technical descriptions supply the shared transmission architecture.

### Transfer units

The pickups show a low-range planetary carrier, coil, ramp, clutch and shift motor. See the [2020 Raptor operation description][raptor] and [Ford transfer clutch cross-reference][fordcase]. The Everest retains its chain and adds range actuation and a front-drive clutch using [Ford's electromechanical system description][everest] and the [Everest clutch reference][everestv]. The G 63 adds a locking clutch and oil pump as illustrated for the [G 63 transfer][g63case]. The rear propeller shaft runs between the lobes of the fuel tank shown on the [Mercedes-Benz G-Class rescue card](https://rk.mb-qr.com/en/card/pdf/197/Mercedes-Benz_G-Class__SUV_2018_5d_GD_EN_463.2v3.1.pdf/). The GX adds the center-lock sleeve, second fork, pump and actuator around the existing [Torsen system][gxtorsen] using the [GX transfer disassembly drawing][gxcase].

## Dual-clutch gearboxes and the transverse six-speed

- **RS3** uses the DQ500 shaft arrangement. One layshaft carries 1, 4, 5 and reverse. The other carries 2, 3, 6 and 7. Reverse takes its motion from the second-gear pinion. See [DSG training booklet 171, sections on the secondary shafts and reverse][dsg], [wet clutch section][dsgclutch] and [Audi ratios][rs3]. The 0BH training section supplies family-level placement.
- **K5 GT** uses two different final reductions, the 1/2/5/6 and 3/4/7/8 gear groups, a 2/R hub and separate high-pressure and high-flow pumps. See [Kia specifications][kia], [first][kia1] and [second][kia2] D8LF shaft photos, [reverse parts][kiareverse] and [pump drawings][kiapump]. The exact reversing train is not shown beyond its driven wheel and hub.
- **Elantra N** uses a dry manual clutch and two outputs. The 4.154 final reduction serves 1, 2 and reverse, and 3.176 serves 3 through 6. See the [manual transaxle parts drawing][elantra] and [Elantra N specifications][elratio].
- **911 GT3 RS** shows a rear-engine PDK, concentric input shafts, a separate mainshaft and pinion, an intermediate reverse wheel, and four synchronizer pairs. The higher loose wheels run on the inputs, the lower ones on the mainshaft. See [Porsche P30, pages 7.10 to 7.12][pdk], [PDK clutch drawing][pdk2] and [992 GT3 RS ratios][pdkr]. The P30 and 991 views are family references. The pinion offset is illustrative.

## Longitudinal manuals and sequential racing transmission

The input constant pair drives a countershaft alongside the coaxial input and output shafts. The direct ratio connects those shafts without another gear pair. Other forward gears turn independently. Reverse uses an idler.

- **M2** uses direct fifth and a dry-sump collection tray. See [G87 gearbox identification][m2parts], [BMW GS6-45BZ cutaway][m2] and [ratios][m2ratio].
- **MX-5 Miata** uses direct sixth. See [M66M-D mainshaft assembly][miata] and [Mazda ratios][miatagear].
- **Mustang GT** uses direct fourth, a twin-disc clutch and two overdrives. See [2024 5.0 L transmission exploded view][mustang] and [technical specifications][mustratio]. The reverse pair is illustrative.
- **ZR1** couples the engine to a rear TR-6070 through its torque tube. The gearbox has direct fourth, three overdrives, a shared 7/R countershaft synchronizer and a gear position sensor. See [TREMEC component description][zr1], [7/R arrangement][zr1synchro] and [Corvette ratios][zr1ratio].
- **AMG GT3** uses the six homologated gear pairs and 17/19/46 reverse train. The animation shows sixth engaged. The dog rings, selector drum, shift cylinder, Festo valve block, potentiometer and reservoir are individually accessible as assemblies. See the [AMG vehicle specification][amg] and [drivetrain manual D, sections 2 through 4][amgmanual].

## Verification

Run `node --test tests/performance-transmissions.test.js tests/additions.test.js tests/amggt3-geometry.test.js tests/f150-chassis.test.js tests/miata.test.js tests/k5.test.js tests/rs3.test.js`. The checks cover gear assignments, direct ratios, ring alignment, finite geometry, repeatable scrubbing, transfer components and vehicle attachments.

[zf]: https://www.automaticchoice.es/Catalogo%20AC/Catalogue/zf8hp70.pdf#page=1
[bmw]: https://www.realoem.com/bmw/enUS/showparts?diagId=24_1983&id=81CH-EUR---F90N-BMW-M5
[bmw3]: https://www.realoem.com/bmw/enUS/showparts?diagId=24_2097&id=33AY-USA---G80-BMW-M3+Competition
[audi]: https://solocatalog.com/catalogue/audi/rs5-coupe-sportback-au-u-847/8-speed-automatic-gearbox-30060
[zf8]: https://device.report/m/20ba3b1255b115796253b8ae201166afcf56daf217cf8fd80a681e1407a5a07e.pdf#page=28
[ford]: https://www.fordservicecontent.com/Ford_Content/catalog/motorcraft/OBDSM1900.pdf#page=323
[fordp]: https://www.therangerstation.com/resources/pdf_documents/Ford_10r80_automatic_transmission.pdf#page=77
[fordc]: https://www.therangerstation.com/resources/pdf_documents/Ford_10r80_automatic_transmission.pdf#page=39
[fordv]: https://www.sonnax.com/tech_resources/1305-ford-10r60-10r80-valve-body-layout
[fordcase]: https://lemon-manuals.la/Ford/2022/F-150%20Raptor/Repair%20and%20Diagnosis/Transmission/Transfer%20Case/Four-Wheel%20Drive%20Systems/Description%20And%20Operation/Four-Wheel%20Drive%20Systems%20-%20Vehicles%20With%3A%202-Speed%20Torque%20On%20Demand%20Transfer%20Case%20-%20System%20Operation%20and%20Component%20Description/Four%20Wheel%20Drive%20System%20Operation%20-%202%20Speed%20Torque%20On%20Demand/
[raptor]: https://lemon-manuals.org.ua/Ford/2020/F-150%20XL%2C%204D%20Pickup%20Crew%20Cab%2C%203.0L%20Eng%20VIN%201%2C%204WD/Repair%20and%20Diagnosis%20%28Single%20Page%29/Transmission/Transmission%20Control%20Systems/Four-Wheel%20Drive%20Systems%20%281%20Of%202%29/Description%20And%20Operation/Four-Wheel%20Drive%20Systems%20-%20Overview/Raptor%20-%202-Speed%20Torque%20On%20Demand%20Transfer%20Case%20with%204HI-LOC/
[everest]: https://media.ford.com/content/dam/fordmedia/fmea/South-Africa/2022/27%20SEP%2022%20Next-Gen%20Ford%20Everest%20-%20Capability.pdf#page=2
[everestv]: https://www.whichcar.com.au/news/2023-ford-everest-revealed
[gx]: https://partsouq.com/en/catalog/genuine/parts?c=LEXUS00&gid=429&q=JTJTBEDX805024641&ssd=%24%2AKwHi1sfpp7juhLbo5pb_xrqujomX5unk5ffY66OlloGVmZ-XxcLSlJSYg4OFhJ3HwOWPoaWhkJuCnt3F3pSJ7ufl4eTgv7Oqrqe_s5Cq9L39paHygZeFkZz0-Kvk-PLr9ODo4-TmuaW38ry19erzgJ7Ita7ig_uQnoSMjtilt_K3v7Py6-L4q_H48uv07uTggfb0AAAAAMJJg6M%3D%24&vid=0
[gxplanet]: https://www.jdmfsm.info/Auto/Japan/Toyota/Land%20Cruiser/J300%20Land%20Cruiser%20300%20%282021-%29/2021-2022%20Land%20Cruiser%20VJA300%20GRJ300%20FJA300%20Service%20Manual%20General%20%28N00403%29/N00403/manual/ncf/contents/NM100000001W4XV.html
[gxpump]: https://jdmfsm.info/Auto/Japan/Toyota/Land%20Cruiser/J300%20Land%20Cruiser%20300%20%282021-%29/2021-2022%20Land%20Cruiser%20VJA300%20GRJ300%20FJA300%20Service%20Manual%20General%20%28N00403%29/N00403/manual/repair/contents/RM100000001V88G.html
[gxcase]: https://lemon-manuals.org.ua/Lexus/2024/GX%20550%20Premium/Repair%20and%20Diagnosis%20%28Single%20Page%29/Transmission/Transfer%20Case/Transfer%20Case%20System%20-%20Service%20Information/Transfer%20Assembly/Disassembly%20%5B12%2F2023%20-%20%5D/Caution%20%2F%20Notice%20%2F%20Hint/
[gxtorsen]: https://pressroom.lexus.com/sophisticated-utility-vehicle-all-new-2024-lexus-gx-redefines-suv/
[mer]: https://wagner-ac.ru/wp-content/uploads/9G-tronic_en.pdf#page=8
[g63]: https://media.mbusa.com/news/the-new-2019-mercedes-amg-g63
[g63case]: https://lemon-manuals.org.ua/Mercedes%20Benz/2019/G63%20AMG/Repair%20and%20Diagnosis%20%28Single%20Page%29/Transmission/Transfer%20Case%20-%20463%20Chassis/Basic%20Knowledge/Transfer%20Case%20Oil%20Supply%2C%20Function%20-%20GF28.55-P-3000VGG/
[m2]: https://storage.googleapis.com/motorapps/sample/m02.pdf#page=63
[m2parts]: https://www.realoem.com/bmw/enUS/showparts?diagId=23_1230&id=13DM-USA-09-2021-G87-BMW-M2
[m2ratio]: https://nd-mediagallery2-public-production.s3.amazonaws.com/8dc75bc2e1fdad7de484a46b805bfd4c/dane_techniczne_bmw_m2_g87.pdf#page=2
[miata]: https://www.scribd.com/document/557511840/Mazda-MX5-ND-Manual-Transmission-M66M-D-Serivce-Manual
[miatagear]: https://filecache.mediaroom.com/mr5mr_mazdausa2/223524/download/2024%20MX-5%20Spec%20Deck.pdf#page=10
[mustang]: https://lemon-manuals.org.ua/Ford/2024/Mustang%20EcoBoost%20Premium%2C%202D%20Coupe/Repair%20and%20Diagnosis%20%28Single%20Page%29/External%20Pages/Different%20car/Section%2074%20%28Manual%20Transmission%20-%206-Speed%20Manual%20Transmission%20-%20Mt82%20--%20Mustang%29/Description%20And%20Operation/Manual%20Transmission%20-%20System%20Operation%20and%20Component%20Description/Component%20Description/Transmission%20Exploded%20View%20%28Vehicles%20equipped%20with%20an%205.0L%20engine%29/
[mustratio]: https://manuals.plus/m/6b514f57dda81ca968299107479a44471e1adbac5f49e722bbadbc0f7a78fa18
[zr1]: https://tremec.com/wp-content/uploads/2023/05/TREMEC_TR-6070_1017.pdf#page=1
[zr1synchro]: https://tremec.com/wp-content/uploads/2023/05/TD-MAY_13-UTS.pdf#page=2
[zr1ratio]: https://cdn.dealereprocess.org/cdn/brochures/chevrolet/2019-corvette.pdf#page=42
[amg]: https://customerracing.mercedes-amg.com/en/mercedes-amg-gt3
[amgmanual]: https://www.scribd.com/document/972540137/Manual-D-ENG-Drivetrain-R05
[pdkr]: https://download.newsroom.porsche.com/dam/jcr%3A1d390f77-93c3-49c0-89c7-634f5f02b26a/S22_3515_en.pdf#page=2
[pdk]: https://www.scribd.com/document/421298484/P30-Drivetrain-Repair-Sports-Car
[pdk2]: https://www.design911.com/diagrams/d/44283/0
[kia]: https://www.kiamedia.com/us/en/models/k5/2024/specifications
[kia1]: https://tnpowertrain.com/en-cn/collections/featured-products/products/d8lf1-d8f48w-wet-dct-1st-output-shaft-1-2-5-6-pinion-13-tooth-hyundai-kia-2-5l
[kia2]: https://tnpowertrain.com/products/d8lf1-d8f48w-wet-dct-2nd-output-shaft-3-4-7-8-pinion-19-tooth-hyundai-kia-2-5l
[kiapump]: https://www.scribd.com/document/845048326/ta-i-lie-u-so-8W-D8Lf1
[kiareverse]: https://maktrans.net/zaptchasti-akpp/mitsubishi-hyundai-kia/d8f48w-8-speed-wet-dct-1-2-3-4/gears-and-shafts-disassembled-d8lf1-d8f48w-8-speed-wet-dct
[rs3]: https://www.audi.com/system/production/car_motorizations/241/file_en/28776b93cf213d6a3c2e4336e62484200208389e/eTD-Audi-RS3-Sportback-TFSI_231027.pdf?1698933692=&disposition=attachment#page=1
[dsg]: https://www.scribd.com/document/784287661/0gc-0bh
[dsgclutch]: https://digital-assets.tecalliance.services/pdf/45bee7d82238c94cbe9f7ba06020293665e41544.pdf?response-content-disposition=inline%3Bfilename%3Dbr_0214_en.PDF#page=8
[elantra]: https://www.hyundaipartsdeal.com/parts-list/2024-hyundai-elantra_n/transmission/transaxle_gear_manual.html
[elratio]: https://www.new-cars.com/hyundai/elantra-n/2024/specs.html

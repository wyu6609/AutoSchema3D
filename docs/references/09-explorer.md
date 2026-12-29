# 09 · 2024 Ford Explorer Base RWD · United States, K7B 100A

## Reference selection

[Ford US 2024 order guide, pp. 1–5 and 28][guide] specifies the 2.3 L EcoBoost with 10-speed automatic, 18-inch five-spoke silver alloys, 255/65 R18 tires and seven seats. Use the non-fleet Base configuration without the optional Class IV tow kit or front plate bracket. Side rails belong to XLT and above. The [2024 Base RWD technical table][tj] and [Car and Driver][cd] list a 70.2-inch height and 8.2-inch clearance. Use those for this model in preference to the 69.9 and 7.9 inches in the [2022 factory table, p. 3][ford]. The latter supplies the split between axles and bumpers using the same overall length, width and wheelbase, and gives both mirror spans and reference angles. I could not verify the angles on a model-year-specific US factory sheet.

| Measurement | US source | Model datum in mm |
| --- | ---: | ---: |
| Length × body width × height | 198.8 × 78.9 × 70.2 in | 5,049.52 × 2,004.06 × 1,783.08 |
| Front overhang + wheelbase + rear overhang | 33.7 + 119.1 + 46.0 in | 855.98 + 3,025.14 + 1,168.40 |
| Curb track, front / rear | 66.9 / 66.9 in | 1,699.26 / 1,699.26 |
| Open / folded mirrors | 89.3 / 82.7 in | 2,268.22 / 2,100.58 (open modeled) |
| Minimum ground clearance | 8.2 in | 208.28 |
| Approach / departure / breakover | 20.1° / 22.0° / 17.1° | 2022 Base reference |
| Wheels | 18 × 7.5 in | 457.2 × 190.5 |
| Disc diameters | 13.6 / 12.6 in | 345.44 / 320.04 nominal |

## Traced contours

The [four-view 2020 Explorer ST drawing][plan] is a secondary reference. The 1,600 × 1,750 px drawing has axle centers around x = 368 and 1,169 in the side elevation and road y = 1,690. Calibrate X = (x − 768.5) × 3,025.14 / 801 mm. The plan view shows the hood corners, tapered glass, roof channels and seven longitudinal rear pressings. Use it for body proportions only. Omit ST bumpers, wheels, rails, panoramic roof and outlets. Compare to the [US Base profile][profile] at 1,000 × 750 px with hub centers near x = 171 and 762 and ground at y = 544. The photographic overhangs appear shorter due to perspective. Use Ford's axle chain.

The following stations are measured estimates, in metres relative to the axle midpoint, +X rearward, +Y up from the road and +Z to the driver's side. Expect errors of several centimetres in contours. These are surface observations, not factory panel measurements.

- [Front][front] and [quarter view][angle]. In the 1,000 px image the body spans x ≈ 195–806, center 497. Grille from Y ≈ 1.02 to .705, shoulder at |Z| .56 and Y .87. Three horizontal bands of double-row stretched hexes with black bars. Twin reflector chambers under an upper brow and amber side return to X ≈ −1.69. Black curtains and blank inserts flank the stepped lower opening. See the [grille][grille] and [non-fog bumper][bumper] diagrams. Base uses low beams for the daytime lights.
- Profile. Near-circular black lips, low black rocker kicked up at rear, concave door scallop and shoulder through black pull handles. Belt rises from (−.91,1.18) to (1.42,1.25). Rear door fixed triangle, swept body-color C-pillar ahead of dark quarter glass, blacked-out rear post. Body-color spoiler, bare stamped roof with fin. Privacy glass behind B. The [cabin][dash] has an 8-inch center display, flanking vents, two audio knobs and rotary selector. Cloth in a 2/3/2 arrangement with 35/30/35 and 50/50 rear rows.
- [Rear][rear] and [2WD photo set][car]. Painted tailgate, bright EXPLORER bar at Y ≈ 1.095–1.176 with camera below and oval above. Recess surrounds a 305 × 152 mm plate. Outer [lamp][lamp] with amber signal curls along side to X ≈ 2.19. Black lower cap with four sensors, paired slot groups, reflectors near |Z| .61. The photos show the optional receiver. Omit it and hide the two tips behind the skirt.
- The gallery's Y wheels differ from the guide. Use p. 28 and [LB5Z-1007-A][wheel], straight silver split spokes, 5 × 114.3 and +37.5 mm. [Standard brakes][brake] round to 345 mm front vented, 320 mm rear solid. [Base mechanical data][mech] and the factory guide specify struts, multi-link rear and a 3.58 final drive. The longitudinal engine feeds a single converter and [two-exit resonator][pipe] serving two low flattened mufflers. Pipes, suspension mounts and interior hard points are estimates.

## Verification

The assembled front, rear, both sides, roof, front three-quarter and exploded views were checked against the reference set. The [render gallery](../vehicles/explorer.html#model-views) also shows the horizontal screen, rotary gear control, three rows, five pairs of wheel spokes and two rear silencers. The standard Base has no roof rails.

The Low and High tests measure the body envelope, open mirror span, overhangs, track widths, rim widths, tire contact, rotor radii, door joins, panel normals, glass, lamp returns, spoiler and all seven rear roof ribs. They sample each liner at 37 angles, check both bench splits and measure the SYNC 3 screen diagonal. Medium uses continuous trim rings and the same body stations. The resonator sets the illustrated 208.28 mm static clearance, excluding wheels and discs. Ford does not identify the limiting part here. The seats, wheel offset, rotor thicknesses and mechanical mount details are schematic. The roof and fin divide the published overall height by tracing. No ramp-angle simulation or factory CAD comparison was available.

[angle]: https://d29u4uorwvtmpq.cloudfront.net/image-by-path?bucket=a5-gallery-serverless-stag-chromebucket-xqrgobcud57s&key=450231%2Ffront34%2Flg
[dash]: https://d29u4uorwvtmpq.cloudfront.net/image-by-path?bucket=a5-gallery-serverless-stag-chromebucket-xqrgobcud57s&key=450231%2Ffull_dash%2Flg
[grille]: https://www.fordpartsgiant.com/parts-list/2024-ford-explorer/grille-components.html
[bumper]: https://www.fordpartsgiant.com/parts-list/2024-ford-explorer/bumper-components-front.html
[car]: https://www.ridesafely.com/salvage-car-auction-2024-ford-explorer-gray/bid/2140207924
[lamp]: https://www.fordpartsgiant.com/parts-list/2024-ford-explorer/tail-lamps.html
[wheel]: https://www.hubcaphaven.com/p/26043/aly10266-ford-explorer-wheel-silver-painted-lb5z-1007-a.html
[brake]: https://www.suspension.com/spc/products/ford_explorer_2wd_2024
[mech]: https://www.fossford.com/models/2024/Ford/Explorer/Base_RWD/
[pipe]: https://www.fordpartsgiant.com/parts-list/2024-ford-explorer/exhaust-components.html
[guide]: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/order-guides/2024_Ford_Explorer_Order_Guide.pdf
[ford]: https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2022/specs/2022-Ford-Explorer-Technical-Specifications.pdf#page=3
[tj]: https://www.tjfordinc.com/models/2024/Ford/Explorer/Base_RWD/
[cd]: https://www.caranddriver.com/ford/explorer/specs/2024/ford_explorer_ford-explorer_2024
[plan]: https://drawingdatabase.com/ford-explorer-st-2020/
[profile]: https://d2qldpouxvc097.cloudfront.net/image-by-path?bucket=a5-gallery-serverless-prod-chromebucket-1iz9ffi08lwxm&key=450231%2Fprofile%2Flg
[front]: https://d2qldpouxvc097.cloudfront.net/image-by-path?bucket=a5-gallery-serverless-prod-chromebucket-1iz9ffi08lwxm&key=450231%2Ffront%2Flg
[rear]: https://d2qldpouxvc097.cloudfront.net/image-by-path?bucket=a5-gallery-serverless-prod-chromebucket-1iz9ffi08lwxm&key=450231%2Frear%2Flg

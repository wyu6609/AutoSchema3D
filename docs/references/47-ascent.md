# 47 - Subaru Ascent Base AWD, 2024 US

[Vehicle gallery](../vehicles/ascent.html) | [Subaru US specifications](https://s3.amazonaws.com/subarumedia.iconicweb.com/mediasite/attachments/2024_Ascent_Specs_-FINAL.pdf) | [Subaru US brochure, dimensions on PDF page 14](https://cdn.dealereprocess.org/cdn/brochures/subaru/2024-ascent.pdf#page=14)

The reference is the eight-seat Base with silver 18-inch wheels, no panoramic roof and no fog lamps. Use the [US trim comparison](https://www.ewingsubaruofplano.com/2024-subaru-ascent/) for equipment and [Base photos](https://www.carsdirect.com/subaru/ascent/2024/pictures/exterior) for trim. The factory drawing shows a higher trim with larger wheels.

## Dimensions and layout

| Measure | Model | Source |
| --- | --- | --- |
| Length, width, height including rails | 4999, 1930, 1819 mm | US spec 196.8, 76.0, 71.6 inches, rounded |
| Track front / rear | 1636 / 1631 mm | US spec 64.4 / 64.2 inches |
| Wheelbase | 2891 mm | US spec 113.8 inches |
| Axle to front / rear | 1034 / 1074 mm | Estimated from side elevation with 2108 mm total overhang |
| Clearance | 221 mm | 8.7 in nominal, static loaded radius unavailable |
| Approaches / departure / breakover | 17.6 / 21.8 / 18.2 degrees | Manufacturer figures, not measured from mesh |
| Mirror width | 2176 mm | Base 85.7 inches from Subaru spec, 85.9 in brochure, 86.1 with indicators |
| Wheels | 18 x 7.5J, 245/60R18, nominal 751.2 mm OD | Subaru Base specification |
| Ventilated rotor diameter, front / rear | 332.74 / 330.2 mm | 13.1 / 13.0 inches |
| Engine | 2387 cc turbo flat four, 94 x 86 mm bore/stroke, 10.6 compression | Subaru spec |
| Final drive | 4.444 | Subaru Lineartronic CVT and active AWD |
| Leg room | 42.2 / 38.6 / 31.7 in | Brochure, three rows |
| Seating | 2 + 3 + 3 | Base trim with two cloth benches |

## Trace

Side elevation on the 2048-pixel spread has axle centers at about (814,379) and (1019,379), ground Y=406 and bumper ends at X=740 and 1091. Register the hub midpoint at X=0 in model coordinates with rear positive. Scale the wheelbase and full length separately to account for the drawing's slight mismatch. The estimated front split uses 74/151 of the total overhang, rounded to a millimetre. The flat hood rises from about (746,332) to the windshield foot (839,318). The roof approaches (903,285), spans (1001,283) then curves into the spoiler around (1055,285). The cargo window turns inward from (1049,305) towards the rear door. Compare the [silver Base profile](https://assets7.motorfuse.com/assets/global/VTO/1325/4S4WMAAD5R3427820-3.jpg) for the lower sash and five broad spoke pairs.

The top drawing places the hood break near x=826 and B-post near x=926. The plan corners are inferred using a lateral polynomial return, not a scanned surface. The front elevation spans roughly x=1150 to 1295, centered on 1222. Its six-sided grille extends from y=137 to 171, above a separate valance slot at y=178 to 191. Compare the [Base three-quarter image](https://platform.cstatic-images.com/in/v2/stock_photos/178821fc-fc79-47a0-843a-9a5973c0126c/e1695c0f-128a-49a2-ba3e-12f8ecdb3862.png) for the wing bar, recessed LED outlines and embossed lower corners. The rear elevation puts the two lamps at y=314 to 332 with the plate underneath. The [rear photo](https://cdn.jdpower.com/ChromeImageGallery/Expanded/Transparent/640/2024SUS32_640/2024SUS321885294_640_02.png) shows the corner returns, chrome gate bar, dual outlets and spoiler.

## Verification and limits

- Compared the assembled front, rear, top and side, perspective and separated views in the chassis check. Reviewed the 12 gallery renders and generated the 19 component thumbnails from the model.
- The directory fit check reports zero mechanical-to-cabin or mechanical-to-body crossing pairs at rest on Low and High across 121 mechanical and 62 shell or cabin groups. It excludes contacts within a group, overlapping solid volumes without crossing faces, moving suspension and full dynamic tolerances.
- No OEM CAD, body jig points or section lofts were available. Camera housings, seals, chrome, wheel relief, steering and seat locations are illustrative. Suspension links and engine internals use the existing educational boxer and AWD rig. Rotor widths, caliper internals, grille cell depths, fuel routing and connector geometry remain estimates. This is a visual reconstruction, unsuitable for service or fabrication.

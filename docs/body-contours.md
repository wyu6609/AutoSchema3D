# Exterior shape references

The side views guide the shape of the surfaces between the existing hard points. Keep the wheelbase, tracks, overall dimensions, wheel centres and mechanical locations in each vehicle JSON. The [vehicle notes](vehicles/) contain the dimensional references. The contour values in each design module are visual estimates. Camera angle, lens distortion, suspension load and trim can all change the apparent profile.

| Model in the catalogue | Reference and shape cue |
| --- | --- |
| 2023 BMW M5 Competition (F90) | [LCI generation](https://newsroom.bmwgroup.com/americas/the-new-2021-bmw-m5-sedan) and [side view](https://paultan.org/2020/06/17/f90-bmw-m5-facelift-lci-revealed/f90-bmw-m5-m5-competition-facelift-lci-74/). Shorter drop at the top of the windshield and a gentler lower door line than the G90. |
| 2025 BMW M5 (G90) | [BMW launch gallery](https://newsroom.bmwgroup.com/americas/the-all-new-2025-bmw-m5/). Earlier roof crown, broad rear quarters and a pronounced rise from the sill. |
| 2024 BMW X6 M60i | [BMW profile photo](https://www.press.bmwgroup.com/global/photo/detail/P90492295/The-new-BMW-X6-M60i-xDrive-04-23). High front roof leading into an extended downward sweep, with wide rear shoulders. |
| 2024 BMW M3 Competition (G80) | [G80 generation](https://newsroom.bmwgroup.com/americas/the-new-2021-bmw-m3-sedan-and-m4-coupe/). Paired bonnet ridges, a crown near the middle of the roof and distinct flares over both axles. |
| 2024 Audi RS 3 Sedan | [Audi exterior notes](https://www.audi.com/en/high-performance-redefined-audi-rs-3-sportback-and-rs-3-sedan-2021-14310/the-exterior-design-expressive-and-powerful-14321) and [2024 photos](https://www.cars.com/research/audi-rs_3-2024/). Broader front wings than rear quarters, short rear glass. |
| 2024 Audi RS 5 Sportback | [Audi gallery through 2024](https://www.audi.com/en/audi-rs-5-sportback-until-2024-9942). The roof starts descending before the long rear glass. Sharply pressed flares give way to a nearly level sill. |
| 2024 Toyota GR Corolla Circuit Edition | [GR press release](https://pressroom.gazooracing.com/gr-corolla-circuit-edition-burns-bright-for-2024/) and [side view](https://www.motortrend.com/news/2024-toyota-gr-corolla-circuit-edition-first-look-blue-flame-paint). Vented bonnet bulge and abrupt transition from the rear doors to the wide wheel arches. |
| 2024 Mazda MX-5 Miata Club | [Roadster styling](https://mazdamediapacks.com/en/archive-mazda-mx-5-roadster-2024/details/styling.html). Lower central bonnet between high front wings, rounded rear quarters and a low door scallop. The model keeps its soft top folded. |
| 2026 Kia K5 GT | [Kia model gallery](https://www.kiamedia.com/us/en/models/k5/2026). Shallow bonnet ridges, early roof crown and a long, gently curved rear window. |
| 2024 Toyota 4Runner TRD Pro | [Toyota gallery](https://pressroom.toyota.com/album/2024-toyota-4runner/). Level roof beneath the rack, steep rear glass and flatter wheel openings. |

## Geometry checks

The roof headers, side glazing, aerial and trim all sample the same profile. Bonnet vents and ridges sample the revised bonnet. The 4Runner uses a superellipse for the fender edge, lip and liner. Its hub centres and the clearance at the top of each tire stay fixed.

Run `node --test tests/body-contours.test.js tests/performance-body.test.js tests/bmw-refinement.test.js tests/sport-refinement.test.js` to check shape differences, panel junctions, tire clearance and trim placement.

# Guided tours for the ten Blender imports

Nine new tours use [vehicle-specific camera passes](../src/cars/decemberTour.js). The Subaru WRX keeps its existing tour, narration and component timing.

Each new vehicle has nine chapters. A chapter contains its localized title and two spoken lines in `src/cars/<id>-tour.json`. The camera and subtitles follow the audio clock. Each line has a five-second window in the source track. At the current [1.21× playback rate](../src/tourTiming.js), a 90-second source plays for about 74.4 seconds. A seek into a chapter restores the matching pose and subtitle.

The recordings use English, Mandarin, Cantonese, Hindi and Bengali voices. The audio tracks carry narration only. Engine, motor and mechanical effects remain separate so the player can match their speed and level to the scene.

## Mechanical references

| Tour | What the viewer follows | Reference material |
| --- | --- | --- |
| Bugatti Chiron | Speed key, quad-turbo W16, charge cooling, seven-speed dual-clutch gearbox, both driven axles and six exhaust outlets | [Bugatti launch](<https://newsroom.bugatti.com/press-releases/geneva-international-motor-show-2016>), [technical data](<https://bugatti-newsroom.imgix.net/66703700d9bf8f4b7ce9211c/211122_BU_Chiron%20ENG.pdf#page=1>) |
| Bugatti Divo | Four turbochargers, dual-clutch transmission, extra brake cooling and rear air brake | [Divo development](https://newsroom.bugatti.com/en/press-releases/bugatti-divo-in-the-starting-blocks), [specifications](https://wearemotordriven.com/wp-content/uploads/2022/12/180815_Technical_Specifications_Bugatti_DIVO_01.pdf#page=1), [Bugatti W16 family](https://newsroom.bugatti.com/press-releases/bugatti-w16-engine-the-last-of-its-kind) |
| Dodge Durango SRT Hellcat | Crank-driven supercharger, charge cooling, adaptive damping, six-piston front calipers and dual outlets | [Dodge introduction](https://www.media.stellantis.com/me-en/dodge-archive/press/cat-out-of-hell-dodge-srt-introduces-the-most-powerful-suv-ever-2021-durango-srt-hellcat-in-the-u-s-market), [2021 specifications](https://s3.amazonaws.com/chryslermedia.iconicweb.com/mediasite/specs/2021_DG_Durango_DurangoSRT_SP.pdf#page=3), [suspension](https://s3.amazonaws.com/chryslermedia.iconicweb.com/mediasite/specs/2021_DG_Durango_DurangoSRT_SP.pdf#page=7), [brakes](https://s3.amazonaws.com/chryslermedia.iconicweb.com/mediasite/specs/2021_DG_Durango_DurangoSRT_SP.pdf#page=11) |
| Hyundai IONIQ 5 N | Underfloor battery, torque changes during simulated shifts, axle control, regeneration and charging | [Hyundai development](https://www.hyundai.com/content/hyundai/worldwide/en/newsroom/detail/hyundai-motor%25E2%2580%2599s-ioniq-5-n-debuts-at-goodwood-festival-of-speed%252C-setting-new-benchmark-for-high-performance-evs-and-driving-fun-0000000273.html), [vehicle specifications](https://dmassets.hyundai.com/is/content/hyundaiautoever/IONIQ_5_N_Tech_and_Specpdf#page=4), [regeneration](https://dmassets.hyundai.com/is/content/hyundaiautoever/IONIQ_5N_MY25pdf#page=285), [torque distribution](https://dmassets.hyundai.com/is/content/hyundaiautoever/IONIQ_5N_MY25pdf#page=323) |
| Hyundai Veloster N | Manual rev matching, front limited-slip differential, larger brake discs and exhaust valve on the 2019 Performance Package | [Hyundai equipment list](https://www.prnewswire.com/news-releases/hyundai-announces-veloster-n-pricing-performance-package-model-starts-under-30-000--300749624.html), [launch notes](https://www.hyundai-n.com/en/brand/press/hyundai-introduces-2019-veloster-n-first-u.s.-market-n-brand-high-performance-model-20191024) |
| Lamborghini Huracán STO | Naturally aspirated V10, valve timing, dual injection, rear drive and carbon-ceramic brake cooling | [Lamborghini overview](https://www.lamborghini.com/en-en/history/huracan-sto), [technical specifications](https://www.thenewsmarket.com/news/racetrack-to-road--the-new-lamborghini-hurac-n-sto/s/b85db4c2-ffbd-43df-9cfa-b7a2c1fed4dc) |
| Mercedes-AMG GT 63 S 4-Door | The original non-hybrid V8, inboard turbochargers, wet start clutch, variable all-wheel drive and air springs | [2019 US specifications](https://media.mbusa.com/news/2019-mercedes-amg-gt-63-gt-63-s-4-door-coupe), [Mercedes-Benz technical introduction](https://media.mercedes-benz.com/en/article/c8e62832-4c82-4a84-89f1-6f177651fc15) |
| Toyota GT86 | First-generation flat-four, twin injection paths, six-speed manual, rear differential and twin tailpipes | [Toyota introduction](https://media.toyota.co.uk/more-passion-more-fun-toyota-recaptures-the-joy-of-driving/), [2013 brochure](https://xr793.com/wp-content/uploads/2022/12/2013-Toyota-GT-86-UK.pdf#page=14), [D-4S layout](https://jdmfsm.info/Auto/Japan/Toyota/86/ZN6%2086%20GT86%20Scion%20FR-S%20%282012-2021%29/2012-2019%2086%20ZN6%20Service%20Manual%20General%20%28N00274%29/N00274/manual/ncf/contents/NM1000000011BGX.html), [ZN6 exhaust diagram](https://www.megazip.net/zapchasti-dlya-avtomobilej/toyota/gt86-42446/zn6-53753/zn6-a2e8-901703/exhaust-pipe-17645780) |
| Toyota GR GT | Prototype with a front V8, dry sump, torque tube and rear transaxle incorporating one electric motor | [Toyota world premiere](https://global.toyota/en/newsroom/toyota/43622107.html), [transmission and chassis detail](https://media.toyota.co.uk/toyota-gazoo-racing-presents-the-world-premiere-of-the-gr-gt-and-gr-gt3/) |

The dialogue explains system behavior. A camera pass may show the relevant assembly at an illustrative speed while the narration explains a control event, such as a staged turbo handoff or an electronically simulated shift. It does not predict a control map, response time or torque curve.

## Reproduction and checks

Use [the narration workflow](../tools/audio/README.md) with an external cache. The source IDs are `chiron divo durango ioniq5n velostern sto gt63 gt86 grgt`. The following checks run from the repository root.

```sh
python tools/directory_narration.py --verify --cache ../speech-cache chiron divo durango ioniq5n velostern sto gt63 gt86 grgt
node --test tests/vehicles.test.js
node tools/check-documentary.mjs ../tour-review chiron divo durango ioniq5n velostern sto gt63 gt86 grgt
```

The audio verifier decodes each track and checks cue levels, quiet boundaries, total duration and clipping. The vehicle tests check chapter counts, active labels and the camera path. The documentary check renders both screen orientations and repeats the opening after a reverse seek.

# Chassis realism progress

The [vehicle index](docs/references/vehicle-index.md) lists 70 US showroom configurations across 12 makes.

## Pause requested, December 29, 2026

Finish, verify and publish only the vehicles already in progress. Pause all four batches before selecting another vehicle. Resume only on explicit request.

## Parallel assignments

| Worker | Owned checklist numbers | Order |
| --- | --- | --- |
| Original chassis worker | #23 through #34 | Tucson to Mazda 3 Sedan, stop after #34 |
| Batch 02 | #35 through #46 | CX-30 to Versa |
| Batch 03 | #47 through #58 | Ascent to Corolla LE |
| Batch 04 | #70 down through #59 | Sonata Hybrid to Corolla Cross, descending |

Each worker handles one vehicle at a time within its range. Check the latest main branch before starting a car and skip completed entries. Keep changes isolated per vehicle. The integration worktree publishes batches 02-04 one car per commit after testing against current main. Preserve concurrent updates. Keep its box open until the factory measurements, orthogonal references, individual panels and assembled and exploded views have been verified. Where factory data is incomplete, identify missing measurements and label drawing traces and photo estimates. Record sources, unresolved discrepancies and checks with each vehicle. Update this file in the same commit as the completed vehicle before starting the next one.

## Audi

- [x] #01 | Audi | RS 3 Sedan | 2024 | quattro | Status: [Verified with traced contours](docs/references/01-rs3.md)
- [x] #02 | Audi | RS 5 Sportback | 2024 | quattro | Status: [Verified with traced contours](docs/references/02-rs5.md)

## BMW

- [x] #03 | BMW | M3 Competition | 2024 | G80 RWD | Status: [Verified with traced contours](docs/references/03-m3.md)
- [x] #04 | BMW | M5 | 2025 | G90 M Hybrid | Status: [Verified with traced contours](docs/references/04-g90.md)
- [x] #05 | BMW | M5 Competition | 2023 | F90 M xDrive | Status: [Verified with traced contours](docs/references/05-f90.md)
- [x] #06 | BMW | X6 | 2024 | M60i xDrive G06 | Status: [Verified with traced contours](docs/references/06-x6.md)

## Ford

- [x] #07 | Ford | Bronco Sport | 2024 | Big Bend AWD | Status: [Verified with traced contours](docs/references/07-broncosport.md)
- [x] #08 | Ford | Edge | 2024 | SE AWD | Status: [Verified with traced contours](docs/references/08-edge.md)
- [x] #09 | Ford | Explorer | 2024 | Base RWD | Status: [Verified with traced contours](docs/references/09-explorer.md)
- [x] #10 | Ford | F-150 | 2026 | Raptor R | Status: [Verified with traced contours](docs/references/10-f150.md)
- [x] #11 | Ford | Mustang | 2024 | GT Fastback RWD | Status: [Verified with traced contours](docs/references/11-mustang.md)

## Honda

- [x] #12 | Honda | Accord | 2024 | LX FWD | Status: [Verified with traced contours](docs/references/12-accord.md)
- [x] #13 | Honda | Civic | 2024 | LX FWD | Status: [Verified with traced contours](docs/references/13-civic.md)
- [x] #14 | Honda | CR-V | 2026 | Sport Touring Hybrid AWD | Status: [Verified with traced contours](docs/references/14-crv.md)
- [x] #15 | Honda | HR-V | 2024 | LX FWD | Status: [Verified with traced contours](docs/references/15-hrv.md)
- [x] #16 | Honda | Passport | 2024 | EX-L AWD | Status: [Verified with traced contours](docs/references/16-passport.md)
- [x] #17 | Honda | Pilot | 2024 | LX FWD | Status: [Verified with traced contours](docs/references/17-pilot.md)

## Hyundai

- [x] #18 | Hyundai | Elantra | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/18-elantra.md)
- [x] #19 | Hyundai | Kona | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/19-kona.md)
- [x] #20 | Hyundai | Palisade | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/20-palisade.md)
- [x] #21 | Hyundai | Santa Fe | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/21-santafe.md)
- [x] #22 | Hyundai | Sonata | 2024 | SEL FWD | Status: [Verified with traced contours](docs/references/22-sonata.md)
- [x] #23 | Hyundai | Tucson | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/23-tucson.md)
- [x] #24 | Hyundai | Venue | 2024 | SE FWD | Status: [Verified with traced contours](docs/references/24-venue.md)

## Kia

- [ ] #25 | Kia | Forte | 2024 | LX FWD | Status: Pending
- [ ] #26 | Kia | K4 | 2025 | LX FWD | Status: Pending
- [ ] #27 | Kia | K5 GT | 2026 | GT1 FWD | Status: Pending
- [ ] #28 | Kia | Seltos | 2024 | LX AWD | Status: Pending
- [ ] #29 | Kia | Sorento | 2024 | LX FWD | Status: Pending
- [ ] #30 | Kia | Soul | 2024 | LX FWD | Status: Pending
- [ ] #31 | Kia | Sportage | 2024 | LX FWD | Status: Pending
- [ ] #32 | Kia | Telluride | 2024 | LX FWD | Status: Pending

## Mazda

- [ ] #33 | Mazda | 3 Hatchback | 2024 | 2.5 S Select Sport FWD | Status: Pending
- [ ] #34 | Mazda | 3 Sedan | 2024 | 2.5 S FWD | Status: Pending
- [x] #35 | Mazda | CX-30 | 2024 | 2.5 S AWD | Status: [Verified with traced contours](docs/references/35-cx30.md)
- [x] #36 | Mazda | CX-5 | 2024 | 2.5 S Select AWD | Status: [Verified with traced contours](docs/references/36-cx5.md)
- [x] #37 | Mazda | CX-50 | 2024 | 2.5 S Select AWD | Status: [Verified with traced contours](docs/references/37-cx50.md)
- [x] #38 | Mazda | CX-9 | 2023 | Touring AWD | Status: [Verified with traced contours](docs/references/38-cx9.md)
- [x] #39 | Mazda | MX-5 Miata | 2024 | Club 6-speed manual | Status: [Verified with traced contours](docs/references/39-miata.md)

## Nissan

- [x] #40 | Nissan | Altima | 2024 | S FWD | Status: [Verified with traced contours](docs/references/40-altima.md)
- [ ] #41 | Nissan | Kicks | 2024 | S FWD | Status: Pending
- [ ] #42 | Nissan | Murano | 2024 | SV FWD | Status: Pending
- [ ] #43 | Nissan | Pathfinder | 2024 | S FWD | Status: Pending
- [ ] #44 | Nissan | Rogue | 2024 | S FWD | Status: Pending
- [ ] #45 | Nissan | Sentra | 2024 | S FWD | Status: Pending
- [ ] #46 | Nissan | Versa | 2024 | S FWD | Status: Pending

## Subaru

- [x] #47 | Subaru | Ascent | 2024 | Base AWD | Status: [Verified with traced contours](docs/references/47-ascent.md)
- [x] #48 | Subaru | BRZ | 2024 | Premium RWD | Status: [Verified with traced contours](docs/references/48-brz.md)
- [x] #49 | Subaru | Crosstrek | 2024 | Base AWD | Status: [Verified with traced contours](docs/references/49-crosstrek.md)
- [ ] #50 | Subaru | Forester | 2024 | Base AWD | Status: Pending
- [ ] #51 | Subaru | Impreza | 2024 | RS AWD | Status: Pending
- [ ] #52 | Subaru | Legacy | 2024 | Base AWD | Status: Pending
- [ ] #53 | Subaru | Outback | 2024 | Base AWD | Status: Pending
- [ ] #54 | Subaru | WRX | 2024 | Base AWD | Status: Pending

## Tesla

- [ ] #55 | Tesla | Model Y | 2026 | Juniper Premium AWD | Status: Pending

## Toyota

- [ ] #56 | Toyota | 4Runner | 2024 | TRD Pro 4WD | Status: Pending
- [ ] #57 | Toyota | Camry | 2024 | TRD V6 | Status: Pending
- [ ] #58 | Toyota | Corolla | 2024 | LE FWD | Status: Pending
- [ ] #59 | Toyota | Corolla Cross | 2024 | L FWD | Status: Pending
- [ ] #60 | Toyota | Corolla Hatchback | 2024 | SE FWD | Status: Pending
- [ ] #61 | Toyota | GR Corolla | 2024 | Circuit Edition GR-FOUR | Status: Pending
- [ ] #62 | Toyota | GR86 | 2024 | Base RWD | Status: Pending
- [ ] #63 | Toyota | Grand Highlander | 2024 | XLE FWD | Status: Pending
- [ ] #64 | Toyota | Highlander | 2024 | LE FWD | Status: Pending
- [ ] #65 | Toyota | RAV4 | 2022 | Hybrid SE AWD | Status: Pending

## Additional vehicles

Apply the same checks to these five vehicles after #65. Use the [Lexus study](docs/references/lexus-is.md), [Tesla study](docs/references/tesla-2026.md), [Sonata Hybrid study](docs/references/sonata-hybrid.md) and [three-view atlas](docs/exterior-context/) as starting points. Verify each trim against manufacturer references before checking it off.

- [x] #66 | Lexus | IS 350 | 2026 | F SPORT RWD | Status: [Verified with traced contours](docs/references/66-is350.md)
- [x] #67 | Lexus | IS 500 | 2025 | F SPORT Performance Ultimate Edition RWD | Status: [Verified with traced contours](docs/references/67-is500.md)
- [x] #68 | Tesla | Cybertruck | 2026 | Premium AWD, dual motor | Status: [Verified with traced contours](docs/references/68-cybertruck.md)
- [x] #69 | Tesla | Model X | 2021 | Plaid AWD, tri motor | Status: [Verified with articulated doors](docs/references/69-modelx.md)
- [x] #70 | Hyundai | Sonata Hybrid | 2026 | Blue FWD | Status: [Verified with traced contours](docs/references/70-sonatahybrid.md)

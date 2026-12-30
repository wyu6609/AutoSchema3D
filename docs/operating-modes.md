# Operating modes in 3D Explorer

Open **Operating modes** above the vehicle and select a demonstration. The whole-car view switches to X-ray. Select a step in the path to isolate its assembly. Select it again to return to the whole vehicle. Pause to inspect a position, replay to start at zero, or end to leave the demonstration. With reduced motion enabled, a new demonstration starts paused.

The 103 vehicles have 523 selectable demonstrations. Each label describes what the cutaway is showing. The menu includes internal states that the driver cannot directly select. The path is a summary. For example, a charging view can connect the inlet and pack without labelling the intermediate conversion hardware. Repeated steps such as the clutches and belt can open the same transmission view.

## Five starting points

| Vehicle | What to inspect |
| --- | --- |
| Tesla Model Y Juniper | Compare the direction of the electrical indicators in electric drive and regeneration. Check that the wheels and traction motor stop for charging. |
| Toyota RAV4 Hybrid | Switch between battery drive, combined drive, the separate rear motor, stationary engine charging and regeneration. Compare the front planetary gearset in drive and charging. |
| Honda CR-V Hybrid | Compare the generator path in series operation with low and high engine lock-up. The two ratios have separate engagement states. |
| Toyota Corolla | Open the transmission and replay **Gear to belt**. Follow the launch clutch, selector fork and belt clutch during the [Direct Shift-CVT transfer](https://global.toyota/en/mobility/tnga/powertrain2018/cvt/). |
| Lexus IS 500 | Compare the first-gear reduction in launch with the direct sixth-gear example in cruise. Inspect the engaged clutch packs and the rear planetary carrier. |

## Coverage and evidence

- [Electric drives and batteries](ev-operation.md) covers eight battery-electric vehicles. The [IONIQ 5 N](collection-internals.md) adds a ninth. Drive, regenerative braking and parked charging have separate states. The Tesla sound and rotor poses use the same clock. Display speed is deliberately reduced.
- [Hybrid power paths](hybrid-operation.md) covers eleven hybrid, plug-in and mild hybrid configurations. The [GR GT prototype](collection-internals.md) adds a twelfth with assistance and regeneration at the rear transaxle. Engine charging and inlet charging are separate cases. The two mild hybrids do not offer battery-only driving.
- [Transmission ratios and engagement](gear-operation.md) covers the remaining 82 vehicles and the transmission profile for the RS 7-R. The depth of the internal mechanism varies by available transmission drawings and specifications. Some shared units demonstrate a published ratio at the input and output, with representative internals.
- [Brake hardware by vehicle](fleet-brakes.md) and [Tesla and brake internals](tesla-and-brake-internals.md) describe the hydraulic layouts. Every menu has friction braking and a separate ABS example. The left front is the low-grip example. The other corners retain application pressure. See the [Bosch system description](https://www.bosch-mobility.com/en/solutions/braking-systems/antilock-braking-system/) and [pressure modulation diagrams, page 40](https://pure.tue.nl/ws/portalfiles/portal/4389954/580064.pdf#page=40). The animated dots indicate a change in pressure along the modeled tubing. The display slows the cycle to show pressure release, hold and reapplication. It does not calculate slip or simulate a brake controller.
- Cooling details use the [HELLA cooling circuit](https://www.hella.com/techworld/ae/technical/car-cooling-system/engine-cooling/), the [M20A-FKS system diagram](https://jdmfsm.info/Auto/Japan/Toyota/Corolla/E210%20Corolla%20%282018-%29/2018-2022%20Corolla%20Auris%20MZEA11%20MZEA12%20NRE210%20ZRE210%20ZWE211%20ZRE212%20Service%20Manual%20General%20%28N00330%29/N00330/manual/ncf/contents/NM100000001C1NR.html), the [heated thermostat section](https://jdmfsm.info/Auto/Japan/Toyota/Corolla/E210%20Corolla%20%282018-%29/2018-2022%20Corolla%20Auris%20MZEA11%20MZEA12%20NRE210%20ZRE210%20ZWE211%20ZRE212%20Service%20Manual%20General%20%28N00330%29/N00330/manual/ncf/contents/NM100000001C1NN.html) and the [Lexus IS 500 parts drawing](https://www.lexuspartsnow.com/parts-list/2024-lexus-is500/engine_fuel_tool/radiator_water_outlet.html). Inspect the hot and return paths in the Corolla family and IS 500 cooling views with the engine running. The Corolla section includes the CVT warmer and control valve. These are illustrative routes and operating states.
- Shared damper sections show the rod, guide, seal, piston and valve stack inside the bore. The [KYB section drawing, page 148](https://kyb.co.za/wp-content/uploads/2023/09/KYB-catalogue-2023.pdf#page=148) and [Monroe comparison](https://www.monroe.com/technical-resources/shocks-101/twin-tube-vs--monotube-shocks.html) identify the common elements. The internal pressure chambers, valving and electronically controlled variants are not reconstructed for each trim.

## Verification and limits

Run `npm test` for the ratio, engagement, pressure, thermal path, sound and assembly checks. With Playwright and Chrome available, run `node tools/check-operating-modes.mjs` to load all vehicles in WebGL. Set `PLAYWRIGHT_PATH` and `CHROME_PATH` to use external installations. Append one or more vehicle IDs to limit that run. It checks each route target, finite transforms, nonempty frames, visible motion and a distinct ABS frame.

These checks validate the implementation. A matching output ratio alone cannot determine tooth counts, individual planetary speeds or hydraulic calibration. Geometry, clearances, cell arrangements, actuation timing and auxiliary lines remain representative where the linked documents do not resolve them. The viewer is for learning. Use the vehicle-specific service information for repairs.

# Hybrid operating states

The viewer demonstrates particular operating points. A mode names the power path being illustrated. It does not indicate that a real vehicle has a matching driver-selectable button. The main examples are a stationary engine driving a generator, an engine disconnected from a moving axle, a locked clutch transmitting torque and a motor recovering energy from forward travel.

The camera and the operating point are independent. The installed cutaway follows real cable routes in the model. Pulses identify the direction of power transfer. They do not represent the motion of individual charges or the AC waveform. The friction brake and ABS views isolate hydraulic action. A road vehicle can blend regenerative and hydraulic braking.

## CR-V Sport Touring Hybrid AWD

Honda documents the [two-motor architecture](https://global.honda/en/tech/two_motor_hybrid_system_honda_eHEV_lineup/) and the [2026 US ratios](https://hondanews.com/en-US/releases/release-2ecca7d29f72bf212c56033cca000993-2026-honda-cr-v-specifications-features-updated). The two clutch drums follow the engine shaft. Alternating discs follow their own freely rotating gears until the selected piston applies.

| State | Engine and generator | Low pack | High pack | Wheel speed |
| --- | --- | --- | --- | --- |
| Electric drive | Stopped | Open | Open | Motor speed divided by 2.231 and 4.438 |
| Series hybrid | Running | Open | Open | Set by the motor independently of the crank |
| Low lock-up | Running | Applied | Open | Engine speed divided by 1.409 and 4.438 |
| High lock-up | Running | Open | Applied | Engine speed divided by 0.708 and 4.438 |
| Regeneration | Stopped in this example | Open | Open | Forward rotation with the traction motor generating |

The independent motor clock is illustrative. Both shafts remain synchronized with the wheel reduction during a locked demonstration. The change between examples is a selection of steady states. No hydraulic pressure map or simulated shift time is implied.

## Toyota and Lexus

- **RAV4 Hybrid SE.** The [2022 manual, pp. 72-74](https://cdn.dealereprocess.org/cdn/servicemanuals/toyota/2022-rav4hybrid.pdf#page=73), [Toyota powertrain overview](https://pressroom.toyota.com/toyota-celebrates-25-years-of-the-rav4-in-north-america-introduces-new-se-hybrid-grade-for-2022/) and [P710 compound gear drawing](https://jdmfsm.info/Auto/Japan/Toyota/RAV4/XA40%20RAV4%20%282012-2018%29/2017%20RAV4%20and%20Hybrid%20AXAA52%20AXAA54%20AXAH52%20AXAH54%20AXAL52%20AXAL54%20Service%20Manual%20USA%20%28N00343%29/N00343/manual/ncf/contents/NM100000001ETYK.html) establish the split and separate rear drive. The crank turns the carrier and MG1 turns with the sun. The compound ring connects to the axle through the countershaft. The illustrated gear counts give 30 times sun speed plus 78 times ring speed equal to 108 times carrier speed. When stopped and charging, the ring, MG2, both differentials and the rear rotor stay still while MG1 rotates. In EV operation MG1 counter-rotates. Recovery uses the front motor in this example.
- **Camry Hybrid FWD, Sienna AWD and NX 350h AWD.** The [Camry](https://pressroom.toyota.com/toyota-camry-goes-exclusively-hybrid-plus-a-new-look-and-more-technology/), [Sienna](https://pressroom.toyota.com/2022-toyota-sienna-expands-adventure-possibilities-with-new-woodland-edition/) and [NX](https://newsroom.lexus.eu/all-new-lexus-nx/) use separate front power-split models from the RAV4. Only the two AWD configurations here have a rear motor cable. The rear-drive selection lights the phase leads from the front inverter to the rear machine. Its rotor continues turning with the rear wheels when the branch is unpowered.
- **LS 500h.** The [Lexus multi-stage system](https://newsroom.lexus.eu/lexus-multi-stage-hybrid-system/) includes an additional four-stage shift unit. This cutaway holds a direct stage while the front split changes state. It does not simulate a ten-step shift program.
- **4Runner i-FORCE MAX.** See [Toyota's 2025 powertrain overview](https://pressroom.toyota.com/the-all-new-2025-toyota-4runner-the-icon-that-inspires-exploration/) and [hybrid operating diagram, p. 75](https://assets.sipb.toyota.com/publications/en/om-s/OM04052U/pdf/OM04052U.pdf#page=75). The K0 hub parks with the engine during electric launch and recovery. The alternating outer discs, rotor and converter stay on the transmission side. A coupled, direct section is used to demonstrate that connection. Actual launch gearing, converter slip and clutch pressure depend on conditions.

## Other architectures

- **Sonata Hybrid.** The [2026 operating guide](https://ownersmanual.hyundai.com/full_webhelp/DN8HEV/2026/en_US/idd60f89e026e.html) distinguishes electric starts, combined acceleration and regenerative charging. The engine disconnect opens during the electric and recovery examples. The traction motor remains connected to the six-speed transmission.
- **BMW M5 G90 and X6 M60i.** The [M5 plug-in hybrid](https://newsroom.bmwgroup.com/americas/the-all-new-2025-bmw-m5/) separates the engine-side plates and motor-side discs while the rotor turns through a representative 1.6 reduction. Combined drive couples the engine with the transmission input. AC charging parks the crank, both axles and the rotor. The [charging socket harness drawing](https://www.realoem.com/bmw/enUS/showparts?diagId=61_8856&id=83FK-USA-02-2025-G90-BMW-M5) and BMW release identify the left front inlet and charging unit. The cutaway follows the inlet through the AC coupling and converter to the battery safety box. The cable bends and pack-side terminations are schematic. The [X6 48 V system](https://www.press.bmwgroup.com/usa/article/detail/T0408460EN_US/the-2024-bmw-x5-and-x6?language=en_US) illustrates assist, engine cruise and recovery.
- **ABT RS7-R.** The base [Audi RS 7 specification](https://www.audi.com/en/high-performance-at-its-most-beautiful-the-audi-rs-7-sportback-and-the-rs-7-sportback-performance-12082/engine-12090) supports belt-driven recuperation and restart. The cutaway shows cruise and recovery. No standalone electric drive or propulsion boost is inferred. On both 48 V examples the crank keeps turning during the illustrated fuel-cut overrun.

The [component references](electrified-fleet-internals.md), [Toyota electric drivetrains](toyota-electrified-internals.md) and [Honda drawings](honda-internals.md) describe the fixed geometry. Speeds are slowed for visibility. Tooth patterns, disc counts, indicator sizes, timing and clearances are illustrative. Tests in [hybrid-operation.test.js](../tests/hybrid-operation.test.js) cover the shaft constraints, lock selection, current direction, stationary charging and restoration after ABS.

# 2024 G80 M3 Competition: supplied modified body

The user supplied `bmw_m3_competition.glb` by VTX. The public derivative is
`public/m3/modified.glb`; attribution and adaptation terms are in `public/m3/CREDITS.txt`.
The existing stock G80 remains a load-failure fallback. The photographic homepage
artwork and other cars are unchanged.

## Registration and retained appearance

- Source SHA-256: `3c5716bd8816d46960e03ab4f2e3cb39bd17b907498d39aa71aca9df89c4c5a4`.
- Source axle spacing is uniformly fitted to the documented 2,857 mm wheelbase.
  The supplied widebody, lowered stance, staggered modified wheels, aero and wing
  are retained. These are not represented as BMW factory dimensions.
- Wheel centers: X ±1.4285 m; front Y 0.358046 / |Z| 0.894724 m;
  rear Y 0.371004 / |Z| 0.878046 m. The chassis hubs, brakes and suspension use
  those same centers. Empty rotating hubs accept the supplied wheels directly.
- The delivery pass retains the original triangle detail and texture dimensions.
  It removes unused maps and UV channels, repacks large opaque maps where effective,
  and rounds position components to within 0.031 mm. The delivered GLB is
  10,398,168 bytes, down from the first 15,768,100-byte rigid bake.
  Four transparent trim meshes use alpha blending to avoid a scene refraction pass.
  The three inner lamp primitives follow the trunk lid. The outer lamps stay fixed.
  The insulated firewall and windshield cowl are illustrative fits to the cabin.
  The retained 605,330 triangles exclude the old sealed engine, static brake discs
  and superseded display. No per-frame skeleton or texture canvas work is added.
- Body paint is selectable. Carbon hood and roof and the contrasting wheel finish
  are excluded from paint replacement. Doors, hood, trunk and attached wing open;
  the imported wheels remain attached to the animated rotating hubs.

## Mechanical and cockpit detail

The [stock G80 reference](03-m3.md) continues to define the 2024 Competition RWD
powertrain: S58, 84 × 90 mm bore/stroke, six cylinders, two turbochargers, eight-speed
automatic and Active M Differential. The steel brakes retain 380/370 mm discs,
six-piston front and floating single-piston rear calipers.

Added individually selectable assemblies include twin high-pressure fuel pumps,
Valvetronic eccentric shaft/intermediate levers/drive motor, split-sump return
stages, DME enclosure and connectors, ignition wiring, low-temperature cooling
plumbing, gearbox speed sensors, conductor plate and electrical/cooler fittings.
The existing animated pistons, 24 valves, camshafts, turbo rotors, four planetary
sets, five shift elements, torque converter, hydraulic block and differential
remain functional.

[BMW S58 training](https://bmwtechinfo.bmwgroup.com/tech_training_manual/ST1926%20S58%20Engine.pdf)
identifies the twin high-pressure pumps, 350-bar injection, variable valve lift
and oil-return architecture. Internal dimensions and routing not provided by BMW
are illustrated estimates; this is not one-to-one service CAD or a validated
fluid/thermal simulation. Connectors are visual representations, not pinout data.

The supplied modified cabin, seats, door cards, console and wheel are retained.
Its earlier instruments are replaced by a joined 12.3-inch instrument / 14.9-inch
control-display assembly, HUD, steering column joints, pedals and cockpit wiring.
[BMW's model-year announcement](https://newsroom.bmwgroup.com/americas/the-bmw-m3-edition-50-jahre-bmw-m)
confirms Curved Display and iDrive 8 for M3 from MY2023. Display graphics are
illustrative parked screens; no unrelated infotainment behavior is simulated.

## Reproduction and checks

`node tools/import-m3.mjs SOURCE.glb rigid-m3.glb PATH_TO_MESHOPT_ENCODER`
uses the original GLB and meshoptimizer 1.0.1. Source textures are copied without
resizing. Then run `npm install --prefix DEPS meshoptimizer@0.25.0 sharp@0.34.5`
and `node tools/pack-m3.mjs rigid-m3.glb public/m3/modified.glb DEPS`.
Unit coverage checks source identity, retained triangle count, matching
wheel/brake centers, body paint versus carbon, panel motion, animation and finite
geometry. Route checks cover the dedicated preload and selected-car offline files.
Desktop/mobile browser review covers the real viewer, operating views, controls,
paint and panel poses. Chrome touch emulation is not a physical iPad/Safari test.

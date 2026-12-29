# 69 | 2026 Tesla Model X Plaid | US, 20-inch wheels

## Reference frame

[Tesla US Model X dimensions](https://www.tesla.com/ownersmanual/modelx/en_us/GUID-91E5877F-3CD2-4B3B-B2B8-B5DB4A6C0A05.html) gives 5057 x 1999 x 1680 mm at medium suspension, 2271 mm over mirrors, 2965 mm between axles, 988 / 1104 mm overhang and 1705 / 1710 mm tracks. Medium clearance is 166 mm. In the model, the nose points down negative X and the driver sits on the positive Z side. Wheel centres are at X +/-1482.5 mm.

## Shape checks and uncertainty

- Compared the roof arc, glazing, door cuts and deck taper against the [four-view drawing](https://techdiagrammer.com/wp-content/img/view-amz-tesla-model-x-fuse-box-diagram.jpg). The drawing shows an earlier fascia. Used it only for proportions.
- [2026 front three-quarter](https://www.cars.com/research/tesla-model_x-2026/) and [rear three-quarter](https://www.autoweb.com/tesla/model-x/2026) informed the low intakes, headlamp returns, shoulders, mirror pods, fixed quarter light, raised wing, lamp extensions and diffuser.
- [Tesla charging instructions](https://www.tesla.com/ownersmanual/modelx/en_eu/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html) locate the flap in the left lamp. [Tesla model update](https://www.tesla.com/learn/making-model-s-and-model-x-even-more-fun-drive) covers the front camera.
- The surface stations, glass splits, sensors, wing section, reflector paths and arch returns are visual estimates. The trim-inclusive body envelope extends approximately 22 mm beyond nominal length. There are no production panel radii, sensor hard points or hinge measurements in these sources.

## Verification

Ran node --test --test-concurrency=1 tests/tesla2026.test.js. Model X has 205 meshes and 136030 / 145958 triangles on Low / High. Added coverage for mirror span, both wheel tubs, charge door and front camera. Reviewed tools/chassis-check.mjs modelx before and after in front, rear, side, plan, assembled and exploded views. Checked the seams, liner closure, glass and trim separation, liftgate, lighting and spoiler supports. Regenerated the WebGL review card and directory thumbnails.

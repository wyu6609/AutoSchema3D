# 68 | 2026 Tesla Cybertruck Premium AWD | dual motor, 20-inch

## Factory dimensions

[Tesla US exterior and cargo tables](https://www.tesla.com/ownersmanual/cybertruck/en_us/GUID-12A976DD-EB60-431B-AFF1-5A37E95006DB.html) distinguish Premium AWD from Dual Motor AWD. The Premium configuration uses medium air suspension, 1793.8 mm height and 257 mm clearance. The low and high settings change both figures. Nominal dimensions are 5682.9 mm long, 2031.6 mm across the body and 2413.3 mm across mirrors. Front and rear tracks are 1772 mm, wheelbase 3635 mm and overhangs 878.3 / 1169.6 mm.

The load floor is 1824.6 x 1295.4 mm. The sloped inner sidewall lips sit 727.9 and 503.8 mm above the floor at the bulkhead and gate. The floor station, liner thickness, tie-down locations, trim returns and gap beneath the roller cover are estimates. The tire shoulders and flare lips can extend beyond nominal body width.

## Shape references

- [Orthographic wrap layout](https://anjgraphics.com/products/2025-tesla-cybertruck-v01) for the wedge profile, door breaks and plan taper. This earlier drawing serves as a silhouette guide.
- [2026 AWD side and rear photographs](https://ev.dteenergy.com/vehicles/Tesla_Cybertruck_Dual_Motor_AWD_BEV_2026) for the fixed front glass, mirror silhouette, short folded rocker, broad rear bumper returns and lights. The photos show another AWD configuration, so suspension and cargo equipment follow the Premium table.
- [Charge flap close-up](https://car.watch.impress.co.jp/docs/news/photo/1569245.html) and [front camera detail](https://images.frandroid.com/wp-content/uploads/2023/11/cybertruck-camera-avant-928x592.jpg) for the angled left rear arch opening, revised wiring route and lower intake lens.

## Production exterior

The interactive viewer uses the [imported exterior](tesla.md#imported-geometry) fitted to the Premium AWD chassis, cargo bed and cabin. The inlet sits behind the left rear flare. The bed shares the original load floor, sidewalls and tie-downs, with the imported tonneau and separate tailgate above it. See `tests/cybertruck.test.js` for the combined model.

## Procedural reference verification

Reviewed front, rear, side, top, assembled and exploded renders from tools/chassis-check.mjs cybertruck. An early pass exposed the bed through the tailgate and sail panel. Moved the bulkhead forward and tapered the liner under the cover rails. Rechecked the doors, triangular mirrors, wiper, tonneau, bed, bumpers, socket and flares. Rebuilt the WebGL review card and directory thumbnails.

All three tests in tests/tesla2026.test.js pass, including hood-to-windshield and roof-to-tonneau planarity. Added unfolded mirror span, bed length and clearance, charge flap and socket checks. Low / High have 169 meshes and 122080 / 124640 triangles.

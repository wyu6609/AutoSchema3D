# 2026 Tesla Model Y Premium AWD (Juniper)

## Scale and configuration

The [U.S. Model Y Premium](https://www.tesla.com/modely/premium) and the [owner manual dimensions](https://service.tesla.com/docs/Public/OwnersManual/modely/en_us/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html) establish the five-seat vehicle reference. The existing Flux export uses the following nominal dimensions in millimeters.

| Reference | Value |
| --- | ---: |
| Overall length | 4,790 |
| Wheelbase | 2,890 |
| Front and rear overhang | 889 and 1,011 |
| Width without and with mirrors | 1,920 and 2,129 |
| Overall height | 1,624 |
| Front and rear track | 1,636 |
| Unladen clearance | 167 |

The origin lies midway between axle centers at ground level. The front axle is at -1.445 m and the rear axle at +1.445 m. The imported outer panels, interior, glazing, wheels and lamps use the same coordinate frame as the original Flux battery, drive units, chassis and sensors. The new undertray brings the selectable assembly count to 205. The full-vehicle view moves panels clear of the frame before the structural shell becomes visible.

## Imported geometry

The production models adapt the following GLBs served by Visionless. The metadata in each source names the artist and the [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/). The credits record the original links and modifications. The illustrated showroom cutaways use the WebGL renders as visual references. The interactive mechanical components are educational approximations.

| Viewer | Asset and artist | Rebuild with the corresponding local GLB |
| --- | --- | --- |
| 2026 Model Y Premium AWD | [Tesla Model Y 2025 by joyemeng](../../public/juniper/CREDITS.txt) | `node tools/import-juniper.mjs model-y-juniper-long-range-awd.glb` |
| 2024 Model 3 Long Range AWD | [2024 Tesla Model 3 by RBLXSupercars](../../public/model3/CREDITS.txt) | `node tools/import-model3.mjs model3-highland-parts.glb` |
| 2026 Cybertruck Premium AWD | [Tesla Cybertruck 2025 by Nieve5677](../../public/cybertruck/CREDITS.txt) | `node tools/import-cybertruck.mjs cybertruck-2025.glb` |

Run the commands from the repository root. The Juniper converter also reads the retained Flux data in `tools/juniper-base/`. Each viewer downloads its own optimized geometry on demand. The two 2025 source vehicles represent the same generation as the respective 2026 catalog entries. Trim details may differ.

## Visual references

- [MotorTrend front](https://www.motortrend.com/reviews/2025-tesla-model-y-long-range-awd-first-test-review) and [Car and Driver exterior gallery](https://www.caranddriver.com/photos/g65566817/2026-tesla-model-y-long-range-awd-test-exterior-gallery/) show the thin upper daytime strip, dark lower lamp pockets and twin hood creases. Tesla's [front lightbar](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-AE1AC6DF-2ACA-4573-8E5B-37E7627C62B4.html), [fascia](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-BC8D12A9-11AB-4F04-B317-E768D7DB72AD.html) and [front camera](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-DC5893F0-6BCE-4065-9AFF-63CA9A6963CF.html) procedures distinguish these assemblies.
- [Premium AWD profile](https://www.evspecifications.com/en/model-driving-range/0bec401) and [rear view](https://www.evercars.com/cars/7SAYGDED6TF414667) inform the rising lower door crease, curved side glazing, rear apron and taper of the indirect red strip.
- The [high-angle Juniper view](https://spacet-lab.com/blog/tesla-news/2025-new-modely/) and [elevated front image](https://evbandit.com/products/waido-x-ev-bandit-21-fully-forged-wheels-for-2025-2026-tesla-model-y-juniper) guide the ceramic windshield mask, narrow roof margins and tapered hatch. These are oblique photos. The latter car has aftermarket wheels and was used only for the roof.
- [Car and Driver cabin and steering wheel](https://www.caranddriver.com/photos/g65567289/2026-tesla-model-y-long-range-awd-test-interior-gallery/) and [J.D. Power cabin](https://www.jdpower.com/cars/new-car-previews/2026-tesla-model-y-preview) guide the wordmark, tapered hub, lower rim, wraparound light strip and seat contours. The [upper instrument panel](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-tw/GUID-BA2BF6BF-DB7C-4523-AF55-B591EC499C58.html) and [seat trim](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-cn/GUID-9D62F1A8-9FCE-43B4-8E93-50F892490D92.html) procedures are regional 2025+ assembly references.

## Underside and limits

Tesla's [electric vehicle component diagram](https://service.tesla.com/docs/Public/OwnersManual/modely/en_us/GUID-8FA15856-1720-440F-838B-ACFBA8D7D608.html) identifies the high-voltage battery and the two drive units. The [rear diffuser](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-966AE132-9853-46EE-B3C6-9586BEFAB50C.html) and [rear aero shield](https://service.tesla.com/docs/BodyRepair/Body_Repair_Procedures/Model_Y_2025/en-us/GUID-6818D8D7-8A2E-4CA4-BA81-C2CA742CA5D5.html) are distinct service parts. The cutaway leaves the full aero shields off to expose the drive units and suspension. The formed channels under the bumper edges, internal projector spacing, glass curvature, stamped panel contours, controls and cabin upholstery are visual estimates. The original battery and drive internals illustrate operation and are not a verified teardown of a specific VIN.

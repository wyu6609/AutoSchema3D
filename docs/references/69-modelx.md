# 69 | 2021 Tesla Model X Plaid | US, five-seat illustration

## Configuration

The [Model X viewer](https://wyu6609.github.io/AutoSchema3D/modelx/exploded/) and [narrated tour](https://wyu6609.github.io/AutoSchema3D/modelx/animation/en/) share an independently built body, two front seats, a three-place rear bench and three electric motors. [Edmunds](https://www.edmunds.com/tesla/model-x/2021/st-401850994/features-specs/) lists the 2021 five-seat Plaid with 1,020 hp, all-wheel drive and a single-speed transmission. The [EPA's 2021 Tesla listings](https://www.fueleconomy.gov/feg/bymake/Tesla2021.shtml) omit a Model X Plaid rating. The specifications panel therefore shows wheelbase in place of energy consumption.

## Geometry

- [Tesla's dimension drawing](https://www.tesla.com/ownersmanual/modelx/en_us/GUID-91E5877F-3CD2-4B3B-B2B8-B5DB4A6C0A05.html) gives a 2,965 mm wheelbase. The illustration places the wheel centers at X ±1,482.5 mm. The nose points toward negative X and the driver sits on the positive Z side.
- The rendered shell measures approximately 5,056 mm long, 2,011 mm wide without mirrors and 1,666 mm high. The mirrors span approximately 2,270 mm. These are measurements of the illustration. Surface contours, hinge pivots and sensor locations are approximate.
- The rear doors rotate at the roof and at a moving second hinge. The door glass and interior panels follow their leaves. The front doors carry the side mirrors.
- The showroom cutaway reveals the battery cell layout and rear drive units behind the doors. Cell arrangement, motor internals and driving assistance graphics illustrate operating principles.

## Checks

Run `node --test tests/plaid.test.js tests/vehicles.test.js` from the project root to check the body envelope, axle spacing, seating, motor count, door articulation and specification cards. The showroom and component images use the same deep-blue finish as the default viewer.

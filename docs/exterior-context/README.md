# Exterior reference atlas

[Open the 71-page atlas](AutoSchema3D_Exterior_Atlas.pdf) · [Vehicle index](#vehicles) · [Capture instructions](#capture-a-new-model) · [Snapshot f9d633f](https://github.com/wyu6609/AutoSchema3D/commit/f9d633fde96ae738336f736cc69cab5f13aaaf60)

Each of the 69 vehicles has an illustrated front, left profile and rear next to the same three views rendered from the project. The goal is to find specific surfaces to improve. A single three-quarter image cannot determine the unseen rear, bumper depth or cross sections.

**On GitHub** open a model below to compare all three views. **Locally** open [index.html](index.html) in a browser. The viewer works offline. Use the arrow keys to change cars, 1 / 2 / 3 to change views, and / to search. Split shows both pictures. Wipe lets you drag between them. Their display sizes can differ.

[![Hyundai Sonata](vehicles/sonata/exterior.webp)](vehicles/sonata/)

## Suggested first comparisons

| Vehicle | What to check before editing |
| --- | --- |
| [Lexus IS 500 Ultimate Edition](vehicles/is500/) | Match the 2025 V8 hood and tall grille. Check the thin spokes, red front calipers and two diagonal pairs of outlets. |
| [Lexus IS 350 F SPORT](vehicles/is350/) | Compare the painted 2026 nose with the IS 500. The two share a 2,800 mm wheelbase. The IS 350 has 38 mm less front overhang and a single outlet per side. |
| [Hyundai Sonata SEL](vehicles/sonata/) | Check the wraparound lights, upper strip and bumper corners in SEL photos. |
| [Kia K4 LX](vehicles/k4/) | Check the upper lamp returns and the rear handles in the pillars. The small showroom image shows an extra pull on the door skin. |
| [Mazda3 hatch](vehicles/mazda3hatch/) | Compare the rear pillar, glass and hatch curvature against the [sedan](vehicles/mazda3/). They have the same wheelbase but different rear overhangs. |
| [Grand Highlander XLE](vehicles/grandhighlander/) | Trace the lower grille, outer recesses, flattened arch crowns and rear quarter glass on the long body. Keep it distinct from the [Highlander LE](vehicles/highlander/). |
| [Corolla LE](vehicles/corolla/) | Compare the hood break, bumper side cuts, deck and rear valance with LE sedan photos. Check the [hatch](vehicles/corollahatch/) separately. |

Use the [X6](vehicles/x6/), [M5 Competition](vehicles/f90/) and [RAV4](vehicles/rav4/) as examples of desirable surface detail. Keep each target car's proportions and preserve the RAV4's custom equipment.

## Evidence for the next modeling pass

1. **Confirm the exact vehicle.** Check market, model year, body, trim, wheels and suspension. The links include mixed-trim galleries, related model years and some proxy photos. Resolve conflicts using matching manufacturer drawings and real photos. Record which features remain uncertain.
2. **Set proportions first.** Match the wheel centers and tire contact line on a low-distortion side photo. Check front and rear overhangs independently, then roof peak, windshield rake, beltline rise and wheel openings. Use measured dimensions for scale. Never measure the illustrations.
3. **Shape in depth.** Use matched front, rear and three-quarter photos to trace the bumper corners, lamp recesses, grille depth, fender crowns and waist. Verify these transitions during a turntable inspection. A painted line cannot reproduce a change in section.
4. **Check the result.** Capture all three views again. Compare them with the stored model views at the same scale, then check oblique angles. Verify glazing, lamp graphics, handles, wheels and exhaust layout. Check panel clearances, exploded mode, animation and paint selection. If editing shared code, compare a second vehicle using that code.
5. **Record evidence.** Include before and after views, verified landmarks, remaining uncertain features and test results in the review. Keep this baseline intact for subsequent comparisons.

## How to read the files

| File | Meaning |
| --- | --- |
| `vehicles/<id>/exterior.webp` | The intact showroom artwork that guided the illustrations. It can include trim errors. |
| `illustration-*.webp` | AI-generated design estimates, fitted individually for presentation. Badges, wheel patterns, lighting and hidden surfaces are especially uncertain. |
| `model-*.webp` | Actual assembled geometry from the recorded revision. High quality, showroom paint, orthographic camera, 20 px border, 400 px per meter. Side faces left. |
| `reference.json` | Vehicle ID, three checks, sources, exact capture metadata, projected spans, profile axle estimates and PDF page. |
| [index.json](index.json) | All 69 records with the snapshot revision and method. Use the vehicle ID to join to the project's model registry. |

The nominal values come from 52 project catalog entries and 17 external reference sets. Catalog values may share inputs with the mesh. Agreement only checks scale. Width in the catalog excludes mirrors. Visible width includes them. Height includes visible accessories. The roof basket on the 4Runner, folded roof on the Miata and hitch on the RAV4 affect comparisons.

The capture samples the silhouette every 2 mm before resizing. Wheelbase is the median spacing of two dark tire footprints across rows 20 to 60 mm above the ground. The numbers describe the rendered mesh. Do not treat a few millimeters of rounding as a body defect.

## Capture a new model

Use a checkout with the usual project dependencies installed and a WebGL-capable Chromium browser. Run the following from a clean scratch directory outside the checkout. Set `AS3D_ROOT` to the absolute path of the checkout under review. Use a new output folder for each revision. The live viewer links can move ahead of this snapshot.

```powershell
$env:AS3D_ROOT = (Resolve-Path 'C:\path\to\AutoSchema3D').Path
$tools = Join-Path $env:AS3D_ROOT 'docs/exterior-context/tools'
npm install --no-save --package-lock=false playwright@1.62.1 sharp@0.35.5
$env:PLAYWRIGHT_PATH = (Resolve-Path 'node_modules/playwright').Path
$env:SHARP_PATH = (Resolve-Path 'node_modules/sharp').Path
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node "$tools/ortho.mjs" is350 is500 sonata
node "$tools/check-ortho.mjs" is350 is500 sonata
```

Omit the IDs in both commands to capture the full fleet and write `projection-spans.json`. The scripts write images and metadata under `out/`, plus contact sheets under `proof/`. Set `DEST` to override the output folder. The capture skips existing files for the same revision. Use a fresh folder when testing uncommitted changes. Run `node docs/exterior-context/tools/verify.mjs` from the project root to check the archived files without a browser.

## Vehicles

| Plate | Vehicle | Year and trim | PDF page |
| ---: | --- | --- | ---: |
| 01 | [Audi RS 3](vehicles/rs3/) | 2024 · Sedan · quattro | 3 |
| 02 | [Audi RS 5](vehicles/rs5/) | 2024 · Sportback · quattro | 4 |
| 03 | [BMW M3 Competition](vehicles/m3/) | 2024 · G80 · Rear-wheel drive | 5 |
| 04 | [BMW M5](vehicles/g90/) | 2025 · G90 · M Hybrid | 6 |
| 05 | [BMW M5 Competition](vehicles/f90/) | 2023 · F90 · M xDrive | 7 |
| 06 | [BMW X6](vehicles/x6/) | 2024 · M60i xDrive · G06 | 8 |
| 07 | [Ford Bronco Sport](vehicles/broncosport/) | 2024 · Big Bend · AWD | 9 |
| 08 | [Ford Edge](vehicles/edge/) | 2024 · SE · AWD | 10 |
| 09 | [Ford Explorer](vehicles/explorer/) | 2024 · Base · RWD | 11 |
| 10 | [Ford F-150](vehicles/f150/) | 2026 · Raptor R · 5.2L V8 | 12 |
| 11 | [Ford Mustang](vehicles/mustang/) | 2024 · GT Fastback · RWD | 13 |
| 12 | [Honda Accord](vehicles/accord/) | 2024 · LX · FWD | 14 |
| 13 | [Honda Civic](vehicles/civic/) | 2024 · LX · FWD | 15 |
| 14 | [Honda CR-V](vehicles/crv/) | 2026 · Sport Touring Hybrid AWD | 16 |
| 15 | [Honda HR-V](vehicles/hrv/) | 2024 · LX · FWD | 17 |
| 16 | [Honda Passport](vehicles/passport/) | 2024 · EX-L · AWD | 18 |
| 17 | [Honda Pilot](vehicles/pilot/) | 2024 · LX · FWD | 19 |
| 18 | [Hyundai Elantra](vehicles/elantra/) | 2024 · SE · FWD | 20 |
| 19 | [Hyundai Kona](vehicles/kona/) | 2024 · SE · FWD | 21 |
| 20 | [Hyundai Palisade](vehicles/palisade/) | 2024 · SE · FWD | 22 |
| 21 | [Hyundai Santa Fe](vehicles/santafe/) | 2024 · SE · FWD | 23 |
| 22 | [Hyundai Sonata](vehicles/sonata/) | 2024 · SEL · FWD | 24 |
| 23 | [Hyundai Tucson](vehicles/tucson/) | 2024 · SE · FWD | 25 |
| 24 | [Hyundai Venue](vehicles/venue/) | 2024 · SE · FWD | 26 |
| 25 | [Kia Forte](vehicles/forte/) | 2024 · LX · FWD | 27 |
| 26 | [Kia K4](vehicles/k4/) | 2025 · LX · FWD | 28 |
| 27 | [Kia K5 GT](vehicles/k5/) | 2026 · GT1 · Front-wheel drive | 29 |
| 28 | [Kia Seltos](vehicles/seltos/) | 2024 · LX · AWD | 30 |
| 29 | [Kia Sorento](vehicles/sorento/) | 2024 · LX · FWD | 31 |
| 30 | [Kia Soul](vehicles/soul/) | 2024 · LX · FWD | 32 |
| 31 | [Kia Sportage](vehicles/sportage/) | 2024 · LX · FWD | 33 |
| 32 | [Kia Telluride](vehicles/telluride/) | 2024 · LX · FWD | 34 |
| 33 | [Lexus IS 350](vehicles/is350/) | 2026 · F SPORT · RWD | 35 |
| 34 | [Lexus IS 500](vehicles/is500/) | 2025 · Ultimate Edition · RWD | 36 |
| 35 | [Mazda 3](vehicles/mazda3/) | 2024 · 2.5 S · FWD | 37 |
| 36 | [Mazda 3 Hatchback](vehicles/mazda3hatch/) | 2024 · 2.5 S Select Sport · FWD | 38 |
| 37 | [Mazda CX-5](vehicles/cx5/) | 2024 · 2.5 S Select · AWD | 39 |
| 38 | [Mazda CX-9](vehicles/cx9/) | 2023 · Touring · AWD | 40 |
| 39 | [Mazda CX-30](vehicles/cx30/) | 2024 · 2.5 S · AWD | 41 |
| 40 | [Mazda CX-50](vehicles/cx50/) | 2024 · 2.5 S Select · AWD | 42 |
| 41 | [Mazda MX-5 Miata](vehicles/miata/) | 2024 · Club · 6-speed manual | 43 |
| 42 | [Nissan Altima](vehicles/altima/) | 2024 · S · FWD | 44 |
| 43 | [Nissan Kicks](vehicles/kicks/) | 2024 · S · FWD | 45 |
| 44 | [Nissan Murano](vehicles/murano/) | 2024 · SV · FWD | 46 |
| 45 | [Nissan Pathfinder](vehicles/pathfinder/) | 2024 · S · FWD | 47 |
| 46 | [Nissan Rogue](vehicles/rogue/) | 2024 · S · FWD | 48 |
| 47 | [Nissan Sentra](vehicles/sentra/) | 2024 · S · FWD | 49 |
| 48 | [Nissan Versa](vehicles/versa/) | 2024 · S · FWD | 50 |
| 49 | [Subaru Ascent](vehicles/ascent/) | 2024 · Base · AWD | 51 |
| 50 | [Subaru BRZ](vehicles/brz/) | 2024 · Premium · RWD | 52 |
| 51 | [Subaru Crosstrek](vehicles/crosstrek/) | 2024 · Base · AWD | 53 |
| 52 | [Subaru Forester](vehicles/forester/) | 2024 · Base · AWD | 54 |
| 53 | [Subaru Impreza](vehicles/impreza/) | 2024 · RS · AWD | 55 |
| 54 | [Subaru Legacy](vehicles/legacy/) | 2024 · Base · AWD | 56 |
| 55 | [Subaru Outback](vehicles/outback/) | 2024 · Base · AWD | 57 |
| 56 | [Subaru WRX](vehicles/wrx/) | 2024 · Base · AWD | 58 |
| 57 | [Tesla Cybertruck](vehicles/cybertruck/) | 2026 · Premium AWD · Dual motor | 59 |
| 58 | [Tesla Model X Plaid](vehicles/modelx/) | 2026 · Plaid · Tri motor AWD | 60 |
| 59 | [Tesla Model Y](vehicles/juniper/) | 2026 · Juniper Premium AWD | 61 |
| 60 | [Toyota 4Runner](vehicles/4runner/) | 2024 · TRD Pro · 4WD | 62 |
| 61 | [Toyota Camry](vehicles/camry/) | 2024 · TRD · 3.5L V6 | 63 |
| 62 | [Toyota Corolla](vehicles/corolla/) | 2024 · LE · FWD | 64 |
| 63 | [Toyota Corolla Cross](vehicles/corollacross/) | 2024 · L · FWD | 65 |
| 64 | [Toyota Corolla Hatchback](vehicles/corollahatch/) | 2024 · SE · FWD | 66 |
| 65 | [Toyota GR Corolla](vehicles/grcorolla/) | 2024 · Circuit Edition · GR-FOUR | 67 |
| 66 | [Toyota GR86](vehicles/gr86/) | 2024 · Base · RWD | 68 |
| 67 | [Toyota Grand Highlander](vehicles/grandhighlander/) | 2024 · XLE · FWD | 69 |
| 68 | [Toyota Highlander](vehicles/highlander/) | 2024 · LE · FWD | 70 |
| 69 | [Toyota RAV4](vehicles/rav4/) | 2022 · Hybrid SE AWD | 71 |

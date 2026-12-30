# December 30 vehicle bodies

The ten source scenes were supplied in the 12-30-26 folder. Each filename below ends in `_full_model.blend`. The WRX already had a model, so it keeps its vehicle ID, operating rig, showroom artwork and narration. Its four exhaust outlets are aligned to the replacement bumper. All ten cars use the visible stock exterior and cabin from each scene.

| Scene | Viewer ID | Selected configuration | Exterior photo reference |
| --- | --- | --- | --- |
| Bugatti_Chiron | chiron | 2017 Chiron | [Le Guide de l’auto](https://www.guideautoweb.com/articles/37450/voici-les-couleurs-disponibles-sur-la-bugatti-chiron-en-quelque-sorte/) |
| Bugatti_Divo | divo | 2020 Divo | [Wired Japan](<https://media.wired.jp/photos/61ce8f181e56be923700db85/master/w_2560%2Cc_limit/a0f657a08bf3be45aea40a783087d2e0.jpg>) |
| Dodge_Durango_Hellcat | durango | 2021 SRT Hellcat | [GTspirit](https://gtspirit.com/wp-content/uploads/2021/12/2021-Dodge-Durango-SRT-Hellcat.jpg) |
| Hyundai_Ioniq_5_N | ioniq5n | 2025 IONIQ 5 N | [Hyundai](<https://s7d1.scene7.com/is/image/hyundai/2025-ioniq-5-n-performance-blue-matte-ev-tool-ev-tool%3AHero-Image?fmt=png-alpha>) |
| Hyundai_Veloster_N | velostern | 2019 N Performance Package, 6-speed | [Cars.com](https://platform.cstatic-images.com/in/v2/stock_photos/a8e36ff1-8f16-41a4-b935-9e77d3b83149/3cda8762-947d-4906-805b-ff6bc9f954df.png) |
| Lamborghini_Huracan_STO | sto | 2021 Huracán STO | [Car and Driver](<https://hips.hearstapps.com/hmg-prod/images/2021-lamborghini-huracan-sto-102-1640358040.jpg?crop=1xw%3A1xh%3Bcenter%2Ctop&resize=980%3A%2A>) |
| Mercedes-Benz_AMG_GT_4-Door | gt63 | 2019 GT 63 S 4MATIC+ | [Classic.com](<https://images.classic.com/vehicles/13803a2dfe6922572a970724ef7db661.jpeg?fit=crop&h=676&w=1200>) |
| Subaru_WRX | wrx | 2024 WRX | Existing WRX art |
| Toyota_GR_2026 | grgt | GR GT development prototype | [Car Watch](https://car.watch.impress.co.jp/img/car/list/2095/639/01.jpg) |
| Toyota_GT86 | gt86 | 2013 GT86, 6-speed | [Ultimatecarpage](https://www.ultimatecarpage.com/images/car/5015/Toyota-GT-86-39672.jpg) |

The source labels do not define every model year or option. The table identifies which specifications, transmission and cabin the viewer represents. The exterior photos guide the generated intact and cutaway illustrations. The illustrations are visual explanations. Use the [mechanical sources and limitations](collection-internals.md) to distinguish published facts from illustrative placement.

## Rebuild

Use Node 22 or later, an import environment with `meshoptimizer@1.3.0`, and a Python environment with Blender's `bpy` 5.1 and NumPy. Set `AUTO_BUILD` to the directory containing the importer dependencies, and `BLENDER_PYTHON` to that Python executable. From the project root, run the following command. Omit the final IDs to rebuild all ten.

```powershell
node tools/pack-collection.mjs 'D:\Projects\AutoSchema3D\3dCARSfiles\12-30-26' chiron divo sto
```

The importer opens each scene with scripts disabled, skips hidden options, texture-only decal planes and generic running gear, and aligns both wheel arches to the vehicle's axle stations. Each `public/<id>/body.bin` contains a source SHA-256, section lengths and indexed Meshopt buffers with positions and split normals. The viewer assigns finishes at load time. The seat inserts and bolsters also contain baked vertex shading. The importer separates mirrored seat meshes at the aisle and retains the Durango’s third row as a separate assembly. See the [cabin references](collection-cabins.md).

## Verification

- Run `node --test tests/collection-bodies.test.js tests/collection-internals.test.js tests/vehicle-sound.test.js` for anatomy, lighting, motion and audio.
- Run `node tools/check-operating-modes.mjs chiron divo durango ioniq5n velostern sto gt63 wrx grgt gt86` with Playwright and Chrome. Regenerate component tiles with `tools/directory-thumbs.mjs` and the same IDs. The showroom uses separately generated photo-based artwork.
- Review the [tour chapter and narration checks](collection-tours.md). The W16 and V10 loops in `tools/audio/collection_engines.py` are synthesized approximations. The browser mixes the effects against the tour clock independently of the selected narrator.

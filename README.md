# AutoSchema3D

[Open the 3D explorer](https://wyu6609.github.io/AutoSchema3D/)

Inspect the stock 2022 Toyota RAV4 Hybrid SE AWD or the 2026 Tesla Model Y Juniper Premium AWD. Select a system, drag to orbit, use the wheel or pinch to zoom and move the separation slider to spread the parts. Tap a part for identification. Use the arrow keys, +/- and Home when the canvas has focus.

**Animation** opens the vehicle's narrated film. Choose English, Mandarin, Cantonese, Hindi or Bengali. The audio clock drives the models, chapter jumps and captions. The Mandarin and Cantonese RAV4 tracks share Simplified Chinese text.

## Local development

Use Node 22 or 24 with npm. Run `npm ci`, then `npm run dev`. Run `npm test` and `npm run build` before pushing. The Pages workflow publishes only the contents of `dist` from main. All assets resolve relative to the deployment path.

## Loading and repeat visits

The loading bar shows the current assembly step and estimated completion. The viewer builds only the selected car. The Animation tab starts playback directly using the existing model. On Low, the RAV4 prepares its moving assemblies during the opening shot. Drag the segmented timeline to seek or use Page Up and Page Down to change chapters. Low-memory devices release the inactive vehicle. Faster connections can cache compressed Juniper files after first paint without constructing a second 3D scene.

The production build registers a service worker scoped to this app. It caches the app shell, thumbnails and vehicle assets. On suitable connections it also warms the two tracks in the selected language. Cached tracks support byte-range seeking. A separate worker stores reusable RAV4 geometry in IndexedDB, keyed to its versioned bundle. Low-memory devices avoid large storage copies. If storage is blocked or cleared, the viewer builds from source. A fresh tab still needs to create the WebGL context and upload GPU buffers.

## Vehicle sources

- [Pearl Garage](https://github.com/wyu6609/pearl-garage/tree/dffe21d) supplies the procedural RAV4, exploded assemblies, 169-second animation, scripts and voice tracks. The RAV4 keeps Original Pearl tinting and uses matching rear door glass for the fixed quarter windows. The instrument cluster displays a simulated odometer.
- [Tesla Unreal Engine](https://github.com/wyu6609/tesla_unreal_engine/tree/bb2a3aa) supplies the Flux export, component metadata and 180-second narrated tour. Juniper uses a clear windshield, smoked side and rear windows with 30% simulated visibility, and a gloss-black panoramic roof with 6% transparency. The browser reads the original component geometry as quantized, delta-encoded buffers. Run `node tools/pack-juniper.mjs PATH_TO_UNREAL_CHECKOUT` to repack Car.json, Car.bin and the English script. The other scripts, part translations and MP3 tracks are versioned alongside the export.
- Both models run in Three.js with WebGL 2. They are educational illustrations. Mechanical detail, component travel, energy flow and camera framing are simplified. This is an independent project with no manufacturer affiliation.

The viewer stores display quality and narration preferences locally. The app contains no vehicle service history. See the bundled third-party notices and font license under public.

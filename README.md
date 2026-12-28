# AutoSchema3D

[Open the 3D explorer](https://wyu6609.github.io/AutoSchema3D/)

Inspect the stock 2022 Toyota RAV4 Hybrid SE AWD or the 2026 Tesla Model Y Juniper Premium AWD. Select a system, drag to orbit, use the wheel or pinch to zoom and move the separation slider to spread the parts. Tap a part for identification. Use the arrow keys, +/- and Home when the canvas has focus.

**Animation** opens the vehicle's narrated film. Choose English, Mandarin, Cantonese, Hindi or Bengali. The audio clock drives the models, chapter jumps and captions. The Mandarin and Cantonese RAV4 tracks share Simplified Chinese text.

## Local development

Use Node 22 or 24 with npm. Run `npm ci`, then `npm run dev`. Run `npm test` and `npm run build` before pushing. The Pages workflow publishes only the contents of `dist` from main. All assets resolve relative to the deployment path.

## Loading and repeat visits

The initial progress bar tracks vehicle assembly, mechanical geometry and animation preparation. The explorer and the RAV4 film reuse the same body templates. On capable devices Juniper loads in the background after the RAV4 is interactive. Low-memory devices release the inactive vehicle. Data-saving and slow connections skip the speculative Juniper download.

The production build registers a service worker scoped to this app. It caches the app shell, thumbnails and vehicle assets. On suitable connections it also warms the two tracks in the selected language. Cached tracks support byte-range seeking. A separate worker stores reusable RAV4 geometry in IndexedDB, keyed to its versioned bundle. Low-memory devices avoid large storage copies. If storage is blocked or cleared, the viewer builds from source. A fresh tab still needs to create the WebGL context and upload GPU buffers.

## Vehicle sources

- [Pearl Garage](https://github.com/wyu6609/pearl-garage/tree/dffe21d) supplies the procedural RAV4, exploded assemblies, 169-second animation, scripts and voice tracks. The RAV4 keeps Original Pearl tinting and uses matching rear door glass for the fixed quarter windows. The instrument cluster displays a simulated odometer.
- [Tesla Unreal Engine](https://github.com/wyu6609/tesla_unreal_engine/tree/bb2a3aa) supplies the Flux export, component metadata and 180-second narrated tour. Juniper uses glossy black panoramic and rear hatch glass with 6% transparency. The browser reads the original component geometry as quantized, delta-encoded buffers. Run `node tools/pack-juniper.mjs PATH_TO_UNREAL_CHECKOUT` to repack Car.json, Car.bin and the English script. The other scripts, part translations and MP3 tracks are versioned alongside the export.
- Both models run in Three.js with WebGL 2. They are educational illustrations. Mechanical detail, component travel, energy flow and camera framing are simplified. This is an independent project with no manufacturer affiliation.

The viewer stores display quality and narration preferences locally. The app contains no vehicle service history. See the bundled third-party notices and font license under public.

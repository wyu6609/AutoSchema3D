# AutoSchema3D

An interactive, browser-based automotive engineering explorer. Inspect 3D vehicles, isolate mechanical assemblies, and learn how their systems work through narrated animations.

**[Launch AutoSchema3D](https://wyu6609.github.io/AutoSchema3D/) · [Watch a demo](https://wyu6609.github.io/AutoSchema3D/rav4/animation/en/) · [MP4 releases](https://github.com/wyu6609/AutoSchema3D/releases)**

## Features

- Searchable vehicle showroom, manufacturer filters, and specifications.
- Interactive 3D exploded views, X-ray transparency, component highlighting, animated mechanisms, and paint customization.
- Narrated tours in English, Mandarin, Cantonese, Hindi, and Bengali, with synchronized captions and shareable links.
- On-demand MP4 downloads, adaptive graphics quality, and browser caching for repeat visits.

## Architecture

![AutoSchema3D high-level infrastructure: GitHub Actions builds the static application with Vite; GitHub Pages serves it; React, model loading, Three.js and WebGL run on the visitor's device.](docs/architecture.svg)

**Stack:** JavaScript · React · Three.js · WebGL 2 · Vite · Node.js · GitHub Actions · GitHub Pages.

GitHub Pages serves static assets. The browser loads the selected vehicle, renders its geometry using the visitor's GPU, and synchronizes its motion with the narration timeline. A service worker and browser storage improve repeat visits. No custom backend server or server-side database is required.

## Local development

Requires Node.js 22 or 24.

```bash
npm ci
npm run dev
npm test
npm run build
```

Pushes to `main` trigger the GitHub Actions test, build, and Pages deployment workflow.

## Documentation

- [Detailed user and developer guide](docs/guide.md) - viewer controls, caching, film exports and source projects.
- [Modeling references](docs/directory-references.md) - published dimensions, specifications and assumptions.
- [Engineering studies](docs/references/) - vehicle-specific research and source notes.
- [Demo preview](docs/animation-demo.gif) - RAV4 powertrain and exploded animation.

AutoSchema3D is an independent educational visualization project, not manufacturer CAD or service documentation. Models approximate mechanical geometry and component behavior; they are not affiliated with vehicle manufacturers. See [third-party notices](public/THIRD-PARTY-NOTICES.txt).

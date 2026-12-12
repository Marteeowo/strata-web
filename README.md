# STRATA · Field Study 01

An interactive field archive for a fictional expedition beneath Vesper Basin. Follow the team from the first signal to the examination of Specimen K–01, a crystalline formation rendered in real time.

[Open the live demo](https://marteeowo.github.io/strata-web/)

## What to try

Jump to **Examination**, switch between observations, and rotate or magnify the specimen. Each observation changes how the shader reveals the crystal. Optional synthesized audio is off by default.

## Built with

TypeScript, React and Vite handle the site. Three.js and React Three Fiber render the seeded crystal geometry and custom GLSL materials. GSAP and Lenis tie scene changes to the archive's scroll. No account or API key is needed.

## Run locally

Tested with Node 24.13 and npm 11.10. From this directory run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. For a production preview run

```sh
npm run check
npm run build
npm run preview
```

Serve the static build in `dist/` from the web root over HTTP.

## Controls

Scroll or follow the chapter links in Index. In Examination, choose an observation with a click, tap, Enter or Space. Drag horizontally on touchscreens to rotate. Vertical swipes scroll the document. With the specimen focused, arrow keys rotate and Home restores the initial view. The plus button magnifies it. Sound starts off.

Reduced motion uses demand rendering and direct chapter changes. Without WebGL 2, the three static plates support the same findings and magnifier. Rotation requires live 3D.

## Source

- `src/main.tsx` contains the narrative, controls and fallback.
- `src/view.ts` maps document scroll to the scene and controls motion preferences.
- `src/Specimen.tsx`, `src/mineral.ts` and `src/optics.ts` implement the camera, deterministic solid geometry, orbital motion and GLSL observation modes.
- `src/Diagrams.tsx` and `src/Audio.tsx` generate the survey markings, section drawing, signal trace and ambient sound.
- `src/style.css` sets the responsive type and composition.
- `public/` contains the original mark, generated expedition landscape and transparent renderings of the model. Inter and IBM Plex Mono are bundled through Fontsource.

The observations and measurements are fictional. The shaders interpret light and structure artistically.

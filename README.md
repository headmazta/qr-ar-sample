# Karapatan QR AR

Mobile React web app that opens from a QR scan, starts the device camera, and anchors a 3D model to that same QR code using [MindAR](https://github.com/hiukim/mind-ar-js) + Three.js.

## Routes

| URL | Model |
| --- | --- |
| `/karapatan/1` | Schoolchild at desk (uniform) + skins |
| `/karapatan/2` | Duck GLB + skins |

Scanning a printed QR with the native Camera app opens the matching link. In the page, tap **Start camera & AR**, then point back at the same QR to place the model.

## Quick start

```bash
npm install
npm run prepare:assets   # QR PNGs + MindAR .mind targets
npm run dev:host         # http://localhost:3000 (LAN-reachable)
```

On a phone, open the LAN URL shown by Vite (not `localhost`), or regenerate QR codes with your machine IP:

```bash
AR_BASE_URL=http://192.168.x.x:3000 npm run prepare:assets
```

Camera access requires a secure context (HTTPS or `localhost`). For real phones on LAN IP, use a tunnel (e.g. ngrok) or Vite HTTPS if the browser blocks camera.

## Project layout

```
src/
  config/models.ts     # ID → model, skins, MindAR target
  hooks/useMindAR.ts   # camera + QR image tracking
  pages/ARPage.tsx     # /karapatan/:id experience
  pages/HomePage.tsx   # index with QR previews
public/
  models/              # GLB files
  qr/                  # printable QR PNGs
  targets/             # compiled MindAR targets (.mind)
scripts/
  generate-qr.mjs
  compile-targets.mjs
```

## Adding another experience

1. Add a GLB under `public/models/`.
2. Register it in `src/config/models.ts` with a new id.
3. Regenerate assets: `AR_BASE_URL=... npm run prepare:assets`.
4. Print `public/qr/karapatan-<id>.png`.

## Stack

- React + Vite + TypeScript
- React Router (`/karapatan/:id`)
- MindAR image tracking (QR as image target)
- Three.js / GLTFLoader

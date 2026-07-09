# Battle Helper

A lightweight, mobile-first PWA for personal Warhammer 40,000 table reference: stratagems, enhancements, army/detachment rules, unit and mission reminders, and notes — organized phase-first so you can find what matters in the current phase fast.

Ships with **placeholder sample data only**. No copyrighted Games Workshop rules text or assets are bundled. Add your own notes and remote image URLs for personal reference.

## Features

- Phase-first navigation with "Current Phase mode" (tap a phase → see that phase + Any Phase items)
- Sticky search across name, phase, tag, faction, detachment, notes
- Favorites (star) with favorites-only filter, saved on device
- Prominent CP cost badges and timing reminders
- "Used this phase" toggle per stratagem
- CP tracker (+/−), battle round indicator (1–5), one-tap "Reset game state" (↺) that clears used flags and counters but keeps your data
- Expandable cards that lazy-load a remote image (with loading/broken states — remote images are never bundled or cached)
- Settings: load your own data from a remote JSON URL (saved in localStorage), reset to sample data
- Dark mode by default, large touch targets, installable PWA (Android + iPad)

## Run locally

```bash
npm install
npm run dev
```

Open the printed URL (default http://localhost:5173) on your phone via your computer's LAN IP, or in a browser with mobile emulation.

Production build + preview:

```bash
npm run build
npm run preview
```

Note: the service worker is only active in the production build, not `npm run dev`.

## Local development & stale caches

The service worker is **never registered in dev**: `vite.config.ts` sets `devOptions.enabled: false`, the dev server sends `Cache-Control: no-store`, and dev mode actively unregisters any leftover service worker and clears its caches on page load. Production builds are unaffected — the SW is injected automatically into `dist/` and installability still works.

If a service worker from an earlier production build/preview is already controlling `localhost` and you see stale files:

1. Easiest: just run `npm run dev` and reload once — the dev entry unregisters old workers automatically.
2. Manually: open DevTools → **Application** → **Service Workers** → **Unregister**, then Application → **Storage** → **Clear site data**, and hard-reload (Ctrl+Shift+R).
3. Or from the DevTools console:
   ```js
   const regs = await navigator.serviceWorker.getRegistrations();
   for (const r of regs) await r.unregister();
   for (const k of await caches.keys()) await caches.delete(k);
   location.reload();
   ```

Tip: test production PWA behavior with `npm run build && npm run preview` (different port than dev by default, which also keeps the two from fighting over the same origin).

## Your data

Edit `src/data/sampleData.json` (rebuild needed), or host a JSON file anywhere (GitHub Gist raw URL, Dropbox direct link, any static host with CORS) and load it via **Settings → Load data from URL**. Entry format:

```json
{
  "id": "rapid-ingress",
  "section": "Stratagems",
  "phase": "Movement Phase",
  "name": "Rapid Ingress",
  "cp": "1CP",
  "tag": "Core Stratagem",
  "faction": "Core",
  "detachment": "",
  "imageUrl": "https://example.com/image.png",
  "notes": "Use at end of opponent's Movement phase.",
  "timing": "End of opponent's Movement phase",
  "target": "One unit in Strategic Reserves",
  "favorite": false,
  "oncePerPhase": true,
  "oncePerBattle": false
}
```

- `section`: one of `Stratagems`, `Enhancements`, `Army Rules`, `Detachment Rules`, `Unit Reminders`, `Mission`, `Notes`
- `phase`: one of `Command Phase`, `Movement Phase`, `Shooting Phase`, `Charge Phase`, `Fight Phase`, `Any Phase`, `Opponent's Turn` (or empty)
- Tip: give always-on rules (army rules, detachment rules, enhancements) the phase `Any Phase` so they show up in Current Phase mode.
- Only `id`, `name`, `section` are required; everything else is optional.

## Adding Reference Images

Every item can optionally show a reference image when its card is expanded (below the notes/timing/target text). Tap the image to view it fullscreen.

1. Put the image file under `public/images/`, in the folder matching the item:

```
public/images/
├── core/                      # core stratagems
├── factions/
│   ├── adeptus-astartes/      # faction/army rules
│   └── adeptus-custodes/
├── detachments/
│   ├── hammer-of-avernii/     # detachment stratagems & rules
│   ├── ironstorm-spearhead/
│   └── librarius-conclave/
├── enhancements/
├── units/
└── missions/
```

2. Prefer `.webp` files; use kebab-case filenames matching the item id.
3. Set the item's `imageUrl` to the absolute path from the site root.

Quick example (Ancient Fury):

1. Add the image file: `public/images/detachments/hammer-of-avernii/strat_ancientFury.png`
2. Set the item's `imageUrl`: `"/images/detachments/hammer-of-avernii/strat_ancientFury.png"`
3. Rebuild/reload — the image appears when the Ancient Fury card is expanded.

Remote URLs (`https://…`) also work in the same field. Items without an `imageUrl` show no image. Reference images aren't precached by the PWA (installs stay small) but are cached after first view, so anything you've looked at once keeps working offline.

## Deploy to Vercel

1. Push the project to a GitHub repo.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Vercel auto-detects Vite. Defaults are correct (build: `npm run build`, output: `dist`). Click **Deploy**.
4. Done — the included `vercel.json` handles SPA routing.

CLI alternative: `npm i -g vercel && vercel` from the project folder.

The app must be served over HTTPS for PWA install (Vercel does this automatically).

## Add to Android home screen

1. Open the deployed URL in **Chrome**.
2. Tap the **⋮** menu → **Add to Home screen** (or accept the "Install app" prompt).
3. Tap **Install**. It launches fullscreen with the Battle Helper icon.

## Add to iPad home screen

1. Open the deployed URL in **Safari** (must be Safari).
2. Tap the **Share** button (square with arrow).
3. Tap **Add to Home Screen** → **Add**.
4. Launch from the home screen icon — it runs standalone and works offline for the app shell.

## Project structure

```
battle-helper/
├── index.html                 # PWA meta tags, apple-touch-icon
├── vite.config.ts             # Vite + PWA manifest/service worker config
├── vercel.json                # SPA rewrite for Vercel
├── public/icons/              # App icons (generated placeholders)
└── src/
    ├── main.tsx
    ├── App.tsx                # State, filtering, phase grouping, trackers
    ├── types.ts               # Item schema, phases, sections
    ├── hooks.ts               # useLocalStorage
    ├── styles.css             # Dark theme, mobile-first
    ├── data/sampleData.json   # Editable placeholder data
    └── components/
        ├── ItemCard.tsx       # Card + expanded detail view
        ├── RemoteImage.tsx    # Lazy remote image w/ loading & error states
        └── Settings.tsx       # Remote JSON URL, reset to sample
```

## localStorage keys

Base catalog vs user overlays: the bundled sample data is **never persisted** — it always comes fresh from the build, so editing `sampleData.json` and rebuilding takes effect immediately. Only remote JSON catalogs are cached.

`bh:data` (cached remote catalog only), `bh:dataUrl` (saved remote URL), `bh:dataVersion` (bundled data version stamp), `bh:favs` (favorites), `bh:custom` (custom reminders), `bh:enhState` (equipped/bearer/alive per enhancement), `bh:detachments` (enabled detachments), `bh:used` / `bh:cp` / `bh:round` (game state). "Reset game state" clears only the game state; Settings → Developer/Troubleshooting has finer-grained clearing tools, including "Clear everything and reload".

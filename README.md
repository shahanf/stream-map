# Stream Map – EWA Globe

Americas-centered globe showing EWA platform adoption with US-only arcs. Built with Next.js, Tailwind, Motion, and Three.js (React Three Fiber).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
   If you see peer dependency conflicts (e.g. React 19 vs R3F), use:
   ```bash
   npm install --legacy-peer-deps
   ```

2. Run the dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Project layout

- **`src/app/`** – Next.js App Router (layout, page, globals.css).
- **`src/components/ewa-globe.tsx`** – EWA hero: headline “The Stream Impact: Coast to Coast”, globe config (#AC94F4), gradient overlay, and `<World>`.
- **`src/components/ui/globe.tsx`** – Globe component: `World` with `globeConfig` and `data` (arcs), Americas-centered camera, optional auto-rotate.
- **`src/data/us-arcs.ts`** – Mock US city-pair arcs (`Position[]`) and shared `Position` type. Replace `usArcs` with real data when ready.
- **`public/globe.json`** – Globe mesh GeoJSON (from [Aceternity](https://assets.aceternity.com/globe.json)).

## Replacing mock data

Keep the same `Position` shape in `src/data/us-arcs.ts`:

- `order`, `startLat`, `startLng`, `endLat`, `endLng`, `arcAlt`, `color`

Point the EWA globe at your real arc array (e.g. export `usArcs` from an API or loader) so the globe receives `data={yourArcs}` without changing the globe component.

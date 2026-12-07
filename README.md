# شمعات — Shamaat Candles storefront

Arabic RTL luxury candle store (React + TypeScript + Vite) with a signature **day/night candle ignition**.

## Live design preview

GitHub Pages: built files live on the `gh-pages` branch (`npm run build` → copy `dist/` there, plus an empty `.nojekyll`).
All asset paths are relative, so the site works from any sub-path.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview
```

## The candle (src/components/CinematicCandle.tsx)

- Hero = the brand's own photo, in a day and a night version (`public/images/hero-day.webp`, `hero-night.webp`). The flames were digitally removed from both.
- Both photos, the wick anchor and the animated SVG flame share one coordinate system (1520×428 photo pixels). Breakpoints change only the visible window (`viewBox`), so the flame cannot drift off the wick.
- State machine: `OFF → IGNITING → BURNING → EXTINGUISHING → OFF`. A single `requestAnimationFrame` loop runs only while the flame exists or is visible on screen. Rapid toggles retarget from the flame's current size.
- Flame motion uses smooth multi-octave value noise (no per-frame randomness). The night photo's baked candlelight, the glass reflections, the rim highlight and the wax-pool glow all follow the flame's intensity.
- `prefers-reduced-motion`: the switch is instant and the flame is static.
- If you replace the hero photo, update `WICK_TIP`, `VOTIVE_TIP` and `RIM` at the top of the file.

## Data & backend

`src/lib/backend.ts` defines a `Backend` interface. **Demo mode** (`DemoBackend`) is active:

- It stores the catalogue, settings and orders in the visitor's browser (localStorage). Orders do **not** reach the shop.
- The admin password check (`#admin`, demo `admin@demo.local` / `demo1234`) runs in the browser. **It is not secure.**

### Going live with Firebase

1. Create a Firebase project. Enable Auth (email/password), Firestore and Storage.
2. `npm i firebase`, then implement `Backend` in `src/lib/firebaseBackend.ts`:
   - catalogue → `products`, `categories` and `settings` collections
   - images → Storage `products/…`
   - orders → `orders`
3. Give admin users a custom claim `{ admin: true }` (Admin SDK) and deploy `firestore.rules` and `storage.rules`.
4. Add a Cloud Function that re-validates prices and stock and decrements stock in a transaction. Never trust totals sent by the client.
5. Swap `export const backend = new DemoBackend()` for the Firebase implementation.

## Before accepting real orders

- Connect Firebase (above) and replace the demo prices, stock and descriptions.
- Add real contact details, a returns policy and delivery fees (admin → settings).
- Replace `example.com` in `index.html`, `robots.txt` and `sitemap.xml`.
- Consider path-based routing (react-router) instead of `#hash` routes for better SEO.
- Product and category photos are crops from the design mockups (about 2× upscaled). Replace them with full-resolution product photography for the best quality.

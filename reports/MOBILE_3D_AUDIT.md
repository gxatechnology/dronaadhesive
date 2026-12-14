# MOBILE 3D EXPERIENCE AUDIT — BASELINE (BEFORE V3.0 OPTIMIZATION)

**Audited Targets:**
- Local Production Build: `http://localhost:3000/` (`dist/` served via Express on port 3000)
- Live Reference Deployment: `https://dronaadhesive.vercel.app/`

**Audit Tools:** Antigravity Browser Agent (`Chromium` live inspection) + Playwright headless D3D11 baseline capture (`reports/screenshots-before/`).

---

## 1. Viewport-by-Viewport Baseline Measurements (`http://localhost:3000/`)

| Viewport | Horizontal Overflow | `.topbar` Height | `header` Height | Combined Top Chrome | Hero `h1` Top / Height | `#hero3dStage` Top / Bottom / Height | 3D Hero Visible Above Fold? | `#showcase-3d` Stage H / Canvas Size |
|---|---:|---:|---:|---:|---|---|---|---|
| `320x700` | None (`0px` overflow) | `173.0px` | `76.7px` | `249.7px` (35.7%) | `369.2px` / `172.0px` | `1238.1px`–`1868.4px` (`630.3px`) | **No (0 px)** | `360px` / `271.3x359.3px` |
| `360x800` | None (`0px` overflow) | `123.8px` | `76.7px` | `200.5px` (25.1%) | `320.0px` / `172.0px` | `1117.4px`–`1722.6px` (`605.2px`) | **No (0 px)** | `360px` / `311.3x359.3px` |
| `375x812` | None (`0px` overflow) | `123.8px` | `76.7px` | `200.5px` (24.7%) | `320.0px` / `129.0px` | `1027.2px`–`1632.4px` (`605.2px`) | **No (0 px)** | `360px` / `326.7x359.3px` |
| `390x844` | None (`0px` overflow) | `123.8px` | `76.7px` | `200.5px` (23.8%) | `320.0px` / `129.0px` | `1002.9px`–`1608.1px` (`605.2px`) | **No (0 px)** | `360px` / `341.3x359.3px` |
| `414x896` | None (`0px` overflow) | `123.8px` | `76.7px` | `200.5px` (22.4%) | `320.0px` / `86.0px` | `931.6px`–`1517.8px` (`586.2px`) | **No (0 px)** | `360px` / `365.3x359.3px` |
| `428x926` | None (`0px` overflow) | `123.8px` | `76.7px` | `200.5px` (21.7%) | `320.0px` / `86.0px` | `931.6px`–`1474.6px` (`543.0px`) | **No (0 px)** | `360px` / `379.3x359.3px` |
| `768x1024` | None (`0px` overflow) | `95.2px` | `76.7px` | `171.9px` (16.8%) | `255.7px` / `43.0px` | `624.2px`–`1095.5px` (`471.2px`) | Yes (`400px` stage) | `360px` / `705.3x359.3px` |
| `1440x900` (Desktop) | None (`0px` overflow) | `35.7px` | `76.7px` | `112.4px` | `256.1px` / `141.6px` | `180.3px`–`804.7px` (`624.4px`) | Yes (full side-by-side) | `520px` / `660.1x520.0px` |

---

## 2. Specific UX & Mobile Findings Identified

1. **Oversized Mobile Top Chrome (~200–250px total):**
   - `.topbar` wraps ISO 9001:2015 certification, BIS IS 15477:2019 notice, Mundka address, telephone, and WhatsApp links across 4–5 rows on `320–428px` screens (with orphaned separator dots `·` at `320px`), leaving only `~550–640px` below the header.
2. **Zero Above-the-Fold 3D Product Visibility on Phones (`320px–428px`):**
   - On desktop, the 3D bag (`#hero3dStage`) sits in column 2 at `y = 180px`. On mobile/tablet (`<= 1024px`), the two stacked ISO/BIS pills, multi-line H1, long 5-line paragraph, 3 full-width CTAs, and 2x2 `.hero-facts` grid push `#hero3dStage` below `y = 931px–1238px` — completely offscreen on initial load.
3. **Mobile Hero Copy & CTA Density:**
   - Desktop H1 (`clamp(2.4rem, 4.9vw, 3.95rem)`) and full 43-word technical lead paragraph work on `1440px`, but consume excessive vertical real estate on narrow `320–428px` mobile screens before showing the interactive 3D bag.
4. **Hero HUD & Touch Interaction Framing:**
   - `#hero3dStage` HUD pill reads `"Interactive WebGL · Move Cursor or Drag"` (cursor language not tailored to mobile touch, `"Drag to rotate"` hint is clearer) and hero height (`clamp(320px, 38vw, 430px)`) plus 4 stacked switcher buttons create a `605px`-tall dark card.
   - `hero-3d.ts` uses horizontal `dragActive` on `container`, meaning touching the switcher footer or scrolling slightly sideways can fight touch scrolling unless explicitly scoped to `#hero3dCanvas` with deliberate horizontal-intent detection (`touch-action: pan-y`).
   - `product-viewer-3d.ts` left `canvas[aria-label]` static on model switch rather than updating the active product name.
5. **Product Detail & Catalogue Mobile Density:**
   - On `/products/[slug]/`, key CTA buttons wrap nicely, while verified attributes table + Key Features + TDS panel stack sequentially without mobile-compact scannability or clean accordion separation.
   - On `/products/`, category filter chips wrap multi-row and can benefit from compact horizontal scroll / clean wrapping with zero overflow on `320px`.
6. **Baseline Console, Network & Live Deployment Parity:**
   - Zero failed network requests and zero console errors on baseline `/`, `/products/`, `/products/colmet-tile-adhesive-type-2-grey/`, and `/contact/`.
   - Live `https://dronaadhesive.vercel.app/` showed identical mobile layout metrics (`390x844`: `.topbar` `123.8px`, `header` `76.7px`, `#hero3dStage` `1002.9px` offscreen).

---

## 3. Baseline Screenshots Captured
- `reports/screenshots-before/mobile-390-top.png`
- `reports/screenshots-before/desktop-1440-top.png`
- `reports/screenshots-before/desktop-1440-products.png`
- `reports/screenshots-before/mobile-390-products.png`

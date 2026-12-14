# COLMET / DRONA ADHESIVES — MOBILE 3D OPTIMIZATION (V3.0) & NON-BLUE COLOUR REDESIGN (V5.0) REPORT

**Branches:**
- `feature/mobile-3d-ux-v3` — Mobile-first 3D UX optimization (V3.0)
- `feature/premium-colour-transformation-v5` — Complete non-blue architectural colour system on top of V3.0 (V5.0)
- **`main` Status:** Preserved untouched; no unapproved production deployment pushed.

---

## 1. Selected Non-Blue Colour Palette & Design Rationale (V5.0)

To remove all navy blue, royal blue, dark blue, sky blue, and cool blue-slate hues while avoiding cliché combinations (Graphite & Gold, Forest Green & Sand, Terracotta & Grey, Burgundy & Platinum), we designed a Swiss architectural construction-materials system: **Cast Limestone, Obsidian Basalt, Kiln Copper-Vermilion & Mineral Sage-Olive**.

| Semantic Role | CSS Token | HEX Value | Usage & Intent |
|---|---|---|---|
| **Dominant Dark Surface** | `--brand-deep` | `#161311` | Hero base gradient, footer background, bottom legal bar (`#100e0c`) |
| **Primary Structural Neutral** | `--brand-primary` | `#231e1a` | Page banners, primary dark buttons (`btn--brand`), active filter chips |
| **Interactive Bronze Neutral** | `--brand-mid` | `#3c342d` | Hover states, secondary interactive borders |
| **Mineral Limestone Tint** | `--brand-tint` | `#efeae1` | Nav hover/active surface, subtle highlight cards |
| **Distinctive Primary Accent** | `--accent` | `#c84b17` | Primary conversion CTAs (`Request Quote`, `Inspect 3D Models`, mobile `Call`), active nav underlines, 3D halo ring, native checkbox accents |
| **Accent Hover & On-Dark Glow** | `--accent-hover` / `--accent-light` | `#a73b0e` / `#f27b43` | Button hover states; warm copper display accents on dark backgrounds |
| **Complementary Secondary** | `--secondary` / `--secondary-tint` | `#3e5242` / `#edf2ee` | Mineral sage-olive technical badges, category/support icons, TDS & dealer highlight callout panels |
| **Light Backgrounds** | `--surface` / `--surface-alt` / `--surface-warm` | `#ffffff` / `#f5f2ec` / `#faf8f4` | Alternating white and warm limestone content sections; warm sunlit 3D showcase cyclorama (`#ffffff -> #f3efe7 -> #e4ddd1`) |
| **Typography Ink Scale** | `--ink` / `--body` / `--muted` | `#181411` / `#3b342e` / `#635a52` | High-contrast warm espresso & stone ink on light surfaces |
| **Dark-Surface Typography** | `--dark-ink` / `--dark-body` / `--dark-muted` | `#faf7f2` / `#d7d0c7` / `#a89f95` | Warm off-white & sandstone body text on dark basalt surfaces |
| **WhatsApp Action** | `.btn--whatsapp` | `#255d3b` (hover `#1c472d`) | Forest-moss green CTA with white ink |

### Brand Asset Preservation Exception
The original blue-and-white **COLMET** official logo (`public/assets/logos/drona-colmet-logo.webp`, `.png`) sits on crisp `#ffffff` header and footer badge containers and remains completely unedited. All 19 product images and 7 `.glb` packaging textures preserve 100% authentic COLMET bag and bucket artwork.

### 3D WebGL Scene Refinement
- **Hero Stage (`src/scripts/hero-3d.ts`):** Warm obsidian-basalt glass card (`rgba(18, 15, 13, 0.72)`), dark basalt cylindrical pedestal (`0x26201b`), copper accent ring (`0xc84b17`), warm champagne bisque rim light (`0xffe4c4`), and copper point light (`0xc84b17`).
- **Scroll Story & Showcase Viewer (`src/scripts/hero-3d.ts`, `src/scripts/product-viewer-3d.ts`, `src/components/ProductViewer3D.astro`):** Warm travertine cyclorama (`#ffffff -> #f3efe7 -> #e4ddd1`), natural limestone pedestal (`0xdad2c6`), and warm studio fill/rim lighting (`0xfff1dc` / `0xf6e3c8`).

---

## 2. Mobile 3D UX Optimization Summary (V3.0)

| Metric / Area | Before (`main`) @ `390x844` | After (`V3.0 + V5.0`) @ `390x844` | Improvement |
|---|---:|---:|---|
| Topbar height on mobile | `123.8px` (`173px` at `320px`) | `0px` (hidden `<= 768px`) | Removed multi-line topbar chrome bloat |
| Sticky Header height | `76.7px` (`200.5px` total top chrome) | `64.67px` (`Call` CTA + `44x44` Menu) | **-67.7% total header chrome** |
| Above-the-fold Hero H1 | `3-line` desktop headline (`320px` top) | Crisp `"Engineered to Build Better."` (`105px` top) | Compact scannable mobile hierarchy |
| 3D Product Canvas on First Screen | **`0 px` visible** (`top=1002.9px` offscreen) | **`100%` of `#hero3dStage` visible above fold (`210px–569px`)** | Immediate interactive 3D bag on first load (`320px–768px`) |
| Primary & Secondary CTAs | Pushed down / clipped at `320px` | Both visible above the fold (`y < 642px`) even at `320x700` | Above-the-fold conversion paths restored |
| Touch vs Scroll on 3D Canvas | Hero drag captured stage card; Showcase OrbitControls set `touch-action: none` | `canvas` `aspect` synced 1:1 with wrapper; `touchAction = 'pan-y'` + touch-axis intent detection + pinch-zoom | Vertical page swipe never trapped; horizontal swipe rotates 3D models cleanly |
| Product Detail (`[slug].astro`) | Sequential long layout | Compact `230px` pack frame + `Application & Supply Guidance` accessible `<Accordion>` (`<details>`) | Clean mobile density |
| Mobile Horizontal Overflow | `0px` on Home | `0px` overflow across **all** widths (`320`, `360`, `375`, `390`, `414`, `428`, `768`, `1440`) including `/contact/` and `/dealers/` after `min-width: 0` grid fix | Verified zero clipping across all routes |

---

## 3. Build, Test, Asset & Interactive Browser QA Verification

All checks below ran cleanly after the final edit:

1. **Automated Test Suite (`npm test`):** `11 / 11` passed (`7` binary glTF `.glb` structural validations + `4` API form/spam validation tests).
2. **Production Static Build (`npm run build`):** `30` HTML pages compiled cleanly with Vite & Astro in `5.44s`; `0` build warnings.
3. **Distribution Integrity Audit (`python scripts/audit_dist.py`):**
   - Compiled HTML files: `30` | CSS files: `3` (`39,520` bytes) | JS bundles: `7` (`786,896` bytes).
   - Prohibited external asset violations: `0` | Missing local images: `0` | SEO/Heading issues: `0`.
4. **Playwright + Antigravity Browser Agent QA (`http://localhost:3000/`):**
   - Verified `0` console errors and `0` failed network requests (`>= 400` or aborted) across Home, Products Catalogue, Product Detail, Applications, Quality/Certifications, Dealers, and Contact.
   - Verified `0` horizontal overflow at `320px`, `360px`, `375px`, `390px`, `414px`, `428px`, `768px`, and `1440px` (re-testing `/contact/` and `/dealers/` explicitly after fixing `<select>` grid expansion to `min-width: 0`).
   - Verified interactive 3D hero switching (`Type-2 Grey`, `Type-3 White`, `Epoxy Grout XDR300R2T`, `AAC Block XD-400BL`), dynamic canvas `aria-label` updates, Hero & Showcase `Reset View` / `Pause Spin` / `2D Pack View` toggles, drag rotation, vertical scrolling, search (`"XD-400BL"` -> `1` result), category chips (`5 + 2 + 4 + 8 = 19`), `<details>` guidance accordions, and client-side form validation with kiln copper checkbox accents and no false success states.
   - *Note:* Lighthouse CLI audit scores were not executed in this terminal session; bundle weights (`Hero` `8.48 kB` gzip `3.59 kB`, `ProductViewer3D` `4.65 kB` gzip `2.23 kB`), lazy-loaded WebGL `IntersectionObserver` initialization, reduced DPR on mobile (`<= 1.5`), disabled mobile real-time shadows, and offscreen rAF pausing were verified directly in source and live DOM checks.

---

## 4. Visual Comparison & Screenshot Index
- **Before Baseline:** `reports/screenshots-before/` (`mobile-390-top.png`, `desktop-1440-top.png`, `desktop-1440-products.png`, `mobile-390-products.png`)
- **V3 Mobile Optimization Checkpoints:** `reports/screenshots-v3/` (`mobile-390-top.png`, `mobile-320-top.png`, `mobile-320-products.png`, `desktop-1440-top.png`)
- **V5 Complete Non-Blue + Mobile Transformation:** `reports/screenshots-v5/` (`01` through `21`, covering desktop hero, scroll 3D, showcase 3D, dark applications, footer, catalogue, product detail, about, applications, certifications, dealers, contact, mobile 390 first screen, mobile 3D model switch & rotation, mobile menu drawer, tablet 768 layout, and mobile subpages/forms).

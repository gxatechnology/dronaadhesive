# VISUAL & COLOUR SYSTEM AUDIT — BASELINE (BEFORE V5.0 REDESIGN)

**Audit Scope:** Full source token and inline styling sweep across `src/` plus rendered browser screenshots (`reports/screenshots-before/`).

---

## 1. Current Theme Problem Statement
The current baseline website relies heavily on a **Navy Blue / Royal Blue / Cool Slate-Blue** visual theme across all major architectural surfaces, interactive elements, borders, and 3D lighting rigs:

- **Primary & Deep Brand Blues (`tokens.css`):**
  - `--brand-deep: #0b1332` (deep midnight navy)
  - `--brand-primary: #16265f` (royal navy blue)
  - `--brand-mid: #24398f` (bright cobalt/royal blue)
  - `--brand-tint: #eef2fb` (pale sky-blue pill/badge tint)
  - `BaseLayout.astro`: `<meta name="theme-color" content="#16265f" />`
- **Cool Blue-Tinted Neutrals & Shadows (`tokens.css`, `global.css`, `SiteFooter.astro`):**
  - `--ink: #0f172a`, `--body: #334155`, `--muted: #475569` (blue-slate)
  - `--surface-alt: #f4f6fa`, `--surface-warm: #f8f9fb`, `--border: #dce2ec`, `--border-strong: #cbd5e1`
  - `.footer-bottom`: `#070d24` (dark abyss navy)
  - Text on dark sections: `#e2e8f0`, `#cbd5e1`, `#94a3b8` (cool slate-blue)
  - Card & panel highlights: `#c7d4f2` (`dealers.astro`, `[slug].astro`), `rgba(36, 57, 143, 0.14)` focus ring, `rgba(11, 19, 50, ...)` box-shadows.
- **Hero & 3D WebGL Scenes (`index.astro`, `ProductViewer3D.astro`, `hero-3d.ts`, `product-viewer-3d.ts`, `models3d.ts`):**
  - `.hero-3d`: `radial-gradient(..., rgba(36, 57, 143, 0.52)), linear-gradient(150deg, #060b1d 0%, #0d183b 52%, #16265f 100%)`
  - `.hero-stage-card`: `rgba(11, 19, 50, 0.55)` gradient
  - `.scroll-stage-frame`: `radial-gradient(..., #eaf0f8 72%, #d6e0ef 100%)`
  - `.viewer-3d-stage`: `radial-gradient(..., #e7edf6 68%, #d5dfee 100%)`
  - `.viewer-2d-fallback`: `#f8fafc`
  - `.viewer-loading`: `rgba(11, 19, 50, 0.86)`
  - `hero-3d.ts`: blue rim light `0x60a5fa`, scroll fill light `0x93c5fd`, navy plinth `0x0f193b`
  - `product-viewer-3d.ts`: blue rim light `0x60a5fa`, cool slate pedestal `0xe2e8f0`
  - `models3d.ts`: `accentColor` blue `#24398f` and slate `#475569`.

## 2. Preserved Brand Assets (Unmodified Exception Rule)
Per strict V5.0 client requirements, the authentic **COLMET blue-and-white logo** (`/assets/logos/drona-colmet-logo.png`, `.webp`) and all authentic **COLMET product packaging images, textures, and GLB bag artwork** (`public/assets/images/products/*`, `public/assets/textures/*`, `public/assets/models/*.glb`) must remain completely unaltered in colour and design.

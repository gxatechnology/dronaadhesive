# Phase 03 — Enterprise Design System (Drona Adhesives / COLMET)

## 1. Brand Colour Architecture
Derived directly from the authentic COLMET / Drona Adhesives logo and packaging:

| Token | Hex / Value | Usage |
|---|---|---|
| `--color-brand-primary` | `#16265f` | Primary deep cobalt navy (header bars, dark structural panels, primary headings on light) |
| `--color-brand-mid` | `#24398f` | Interactive brand cobalt (primary buttons, links, active tabs) |
| `--color-brand-deep` | `#0b1332` | Deep architectural navy-slate (footer, hero backdrop, technical dark bands) |
| `--color-accent` | `#e8641c` | Industrial safety orange (primary CTAs, active indicators, section kickers, focus rings) |
| `--color-accent-hover` | `#cf5412` | Hover state for primary CTA buttons |
| `--color-gold` | `#f5a623` | Secondary highlight (certification badges, specification rules) |
| `--color-ink` | `#111827` | High-contrast primary body headings |
| `--color-slate` | `#374151` | Primary body copy (WCAG AAA/AA compliant on white & `#f6f8fc`) |
| `--color-muted` | `#64748b` | Captions, metadata labels, secondary breadcrumbs |
| `--color-surface` | `#ffffff` | Card and datasheet surfaces |
| `--color-surface-alt` | `#f4f6fa` | Alternating concrete-grey architectural bands |
| `--color-border` | `#dce2ec` | Crisp 1px technical gridlines and table dividers |

## 2. Local Typography
Hosted 100% locally in `/assets/fonts/` (`.woff2` format, zero Google Fonts CDN calls):
- **Display / Technical Headings:** `Barlow Condensed` (Weights: 600, 700) — tight architectural tracking (`-0.01em`), uppercase kickers and strong industrial section titles.
- **Body / UI / Specification Tables:** `Inter` (Weights: 400, 500, 600, 700) — tabular numerals (`font-variant-numeric: tabular-nums`) for packaging weights, product codes, and CIN/ISO numbers.

## 3. Spacing, Radii & Elevation
- **Container Max-Width:** `1280px` with `clamp(1rem, 3vw, 2.5rem)` horizontal gutter.
- **Section Rhythm:** `clamp(3.5rem, 6vw, 5.5rem)` vertical padding.
- **Corner Radii:** Sharp-industrial `4px` (`--radius-sm`), `8px` (`--radius-md`), `12px` (`--radius-lg`).
- **Elevation:** Subtle architectural borders (`1px solid var(--color-border)`) paired with low-noise shadows (`0 8px 24px -6px rgba(11, 19, 50, 0.08)`).

## 4. Accessibility & Motion Rules
- Contrast ratio >= 4.5:1 for all body text and >= 3:1 for large headings/UI components.
- Visible `2px solid #e8641c` focus-visible outline across all links, buttons, chips, and inputs.
- Touch targets >= 44x44px on mobile/tablet.
- Respect `@media (prefers-reduced-motion: reduce)` by disabling transforms/transitions.

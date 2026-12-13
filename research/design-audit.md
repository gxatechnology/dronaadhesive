# Design Audit — Existing Website (`https://www.dronaadhesive.com/`)

## 1. Visual Identity & Colour System Extracted
- **Primary Brand Blue:** `#24398f` (`--brand`), `#16265f` (`--brand-dark`), `#0e1a47` (`--brand-deep`)
- **Brand Accent Orange / Gold:** `#e8641c` (`--accent`), `#f5a623` (`--gold`)
- **Typography:** `Barlow Condensed` (headings) + `Inter` (body) — currently loaded via external Google Fonts CDN.
- **Visual Strengths:** Strong industrial blue + safety orange contrast aligned with COLMET packaging; clean product pack shots across most of the 19 SKUs.

## 2. UX & Visual Deficiencies on Existing Site
1. **Garbled AI Hero Banners:** `Slider.png` contains distorted text (`"SUITABLE FOR NOINEW CONSTRUCTION"`), undermining industrial credibility on the first screen.
2. **Broken Copy & Placeholder Sections:** Topbar and headings contain `"Our products are manufacturing according to BIS"`; homepage contact block claims phone/email are `"coming soon"`; all 19 product detail pages say specs are `"coming soon"`.
3. **Single Generic Product Template (`product-details.html?product=...`):** Query-parameter architecture prevents clean SEO URLs, creates identical spec placeholders, and uses generic bullet points for all Type-1 through Type-4 adhesives.
4. **Reveal Animation Risk:** `.reveal` elements start at `opacity: 0` via JS `IntersectionObserver`, risking invisible sections if JS lags or fails.
5. **Navigation & Mobile Header Glitch:** At `1280x800`, `.nav-toggle` hamburger overlapped or rendered visibly on `certifications.html` while desktop nav behavior felt cramped.
6. **Weak Dealer/B2B Funnel:** No dedicated Dealer & Distributor onboarding page, no structured TDS request workflow, no instant WhatsApp quote integration with pre-filled SKU context.
7. **Unverified Third-Party Map Dependency:** Hard-embedded Google Maps `iframe` loads third-party scripts/cookies immediately on page load.

## 3. Redesign Direction (Phase 02–03 Alignment)
- Retain authentic COLMET cobalt blue (`#16265f` / `#24398f`) and industrial orange (`#e8641c`) anchored against architectural slate/graphite (`#0f172a` / `#14181f`), concrete light grey (`#f4f6f9`), and crisp white surfaces.
- Replace AI-garbled slider images with clean architectural typography, real COLMET product photography, and clean vector/technical diagrams.
- Create individual static SEO routes (`/products/<slug>/`), interactive category & search filtering, consent/click-to-load map fallback, and local self-hosted fonts/scripts.

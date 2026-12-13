# Website Research Report — Drona Adhesives Private Limited / COLMET

**Prepared by:** GXA Technologies  
**Source Website Audited:** `https://www.dronaadhesive.com/`  
**Audit Date:** 2026-12-13  

---

## 1. Executive Summary
Live browser navigation and DOM inspection of `https://www.dronaadhesive.com/` confirmed an active corporate website for **Drona Adhesives Private Limited** (`COLMET` brand) across 9 HTML pages (`index.html`, `about.html`, `products.html`, `product-details.html`, `applications.html`, `industries.html`, `certifications.html`, `contact.html`) plus `sitemap.xml` and `robots.txt`. While the site contained authentic corporate certificates and crisp product pack photography for 19 SKUs, it suffered from broken template phrasing, placeholder specification text, an unconnected contact form, external CDN dependencies, and AI-generated hero banner typos.

## 2. Verified Corporate Identity
- **Legal Entity:** Drona Adhesives Private Limited (`CIN: U24100DL2010PTC208183`, incorporated 13 September 2010)
- **Registered Brand:** COLMET (`Trade Mark No. 2021980`, Class 1, proprietor Vinod Lata trading as Drona Adhesives Pvt. Ltd.)
- **Quality Management:** ISO 9001:2015 via KVQA Certification Services Pvt. Ltd. (`Certificate No. KDACQ202511060`, issued 17 November 2025, valid until 16 November 2028)
- **Manufacturing Base:** Mundka, New Delhi, India (pan-India supply)
- **Telephone:** `+91 9818437138`, `+91 9818347236`
- **Email:** `dronaadhesive011@gmail.com`

## 3. Product Inventory Summary
All **19 products** were verified across four primary groupings:
- **Tile Adhesives (5 SKUs):** Type-1 Grey, Type-2 Grey, Type-2 White, Type-3 Grey, Type-4 Grey (all 20 kg bags)
- **Marble & Stone Fixing (2 SKUs):** Type-3 White, Type-4 White (20 kg bags)
- **Tile Grouts & Epoxy (4 SKUs):** Type-5 Epoxy Grout Kit (`XDR300R2T`, 5 kg kit), Epoxy XDRB Stain Proof Grout (5 kg bucket), Grout Admix (1 kg bottle), One Pack Water Resistant Tile Grout (1 kg pouch)
- **Construction Chemicals (8 SKUs):** AAC Blocks Laying Adhesive (`XD-400BL`, 25 kg bag), Floor Hardener Non Metallic (`FH-R375`, 25 kg bag), Back Tile Primer (`XD-P15`, 1 kg bucket), Damp Proof Protect (`XDP-301`, 1 kg bucket), Cem Bond `AW+111` (5 kg can & 1 kg bottle), SBR Latex `WP-111` (250 gm bottle & 5 kg can)

## 4. Key Discrepancies & Issues Resolved in Redesign
1. **Unconnected Contact Form:** Replaced placeholder warning on `contact.html` with a validated Node/Express SMTP adapter (`server/`) plus honest unconfigured-SMTP fallback actions (WhatsApp & `mailto:`).
2. **Homepage vs. Footer Contact Contradiction:** Removed `"Phone and email details coming soon"` and surfaced verified phone/email across every page.
3. **Grammar Bugs:** Fixed broken `"Our products are manufacturing according to BIS"` phrasing across topbar, JSON-LD, and headings.
4. **Address Reconciliation:** Presented `Plot No. 648/1, Saini Vihar, Mundka` (operational/ISO certificate address) alongside `Khasra No. 648/2` (incorporation/trademark address) transparently.
5. **Hero Banner Artifacts:** Excluded `Slider.png` (`"NOINEW CONSTRUCTION"`) and `Slider-4.png` (placeholder `+91 12345 67890`) in favor of an architectural showcase using authentic COLMET pack shots.
6. **Clean SEO Routes & Local Assets:** Converted `?product=<slug>` query routing into 19 static `/products/<slug>/` routes in `sitemap.xml`, and eliminated all external CDNs (Google Fonts, jQuery, auto-loading Google Maps).

Detailed raw extraction files are archived in `/research/`.

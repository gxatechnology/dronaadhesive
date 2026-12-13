# Phase 02 — Competitor Design Benchmarking

**Benchmarked Leaders:** Sika, Mapei, Saint-Gobain Weber, Ardex, Pidilite (Industrial / Dr. Fixit)  
**Purpose:** Establish enterprise UX, navigation, product discovery, specification architecture, and conversion standards for the Drona Adhesives / COLMET redesign without copying proprietary assets or layouts.

## 1. Key Structural & UX Patterns Observed

| Pattern | How Global Leaders Implement It | Adaptation for Drona Adhesives / COLMET |
|---|---|---|
| **Dual-Entry Navigation** | Separate pathways for Products (by chemistry/line) and Applications/Systems (by construction problem) plus dedicated B2B partner/specifier paths. | Primary nav: `Products` (4 categories + search), `Applications` (7 construction systems), `Industries`, `Quality & Certifications`, `Dealer Enquiry`, `About Us`, `Contact`. |
| **Application-First & Specifier Framing** | Lead with structural performance & substrate compatibility (wall/floor, interior/exterior, wet areas, heavy traffic, AAC masonry) rather than generic marketing fluff. | Pair every COLMET product with clear substrate/application tags, packaging size, shade/variant, and BIS/ISO context. |
| **Honest Specification Tables & TDS Workflow** | Standardized technical spec blocks, downloadable TDS/SDS links, and bulk submittal inquiry actions. | Since source site lacks numerical TDS values, display verified attributes cleanly in structured specification tables and provide an immediate **"Request Technical Data Sheet (TDS)"** modal/link pre-filled with the exact SKU. |
| **Product Finder & Instant Filtering** | Multi-faceted filtering (Category, Application, Packaging/Variant) + instant keyword search by product code (`XD-400BL`, `FH-R375`, `XDR300R2T`, `XD-P15`, `XDP-301`, `AW+111`, `WP-111`). | Client-side instant search + category/variant filter chips + URL query sync on `/products/`, indexing both product names and COLMET product codes. |
| **B2B Conversion Paths** | Direct trade/dealer onboarding portals alongside project quote and WhatsApp/phone escalation for contractors. | Dedicated `/dealers/` onboarding page + product-level Quote & WhatsApp actions (`+91 9818437138`) pre-populated with product name & pack size. |
| **Restrained Industrial Aesthetics** | High-contrast dark slate/navy headers, crisp white specification surfaces, technical grid alignment, minimal decorative noise, generous whitespace. | Deep Navy/Cobalt (`#16265f` / `#24398f`) + Industrial Graphite (`#0f172a`) + Warm Concrete (`#f5f7fa`) + Safety Orange (`#e8641c`) accents derived directly from COLMET branding. |

## 2. Anti-Patterns Deliberately Avoided
- No noisy autoplay carousels with AI-generated distorted text.
- No fake "Document Basket" downloads pointing to empty placeholder PDFs.
- No fabricated lab test numbers, client logos, or project counts.
- No third-party Google Fonts, jQuery CDN, or mandatory third-party map iframes blocking initial render.

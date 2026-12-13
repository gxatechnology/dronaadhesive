# Source Page Inventory — Drona Adhesives Private Limited (`https://www.dronaadhesive.com/`)

**Inspection Date:** 2026-12-13  
**Inspection Method:** Live browser navigation and DOM inspection via Antigravity Browser Agent  
**Base URL:** `https://www.dronaadhesive.com/`

## 1. Discovered Pages & Endpoints

| Path / URL | HTTP Status | Page Title | Canonical / Notes |
|---|---|---|---|
| `/` | 200 OK | `Tile Adhesive Manufacturer in Delhi, India \| Drona Adhesives Private Limited` | Canonical points to `https://www.dronaadhesive.com/index.html` |
| `/index.html` | 200 OK | `Tile Adhesive Manufacturer in Delhi, India \| Drona Adhesives Private Limited` | Homepage with 7-slide banner carousel, overview, featured products, contact section |
| `/about.html` | 200 OK | `About Drona Adhesives Private Limited \| Tile Adhesive Manufacturer, Delhi` | Company profile table, BIS IS 15477:2019 mention, COLMET overview |
| `/products.html` | 200 OK | `Products \| Colmet Tile Adhesive & Marble Fixing Adhesive \| Drona Adhesives` | 19-product catalogue with 5 filter chips (`all`, `tile`, `marble`, `grout`, `chemicals`) |
| `/product-details.html?product=<slug>` | 200 OK | Dynamic / generic detail template | Supports all 19 `?product=<slug>` query parameters; lacks static per-product URLs |
| `/applications.html` | 200 OK | `Applications & Solutions \| Tile & Marble Fixing \| Drona Adhesives` | 6 application categories reusing 6 `colmet-*.webp` product images |
| `/industries.html` | 200 OK | `Industries We Serve \| Architects, Developers, Contractors, Dealers \| Drona Adhesives` | Audience segments: Architects, Developers, Contractors, Masons, Dealers |
| `/certifications.html` | 200 OK | `Quality & Certifications \| ISO 9001:2015 & CPWD Approved \| Drona Adhesives` | Displays 3 certificate images (ISO 9001:2015, COI, Trademark) and CPWD claim |
| `/contact.html` | 200 OK | `Contact Drona Adhesives Private Limited \| Tile Adhesive Manufacturer, New Delhi` | Address, phone, email, Google Maps iframe, unconnected HTML enquiry form |
| `/sitemap.xml` | 200 OK | XML Sitemap | Lists 8 `.html` pages only; omits the 19 individual product URLs |
| `/robots.txt` | 200 OK | Robots Directive | `User-agent: *`, `Allow: /`, `Sitemap: https://www.dronaadhesive.com/sitemap.xml` |

## 2. Navigation Structure

### Top Utility Bar (Non-link text)
- `ISO 9001:2015 Certified Company`
- `Our products are manufacturing according to BIS` *(grammar error in source)*
- `Mundka, New Delhi — Supplying across India`

### Primary Header Navigation
1. Brand Logo (`index.html`) — `Drona Adhesives Private Limited – Colmet Tile Adhesive logo`
2. `Home` (`index.html`)
3. `About Us` (`about.html`)
4. `Products` (`products.html`)
5. `Applications` (`applications.html`)
6. `Industries` (`industries.html`)
7. `Quality & Certifications` (`certifications.html`)
8. `Contact` (`contact.html`)
9. CTA Button: `Get a Quote` (`contact.html`)

### Footer Links
- **Quick Links:** Home, About Us, Products, Applications, Industries, Quality & Certifications, Contact
- **Products:**
  - `Colmet Tile Adhesive Type-1 Grey` (`product-details.html?product=colmet-tile-adhesive-type-1-grey`)
  - `Colmet Tile Adhesive Type-2 Grey` (`product-details.html?product=colmet-tile-adhesive-type-2-grey`)
  - `Colmet Tile Adhesive Type-2 White` (`product-details.html?product=colmet-tile-adhesive-type-2-white`)
  - `Colmet Tile Adhesive Type-3 Grey` (`product-details.html?product=colmet-tile-adhesive-type-3-grey`)
  - `Colmet Tile Adhesive Type-3 White` (`product-details.html?product=colmet-tile-adhesive-type-3-white`)
  - `View all products` (`products.html`)
- **Contact CTA:** `Send an enquiry` (`contact.html`)

## 3. Missing / Absent Resources
- No downloadable PDFs, Technical Data Sheets (TDS), or product brochures found anywhere on the site.
- No social media links present.
- No WhatsApp click-to-chat links present (despite phone numbers being published).
- No privacy policy, terms/disclaimer, or custom 404 page listed in sitemap/navigation.

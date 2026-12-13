# Technical Audit — Existing Website (`https://www.dronaadhesive.com/`)

## 1. Architecture & Stack Findings
- **Platform:** Static HTML + monolithic `css/style.css` + jQuery 3.7.1 CDN + `js/script.js`.
- **External Runtime Dependencies:**
  - `https://fonts.googleapis.com` & `https://fonts.gstatic.com` (external font CDN)
  - `https://code.jquery.com/jquery-3.7.1.min.js` (external JS CDN)
  - `https://www.google.com/maps/embed` (third-party iframe on `index.html` and `contact.html`)
- **Routing & SEO:**
  - Uses `.html` extension URLs and a single `?product=<slug>` query string template (`product-details.html`) instead of dedicated indexable product URLs.
  - `sitemap.xml` omits all 19 individual product URLs.
  - Canonical on `/` points to `/index.html`.
  - JSON-LD `description` on `index.html` contains broken grammar (`"is Our products are manufacturing according to BIS"`).
- **Forms:**
  - `contact.html` form has no backend endpoint and prints a placeholder warning that it is not connected to any mail service.
- **Legal & Error Routes:**
  - Missing dedicated `404.html`, Privacy Policy, and Terms/Disclaimer pages.

## 2. Target Redesign Technical Requirements
- **Framework:** Astro (static-first multi-page generation with TypeScript, zero-JS where possible, small islands/vanilla TS for search, filtering, mobile nav, and forms).
- **100% Local Assets:** Self-host all `.woff2` fonts (`Inter`, `Barlow Condensed`), all images (`.webp`), favicons, CSS, and JS in `/assets/`. Zero external runtime dependencies.
- **Clean Static Routes:** Individual pages for `/`, `/about/`, `/products/`, `/products/<slug>/` (all 19 products), `/applications/`, `/industries/`, `/certifications/`, `/dealers/`, `/contact/`, `/privacy-policy/`, `/terms/`, `/sitemap.xml`, `/robots.txt`, and `/404.html`.
- **Form Architecture:** Build a real Node/Express or serverless-compatible enquiry endpoint (`server/`) with server-side validation, rate limiting, honeypot spam protection, and SMTP configuration via `.env`, PLUS progressive client-side feedback that clearly reflects configured vs. unconfigured mail transport (never faking email delivery if SMTP is unconfigured).

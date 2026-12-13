# Drona Adhesives Private Limited / COLMET — Enterprise Website Redesign

Built by **GXA Technologies** using Astro 5, TypeScript, local self-hosted fonts & `.webp` assets, and an optional Node.js/Express SMTP enquiry server.

## Key Features
- **Zero External Asset Dependencies:** All fonts (`Inter`, `Barlow Condensed`), logos, favicons, certificates, and all 19 COLMET product images (`.webp`) are hosted locally under `/assets/`.
- **30 Compiled Static Pages:** Homepage, About Us, Searchable/Filterable Products Catalogue, 19 individual static Product Pages (`/products/<slug>/`), Applications, Industries, Quality & Certifications, Dealer & Distributor Enquiry, Contact (with consent-loaded map), Privacy Policy, Terms, Custom 404, and complete XML Sitemap.
- **Honest Specification & Enquiry Handling:** No fabricated TDS numbers, no fake certifications, and no simulated form delivery when SMTP is unconfigured.

## Local Development & Build Commands
```bash
npm install        # Install dependencies
npm run dev        # Start Astro dev server
npm test           # Run backend validation unit tests
npm run build      # Compile static production build into dist/
npm run server     # Serve compiled dist/ + /api/* backend on http://localhost:3000
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Apache, Nginx, shared hosting, and VPS deployment instructions, and [CONTENT_APPROVAL.md](./CONTENT_APPROVAL.md) for client sign-off items.

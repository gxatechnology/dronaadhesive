# Content Verification Report — Drona Adhesives / COLMET

## 1. Verified Facts (Confirmed from Live Website & Official Certificate Images)
- **Legal Name:** Drona Adhesives Private Limited (`CIN: U24100DL2010PTC208183`, incorporated 13 September 2010).
- **Brand:** `COLMET` (Registered Trademark No. `2021980`, Class 1, proprietor Vinod Lata trading as Drona Adhesives Pvt. Ltd.).
- **ISO 9001:2015 Certification:** Certificate No. `KDACQ202511060` issued by KVQA Certification Services Pvt. Ltd. on 17 November 2025, valid until 16 November 2028, scope: *"Manufacture and Supply of Tiles Adhesives and Build Care Solution"*.
- **Phone Numbers:** `+91 9818437138`, `+91 9818347236` (verified in footer and `contact.html`).
- **Email:** `dronaadhesive011@gmail.com` (verified in footer and `contact.html`).
- **Manufacturing Presence:** Mundka, New Delhi, India (supplying across India).
- **Product Range:** 19 distinct COLMET products across Tile Adhesives (Types 1–4), Marble/Exterior Adhesives, Grouts & Epoxy (Type-5 Epoxy Grout Kit, Epoxy XDRB Stain Proof Grout, Grout Admix, One Pack Water Resistant Tile Grout), and Construction Chemicals (AAC Blocks Laying Adhesive XD-400BL, Floor Hardener Non Metallic FH-R375, Back Tile Primer XD-P15, Damp Proof Protect XDP-301, Cem Bond AW+111 1kg/5kg, SBR Latex WP-111 250gm/5kg).

## 2. Conflicts, Gaps & Unverified Claims Requiring Client Approval
1. **Address Discrepancy:**
   - Footer, Contact page, and ISO 9001:2015 certificate state: `Plot No. 648/1, Kh. No. 648/1, Gali No. 1, Saini Vihar, Mundka, South West Delhi - 110041, India`.
   - `index.html` JSON-LD, Certificate of Incorporation (2010), and Trademark Certificate (2010/2012) state: `New Plot at Khasra No. 648/2, Pole No. 17, Gali No. 1, Vill. Mundka, New Delhi - 110041, India`.
   - **Action in Redesign:** Present Plot No. 648/1 (operational/ISO address) as primary facility/office address and note Khasra No. 648/2 as registered/historical document address where relevant, flagging reconciliation in `CONTENT_APPROVAL.md`.
2. **Homepage vs. Contact Page Contradiction:**
   - `index.html` body says *"Phone and email details coming soon"* while its own footer displays `+91 9818437138, 9818347236` and `dronaadhesive011@gmail.com`.
   - **Action in Redesign:** Surface the verified phone numbers and email consistently across homepage, header/footer, and contact page.
3. **CPWD / PWD / NDMC Approval Claim:**
   - Claimed in text on `certifications.html` and `about.html`, but no approval certificate/letter image is published on the website.
   - **Action in Redesign:** Label clearly as *"Client-stated approval — documentary approval copy queued for verification"* in `CONTENT_APPROVAL.md` and present accurately without fabricating certificate numbers or logos.
4. **BIS IS 15477:2019 Claim:**
   - Stated as manufacturing compliance (*"manufactured in accordance with BIS – IS 15477:2019"*). No BIS license/ISI mark number or third-party lab report is published.
   - **Action in Redesign:** Retain exact phrasing (*"Formulated / manufactured in accordance with..."*) rather than falsely displaying an ISI mark or license number, and queue formal BIS test certificates for client upload.
5. **Missing Technical Data Sheets (TDS) & Numerical Test Values:**
   - All 19 source product detail pages lack open time, pot life, tensile adhesion (MPa), coverage (kg/m²), water ratio, and shelf life values.
   - **Action in Redesign:** Display verified attributes only (product code, packaging, shade/variant, application, verified features) and provide a prominent **"Request Technical Data Sheet (TDS)"** CTA instead of inventing any test numbers.
6. **Legal Pages & Form Destination:**
   - Privacy Policy, Terms/Disclaimer, and live enquiry email routing (`dronaadhesive011@gmail.com` / SMTP credentials) must be approved by the client before production launch.

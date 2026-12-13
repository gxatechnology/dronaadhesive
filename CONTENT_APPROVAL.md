# Client Content Approval Checklist — Drona Adhesives / COLMET

**Project:** Drona Adhesives Private Limited / COLMET Website Redesign  
**Prepared by:** GXA Technologies  
**Status:** Queued for Client Sign-Off Prior to Public DNS Cutover  

---

Please review and confirm each item below before deploying the website to production at `https://www.dronaadhesive.com/`.

## 1. Corporate & Legal Identity
- [ ] **Address Reconciliation:** Confirm whether **`Plot No. 648/1, Kh. No. 648/1, Gali No. 1, Saini Vihar, Mundka, South West Delhi - 110041`** (used on footer, contact page, and ISO certificate) should remain the sole primary display address or continue noting **`New Plot at Khasra No. 648/2, Pole No. 17, Gali No. 1, Vill. Mundka, New Delhi - 110041`** (from 2010 Incorporation & Trademark certificates).
- [ ] **Contact Numbers & WhatsApp:** Confirm `+91 9818437138` (primary call & WhatsApp) and `+91 9818347236` (secondary) and email `dronaadhesive011@gmail.com` are active for all sales and dealer leads.

## 2. Brand Assets & Visual Rights
- [ ] **Logo & Packaging Rights:** Confirm authorization for web display of `drona-colmet-logo.webp`, all 19 COLMET product pack shots, and the three scanned certificates (`ISO 9001:2015`, `Certificate of Incorporation`, `Trade Mark Registration No. 2021980`).
- [ ] **Excluded Legacy Banners:** Note that legacy `Slider.png` and `Slider-4.png` were excluded due to garbled text (`"NOINEW CONSTRUCTION"`) and placeholder contact numbers (`+91 12345 67890`). Provide high-resolution factory/site photography if desired for future hero or About updates.

## 3. Standards, Approvals & Product Specifications
- [ ] **Technical Data Sheets (TDS):** Provide official numerical specifications (open time, pot life, tensile adhesion, coverage, mixing ratio, shelf life) and PDF TDS sheets for all 19 SKUs. Currently, product pages accurately display verified attributes and prompt visitors to request the TDS instead of publishing unverified numbers.
- [ ] **Tile Adhesive Types 1–4 Differentiators:** Provide grade-specific bullet features and IS 15477:2019 classification details (e.g., C1/C2/T/E/S1) to replace the shared Type 1–4 overview bullets carried over from the previous website.
- [ ] **BIS IS 15477:2019 & CM/L License Verification:** Packaging artwork displays `IS 15477:2019` and `CM/L 8530188420` / `8530188420`. Confirm active BIS license status and supply formal test reports/certificates if public display is desired.
- [ ] **CPWD / PWD / NDMC Approval Claim:** Currently marked on `/certifications/` as *"Supporting Document Available on Request"*. Supply scanned approval letters if you wish to display them publicly.

## 4. Enquiry Destination & Legal Policies
- [ ] **SMTP / Mail Routing Configuration:** Provide production SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) and confirm `ENQUIRY_RECIPIENT_EMAIL=dronaadhesive011@gmail.com` in `.env` on the Node/VPS host (or configure an alternative serverless webhook if deploying purely to static shared hosting).
- [ ] **Privacy Policy (`/privacy-policy/`) & Terms (`/terms/`):** Review and legally approve the proposed draft policies before launch.
- [ ] **Final Production Sign-Off:** Authorize DNS / hosting deployment of `FINAL_BUILD/GXA_Drona_Colmet_Production.zip`.

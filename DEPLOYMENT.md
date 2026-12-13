# Deployment Guide — Drona Adhesives / COLMET Website

**Project:** Drona Adhesives Private Limited / COLMET  
**Architecture:** Astro 5 Static Frontend (`dist/`) + Optional Node/Express SMTP Backend (`server/`)  

This deliverable is engineered for maximum portability. You can deploy it either as a **100% static website** (Apache, Nginx, shared cPanel hosting, Cloudflare Pages, Netlify) OR as a **full-stack Node.js application** (VPS / Node hosting) with integrated SMTP enquiry delivery.

---

## Option A — Static Hosting (Apache, Nginx, Shared cPanel Hosting)

All HTML, CSS, JavaScript, local `.woff2` fonts, favicons, logos, and `.webp` images are compiled into `dist/` (inside `GXA_Drona_Colmet_Production.zip` under `dist/`).

1. Upload the contents of `dist/` to your web root (e.g., `/var/www/dronaadhesive.com/html/` or `public_html/`).
2. **Apache (`.htaccess`):** Ensure `ErrorDocument 404 /404.html` and directory index (`DirectoryIndex index.html`) are enabled:
   ```apache
   DirectoryIndex index.html
   ErrorDocument 404 /404.html

   <IfModule mod_expires.c>
     ExpiresActive On
     ExpiresByType image/webp "access plus 1 year"
     ExpiresByType font/woff2 "access plus 1 year"
     ExpiresByType text/css "access plus 1 month"
     ExpiresByType application/javascript "access plus 1 month"
   </IfModule>
   ```
3. **Nginx:**
   ```nginx
   server {
       listen 80;
       server_name www.dronaadhesive.com dronaadhesive.com;
       root /var/www/dronaadhesive.com/dist;
       index index.html;

       location / {
           try_files $uri $uri/ $uri.html =404;
       }

       error_page 404 /404.html;

       location /assets/ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }
   }
   ```
4. **Form Behavior on Static-Only Hosting:** When `/api/enquiry` is absent on static hosting, the enquiry forms validate inputs client-side and transparently offer one-click **Send via WhatsApp** and **Open in Email App (`mailto:`)** fallback buttons without faking automated delivery.

---

## Option B — Full-Stack VPS / Node.js Hosting (Automated Email Delivery)

Requires **Node.js 20+** and an active SMTP account.

1. Extract `GXA_Drona_Colmet_Production.zip` on your server.
2. Install production dependencies:
   ```bash
   npm ci --omit=dev
   ```
3. Copy `.env.example` to `.env` and configure your SMTP credentials:
   ```env
   PORT=3000
   ENQUIRY_RECIPIENT_EMAIL=dronaadhesive011@gmail.com
   SMTP_HOST=smtp.example.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-smtp-user
   SMTP_PASS=your-smtp-password
   SMTP_FROM="COLMET Website Enquiries <no-reply@dronaadhesive.com>"
   RATE_LIMIT_MAX=10
   ```
4. Start the server (recommended with `pm2` or `systemd`):
   ```bash
   node server/index.js
   ```
5. Verify health endpoint:
   ```bash
   curl http://localhost:3000/api/health
   # Expected when configured: {"ok":true,"smtpConfigured":true}
   ```
6. Put **Nginx** or **Caddy** in front with TLS/HTTPS (`certbot`) proxying to `http://127.0.0.1:3000`.

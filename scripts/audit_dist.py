import re
from pathlib import Path

DIST = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES\dist")

prohibited_patterns = [
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "code.jquery.com",
    "cdnjs.cloudflare.com",
    "cdn.jsdelivr.net",
    "unpkg.com",
    "cloudinary.com",
    "imagekit.io",
    "unsplash.com",
    "pexels.com",
    "dronaadhesive.com/images",
]

html_files = list(DIST.rglob("*.html"))
css_files = list(DIST.rglob("*.css"))
js_files = list(DIST.rglob("*.js"))

print(f"Compiled HTML files: {len(html_files)}")
print(f"Compiled CSS files: {len(css_files)} ({sum(f.stat().st_size for f in css_files)} bytes)")
print(f"Compiled JS files: {len(js_files)} ({sum(f.stat().st_size for f in js_files)} bytes)")

violations = []
for f in html_files + css_files + js_files:
    text = f.read_text(encoding="utf-8", errors="ignore")
    for pat in prohibited_patterns:
        if pat in text:
            violations.append((str(f.relative_to(DIST)), pat))

print(f"Prohibited external asset violations: {len(violations)}")
if violations:
    for v in violations:
        print("  VIOLATION:", v)

missing_imgs = []
missing_meta = []
for hf in html_files:
    text = hf.read_text(encoding="utf-8")
    rel = str(hf.relative_to(DIST))
    if "<title>" not in text or 'name="description"' not in text or 'rel="canonical"' not in text:
        missing_meta.append(rel)
    if text.count("<h1") != 1:
        missing_meta.append(f"{rel} (h1 count={text.count('<h1')})")
    for src in re.findall(r'<img[^>]+src="([^"]+)"', text):
        if src.startswith("/"):
            target = DIST / src.lstrip("/")
            if not target.exists():
                missing_imgs.append((rel, src))

print(f"Missing local image files: {len(missing_imgs)}")
print(f"SEO/Heading issues: {len(missing_meta)}")
if missing_imgs:
    print("  Missing imgs:", missing_imgs)
if missing_meta:
    print("  Meta issues:", missing_meta)

home_html = (DIST / "index.html").stat().st_size
prod_html = (DIST / "products" / "index.html").stat().st_size
print(f"Homepage HTML size: {home_html} bytes")
print(f"Catalogue HTML size: {prod_html} bytes")

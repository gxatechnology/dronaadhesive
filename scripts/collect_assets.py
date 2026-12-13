import json
import os
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES")
PUBLIC_ASSETS = ROOT / "public" / "assets"
RAW_BANNERS = ROOT / "research" / "raw-banners"

DIRS = [
    PUBLIC_ASSETS / "images" / "hero",
    PUBLIC_ASSETS / "images" / "products",
    PUBLIC_ASSETS / "images" / "categories",
    PUBLIC_ASSETS / "images" / "applications",
    PUBLIC_ASSETS / "images" / "about",
    PUBLIC_ASSETS / "images" / "manufacturing",
    PUBLIC_ASSETS / "images" / "certifications",
    PUBLIC_ASSETS / "logos",
    PUBLIC_ASSETS / "icons",
    PUBLIC_ASSETS / "fonts",
    PUBLIC_ASSETS / "favicons",
    PUBLIC_ASSETS / "documents",
    PUBLIC_ASSETS / "videos",
    RAW_BANNERS,
]

for d in DIRS:
    d.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; GXAAssetCollector/1.0)"}

def download_file(url: str, dest: Path) -> Path:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    dest.write_bytes(data)
    return dest

manifest = {
    "logos": [],
    "favicons": [],
    "products": [],
    "certifications": [],
    "raw_banners_inspected": [],
}

# 1. Logo
logo_src = "https://www.dronaadhesive.com/images/logo/drona-colmet-logo.png"
logo_png = PUBLIC_ASSETS / "logos" / "drona-colmet-logo.png"
logo_webp = PUBLIC_ASSETS / "logos" / "drona-colmet-logo.webp"
download_file(logo_src, logo_png)
with Image.open(logo_png) as im:
    w, h = im.size
    im.save(logo_webp, "WEBP", quality=92, method=6)
    manifest["logos"].append({"file": "/assets/logos/drona-colmet-logo.webp", "original": "/assets/logos/drona-colmet-logo.png", "width": w, "height": h, "source": logo_src})

# 2. Favicon
fav_src = "https://www.dronaadhesive.com/images/logo/favicon.png"
fav_png = PUBLIC_ASSETS / "favicons" / "favicon.png"
download_file(fav_src, fav_png)
with Image.open(fav_png) as im:
    im_rgba = im.convert("RGBA")
    im_rgba.resize((16, 16), Image.Resampling.LANCZOS).save(PUBLIC_ASSETS / "favicons" / "favicon-16x16.png")
    im_rgba.resize((32, 32), Image.Resampling.LANCZOS).save(PUBLIC_ASSETS / "favicons" / "favicon-32x32.png")
    im_rgba.resize((180, 180), Image.Resampling.LANCZOS).save(PUBLIC_ASSETS / "favicons" / "apple-touch-icon.png")
    im_rgba.save(ROOT / "public" / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    manifest["favicons"].append({"file": "/favicon.ico", "png": "/assets/favicons/favicon.png", "source": fav_src, "width": im.width, "height": im.height})

# 3. Product images from research/products.json
products_data = json.loads((ROOT / "research" / "products.json").read_text(encoding="utf-8"))
tmp_dir = ROOT / "research" / "raw-products"
tmp_dir.mkdir(parents=True, exist_ok=True)

for prod in products_data["products"]:
    slug = prod["slug"]
    url = prod["sourceImageUrl"]
    ext = Path(url).suffix.lower()
    raw_file = tmp_dir / f"{slug}{ext}"
    download_file(url, raw_file)

    out_webp = PUBLIC_ASSETS / "images" / "products" / f"{slug}.webp"
    out_sm_webp = PUBLIC_ASSETS / "images" / "products" / f"{slug}-sm.webp"
    with Image.open(raw_file) as im:
        im_conv = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
        orig_w, orig_h = im_conv.size
        im_conv.save(out_webp, "WEBP", quality=90, method=6)
        if orig_w > 480:
            new_h = round(orig_h * (480 / orig_w))
            im_sm = im_conv.resize((480, new_h), Image.Resampling.LANCZOS)
        else:
            im_sm = im_conv
        im_sm.save(out_sm_webp, "WEBP", quality=86, method=6)
        manifest["products"].append({
            "slug": slug,
            "name": prod["name"],
            "file": f"/assets/images/products/{slug}.webp",
            "smallVariant": f"/assets/images/products/{slug}-sm.webp",
            "width": orig_w,
            "height": orig_h,
            "smallWidth": im_sm.width,
            "smallHeight": im_sm.height,
            "source": url,
        })

# 4. Certifications
certs = [
    ("iso-9001-2015-certificate", "https://www.dronaadhesive.com/images/certifications/certifications-iso.webp", "ISO 9001:2015 Certificate (KVQA)"),
    ("certificate-of-incorporation", "https://www.dronaadhesive.com/images/certifications/certifications-2.webp", "Certificate of Incorporation (Drona Adhesives Pvt. Ltd.)"),
    ("colmet-trademark-certificate", "https://www.dronaadhesive.com/images/certifications/certifications-3.webp", "COLMET Trade Mark Registration Certificate"),
]
for slug, url, label in certs:
    raw_file = PUBLIC_ASSETS / "images" / "certifications" / f"{slug}.webp"
    download_file(url, raw_file)
    with Image.open(raw_file) as im:
        manifest["certifications"].append({
            "name": label,
            "file": f"/assets/images/certifications/{slug}.webp",
            "width": im.width,
            "height": im.height,
            "source": url,
        })

# 5. Banners to staging folder for visual inspection
banners = [
    "Slider.png", "Slider-1.png", "Slider-2.png",
    "Slider-3.png", "Slider-4.png", "Slider-5.png", "Slider-6.png"
]
for b in banners:
    url = f"https://www.dronaadhesive.com/images/banners/{b}"
    dest = RAW_BANNERS / b
    download_file(url, dest)
    with Image.open(dest) as im:
        manifest["raw_banners_inspected"].append({
            "name": b,
            "stagingPath": str(dest),
            "width": im.width,
            "height": im.height,
            "source": url,
        })

(ROOT / "research" / "downloaded-summary.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
print(f"Downloaded: {len(manifest['logos'])} logos, {len(manifest['favicons'])} favicons, {len(manifest['products'])} products, {len(manifest['certifications'])} certs, {len(manifest['raw_banners_inspected'])} banners")

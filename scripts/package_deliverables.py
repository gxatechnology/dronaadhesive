import json
import shutil
import zipfile
from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES")
PUBLIC_ASSETS = ROOT / "public" / "assets"
FINAL_BUILD = ROOT / "FINAL_BUILD"
FINAL_SCREENSHOTS = FINAL_BUILD / "screenshots"

FINAL_BUILD.mkdir(parents=True, exist_ok=True)
FINAL_SCREENSHOTS.mkdir(parents=True, exist_ok=True)

# 1. Generate PRODUCT_INVENTORY.json
raw_products = json.loads((ROOT / "research" / "products.json").read_text(encoding="utf-8"))
inventory_items = []
for p in raw_products["products"]:
    slug = p["slug"]
    local_img = f"/assets/images/products/{slug}.webp"
    local_sm = f"/assets/images/products/{slug}-sm.webp"
    img_path = ROOT / "public" / local_img.lstrip("/")
    assert img_path.exists(), f"Missing local product image: {img_path}"
    with Image.open(img_path) as im:
        w, h = im.size
    inventory_items.append({
        "id": p["id"],
        "slug": slug,
        "name": p["name"],
        "productCode": p.get("productCode"),
        "brand": p["brand"],
        "category": p["category"],
        "categoryLabel": p["categoryLabel"],
        "variant": p["variant"],
        "packaging": p["packaging"],
        "description": p["description"],
        "application": p["applicationDetail"],
        "localUrl": f"/products/{slug}/",
        "localImage": local_img,
        "localImageSmall": local_sm,
        "imageDimensions": {"width": w, "height": h},
        "tdsStatus": p["technicalSpecsStatus"],
        "sourceDetailUrl": p["sourceDetailUrl"],
    })

(ROOT / "PRODUCT_INVENTORY.json").write_text(
    json.dumps({"totalProducts": len(inventory_items), "products": inventory_items}, indent=2),
    encoding="utf-8",
)

# 2. Generate ASSET_MANIFEST.json
assets = []
for f in sorted((ROOT / "public").rglob("*")):
    if f.is_file():
        rel = "/" + f.relative_to(ROOT / "public").as_posix()
        entry = {"path": rel, "bytes": f.stat().st_size}
        if f.suffix.lower() in {".png", ".webp", ".jpg", ".jpeg"}:
            with Image.open(f) as im:
                entry["width"] = im.width
                entry["height"] = im.height
        assets.append(entry)

(ROOT / "ASSET_MANIFEST.json").write_text(
    json.dumps(
        {
            "totalLocalPublicFiles": len(assets),
            "totalBytes": sum(a["bytes"] for a in assets),
            "externalAssetDependencies": 0,
            "assets": assets,
        },
        indent=2,
    ),
    encoding="utf-8",
)

# 3. Copy QA report and screenshots into FINAL_BUILD
shutil.copy2(ROOT / "FINAL_QA_REPORT.md", FINAL_BUILD / "FINAL_QA_REPORT.md")
for shot in sorted((ROOT / "reports" / "screenshots").glob("*.png")):
    shutil.copy2(shot, FINAL_SCREENSHOTS / shot.name)

# 4. Build GXA_Drona_Colmet_Source.zip
source_zip_path = FINAL_BUILD / "GXA_Drona_Colmet_Source.zip"
EXCLUDE_DIRS = {"node_modules", "dist", ".astro", "FINAL_BUILD", ".git", "raw-banners", "raw-products"}

with zipfile.ZipFile(source_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for item in sorted(ROOT.rglob("*")):
        if not item.is_file():
            continue
        rel_parts = set(item.relative_to(ROOT).parts)
        if rel_parts & EXCLUDE_DIRS:
            continue
        if item.name == ".env":
            continue
        zf.write(item, item.relative_to(ROOT).as_posix())

# 5. Build GXA_Drona_Colmet_Production.zip
prod_zip_path = FINAL_BUILD / "GXA_Drona_Colmet_Production.zip"
PROD_INCLUDE_FILES = [
    "package.json",
    "package-lock.json",
    ".env.example",
    "DEPLOYMENT.md",
    "README.md",
    "CONTENT_APPROVAL.md",
    "FINAL_QA_REPORT.md",
]
PROD_INCLUDE_DIRS = ["dist", "server"]

with zipfile.ZipFile(prod_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for fname in PROD_INCLUDE_FILES:
        fp = ROOT / fname
        if fp.exists():
            zf.write(fp, fname)
    for dname in PROD_INCLUDE_DIRS:
        for item in sorted((ROOT / dname).rglob("*")):
            if item.is_file():
                zf.write(item, item.relative_to(ROOT).as_posix())

# 6. Verify ZIP integrity and zero forbidden entries
for zpath in (source_zip_path, prod_zip_path):
    with zipfile.ZipFile(zpath, "r") as zf:
        bad = zf.testzip()
        assert bad is None, f"Corrupt entry in {zpath.name}: {bad}"
        names = zf.namelist()
        assert not any("node_modules/" in n for n in names), f"node_modules leaked into {zpath.name}"
        assert not any(n.endswith("/.env") or n == ".env" for n in names), f".env leaked into {zpath.name}"
        print(f"Verified {zpath.name}: {len(names)} files, {zpath.stat().st_size} bytes")

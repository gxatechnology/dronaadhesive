from pathlib import Path
from PIL import Image

PROD_DIR = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES\public\assets\images\products")
count = 0
for p in PROD_DIR.glob("*.webp"):
    if p.name.endswith("-sm.webp"):
        continue
    with Image.open(p) as im:
        if im.width > 960:
            new_h = round(im.height * (960 / im.width))
            resized = im.resize((960, new_h), Image.Resampling.LANCZOS)
            resized.save(p, "WEBP", quality=88, method=6)
            count += 1
print(f"Optimized {count} main product images to 960px max width.")

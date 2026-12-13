import io
import json
import math
import struct
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES")
PROD_IMG_DIR = ROOT / "public" / "assets" / "images" / "products"
LOGO_PATH = ROOT / "public" / "assets" / "logos" / "drona-colmet-logo.png"
TEX_DIR = ROOT / "public" / "assets" / "textures"
MODEL_DIR = ROOT / "public" / "assets" / "models"

TEX_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)


def normalize(v):
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    if l < 1e-8:
        return (0.0, 1.0, 0.0)
    return (v[0] / l, v[1] / l, v[2] / l)


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def compute_normals(positions, indices):
    normals = [[0.0, 0.0, 0.0] for _ in range(len(positions))]
    for i in range(0, len(indices), 3):
        i0, i1, i2 = indices[i], indices[i + 1], indices[i + 2]
        p0, p1, p2 = positions[i0], positions[i1], positions[i2]
        fn = cross(sub(p1, p0), sub(p2, p0))
        for idx in (i0, i1, i2):
            normals[idx][0] += fn[0]
            normals[idx][1] += fn[1]
            normals[idx][2] += fn[2]
    return [normalize(tuple(n)) for n in normals]


def generate_woven_normal_map(out_path: Path, size: int = 256):
    """Generate a subtle tileable woven polypropylene + micro-crease normal map."""
    im = Image.new("RGB", (size, size), (128, 128, 255))
    px = im.load()
    for y in range(size):
        for x in range(size):
            # Subtle orthogonal weave ridges
            wx = math.sin((x / size) * math.pi * 48.0) * 0.65
            wy = math.sin((y / size) * math.pi * 48.0) * 0.65
            # Alternate warp/weft weighting
            checker = ((x // 5) + (y // 5)) % 2
            dx = wx * (1.0 if checker == 0 else 0.45)
            dy = wy * (1.0 if checker == 1 else 0.45)
            nx = max(0, min(255, int(128 + dx * 22)))
            ny = max(0, min(255, int(128 + dy * 22)))
            px[x, y] = (nx, ny, 250)
    im.save(out_path, "PNG", optimize=True)


def generate_studio_floor_texture(out_path: Path, size: int = 512):
    """Generate subtle dark architectural grid texture for 3D plinth/floor."""
    im = Image.new("RGB", (size, size), (15, 23, 46))
    draw = ImageDraw.Draw(im)
    step = size // 8
    for i in range(0, size, step):
        draw.line([(i, 0), (i, size)], fill=(28, 42, 78), width=1)
        draw.line([(0, i), (size, i)], fill=(28, 42, 78), width=1)
    draw.line([(0, 0), (size, 0)], fill=(45, 68, 122), width=2)
    draw.line([(0, 0), (0, size)], fill=(45, 68, 122), width=2)
    im.save(out_path, "PNG", optimize=True)


def load_font(size: int, bold: bool = False):
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def extract_bag_front_texture(slug: str, out_jpg: Path):
    """Crop the front bag artwork inside its silhouette cleanly and composite over soft off-white."""
    src = PROD_IMG_DIR / f"{slug}.webp"
    im = Image.open(src).convert("RGBA")
    # Opaque silhouette bounds measured: (264, 103, 697, 855). Crop slightly inset horizontally to avoid curved side silhouette dark fringe, keep top/bottom crimp
    crop_box = (274, 106, 687, 852)
    cropped = im.crop(crop_box)
    bg = Image.new("RGBA", cropped.size, (244, 246, 250, 255))
    bg.alpha_composite(cropped)
    final_im = bg.convert("RGB").resize((512, 896), Image.Resampling.LANCZOS)
    final_im.save(out_jpg, "JPEG", quality=90, optimize=True)
    return out_jpg.read_bytes()


def create_bag_back_texture(title: str, weight: str, accent_rgb: tuple, out_jpg: Path):
    """Create authentic matching COLMET back/gusset texture with verified corporate info only."""
    w, h = 512, 896
    im = Image.new("RGB", (w, h), (240, 243, 248))
    draw = ImageDraw.Draw(im)

    # Subtle top & bottom accent bands matching bag packaging
    draw.rectangle([(0, 0), (w, 34)], fill=(224, 229, 238))
    draw.rectangle([(0, h - 135), (w, h)], fill=accent_rgb)
    draw.rectangle([(0, 250), (w, 310)], fill=(20, 24, 34))

    # Place official COLMET logo cleanly centered on back
    if LOGO_PATH.exists():
        logo = Image.open(LOGO_PATH).convert("RGBA")
        lw = 260
        lh = round(logo.height * (lw / logo.width))
        logo_res = logo.resize((lw, lh), Image.Resampling.LANCZOS)
        im.paste(logo_res, ((w - lw) // 2, 110), logo_res)

    f_title = load_font(26, bold=True)
    f_sub = load_font(19, bold=True)
    f_body = load_font(17, bold=False)
    f_wt = load_font(34, bold=True)

    # White text in dark mid band
    tw = draw.textlength(title.upper(), font=f_title)
    draw.text(((w - tw) / 2, 265), title.upper(), fill=(255, 255, 255), font=f_title)

    lines = [
        "POLYMER MODIFIED CONSTRUCTION FORMULATION",
        "Manufactured under ISO 9001:2015 QMS",
        "Certificate No. KDACQ202511060",
        "",
        "MFG. & PKD. BY:",
        "DRONA ADHESIVES PRIVATE LIMITED",
        "Plot No. 648/1, Gali No. 1, Saini Vihar,",
        "Mundka, New Delhi - 110041, India",
        "Tel: +91 9818437138 | dronaadhesive011@gmail.com",
        "www.dronaadhesive.com",
    ]
    y_pos = 365
    for idx, line in enumerate(lines):
        if not line:
            y_pos += 14
            continue
        font_use = f_sub if idx in (0, 5) else f_body
        color = (22, 38, 95) if idx == 5 else (45, 55, 72)
        lw_txt = draw.textlength(line, font=font_use)
        draw.text(((w - lw_txt) / 2, y_pos), line, fill=color, font=font_use)
        y_pos += 30

    wt_txt = f"Net Wt. {weight}"
    wtw = draw.textlength(wt_txt, font=f_wt)
    draw.text(((w - wtw) / 2, h - 92), wt_txt, fill=(255, 255, 255), font=f_wt)

    im.save(out_jpg, "JPEG", quality=88, optimize=True)
    return out_jpg.read_bytes()


def extract_bucket_wrap_texture(slug: str, accent_rgb: tuple, out_jpg: Path):
    """Create a seamless 360-degree cylindrical wrap texture from the authorized COLMET bucket label."""
    src = PROD_IMG_DIR / f"{slug}.webp"
    im = Image.open(src).convert("RGBA")
    # Crop tightly inside the bucket label curve so no white studio background leaks on left/right edges
    label_crop = im.crop((260, 394, 710, 742))
    bg = Image.new("RGBA", label_crop.size, (248, 249, 252, 255))
    bg.alpha_composite(label_crop)
    front_rgb = bg.convert("RGB").resize((520, 412), Image.Resampling.LANCZOS)

    # Full 1024x440 wrap: white HDPE top/bottom collar bands, matching rear band color
    atlas = Image.new("RGB", (1024, 440), (247, 249, 252))
    d = ImageDraw.Draw(atlas)
    d.rectangle([(0, 14), (1024, 426)], fill=accent_rgb)
    atlas.paste(front_rgb, ((1024 - 520) // 2, 14))
    atlas.save(out_jpg, "JPEG", quality=90, optimize=True)
    return out_jpg.read_bytes()


def build_bag_primitives():
    """
    Build sculpted 3D pillow-bag primitives:
    - Front face (smoothly curved pillow front with realistic top/bottom heat-seal crimp & gravity bulge)
    - Back & side gusset shell (matches seamlessly along lateral edges)
    Bag dimensions: ~0.78 wide x 1.34 tall x 0.24 max depth (realistic 20kg proportions)
    """
    nx = 28
    ny = 36
    half_h = 0.67
    base_half_w = 0.39

    def surface_point(u_side: float, v: float, is_front: bool):
        # u_side in [-1, 1], v in [0, 1] (0=bottom, 1=top)
        y = -half_h + v * (2.0 * half_h)

        # Realistic top & bottom heat-sealed crimp flaring subtly at corners
        end_dist = min(v, 1.0 - v)
        crimp_flare = 1.0 + 0.045 * math.exp(-end_dist * 24.0)
        waist_taper = 1.0 - 0.025 * math.sin(v * math.pi)
        w = base_half_w * crimp_flare * waist_taper
        x = u_side * w

        # Smooth pillow profile along Y: thin crimp at top/bottom, fuller gravity belly at v ~ 0.32
        pinch = math.sin(v * math.pi) ** 0.55
        gravity = 1.0 + 0.22 * math.exp(-((v - 0.30) ** 2) / 0.07)
        max_z = 0.125 * pinch * gravity

        # Rounded super-ellipse cross section along X
        ax = min(1.0, abs(u_side))
        dome = max(0.0, 1.0 - (ax ** 2.4)) ** 0.58

        # Subtle heat-seal ridges near top/bottom hems
        crimp_ripple = 0.0
        if v > 0.93 or v < 0.05:
            crimp_ripple = 0.005 * math.sin(u_side * math.pi * 16.0)

        # Subtle pillow fabric wrinkle across middle
        wrinkle = 0.0035 * math.sin(v * math.pi * 6.0) * (1.0 - ax * 0.7)

        z_mag = max(0.006, max_z * dome + wrinkle) + crimp_ripple
        z = z_mag if is_front else -z_mag
        return (x, y, z)

    def build_half(is_front: bool):
        positions = []
        uvs = []
        indices = []
        for iy in range(ny + 1):
            v = iy / ny
            for ix in range(nx + 1):
                u = ix / nx
                u_side = (u * 2.0 - 1.0) if is_front else (1.0 - u * 2.0)
                positions.append(surface_point(u_side, v, is_front))
                # glTF UV origin: (0,0) top-left when flipY=false -> v_tex = 1 - v
                uvs.append((u, 1.0 - v))

        for iy in range(ny):
            for ix in range(nx):
                a = iy * (nx + 1) + ix
                b = a + 1
                c = a + (nx + 1)
                d = c + 1
                indices.extend([a, b, d, a, d, c])

        normals = compute_normals(positions, indices)
        return positions, normals, uvs, indices

    front_mesh = build_half(True)
    back_mesh = build_half(False)
    return front_mesh, back_mesh


def build_bucket_primitives():
    """
    Build realistic sculpted industrial 5kg/1kg HDPE pail primitives:
    - Body (tapered cylinder with 360° label wrap UV)
    - Lid & collar rim (molded white HDPE)
    - Steel bail wire handle
    """
    segs = 48
    h_body = 0.78
    y0 = -0.44
    y1 = y0 + h_body
    r_bot = 0.36
    r_top = 0.42

    # 1. Bucket Body
    b_pos, b_uv, b_idx = [], [], []
    rings = 10
    for ir in range(rings + 1):
        t = ir / rings
        y = y0 + t * h_body
        r = r_bot + (r_top - r_bot) * t
        # Subtle reinforcement rib near top
        if t > 0.88:
            r += 0.012 * math.sin((t - 0.88) / 0.12 * math.pi)
        for iseg in range(segs + 1):
            u = iseg / segs
            # Angle pi/2 at u=0.5 (+Z), decreasing ang with u so front text reads left-to-right
            ang = (0.75 - u) * 2.0 * math.pi
            x = r * math.cos(ang)
            z = r * math.sin(ang)
            b_pos.append((x, y, z))
            b_uv.append((u, 1.0 - t))

    for ir in range(rings):
        for iseg in range(segs):
            a = ir * (segs + 1) + iseg
            b = a + 1
            c = a + (segs + 1)
            d = c + 1
            b_idx.extend([a, b, d, a, d, c])
    b_norm = compute_normals(b_pos, b_idx)

    # 2. Lid + Bottom Cap (White Molded HDPE)
    l_pos, l_uv, l_idx = [], [], []
    profile = [
        (r_top + 0.025, y1 - 0.02),
        (r_top + 0.032, y1 + 0.04),
        (r_top + 0.015, y1 + 0.07),
        (r_top - 0.04, y1 + 0.07),
        (r_top - 0.05, y1 + 0.045),
        (0.001, y1 + 0.045),
    ]
    for ip, (r, y) in enumerate(profile):
        for iseg in range(segs + 1):
            ang = (iseg / segs) * 2.0 * math.pi
            l_pos.append((r * math.cos(ang), y, r * math.sin(ang)))
            l_uv.append((iseg / segs, ip / (len(profile) - 1)))
    for ip in range(len(profile) - 1):
        for iseg in range(segs):
            a = ip * (segs + 1) + iseg
            b = a + 1
            c = a + (segs + 1)
            d = c + 1
            l_idx.extend([a, d, b, a, c, d])
    # Bottom disk
    bot_center_idx = len(l_pos)
    l_pos.append((0.0, y0, 0.0))
    l_uv.append((0.5, 0.5))
    bot_ring_start = len(l_pos)
    for iseg in range(segs + 1):
        ang = (iseg / segs) * 2.0 * math.pi
        l_pos.append((r_bot * math.cos(ang), y0, r_bot * math.sin(ang)))
        l_uv.append((0.5 + 0.5 * math.cos(ang), 0.5 + 0.5 * math.sin(ang)))
    for iseg in range(segs):
        l_idx.extend([bot_center_idx, bot_ring_start + iseg + 1, bot_ring_start + iseg])

    l_norm = compute_normals(l_pos, l_idx)

    # 3. Steel Bail Handle resting cleanly angled forward/down
    h_pos, h_uv, h_idx = [], [], []
    arc_steps = 28
    tube_steps = 8
    tube_r = 0.011
    bail_r = r_top + 0.045
    tilt = math.radians(38)
    for ia in range(arc_steps + 1):
        t = ia / arc_steps
        theta = t * math.pi  # 0 to pi across front rim
        cx = bail_r * math.cos(theta)
        cy_local = bail_r * math.sin(theta)
        cy = y1 - 0.02 - cy_local * math.sin(tilt)
        cz = cy_local * math.cos(tilt)
        # Tangent along arc
        tx = -math.sin(theta)
        ty = -math.cos(theta) * math.sin(tilt)
        tz = math.cos(theta) * math.cos(tilt)
        tang = normalize((tx, ty, tz))
        ref = normalize((0.0, 1.0, 0.2))
        n1 = normalize(cross(tang, ref))
        n2 = normalize(cross(tang, n1))
        for it in range(tube_steps + 1):
            phi = (it / tube_steps) * 2.0 * math.pi
            px = cx + tube_r * (math.cos(phi) * n1[0] + math.sin(phi) * n2[0])
            py = cy + tube_r * (math.cos(phi) * n1[1] + math.sin(phi) * n2[1])
            pz = cz + tube_r * (math.cos(phi) * n1[2] + math.sin(phi) * n2[2])
            h_pos.append((px, py, pz))
            h_uv.append((t, it / tube_steps))
    for ia in range(arc_steps):
        for it in range(tube_steps):
            a = ia * (tube_steps + 1) + it
            b = a + 1
            c = a + (tube_steps + 1)
            d = c + 1
            h_idx.extend([a, b, d, a, d, c])
    h_norm = compute_normals(h_pos, h_idx)

    return (b_pos, b_norm, b_uv, b_idx), (l_pos, l_norm, l_uv, l_idx), (h_pos, h_norm, h_uv, h_idx)


def export_glb(
    out_path: Path,
    model_name: str,
    primitives_spec: list,
):
    """
    Assemble a Blender-compatible glTF 2.0 binary (.glb).
    Each entry in primitives_spec:
      {
        "name": str,
        "mesh": (positions, normals, uvs, indices),
        "baseColorBytes": bytes | None,
        "baseColorMime": "image/jpeg" | "image/png",
        "baseColorFactor": [r,g,b,a],
        "normalBytes": bytes | None,
        "metallic": float,
        "roughness": float,
        "doubleSided": bool
      }
    """
    bin_chunks = bytearray()
    buffer_views = []
    accessors = []
    images = []
    textures = []
    materials = []
    meshes = []
    nodes = []

    def append_bytes(raw: bytes, target=None) -> int:
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)
        offset = len(bin_chunks)
        bin_chunks.extend(raw)
        bv = {"buffer": 0, "byteOffset": offset, "byteLength": len(raw)}
        if target is not None:
            bv["target"] = target
        bv_idx = len(buffer_views)
        buffer_views.append(bv)
        return bv_idx

    def add_image_texture(img_bytes: bytes, mime: str) -> int:
        bv_idx = append_bytes(img_bytes)
        img_idx = len(images)
        images.append({"bufferView": bv_idx, "mimeType": mime})
        tex_idx = len(textures)
        textures.append({"source": img_idx, "sampler": 0})
        return tex_idx

    for idx, spec in enumerate(primitives_spec):
        positions, normals, uvs, indices = spec["mesh"]

        pos_bytes = struct.pack(f"<{len(positions) * 3}f", *[c for p in positions for c in p])
        norm_bytes = struct.pack(f"<{len(normals) * 3}f", *[c for n in normals for c in n])
        uv_bytes = struct.pack(f"<{len(uvs) * 2}f", *[c for t in uvs for c in t])
        idx_bytes = struct.pack(f"<{len(indices)}H", *indices)

        bv_pos = append_bytes(pos_bytes, 34962)
        bv_norm = append_bytes(norm_bytes, 34962)
        bv_uv = append_bytes(uv_bytes, 34962)
        bv_idx = append_bytes(idx_bytes, 34963)

        xs = [p[0] for p in positions]
        ys = [p[1] for p in positions]
        zs = [p[2] for p in positions]

        acc_pos = len(accessors)
        accessors.append({
            "bufferView": bv_pos,
            "componentType": 5126,
            "count": len(positions),
            "type": "VEC3",
            "min": [min(xs), min(ys), min(zs)],
            "max": [max(xs), max(ys), max(zs)],
        })
        acc_norm = len(accessors)
        accessors.append({
            "bufferView": bv_norm,
            "componentType": 5126,
            "count": len(normals),
            "type": "VEC3",
        })
        acc_uv = len(accessors)
        accessors.append({
            "bufferView": bv_uv,
            "componentType": 5126,
            "count": len(uvs),
            "type": "VEC2",
        })
        acc_idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5123,
            "count": len(indices),
            "type": "SCALAR",
            "min": [min(indices)],
            "max": [max(indices)],
        })

        pbr = {
            "baseColorFactor": spec.get("baseColorFactor", [1.0, 1.0, 1.0, 1.0]),
            "metallicFactor": spec.get("metallic", 0.04),
            "roughnessFactor": spec.get("roughness", 0.62),
        }
        if spec.get("baseColorBytes"):
            pbr["baseColorTexture"] = {"index": add_image_texture(spec["baseColorBytes"], spec["baseColorMime"])}

        mat = {
            "name": f"{spec['name']}_Material",
            "pbrMetallicRoughness": pbr,
            "doubleSided": spec.get("doubleSided", False),
        }
        if spec.get("normalBytes"):
            mat["normalTexture"] = {
                "index": add_image_texture(spec["normalBytes"], "image/png"),
                "scale": 0.45,
            }

        mat_idx = len(materials)
        materials.append(mat)

        mesh_idx = len(meshes)
        meshes.append({
            "name": spec["name"],
            "primitives": [
                {
                    "attributes": {"POSITION": acc_pos, "NORMAL": acc_norm, "TEXCOORD_0": acc_uv},
                    "indices": acc_idx,
                    "material": mat_idx,
                }
            ],
        })
        nodes.append({"name": spec["name"], "mesh": mesh_idx})

    # Pad final binary buffer to 4 bytes
    while len(bin_chunks) % 4 != 0:
        bin_chunks.append(0)

    root_node_idx = len(nodes)
    nodes.append({
        "name": model_name,
        "children": list(range(root_node_idx)),
    })

    gltf = {
        "asset": {
            "version": "2.0",
            "generator": "GXA Technologies COLMET 3D Pipeline (Blender-Compatible glTF 2.0)",
        },
        "scene": 0,
        "scenes": [{"name": model_name, "nodes": [root_node_idx]}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "textures": textures,
        "images": images,
        "samplers": [
            {
                "magFilter": 9729,
                "minFilter": 9987,
                "wrapS": 10497,
                "wrapT": 10497,
            }
        ],
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}],
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    header = struct.pack("<3I", 0x46546C67, 2, total_len)
    chunk0 = struct.pack("<2I", len(json_bytes), 0x4E4F534A) + json_bytes
    chunk1 = struct.pack("<2I", len(bin_chunks), 0x004E4942) + bytes(bin_chunks)

    out_path.write_bytes(header + chunk0 + chunk1)


def main():
    woven_norm_path = TEX_DIR / "woven-pp-normal.png"
    generate_woven_normal_map(woven_norm_path)
    woven_norm_bytes = woven_norm_path.read_bytes()

    generate_studio_floor_texture(TEX_DIR / "studio-grid-floor.png")

    front_bag, back_bag = build_bag_primitives()
    bag_specs = [
        ("colmet-tile-adhesive-type-1-grey", "Colmet Tile Adhesive Type-1 Grey", "20 kg", (232, 100, 28)),
        ("colmet-tile-adhesive-type-2-grey", "Colmet Tile Adhesive Type-2 Grey", "20 kg", (22, 38, 95)),
        ("colmet-tile-adhesive-type-3-white", "Colmet Tile Adhesive Type-3 White", "20 kg", (217, 130, 24)),
        ("colmet-tile-adhesive-type-4-grey", "Colmet Tile Adhesive Type-4 Grey", "20 kg", (15, 118, 110)),
        ("colmet-aac-blocks-laying-adhesive", "Colmet AAC Blocks Adhesive XD-400BL", "25 kg", (55, 65, 81)),
    ]

    for slug, label, wt, accent in bag_specs:
        front_bytes = extract_bag_front_texture(slug, TEX_DIR / f"{slug}-front.jpg")
        back_bytes = create_bag_back_texture(label, wt, accent, TEX_DIR / f"{slug}-back.jpg")
        out_glb = MODEL_DIR / f"{slug}.glb"
        export_glb(
            out_glb,
            slug,
            [
                {
                    "name": "Bag_Front",
                    "mesh": front_bag,
                    "baseColorBytes": front_bytes,
                    "baseColorMime": "image/jpeg",
                    "normalBytes": woven_norm_bytes,
                    "metallic": 0.04,
                    "roughness": 0.56,
                },
                {
                    "name": "Bag_Back_Gusset",
                    "mesh": back_bag,
                    "baseColorBytes": back_bytes,
                    "baseColorMime": "image/jpeg",
                    "normalBytes": woven_norm_bytes,
                    "metallic": 0.04,
                    "roughness": 0.60,
                },
            ],
        )
        print(f"Generated {out_glb.name}: {out_glb.stat().st_size:,} bytes")

    b_mesh, l_mesh, h_mesh = build_bucket_primitives()
    bucket_specs = [
        ("colmet-type-5-epoxy-grout-kit", (18, 42, 92)),
        ("colmet-damp-proof-protect", (26, 28, 32)),
    ]

    for slug, accent in bucket_specs:
        wrap_bytes = extract_bucket_wrap_texture(slug, accent, TEX_DIR / f"{slug}-wrap.jpg")
        out_glb = MODEL_DIR / f"{slug}.glb"
        export_glb(
            out_glb,
            slug,
            [
                {
                    "name": "Bucket_Body",
                    "mesh": b_mesh,
                    "baseColorBytes": wrap_bytes,
                    "baseColorMime": "image/jpeg",
                    "metallic": 0.06,
                    "roughness": 0.36,
                },
                {
                    "name": "Bucket_Lid_Base",
                    "mesh": l_mesh,
                    "baseColorBytes": None,
                    "baseColorFactor": [0.95, 0.96, 0.98, 1.0],
                    "metallic": 0.04,
                    "roughness": 0.32,
                    "doubleSided": True,
                },
                {
                    "name": "Bucket_Bail_Handle",
                    "mesh": h_mesh,
                    "baseColorBytes": None,
                    "baseColorFactor": [0.78, 0.81, 0.86, 1.0],
                    "metallic": 0.85,
                    "roughness": 0.25,
                },
            ],
        )
        print(f"Generated {out_glb.name}: {out_glb.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()

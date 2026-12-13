import argparse
import math
import subprocess
import time
from pathlib import Path
import cv2
import imageio_ffmpeg
from playwright.sync_api import sync_playwright, Page

ROOT = Path(r"C:\Users\tauqe\Documents\DRONA ADHESIVES")
OUT_DIR = ROOT / "deliverables"
TMP_DIR = ROOT / "reports" / "videos" / "raw"
FRAMES_DIR = ROOT / "reports" / "videos" / "verified_frames"

OUT_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)
FRAMES_DIR.mkdir(parents=True, exist_ok=True)

INIT_HELPERS = """
(() => {
  if (window.__gxaHelpersInstalled) return;
  window.__gxaHelpersInstalled = true;

  window.__gxaSmoothScrollTo = (targetY, durationMs) => {
    return new Promise((resolve) => {
      const startY = window.scrollY;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const destY = Math.max(0, Math.min(targetY, maxY));
      const t0 = performance.now();
      const ease = (t) => 0.5 * (1 - Math.cos(Math.PI * t));
      function step(now) {
        const p = Math.min(1, (now - t0) / Math.max(1, durationMs));
        window.scrollTo({ top: startY + (destY - startY) * ease(p), behavior: 'instant' });
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          resolve(window.scrollY);
        }
      }
      requestAnimationFrame(step);
    });
  };

  window.addEventListener('DOMContentLoaded', () => {
    const cur = document.createElement('div');
    cur.id = '__gxa-demo-cursor';
    cur.style.cssText = [
      'position:fixed',
      'left:-40px',
      'top:-40px',
      'width:22px',
      'height:22px',
      'margin-left:-11px',
      'margin-top:-11px',
      'border-radius:50%',
      'background:rgba(232, 100, 28, 0.22)',
      'border:2px solid rgba(255, 255, 255, 0.95)',
      'box-shadow:0 2px 10px rgba(11, 19, 50, 0.45)',
      'pointer-events:none',
      'z-index:2147483647',
      'transition:transform 0.08s ease, background 0.12s ease',
    ].join(';');
    document.body.appendChild(cur);
    window.addEventListener('mousemove', (e) => {
      cur.style.left = e.clientX + 'px';
      cur.style.top = e.clientY + 'px';
    }, { passive: true });
    window.addEventListener('mousedown', () => {
      cur.style.transform = 'scale(0.76)';
      cur.style.background = 'rgba(232, 100, 28, 0.55)';
    }, { passive: true });
    window.addEventListener('mouseup', () => {
      cur.style.transform = 'scale(1)';
      cur.style.background = 'rgba(232, 100, 28, 0.22)';
    }, { passive: true });
  });
})();
"""


def ease_in_out(t: float) -> float:
    return 0.5 * (1.0 - math.cos(math.pi * t))


def elapsed(anchor: float) -> float:
    return time.monotonic() - anchor


def wait_until(anchor: float, target_sec: float):
    rem = target_sec - (time.monotonic() - anchor)
    if rem > 0:
        time.sleep(rem)


def smooth_move(page: Page, state: dict, tx: float, ty: float, steps: int = 10, step_delay: float = 0.015):
    sx, sy = state["x"], state["y"]
    for i in range(1, steps + 1):
        u = ease_in_out(i / steps)
        nx = sx + (tx - sx) * u
        ny = sy + (ty - sy) * u
        page.mouse.move(nx, ny)
        time.sleep(step_delay)
    state["x"], state["y"] = tx, ty


def move_to_locator(page: Page, state: dict, selector: str, steps: int = 10):
    loc = page.locator(selector).first
    box = loc.bounding_box()
    if not box:
        return None
    tx = box["x"] + box["width"] * 0.5
    ty = box["y"] + box["height"] * 0.5
    smooth_move(page, state, tx, ty, steps=steps)
    return loc


def smooth_click(page: Page, state: dict, selector: str, pause_after: float = 0.4):
    loc = move_to_locator(page, state, selector)
    if loc:
        loc.click()
        if pause_after > 0:
            time.sleep(pause_after)
    return loc


def click_and_navigate(page: Page, state: dict, selector: str, url_part: str):
    loc = move_to_locator(page, state, selector)
    assert loc is not None, f"Navigation target not found: {selector}"
    with page.expect_navigation(wait_until="networkidle", timeout=15000):
        loc.click()
    assert url_part in page.url, f"Expected '{url_part}' in URL, got {page.url}"


def smooth_drag(page: Page, state: dict, cx: float, cy: float, dx: float, dy: float, steps: int = 16):
    smooth_move(page, state, cx, cy, steps=8)
    page.mouse.down()
    time.sleep(0.04)
    for i in range(1, steps + 1):
        u = ease_in_out(i / steps)
        page.mouse.move(cx + dx * u, cy + dy * u)
        time.sleep(0.02)
    page.mouse.up()
    state["x"], state["y"] = cx + dx, cy + dy


def smooth_scroll_to(page: Page, target_y: float, duration_ms: int = 1300):
    # Awaits the browser rAF smooth-scroll Promise so element coordinates are settled afterwards
    page.evaluate(f"window.__gxaSmoothScrollTo({float(target_y):.2f}, {int(duration_ms)})")


def scroll_to_selector(page: Page, selector: str, offset: float = -88.0, duration_ms: int = 1300):
    box = page.locator(selector).first.bounding_box()
    if not box:
        return
    cur_y = page.evaluate("window.scrollY")
    smooth_scroll_to(page, cur_y + box["y"] + offset, duration_ms=duration_ms)


def transcode_to_h264(raw_webm: Path, out_mp4: Path, trim_start: float, trim_end: float | None = None):
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [ff, "-y", "-ss", f"{max(0.0, trim_start):.3f}", "-i", str(raw_webm)]
    if trim_end is not None and trim_end > trim_start:
        cmd.extend(["-t", f"{trim_end - trim_start:.3f}"])
    cmd.extend([
        "-r", "30",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-preset", "medium",
        "-crf", "18",
        "-an",
        "-movflags", "+faststart",
        str(out_mp4),
    ])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed for {out_mp4.name}:\n{res.stderr[-1200:]}")


def verify_mp4(mp4_path: Path, tag: str):
    cap = cv2.VideoCapture(str(mp4_path))
    assert cap.isOpened(), f"Failed to open exported video: {mp4_path}"
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration = frames / fps if fps > 0 else 0.0

    for label, idx in [("start", min(5, max(0, frames - 1))), ("mid", frames // 2), ("end", max(0, frames - 10))]:
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ok, frame = cap.read()
        assert ok and frame is not None, f"Failed to read {label} frame from {mp4_path.name}"
        px = frame[1000, 1800].tolist()
        assert px != [128, 128, 128], f"{mp4_path.name} {label} frame has grey resize padding!"
        cv2.imwrite(str(FRAMES_DIR / f"{tag}_{label}.png"), frame)
    cap.release()

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    probe = subprocess.run([ff, "-i", str(mp4_path)], capture_output=True, text=True)
    stream_lines = [l.strip() for l in probe.stderr.splitlines() if any(k in l for k in ("Duration", "Stream", "Video"))]
    print(f"VERIFIED {mp4_path.name}: {width}x{height}, {fps:.2f} fps, {duration:.2f}s ({frames} frames), {mp4_path.stat().st_size:,} bytes", flush=True)
    for l in stream_lines:
        print("  ", l, flush=True)
    assert width == 1920 and height == 1080, f"Unexpected resolution: {width}x{height}"
    assert 120.0 <= duration <= 180.0, f"Duration out of 120-180s range: {duration:.2f}s"


def record_video_1():
    """Video 1 — Full Website Walkthrough (~150s)"""
    raw_dir = TMP_DIR / "v1"
    raw_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUT_DIR / "01_Full_Website_Walkthrough.mp4"
    cursor = {"x": 960.0, "y": 540.0}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--window-size=1920,1080", "--use-gl=angle", "--use-angle=d3d11", "--enable-webgl"],
        )
        ctx = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=str(raw_dir),
            record_video_size={"width": 1920, "height": 1080},
        )
        ctx.add_init_script(INIT_HELPERS)
        page = ctx.new_page()
        t_rec_start = time.monotonic()

        page.goto("http://localhost:3000/?nocache=final2", wait_until="networkidle")
        page.locator('#hero3dStage[data-ready="true"]').wait_for(timeout=20000)
        # Ensure Playwright compositor has settled at full 1920x1080 before setting trim_start
        while time.monotonic() - t_rec_start < 5.0:
            time.sleep(0.25)
        t_anchor = time.monotonic()
        trim_start = t_anchor - t_rec_start
        print(f"[V1] Started clean at {trim_start:.2f}s", flush=True)

        # 0:00 - 0:18: Top Hero & Header settle + Hero 3D parallax & switcher
        wait_until(t_anchor, 2.5)
        smooth_move(page, cursor, 1340, 440, steps=8)
        smooth_drag(page, cursor, 1360, 460, 120, -10, steps=12)
        smooth_click(page, cursor, '[data-hero-model*="epoxy-grout"]', pause_after=1.4)
        smooth_click(page, cursor, '[data-hero-model*="type-2-grey"]', pause_after=1.0)
        wait_until(t_anchor, 18.0)
        print(f"[V1] Hero finished at {elapsed(t_anchor):.1f}s", flush=True)

        # 0:18 - 1:28: Scroll through homepage sections in order
        scroll_to_selector(page, "#scroll3dSection", offset=-85, duration_ms=1300)
        wait_until(t_anchor, 25.0)
        scroll_to_selector(page, '.story-step[data-step-index="2"]', offset=-260, duration_ms=1300)
        wait_until(t_anchor, 32.0)
        scroll_to_selector(page, '.story-step[data-step-index="3"]', offset=-260, duration_ms=1100)
        wait_until(t_anchor, 38.0)

        # #showcase-3d
        scroll_to_selector(page, "#showcase-3d", offset=-85, duration_ms=1300)
        page.locator('[data-product-viewer-3d][data-webgl-ready="true"]').wait_for(timeout=20000)
        wait_until(t_anchor, 44.0)
        box_vc = page.locator("[data-viewer-canvas]").bounding_box()
        if box_vc:
            smooth_drag(
                page, cursor,
                box_vc["x"] + box_vc["width"] * 0.5,
                box_vc["y"] + box_vc["height"] * 0.5,
                140, 0, steps=14,
            )
        smooth_click(page, cursor, '[data-model-switch*="epoxy-grout"]', pause_after=1.5)
        wait_until(t_anchor, 54.0)

        # Four Core COLMET Solution Lines
        scroll_to_selector(page, 'h2:has-text("Four Core COLMET Solution Lines")', offset=-140, duration_ms=1300)
        for idx in range(4):
            move_to_locator(page, cursor, f'.cat-card >> nth={idx}', steps=8)
            time.sleep(0.35)
        wait_until(t_anchor, 64.0)

        # High-Demand COLMET Formulations
        scroll_to_selector(page, 'h2:has-text("High-Demand COLMET Formulations")', offset=-130, duration_ms=1300)
        wait_until(t_anchor, 70.0)
        smooth_scroll_to(page, page.evaluate("window.scrollY") + 400, duration_ms=1200)
        wait_until(t_anchor, 76.0)

        # Solutions Matched to Construction Substrates
        scroll_to_selector(page, 'h2:has-text("Solutions Matched to Construction Substrates")', offset=-130, duration_ms=1300)
        wait_until(t_anchor, 83.0)

        # CTA Trio
        scroll_to_selector(page, 'h3:has-text("Architects & Developers")', offset=-170, duration_ms=1200)
        wait_until(t_anchor, 89.0)
        print(f"[V1] Homepage scroll finished at {elapsed(t_anchor):.1f}s", flush=True)

        # 1:28 - 2:12: Primary Navigation & Key Internal Routes
        click_and_navigate(page, cursor, '.desktop-nav a[href="/products/"]', "/products/")
        wait_until(t_anchor, 93.0)
        smooth_click(page, cursor, '.filter-chip[data-filter="grout"]', pause_after=1.1)
        smooth_click(page, cursor, '.filter-chip[data-filter="all"]', pause_after=0.9)
        move_to_locator(page, cursor, "#productSearch", steps=8)
        page.locator("#productSearch").click()
        page.keyboard.type("XD-400BL", delay=55)
        time.sleep(1.1)
        smooth_click(page, cursor, "#resetFiltersBtn", pause_after=0.8)

        # Open individual product detail
        scroll_to_selector(page, 'a[href="/products/colmet-type-5-epoxy-grout-kit/"]', offset=-240, duration_ms=900)
        click_and_navigate(page, cursor, 'a[href="/products/colmet-type-5-epoxy-grout-kit/"]', "colmet-type-5-epoxy-grout-kit")
        time.sleep(1.6)
        smooth_scroll_to(page, 440, duration_ms=1100)
        time.sleep(1.6)

        # Quality & Certifications
        click_and_navigate(page, cursor, '.desktop-nav a[href="/certifications/"]', "/certifications/")
        time.sleep(1.8)

        # Contact page (inspect form & map card only, no submit)
        click_and_navigate(page, cursor, '.desktop-nav a[href="/contact/"]', "/contact/")
        time.sleep(1.5)
        smooth_scroll_to(page, 300, duration_ms=1100)
        wait_until(t_anchor, 132.0)
        print(f"[V1] Routes finished at {elapsed(t_anchor):.1f}s", flush=True)

        # 2:12 - 2:30: Footer & Clean Closing Overview on Flagship 3D Hero
        scroll_to_selector(page, "footer.site-footer", offset=-120, duration_ms=1100)
        time.sleep(4.2)
        click_and_navigate(page, cursor, 'footer.site-footer a[href="/"]', "localhost:3000/")
        page.locator('#hero3dStage[data-ready="true"]').wait_for(timeout=20000)
        time.sleep(1.5)
        smooth_drag(page, cursor, 1340, 450, 140, -10, steps=12)
        smooth_move(page, cursor, 1180, 400, steps=10)
        wait_until(t_anchor, 150.0)

        trim_end = time.monotonic() - t_rec_start
        vpath = Path(page.video.path())
        ctx.close()
        browser.close()

    print(f"[V1] Raw captured: trim_start={trim_start:.2f}s, trim_end={trim_end:.2f}s (net={trim_end - trim_start:.2f}s)", flush=True)
    transcode_to_h264(vpath, out_mp4, trim_start, trim_end)
    verify_mp4(out_mp4, "v1")


def record_video_2():
    """Video 2 — 3D Showcase Walkthrough (~150s)"""
    raw_dir = TMP_DIR / "v2"
    raw_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUT_DIR / "02_3D_Showcase_Walkthrough.mp4"
    cursor = {"x": 960.0, "y": 540.0}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--window-size=1920,1080", "--use-gl=angle", "--use-angle=d3d11", "--enable-webgl"],
        )
        ctx = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=str(raw_dir),
            record_video_size={"width": 1920, "height": 1080},
        )
        ctx.add_init_script(INIT_HELPERS)
        page = ctx.new_page()
        t_rec_start = time.monotonic()

        page.goto("http://localhost:3000/?nocache=final2#showcase-3d", wait_until="networkidle")
        scroll_to_selector(page, "#showcase-3d", offset=-85, duration_ms=300)
        page.locator('[data-product-viewer-3d][data-webgl-ready="true"]').wait_for(timeout=20000)
        while time.monotonic() - t_rec_start < 5.0:
            time.sleep(0.25)
        t_anchor = time.monotonic()
        trim_start = t_anchor - t_rec_start
        print(f"[V2] Started clean at {trim_start:.2f}s", flush=True)

        box_vc = page.locator("[data-viewer-canvas]").bounding_box()
        assert box_vc, "Viewer canvas bounding box missing"
        cx = box_vc["x"] + box_vc["width"] * 0.5
        cy = box_vc["y"] + box_vc["height"] * 0.52

        # 0:00 - 0:20: Default view overview & toolbar exploration
        wait_until(t_anchor, 6.0)
        smooth_move(page, cursor, cx, cy)
        wait_until(t_anchor, 10.0)
        move_to_locator(page, cursor, '[data-viewer-reset]')
        wait_until(t_anchor, 13.0)
        move_to_locator(page, cursor, '[data-viewer-autospin]')
        wait_until(t_anchor, 16.0)
        move_to_locator(page, cursor, '[data-viewer-mode-toggle]')
        wait_until(t_anchor, 20.0)
        print(f"[V2] Overview finished at {elapsed(t_anchor):.1f}s", flush=True)

        # 0:20 - 1:55: Every verified 3D interaction with before/after states (95s)
        # 1. Pause Spin / Auto-Rotate toggle
        smooth_click(page, cursor, '[data-viewer-autospin]', pause_after=2.5)  # Pause
        wait_until(t_anchor, 25.0)
        smooth_click(page, cursor, '[data-viewer-autospin]', pause_after=2.5)  # Resume
        wait_until(t_anchor, 30.0)
        smooth_click(page, cursor, '[data-viewer-autospin]', pause_after=1.0)  # Pause for manual drag

        # 2. 360° OrbitControls Drag -> Side -> Back -> Top -> Reset View
        smooth_drag(page, cursor, cx - 80, cy, 240, -10)
        wait_until(t_anchor, 37.0)
        smooth_drag(page, cursor, cx - 100, cy, 260, 15)
        wait_until(t_anchor, 44.0)  # Hold on back corporate imprint
        smooth_drag(page, cursor, cx, cy - 40, -90, 135)
        wait_until(t_anchor, 50.0)
        smooth_click(page, cursor, '[data-viewer-reset]', pause_after=2.0)
        wait_until(t_anchor, 54.0)

        # 3. Mouse Wheel Zoom In / Out limits + Reset View
        smooth_move(page, cursor, cx, cy)
        for _ in range(10):
            page.mouse.wheel(0, -140)
            time.sleep(0.12)
        wait_until(t_anchor, 60.0)
        for _ in range(12):
            page.mouse.wheel(0, 140)
            time.sleep(0.12)
        wait_until(t_anchor, 65.0)
        smooth_click(page, cursor, '[data-viewer-reset]', pause_after=1.5)
        wait_until(t_anchor, 68.0)

        # 4. Model Switcher — Bag Variants (Type-3 White, Type-1 Grey, AAC Block XD-400BL)
        smooth_click(page, cursor, '[data-model-switch*="type-3-white"]', pause_after=2.0)
        smooth_drag(page, cursor, cx - 60, cy, 180, -15)
        wait_until(t_anchor, 76.0)

        smooth_click(page, cursor, '[data-model-switch*="type-1-grey"]', pause_after=2.0)
        smooth_drag(page, cursor, cx + 60, cy, -160, 20)
        wait_until(t_anchor, 83.0)

        smooth_click(page, cursor, '[data-model-switch*="aac-blocks"]', pause_after=2.0)
        smooth_drag(page, cursor, cx - 50, cy, 200, 0)
        wait_until(t_anchor, 90.0)

        # 5. Model Switcher — Sculpted Bucket Variants (Epoxy Grout XDR300R2T, Damp Proof XDP-301)
        smooth_click(page, cursor, '[data-model-switch*="epoxy-grout"]', pause_after=2.2)
        smooth_drag(page, cursor, cx - 70, cy, 190, 65)
        wait_until(t_anchor, 98.0)
        smooth_click(page, cursor, '[data-viewer-reset]', pause_after=1.8)

        smooth_click(page, cursor, '[data-model-switch*="damp-proof"]', pause_after=2.2)
        smooth_drag(page, cursor, cx + 70, cy, -170, 50)
        wait_until(t_anchor, 106.0)

        # 6. 2D Pack View Fallback Toggle & Restore 3D
        smooth_click(page, cursor, '[data-viewer-mode-toggle]', pause_after=3.5)
        wait_until(t_anchor, 111.5)
        smooth_click(page, cursor, '[data-viewer-mode-toggle]', pause_after=2.0)
        wait_until(t_anchor, 115.0)
        print(f"[V2] Feature demos finished at {elapsed(t_anchor):.1f}s", flush=True)

        # 1:55 - 2:30: Revisit strongest 360° & Reset + stable default close (35s)
        smooth_click(page, cursor, '[data-model-switch*="type-4-grey"]', pause_after=2.2)
        wait_until(t_anchor, 121.0)
        smooth_click(page, cursor, '[data-model-switch*="type-2-grey"]', pause_after=1.8)
        smooth_click(page, cursor, '[data-viewer-reset]', pause_after=1.5)
        smooth_drag(page, cursor, cx - 100, cy, 270, -20)
        wait_until(t_anchor, 130.0)
        smooth_drag(page, cursor, cx - 90, cy, 250, 20)
        wait_until(t_anchor, 136.0)
        smooth_click(page, cursor, '[data-viewer-reset]', pause_after=1.5)
        smooth_click(page, cursor, '[data-viewer-autospin]', pause_after=1.5)  # Auto-Rotate back ON
        move_to_locator(page, cursor, '[data-viewer-detail-link]')
        time.sleep(1.0)
        move_to_locator(page, cursor, '[data-viewer-quote-link]')
        time.sleep(1.0)
        smooth_move(page, cursor, cx, cy)
        wait_until(t_anchor, 150.0)

        trim_end = time.monotonic() - t_rec_start
        vpath = Path(page.video.path())
        ctx.close()
        browser.close()

    print(f"[V2] Raw captured: trim_start={trim_start:.2f}s, trim_end={trim_end:.2f}s (net={trim_end - trim_start:.2f}s)", flush=True)
    transcode_to_h264(vpath, out_mp4, trim_start, trim_end)
    verify_mp4(out_mp4, "v2")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", choices=["1", "2", "both"], default="both")
    args = parser.parse_args()
    if args.only in ("1", "both"):
        record_video_1()
    if args.only in ("2", "both"):
        record_video_2()

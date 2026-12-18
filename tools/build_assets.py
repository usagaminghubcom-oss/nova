#!/usr/bin/env python3
"""Builds Nova's binary assets from web/img/logo.jpg (or a drawn fallback icon):

  - Android launcher icons in android/app/src/main/res/mipmap-*/
  - Two short reel videos in web/video/r1.mp4 and r2.mp4

Run from anywhere:  python3 tools/build_assets.py
Needs Pillow; ffmpeg is taken from PATH or from the imageio-ffmpeg package.
"""
import math
import os
import shutil
import subprocess
import sys

try:
    from PIL import Image, ImageDraw, ImageFilter
except ImportError:
    print("Pillow is missing. Run: python3 -m pip install pillow")
    sys.exit(1)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(ROOT, "web", "img", "logo.jpg")
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")
VIDEO_DIR = os.path.join(ROOT, "web", "video")
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}


def make_procedural_icon(size=512):
    """Draw the Nova icon: orange/yellow to purple gradient, white N and two stars."""
    stops = [
        (0.0, (255, 179, 0)),
        (0.35, (255, 93, 108)),
        (0.62, (240, 70, 155)),
        (1.0, (139, 61, 255)),
    ]
    im = Image.new("RGB", (size, size))
    px = im.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2.0 * (size - 1))
            c = stops[-1][1]
            for i in range(len(stops) - 1):
                a, ca = stops[i]
                b, cb = stops[i + 1]
                if t <= b:
                    f = (t - a) / (b - a) if b > a else 0.0
                    c = tuple(int(ca[k] + (cb[k] - ca[k]) * f) for k in range(3))
                    break
            px[x, y] = c
    d = ImageDraw.Draw(im)
    bar = int(size * 0.085)
    x0, x1 = int(size * 0.305), int(size * 0.695)
    y0, y1 = int(size * 0.27), int(size * 0.73)
    d.rectangle([x0, y0, x0 + bar - 1, y1], fill=(255, 255, 255))
    d.rectangle([x1 - bar, y0, x1 - 1, y1], fill=(255, 255, 255))
    d.line([(x0 + bar // 2, y0 + bar // 2), (x1 - bar // 2, y1 - bar // 2)], fill=(255, 255, 255), width=bar)

    def star(cx, cy, r):
        pts = []
        for i in range(8):
            ang = math.pi / 4 * i - math.pi / 2
            rr = r if i % 2 == 0 else r * 0.38
            pts.append((cx + math.cos(ang) * rr, cy + math.sin(ang) * rr))
        d.polygon(pts, fill=(255, 255, 255))

    star(int(size * 0.20), int(size * 0.20), int(size * 0.058))
    star(int(size * 0.80), int(size * 0.23), int(size * 0.042))
    return im


def load_icon_square():
    try:
        if not os.path.exists(LOGO):
            raise FileNotFoundError(LOGO)
        if os.path.getsize(LOGO) < 5 * 1024:
            raise ValueError("logo.jpg is only %d bytes" % os.path.getsize(LOGO))
        src = Image.open(LOGO)
        src.load()
        src = src.convert("RGB")
        w, h = src.size
        # The rounded-square logo mark sits at the top of the logo image.
        box = (int(w * 0.013), int(h * 0.006), int(w * 0.950), int(h * 0.700))
        icon = src.crop(box)
        side = max(icon.size)
        sq = Image.new("RGB", (side, side), "white")
        sq.paste(icon, ((side - icon.size[0]) // 2, (side - icon.size[1]) // 2))
        return sq
    except Exception as exc:
        print("Using generated Nova icon (logo.jpg unusable: %s)" % exc)
        return make_procedural_icon()


def rounded_icon(square, size, pad_ratio=0.06, radius_ratio=0.22):
    s = size * 4
    base = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    p = int(s * pad_ratio)
    box = square.resize((s - 2 * p, s - 2 * p), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", (s - 2 * p, s - 2 * p), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle([0, 0, s - 2 * p - 1, s - 2 * p - 1], radius=int((s - 2 * p) * radius_ratio), fill=255)
    base.paste(box, (p, p), mask)
    return base.resize((size, size), Image.LANCZOS)


def build_icons(square):
    for name, mult in DENSITIES.items():
        folder = os.path.join(RES, "mipmap-" + name)
        os.makedirs(folder, exist_ok=True)
        legacy = rounded_icon(square, int(48 * mult), pad_ratio=0.03)
        legacy.save(os.path.join(folder, "ic_launcher.png"))
        legacy.save(os.path.join(folder, "ic_launcher_round.png"))
        # Adaptive icon foreground: 108dp canvas, mark inside the 64dp safe part.
        canvas = int(108 * mult)
        fg = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
        ic_size = int(canvas * 0.64)
        ic = rounded_icon(square, ic_size, pad_ratio=0.0)
        fg.paste(ic, ((canvas - ic_size) // 2, (canvas - ic_size) // 2), ic)
        fg.save(os.path.join(folder, "ic_launcher_foreground.png"))
    print("icons written to", RES)


def make_scene(kind, w=480, h=600):
    top, mid, bot = {
        "ocean": ((12, 74, 140), (64, 170, 200), (230, 246, 250)),
        "sunset": ((42, 33, 110), (236, 86, 120), (255, 183, 77)),
    }[kind]
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        t = y / (h - 1)
        if t < 0.5:
            c = tuple(int(top[i] + (mid[i] - top[i]) * t * 2) for i in range(3))
        else:
            c = tuple(int(mid[i] + (bot[i] - mid[i]) * (t - 0.5) * 2) for i in range(3))
        for x in range(w):
            px[x, y] = c
    d = ImageDraw.Draw(im, "RGBA")
    d.ellipse([w // 2 - 70, int(h * 0.45) - 70, w // 2 + 70, int(h * 0.45) + 70], fill=(255, 235, 160, 220))
    import math
    for i in range(6):
        yy = h - 30 - i * 22
        pts = [(x, yy + int(8 * math.sin((x + i * 30) / 40))) for x in range(0, w + 20, 20)]
        d.line(pts, fill=(255, 255, 255, 60 + i * 15), width=5)
    return im.filter(ImageFilter.GaussianBlur(0.6))


def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def build_videos():
    os.makedirs(VIDEO_DIR, exist_ok=True)
    ffmpeg = find_ffmpeg()
    if not ffmpeg:
        print("ffmpeg not found: skipping reel videos (run: python3 -m pip install imageio-ffmpeg)")
        return
    tmp_dir = os.path.join(ROOT, ".asset_tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    try:
        jobs = [("r1.mp4", "ocean"), ("r2.mp4", "sunset")]
        for name, kind in jobs:
            still = os.path.join(tmp_dir, kind + ".png")
            make_scene(kind, 720, 960).save(still)
            out = os.path.join(VIDEO_DIR, name)
            vf = ("zoompan=z='min(zoom+0.0006,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                  ":d=125:s=360x640:fps=25,format=yuv420p")
            cmd = [ffmpeg, "-y", "-loop", "1", "-i", still, "-t", "5", "-vf", vf,
                   "-c:v", "libx264", "-preset", "slow", "-crf", "32",
                   "-movflags", "+faststart", "-an", out]
            r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            if r.returncode != 0:
                print("video failed:", name, r.stderr[-400:])
            else:
                print("video written:", out, os.path.getsize(out), "bytes")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    square = load_icon_square()
    build_icons(square)
    build_videos()
    print("assets done")


if __name__ == "__main__":
    main()

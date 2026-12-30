#!/usr/bin/env python3
"""Generate Android launcher icons, adaptive foreground/background, and splash screens from the ROVIO logo."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(".")
LOGO_PATH = ROOT / "public/assets/aistudio/Rovio_Seyahat_Haritas__Logosu_d03e687d.png"
RES_DIR = ROOT / "android/app/src/main/res"

if not LOGO_PATH.exists():
    raise FileNotFoundError(f"Logo not found at {LOGO_PATH}")

logo = Image.open(LOGO_PATH).convert("RGBA")

# Ensure square source
w, h = logo.size
side = max(w, h)
square = Image.new("RGBA", (side, side), (255, 255, 255, 255))
square.paste(logo, ((side - w) // 2, (side - h) // 2), logo)

LEGACY_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

ADAPTIVE_SIZES = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}

SPLASH_SIZES = {
    "drawable": (480, 800),
    "drawable-port-mdpi": (320, 480),
    "drawable-port-hdpi": (480, 800),
    "drawable-port-xhdpi": (720, 1280),
    "drawable-port-xxhdpi": (960, 1600),
    "drawable-port-xxxhdpi": (1280, 1920),
    "drawable-land-mdpi": (480, 320),
    "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720),
    "drawable-land-xxhdpi": (1600, 960),
    "drawable-land-xxxhdpi": (1920, 1280),
}

def make_round(img: Image.Image) -> Image.Image:
    size = img.size[0]
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out

for folder, size in LEGACY_SIZES.items():
    out_dir = RES_DIR / folder
    out_dir.mkdir(parents=True, exist_ok=True)
    # Full square white-backed launcher icon
    icon = square.resize((size, size), Image.Resampling.LANCZOS).convert("RGB")
    icon.save(out_dir / "ic_launcher.png", "PNG")
    # Round launcher icon
    round_icon = make_round(square.resize((size, size), Image.Resampling.LANCZOS))
    round_icon.save(out_dir / "ic_launcher_round.png", "PNG")

for folder, size in ADAPTIVE_SIZES.items():
    out_dir = RES_DIR / folder
    out_dir.mkdir(parents=True, exist_ok=True)
    # Place logo inside Android adaptive icon 66% safe zone so circle/squircle masks never clip ROVIO text
    fg = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    inner = int(size * 0.66)
    resized = square.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    fg.paste(resized, (offset, offset), resized)
    fg.save(out_dir / "ic_launcher_foreground.png", "PNG")

# Solid white adaptive icon background matching the ROVIO logo canvas
values_dir = RES_DIR / "values"
values_dir.mkdir(parents=True, exist_ok=True)
bg_xml = values_dir / "ic_launcher_background.xml"
bg_xml.write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<resources>\n'
    '    <color name="ic_launcher_background">#FFFFFF</color>\n'
    '</resources>\n',
    encoding="utf-8",
)

# Force adaptive icon XMLs to use ROVIO logo foreground and white background
anydpi_dir = RES_DIR / "mipmap-anydpi-v26"
anydpi_dir.mkdir(parents=True, exist_ok=True)
adaptive_xml = (
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '    <background android:drawable="@color/ic_launcher_background" />\n'
    '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n'
    '</adaptive-icon>\n'
)
(anydpi_dir / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
(anydpi_dir / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")

# Clean splash drawables: ROVIO logo centered on crisp deep-ice/white canvas (minimal, no extra text)
for folder, (sw, sh) in SPLASH_SIZES.items():
    out_dir = RES_DIR / folder
    out_dir.mkdir(parents=True, exist_ok=True)
    canvas = Image.new("RGB", (sw, sh), (244, 248, 252))
    logo_size = int(min(sw, sh) * 0.38)
    resized = square.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    ox = (sw - logo_size) // 2
    oy = (sh - logo_size) // 2
    canvas.paste(resized, (ox, oy), resized)
    canvas.save(out_dir / "splash.png", "PNG")

print("Generated ROVIO Android launcher icons and splash drawables successfully.")

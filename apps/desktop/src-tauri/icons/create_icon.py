"""Builds the CyberDesk app icon (app-icon.png, 1024x1024) from the logo.

The logo is white on transparent, so it sits on a dark rounded tile with a faint blue glow,
which keeps it visible on light and dark taskbars. Source logo: apps/desktop/src/assets/logo.png

Then run, from apps/desktop:
    pnpm tauri icon src-tauri/icons/app-icon.png --output src-tauri/icons-generated
and copy 32x32.png, 128x128.png, 128x128@2x.png, icon.icns, icon.ico and icon.png into icons/.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
LOGO = ROOT / "src" / "assets" / "logo.png"
OUT = Path(__file__).with_name("app-icon.png")


def tile(logo: Image.Image, size: int = 1024, logo_ratio: float = 0.70, radius_ratio: float = 0.22) -> Image.Image:
    s = size * 4  # draw large, then downsample for smooth edges
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))

    top, bottom = (22, 26, 38), (9, 11, 17)
    gradient = Image.new("RGBA", (1, s))
    for y in range(s):
        t = y / (s - 1)
        gradient.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,))
    gradient = gradient.resize((s, s))

    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * radius_ratio), fill=255)
    img.paste(gradient, (0, 0), mask)

    glow = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((s * 0.2, s * 0.2, s * 0.8, s * 0.8), fill=(59, 130, 246, 70))
    glow = glow.filter(ImageFilter.GaussianBlur(s * 0.09))
    img = Image.alpha_composite(img, Image.composite(glow, Image.new("RGBA", (s, s), (0, 0, 0, 0)), mask))

    scaled = logo.resize((int(s * logo_ratio),) * 2, Image.LANCZOS)
    img.alpha_composite(scaled, ((s - scaled.width) // 2, (s - scaled.height) // 2))

    rim = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(rim).rounded_rectangle(
        (s * 0.006, s * 0.006, s * 0.994, s * 0.994), radius=int(s * radius_ratio), outline=(96, 165, 250, 90), width=max(2, int(s * 0.006))
    )
    return Image.alpha_composite(img, rim).resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    tile(Image.open(LOGO).convert("RGBA")).save(OUT)
    print(f"wrote {OUT}")

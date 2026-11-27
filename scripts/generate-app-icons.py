#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ANDROID_RES = ROOT / 'frontend' / 'android' / 'app' / 'src' / 'main' / 'res'
FONT_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FOREST = '#0f3d2e'
FOREST_DARK = '#082a1f'
FOREST_LINE = '#174a37'
LIME = '#c9f45f'
CREAM = '#fffdf8'


def font(size):
    try:
        return ImageFont.truetype(FONT_BOLD, size=size)
    except Exception:
        return ImageFont.load_default()


def shield_points(cx, cy, w, h):
    return [
        (cx, cy - h / 2),
        (cx + w / 2, cy - h * 0.36),
        (cx + w * 0.43, cy + h * 0.2),
        (cx, cy + h / 2),
        (cx - w * 0.43, cy + h * 0.2),
        (cx - w / 2, cy - h * 0.36),
    ]


def centered_text(draw, text, font_obj, fill, cx, cy):
    box = draw.textbbox((0, 0), text, font=font_obj)
    tw = box[2] - box[0]
    th = box[3] - box[1]
    draw.text((cx - tw / 2 - box[0], cy - th / 2 - box[1]), text, font=font_obj, fill=fill)


def draw_brand(draw, cx, cy, width, height):
    draw.polygon(shield_points(cx, cy, width, height), fill=LIME)
    inner_w = width * 0.78
    inner_h = height * 0.8
    draw.polygon(shield_points(cx, cy, inner_w, inner_h), fill=FOREST)
    text = 'FT'
    f = font(max(8, int(height * 0.42)))
    centered_text(draw, text, f, LIME, cx, cy - height * 0.01)


def make_icon(size, round_icon=False):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if round_icon:
        d.ellipse((0, 0, size - 1, size - 1), fill=FOREST)
    else:
        d.rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.22), fill=FOREST)
    # Subtle field line accent.
    d.arc((int(size * 0.06), int(size * 0.06), int(size * 0.94), int(size * 0.94)), 200, 340, fill=FOREST_LINE, width=max(1, size // 96))
    draw_brand(d, size / 2, size / 2, size * 0.64, size * 0.72)
    return im


def make_foreground(size):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    draw_brand(d, size / 2, size / 2, size * 0.54, size * 0.62)
    return im


def make_splash(w, h):
    im = Image.new('RGBA', (w, h), FOREST)
    d = ImageDraw.Draw(im)
    step = max(12, min(w, h) // 10)
    for x in range(0, w, step):
        d.line((x, 0, x, h), fill=FOREST_LINE, width=max(1, min(w, h) // 600))
    for y in range(0, h, step):
        d.line((0, y, w, y), fill=FOREST_LINE, width=max(1, min(w, h) // 600))
    r = min(w, h) * 0.28
    d.ellipse((w / 2 - r, h / 2 - r, w / 2 + r, h / 2 + r), outline=FOREST_LINE, width=max(1, min(w, h) // 300))

    icon_size = min(w, h) * 0.18
    icon_cy = h * 0.42
    draw_brand(d, w / 2, icon_cy, icon_size * 0.86, icon_size)
    title_font = font(max(10, int(min(w, h) * 0.045)))
    subtitle_font = font(max(7, int(min(w, h) * 0.021)))
    centered_text(d, 'FOOTBALL', title_font, CREAM, w / 2, icon_cy + icon_size * 0.9)
    centered_text(d, 'TOURNAMENT MANAGER', subtitle_font, LIME, w / 2, icon_cy + icon_size * 1.2)
    return im


def main():
    densities = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
    for density, size in densities.items():
        out = ANDROID_RES / f'mipmap-{density}'
        out.mkdir(parents=True, exist_ok=True)
        make_icon(size).save(out / 'ic_launcher.png', optimize=True)
        make_icon(size, round_icon=True).save(out / 'ic_launcher_round.png', optimize=True)
        make_foreground(int(size * 2.25)).save(out / 'ic_launcher_foreground.png', optimize=True)

    splashes = [
        ('drawable/splash.png', 480, 320),
        ('drawable-land-mdpi/splash.png', 480, 320),
        ('drawable-land-hdpi/splash.png', 800, 480),
        ('drawable-land-xhdpi/splash.png', 1280, 720),
        ('drawable-land-xxhdpi/splash.png', 1600, 960),
        ('drawable-land-xxxhdpi/splash.png', 1920, 1280),
        ('drawable-port-mdpi/splash.png', 320, 480),
        ('drawable-port-hdpi/splash.png', 480, 800),
        ('drawable-port-xhdpi/splash.png', 720, 1280),
        ('drawable-port-xxhdpi/splash.png', 960, 1600),
        ('drawable-port-xxxhdpi/splash.png', 1280, 1920),
    ]
    for rel, w, h in splashes:
        path = ANDROID_RES / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        make_splash(w, h).save(path, optimize=True)

    print('Iconos y pantallas de inicio generados.')


if __name__ == '__main__':
    main()

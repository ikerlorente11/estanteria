"""La Estantería's icon: light books on a shelf, on the app's amber in a diagonal gradient (the same family as El
Reproductor's and El Puntero's), drawn at 4x and scaled down.
  python make_icon.py <assets dir> <store dir> [<desktop app-icon.png>]
Writes the app's icon, the adaptive icon (foreground, background and monochrome), the splash, the Play Store's 512 px
icon and source and, if given, the desktop app's source icon (`npx tauri icon` makes the rest)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

S = 4
N = 1024 * S
OUT = Path(sys.argv[1])
PLAY = Path(sys.argv[2])
DESKTOP = Path(sys.argv[3]) if len(sys.argv) > 3 else None

A_LIGHT = (250, 186, 96)
A_DARK = (192, 100, 24)
BAND = (217, 130, 43, 255)          # #d9822b, the app's accent
BAND_SOFT = (217, 130, 43, 150)
WHITE = (255, 255, 255, 255)
CREAM = (255, 236, 212, 255)
CREAM_2 = (255, 244, 230, 255)


def background():
    """top-left light to bottom-right dark, with a soft light at the top left"""
    g = Image.new('RGB', (256, 256))
    px = g.load()
    for y in range(256):
        for x in range(256):
            t = (x + y) / 510
            px[x, y] = tuple(int(A_LIGHT[i] + (A_DARK[i] - A_LIGHT[i]) * t) for i in range(3))
    g = g.resize((N, N), Image.BICUBIC).convert('RGBA')
    glow = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    r = N * 0.42
    ImageDraw.Draw(glow).ellipse([N * 0.18 - r, N * 0.14 - r, N * 0.18 + r, N * 0.14 + r], fill=(255, 255, 255, 50))
    g.alpha_composite(glow.filter(ImageFilter.GaussianBlur(N * 0.12)))
    return g


def shadowed(layer, k=1.0):
    a = layer.getchannel('A').point(lambda v: v * 100 // 255)
    sh = Image.new('RGBA', layer.size, (60, 25, 0, 0))
    sh.putalpha(a)
    sh = sh.filter(ImageFilter.GaussianBlur(N * 0.022 * k))
    out = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    out.alpha_composite(sh, (0, int(N * 0.012 * k)))
    out.alpha_composite(layer)
    return out


def book(w, h, color, bands, r, cut=False):
    """an upright book (w x h px) with bands across its spine, as its own layer; cut: the bands see-through"""
    l = Image.new('RGBA', (int(w), int(h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(l)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=color)
    mask = Image.new('L', l.size, 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=255)
    for y0, y1, c in bands:
        if cut:
            md.rectangle([0, h * y0, w, h * y1], fill=0)
        else:
            d.rectangle([0, h * y0, w, h * y1], fill=c)
    l.putalpha(mask)
    return l


def shelf(scale=1.0, mono=False):
    """four books standing and one leaning on a shelf, on transparent; scale 1 is the full icon's. The books, the
    leaning one with them, are centred by what they really take (the leaning one reaches further right than the shelf
    did, which put the whole off to the right), and the shelf runs under them with the same margin on each side.
    mono: all white with the bands cut out (Android's themed icon: only the shape counts)"""
    u = N * scale
    c = N / 2
    base = c + u * 0.20                 # the top of the shelf
    W = u * 0.105
    R = u * 0.022
    books = [
        (1.0, 0.50, WHITE, [(0.14, 0.20, BAND), (0.80, 0.86, BAND)]),
        (1.15, 0.43, CREAM, [(0.40, 0.58, BAND_SOFT)]),
        (0.9, 0.55, WHITE, [(0.10, 0.14, BAND), (0.18, 0.22, BAND), (0.84, 0.88, BAND)]),
        (1.05, 0.47, CREAM_2, [(0.16, 0.26, BAND_SOFT), (0.78, 0.84, BAND_SOFT)]),
    ]
    # the books drawn first on their own, from x = 0, to measure them
    group = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    x = 0.0
    for ws, hs, col, bands in books:
        w, h = W * ws, u * hs
        group.alpha_composite(book(w, h, WHITE if mono else col, bands, R, mono), (int(x), int(base - h)))
        x += w + W * 0.18
    lean = book(W, u * 0.42, WHITE, [(0.12, 0.18, BAND), (0.50, 0.70, BAND_SOFT)], R, mono)
    lean = lean.rotate(-16, expand=True, resample=Image.BICUBIC)
    group.alpha_composite(lean, (int(x - W * 0.05), int(base - lean.size[1])))
    left, _, right, _ = group.getbbox()
    fg = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    fg.alpha_composite(group, (int(round(c - (left + right) / 2)), 0))
    sw = (right - left) + W * 0.4
    ImageDraw.Draw(fg).rounded_rectangle([c - sw / 2, base + u * 0.008, c + sw / 2, base + u * 0.062],
                                         radius=u * 0.027, fill=WHITE)
    return fg


def down(img, size):
    return img.resize((size, size), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
PLAY.mkdir(parents=True, exist_ok=True)

full = background()
full.alpha_composite(shadowed(shelf()))
down(full, 1024).save(OUT / 'icon.png')
down(full, 1024).convert('RGB').save(PLAY / 'icono-fuente.png')
down(full, 512).convert('RGB').save(PLAY / 'icono-512.png')

# adaptive: launchers show the middle 2/3 of the canvas, so the art at 2/3 keeps the same proportions
down(shadowed(shelf(2 / 3), 2 / 3), 1024).save(OUT / 'adaptive-icon.png')
down(background(), 1024).save(OUT / 'adaptive-background.png')
down(shelf(2 / 3, mono=True), 1024).save(OUT / 'adaptive-monochrome.png')

# splash and desktop: the rounded square (no mask there)
tile = Image.new('RGBA', (N, N), (0, 0, 0, 0))
r = N * 0.46
mask = Image.new('L', (N, N), 0)
ImageDraw.Draw(mask).rounded_rectangle([N / 2 - r, N / 2 - r, N / 2 + r, N / 2 + r], radius=r * 0.45, fill=255)
tile.paste(background(), (0, 0), mask)
tile.alpha_composite(shadowed(shelf(0.92)))
down(tile, 1024).save(OUT / 'splash-icon.png')
if DESKTOP:
    down(tile, 1024).save(DESKTOP)
print('ok')

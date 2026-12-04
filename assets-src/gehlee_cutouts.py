"""Cut out the five meeting photos (assets/gehlee-originals/meet1-5.jpg) as scrapbook-style die-cut stickers.

The figure is matted with rembg, then a *separate, deliberately loose* cut line is drawn around her:
the silhouette is grown by GAP px, smoothed so no small bumps survive, then reduced to a polygon with
straight, slightly angular facets (like a pair of scissors / a craft knife). A white paper border sits
inside that cut line and a pink outer rim sits outside it; both are hard-edged, not blurred.

Needs: pip install rembg onnxruntime pillow scipy numpy opencv-python-headless. Run from the project root.
Aspect ratio is never changed; images are only scaled down uniformly."""
import json, cv2, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage as ndi

LONG = 760          # figure height in px (before the border is added)
GAP = 16            # breathing room between her silhouette and the white paper edge
WHITE = 14          # visible white paper border, outside the GAP (so ~30px total from her outline)
PINK = 9            # pink rim outside the white
FACET = 7.0         # polygon simplification (px). Larger = fewer, more angular facets
SMOOTH = 13         # blur radius used to round off bumps before facets are cut (keeps it neat)
SS = 4              # supersampling for crisp anti-aliased polygon edges
PINK_RGB, WHITE_RGB = (255, 95, 162), (255, 255, 255)

sess = new_session('u2net_human_seg')

def ellipse(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))

def facet_cut(mask, grow, smooth, eps):
    """Grow a binary mask by `grow` px, smooth it, and return it as a straight-edged polygon mask."""
    m = cv2.dilate(mask.astype(np.uint8) * 255, ellipse(grow))
    m = cv2.GaussianBlur(m, (0, 0), smooth)
    m = (m > 127).astype(np.uint8) * 255
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    poly = cv2.approxPolyDP(c, eps, True)
    return poly

def raster(poly, size):
    big = np.zeros((size[1] * SS, size[0] * SS), np.uint8)
    cv2.fillPoly(big, [(poly.astype(np.int64) * SS)], 255, lineType=cv2.LINE_8)
    return Image.fromarray(big).resize(size, Image.LANCZOS)

meta = {}
for i in range(1, 6):
    im = Image.open(f'assets/gehlee-originals/meet{i}.jpg').convert('RGB')
    k = 1000 / max(im.size)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    a = np.array(remove(im, session=sess, only_mask=True, post_process_mask=True)).astype(np.float32) / 255
    m = a > 0.5
    lab, n = ndi.label(m)
    if n > 1:
        sizes = ndi.sum(m, lab, range(1, n + 1)); m = lab == (1 + int(np.argmax(sizes)))
    m = ndi.binary_fill_holes(m); m = ndi.binary_erosion(m, iterations=3 if i == 2 else 1)  # fuzzy knit on grey backdrop needs a tighter edge
    al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
    rgba = im.convert('RGBA'); rgba.putalpha(al)
    rgba = rgba.crop(rgba.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    s = LONG / max(rgba.size); rgba = rgba.resize((round(rgba.width * s), round(rgba.height * s)), Image.LANCZOS)

    # room for gap + white + pink + a little slack for the facets to poke out
    pad = GAP + WHITE + PINK + 10
    canvas = Image.new('RGBA', (rgba.width + pad * 2, rgba.height + pad * 2), (0, 0, 0, 0)); canvas.paste(rgba, (pad, pad))
    fig = np.array(canvas.getchannel('A')) > 40

    white_poly = facet_cut(fig, GAP + WHITE, SMOOTH, FACET)                       # the paper edge: loose + angular
    pink_poly = facet_cut(np.array(raster(white_poly, canvas.size)) > 127, PINK, 7, FACET)   # rim follows the paper edge
    out = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    for color, poly in ((PINK_RGB, pink_poly), (WHITE_RGB, white_poly)):
        layer = Image.new('RGBA', canvas.size, color + (255,)); layer.putalpha(raster(poly, canvas.size)); out = Image.alpha_composite(out, layer)
    out = Image.alpha_composite(out, canvas)
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    out.save(f'public/assets/gehlee/meet{i}.webp', 'WEBP', quality=90, method=6)
    meta[i] = list(out.size); print(i, out.size)
json.dump(meta, open('assets-src/gehlee_meta.json', 'w'))

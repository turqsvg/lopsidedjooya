"""Cut out the five meeting photos (assets/gehlee-originals/meet1-5.jpg) as pink-edged die-cut stickers.
Needs: pip install rembg onnxruntime pillow scipy numpy. Run from the project root.
Aspect ratio is never changed; images are only scaled down uniformly."""
import json, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage as ndi
LONG = 760; R_W = 10; R_K = 3
sess = new_session('u2net_human_seg')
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
    pad = R_W + R_K + 6
    canvas = Image.new('RGBA', (rgba.width + pad * 2, rgba.height + pad * 2), (0, 0, 0, 0)); canvas.paste(rgba, (pad, pad))
    alpha = np.array(canvas.getchannel('A')) > 40
    d = ndi.distance_transform_edt(~alpha)
    soft = lambda mm: Image.fromarray((mm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    for color, mask in (((255, 95, 162, 255), d <= R_W + R_K), ((255, 255, 255, 255), d <= R_W)):
        layer = Image.new('RGBA', canvas.size, color); layer.putalpha(soft(mask)); out = Image.alpha_composite(out, layer)
    out = Image.alpha_composite(out, canvas)
    out.save(f'public/assets/gehlee/meet{i}.webp', 'WEBP', quality=88, method=6)
    meta[i] = list(out.size); print(i, out.size)
json.dump(meta, open('assets-src/gehlee_meta.json', 'w'))

import numpy as np, json
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
LONG=720; R_W=11; R_K=3
meta={}
for i in range(1,17):
    im=Image.open(f'assets/cutouts-raw/joo{i}.png')
    k=LONG/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    im.save(f'public/assets/cutouts/joo{i}.webp','WEBP',quality=86,method=6)
    pad=R_W+R_K+6
    canvas=Image.new('RGBA',(im.width+pad*2,im.height+pad*2),(0,0,0,0)); canvas.paste(im,(pad,pad))
    a=np.array(canvas.getchannel('A'))>40
    d=ndi.distance_transform_edt(~a)
    white=(d<=R_W); dark=(d<=R_W+R_K)
    def soft(m): return Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    out=Image.new('RGBA',canvas.size,(0,0,0,0))
    dk=Image.new('RGBA',canvas.size,(8,8,8,255)); dk.putalpha(soft(dark)); out=Image.alpha_composite(out,dk)
    wh=Image.new('RGBA',canvas.size,(255,255,255,255)); wh.putalpha(soft(white)); out=Image.alpha_composite(out,wh)
    out=Image.alpha_composite(out,canvas)
    out.save(f'public/assets/stickers/joo{i}.webp','WEBP',quality=86,method=6)
    meta[i]=dict(cut=im.size,sticker=out.size)
json.dump(meta,open('assets-src/meta.json','w'))
print(meta)

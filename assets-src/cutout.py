import glob, os, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage as ndi
sess = new_session('u2net_human_seg')
out='assets/cutouts-raw'
for i in range(1,17):
    f=f'assets/originals/joo{i}.jpg'
    im=Image.open(f).convert('RGB')
    # upscale small ones for better matte
    s=max(1,1000/max(im.size)) if max(im.size)<900 else 1
    big=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS) if s>1 else im
    r=remove(big,session=sess,only_mask=True,post_process_mask=True)
    a=np.array(r).astype(np.float32)/255
    # keep largest component, fill holes, tighten edge
    m=a>0.5
    lab,n=ndi.label(m)
    if n>1:
        sizes=ndi.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    m=ndi.binary_fill_holes(m)
    m=ndi.binary_erosion(m,iterations=1)
    al=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
    rgba=big.convert('RGBA'); rgba.putalpha(al)
    bb=rgba.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    rgba=rgba.crop(bb)
    rgba.save(f'{out}/joo{i}.png')
    print(i,im.size,rgba.size,round(m.mean(),2))

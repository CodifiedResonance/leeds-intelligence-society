"""Draws the home page hero: turns src/art/leeds-at-dusk.webp into a pencil drawing on white,
public/assets/leeds-in-pencil.webp. Colour-dodge sketch, faded to white where the painting is dark
and towards the left edge, so the page's headline sits on clear paper.
Run: python3 scripts/make-pencil.py   (needs numpy and Pillow)"""
import numpy as np
from PIL import Image, ImageFilter
SRC = 'src/art/leeds-at-dusk.webp'
OUT = 'public/assets/leeds-in-pencil.webp'
im=Image.open(SRC).convert('RGB')
src=im.convert('L').filter(ImageFilter.MedianFilter(3))
g=np.asarray(src).astype(float)
inv=255-g
b=np.asarray(Image.fromarray(inv.astype('uint8')).filter(ImageFilter.GaussianBlur(10))).astype(float)
sk=np.clip(g*255/np.maximum(255-b,1),0,255)
d=(255-sk)/255.0
d=np.clip((d-0.06)/0.55,0,1)**0.85
lum=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(20))).astype(float)/255
m=np.clip((lum-0.035)/0.11,0,1)
H,W=g.shape
x=np.linspace(0,1,W)[None,:]
m=m*np.clip((x-0.04)/0.26,0,1)
m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(24))).astype(float)/255
y=np.linspace(0,1,H)[:,None]
d=d*m*(0.55+0.45*np.clip((y-0.05)/0.25,0,1))*np.clip((1-y)/0.10,0,1)
ink=np.array([30,34,33]); paper=np.array([255,255,255])
out=paper[None,None,:]*(1-d[...,None])+ink[None,None,:]*d[...,None]
Image.fromarray(out.astype('uint8')).save(OUT, 'WEBP', quality=80, method=6)
print('Wrote', OUT)

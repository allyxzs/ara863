#!/usr/bin/env python3
"""Print + demo.gif do balcão com sino de latão (PIL, offline)."""
import math, os
from PIL import Image, ImageDraw, ImageFont
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def fonte(n):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()
def cena(fase=0.0):
    im=Image.new("RGB",(960,600),(233,220,195)); d=ImageDraw.Draw(im)
    d.rectangle([0,330,960,600],fill=(125,86,51))
    d.rectangle([0,322,960,338],fill=(90,61,34))
    for x in range(0,960,160): d.line([(x,338),(x-40,600)],fill=(110,74,42),width=3)
    d.text((480,44),"Branding Sonoro",font=fonte(38),fill=(51,36,26),anchor="ma")
    d.text((480,96),"o sino do balcão toca a assinatura da marca",font=fonte(19),fill=(107,84,63),anchor="ma")
    # ondas do toque
    for i in range(3):
        r=120+i*46+math.sin(fase*2+i)*8
        d.arc([480-r,300-r,480+r,300+r],start=200,end=340,fill=(46,110,94),width=5)
    # sino
    d.ellipse([448,150,512,214],fill=(201,150,42),outline=(122,90,20),width=3)
    d.pieslice([330,190,630,430],start=180,end=360,fill=(217,169,60),outline=(122,90,20),width=3)
    d.rectangle([330,300,630,322],fill=(217,169,60))
    d.ellipse([386,222,452,286],fill=(255,233,168))
    d.rounded_rectangle([300,322,660,350],12,fill=(61,40,18))
    d.text((480,268),"Casa Lume",font=fonte(24),fill=(90,61,34),anchor="ma")
    # diapasão à direita
    d.line([(790,180),(790,300)],fill=(120,124,130),width=10)
    d.line([(830,180),(830,300)],fill=(120,124,130),width=10)
    d.arc([790,270,830,330],start=0,end=180,fill=(120,124,130),width=10)
    d.line([(810,318),(810,372)],fill=(90,94,100),width=9)
    # fichas de variante sobre o balcão
    for i,(nome,notas) in enumerate([("principal","G4 → E4 → D4 → C4"),("curta","D4 → C4"),("sucesso","C4 → E4 → G4 → C5"),("alerta","G3 → G3")]):
        x=60+i*222; y=420
        d.rounded_rectangle([x,y,x+200,y+118],12,fill=(253,248,236))
        d.text((x+16,y+14),nome,font=fonte(18),fill=(140,106,29))
        d.text((x+16,y+48),notas,font=fonte(16),fill=(51,36,26))
        d.text((x+16,y+82),"▶ tocar",font=fonte(15),fill=(46,110,94))
    return im
os.makedirs(os.path.join(RAIZ,"assets"),exist_ok=True)
cena(0.4).save(os.path.join(RAIZ,"assets","print.png"))
frames=[cena(i*0.5) for i in range(14)]
frames[0].save(os.path.join(RAIZ,"assets","demo.gif"),save_all=True,append_images=frames[1:],duration=130,loop=0)
print("assets/print.png e assets/demo.gif gerados")

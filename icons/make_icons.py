#!/usr/bin/env python3
"""Dibuja el ícono de Alma de Acero (espada con alma) en pixel art y lo exporta en varios tamaños."""
import os, math
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
N = 32
def hexc(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), a)
BG1, BG2 = hexc('1a0f2e'), hexc('0a0710')
def base(pad):
    im = Image.new('RGBA', (N, N), BG2)
    px = im.load()
    c = (N-1)/2
    for y in range(N):
        for x in range(N):
            d = math.hypot(x-c, y-c)/(N*0.7)
            t = max(0, 1-d)
            glow = max(0, 1-math.hypot(x-17, y-13)/11)
            r = int(BG2[0]+(BG1[0]-BG2[0])*t + 90*glow**2)
            g = int(BG2[1]+(BG1[1]-BG2[1])*t + 40*glow**2)
            b = int(BG2[2]+(BG1[2]-BG2[2])*t + 150*glow**2)
            px[x, y] = (min(r,255), min(g,255), min(b,255), 255)
    return im
def sword(im, off=0):
    px = im.load()
    def p(x, y, col):
        x += off; y -= off
        if 0 <= x < N and 0 <= y < N: px[x, y] = hexc(col)
    # hoja en diagonal (de abajo-izquierda a arriba-derecha)
    for i in range(0, 15):
        x, y = 11+i, 20-i
        p(x, y, 'e8ecf8'); p(x+1, y, 'a8b4d0'); p(x, y+1, '6a7898')
        p(x-1, y, '2a2238'); p(x+1, y+1, '2a2238')
    p(26, 5, 'ffffff'); p(27, 4, '2a2238'); p(26, 4, '2a2238'); p(27, 5, '2a2238')
    # runa violeta en la hoja
    for i in (3, 6, 9):
        p(11+i, 20-i, 'c890ff')
    # guarda
    for i in range(-4, 5):
        x, y = 10+i, 21+i
        p(x, y, 'f0b030'); p(x+1, y, '8a5a10'); p(x-1, y, '1a1226')
    p(6, 17, 'ffe08a'); p(14, 25, 'ffe08a')
    # empuñadura
    for i in range(1, 5):
        x, y = 10-i, 21+i
        p(x, y, '6a3a2a' if i % 2 else '8a5a3a'); p(x+1, y, '3a1c14')
    # pomo con gema
    p(5, 26, 'f0b030'); p(4, 27, 'f0b030'); p(5, 27, 'b070ff'); p(4, 26, 'f0b030'); p(6, 27, '8a5a10'); p(5, 28, '8a5a10')
    # chispas de alma
    for (x, y, c) in ((22, 9, 'e0c0ff'), (24, 13, 'b070ff'), (18, 7, 'b070ff'), (27, 10, 'e0c0ff'), (20, 4, 'e0c0ff')):
        p(x, y, c)
    return im
def export(im, size, name):
    im.resize((size, size), Image.NEAREST).save(os.path.join(here, name))
full = sword(base(0))
export(full, 192, 'icon-192.png'); export(full, 512, 'icon-512.png'); export(full, 180, 'apple-touch-icon.png')
# versión "maskable": el dibujo más chico dentro de una zona segura
layer = sword(Image.new('RGBA', (N, N), (0, 0, 0, 0)))
small = layer.resize((22*8, 22*8), Image.NEAREST)
m = base(0).resize((32*8, 32*8), Image.NEAREST)
m.paste(small, (5*8, 5*8), small)
m.resize((512, 512), Image.NEAREST).save(os.path.join(here, 'icon-maskable-512.png'))
print('ok')

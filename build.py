#!/usr/bin/env python3
"""Arma dist/index.html juntando src/index.html con los src/*.js en orden."""
import os, glob
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(src, '*.js'))))
html = open(os.path.join(src, 'index.html'), encoding='utf-8').read()
out = html.replace('/*__GAME__*/', js)
os.makedirs(os.path.join(here, 'dist'), exist_ok=True)
for p in (os.path.join(here, 'dist', 'index.html'), os.path.join(here, 'index.html')):
    open(p, 'w', encoding='utf-8').write(out)
print('ok', len(out), 'bytes')

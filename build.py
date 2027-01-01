#!/usr/bin/env python3
"""Arma el juego juntando src/index.html con los src/*.js en orden.

- dist/index.html: el juego en un solo archivo (el que se publica como artifact).
- index.html: lo mismo, más lo necesario para instalarlo como aplicación
  (manifest, íconos y service worker), si manifest.webmanifest está al lado.
"""
import os, glob, hashlib
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(src, '*.js'))))
html = open(os.path.join(src, 'index.html'), encoding='utf-8').read()
out = html.replace('/*__GAME__*/', js)
os.makedirs(os.path.join(here, 'dist'), exist_ok=True)
open(os.path.join(here, 'dist', 'index.html'), 'w', encoding='utf-8').write(out)

app = out
if os.path.exists(os.path.join(here, 'manifest.webmanifest')):
    head = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n'
            '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n')
    reg = ("<script>if('serviceWorker' in navigator&&location.protocol==='https:'&&window.top===window.self)"
           "addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));</script>\n")
    app = out.replace('</head>', head + '</head>', 1)
    i = app.rfind('</body>')
    app = app[:i] + reg + app[i:]
    version = hashlib.sha1(app.encode('utf-8')).hexdigest()[:10]
    sw = open(os.path.join(here, 'sw.src.js'), encoding='utf-8').read().replace('__VERSION__', version)
    open(os.path.join(here, 'sw.js'), 'w', encoding='utf-8').write(sw)
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(app)
print('ok', len(out), 'bytes', '(app instalable)' if app is not out else '')

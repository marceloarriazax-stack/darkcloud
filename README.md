# Alma de Acero

RPG de acción en 2D con un sistema de armas inspirado en el género de Dark Cloud: las armas ganan ABS y suben de nivel, se les ponen gemas en ranuras que se absorben, evolucionan cuando cumplen requisitos y se desgastan con el uso.

## Cómo jugar

Abre `index.html` en el navegador (celular o computador). Si activas GitHub Pages en la rama `main`, el juego queda disponible en la página del repositorio.

- En el celular se juega con los controles táctiles en pantalla.
- La partida se guarda sola en el navegador.

## Instalar como aplicación (Android)

1. En GitHub, abre **Settings > Pages** del repositorio, elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guarda.
2. Espera uno o dos minutos y abre en Chrome del celular: https://marceloarriazax-stack.github.io/darkcloud/
3. Toca el menú **⋮** y elige **Instalar aplicación** (o **Agregar a pantalla principal**).

La app se abre a pantalla completa, funciona sin internet y se actualiza sola cuando hay una versión nueva en `main`.

## Qué trae

- Pueblo de Calden, que se reconstruye con las piezas que encuentras.
- Pozo de Velmora: 25 pisos en 5 zonas con un jefe cada 5 pisos, y el Abismo (pisos 26 a 35) después.
- 49 armas en 4 tipos (espada, daga, maza, lanza), más 5 armas raras.
- 31 gemas, 19 enemigos y 3 compañeros: Kaela, Tor y Nerea.

## Código

El código está separado en `src/`. Para armar el juego en un solo archivo:

```
python3 build.py
```

Eso junta `src/index.html` con los `src/*.js` en orden y escribe `index.html` en la raíz, con el manifest y el service worker (`sw.js`, hecho desde `sw.src.js`) para instalarlo como aplicación. Los íconos se dibujan con `python3 icons/make_icons.py`.

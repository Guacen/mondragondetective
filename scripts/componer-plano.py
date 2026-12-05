#!/usr/bin/env python3
"""Compone el plano final: pintura generada + muros y puertas exactos (requiere Pillow).

El modelo pinta bien los muebles pero inventa o mueve puertas. Aquí se borran esos errores
y los muros se dibujan con las mismas coordenadas de scripts/guia-plano.py.
"""
import pathlib
import random
from PIL import Image, ImageChops, ImageDraw, ImageStat

RAIZ = pathlib.Path(__file__).resolve().parent.parent
REV = RAIZ / 'assets-originales' / 'caso-01' / 'revision'

# Geometría: se reutiliza la de la guía sin volver a guardarla.
fuente = (RAIZ / 'scripts' / 'guia-plano.py').read_text()
geo = {}
exec(fuente[fuente.index('E = 3'):fuente.index('img = Image.new')], geo)
E, SALAS, PUERTAS = geo['E'], geo['SALAS'], geo['PUERTAS']

pintura = Image.open(REV / 'plano-intento1.jpg').convert('RGB').resize((1200, 1600), Image.LANCZOS)
img = pintura.copy()


def rellenar(destino, muestra, difuminado=60):
    """Extiende el suelo: color de `muestra`, manchas de aguada y grano; borde superior fundido."""
    x1, y1, x2, y2 = destino
    ancho, alto = x2 - x1, y2 - y1
    color = tuple(int(v) for v in ImageStat.Stat(pintura.crop(muestra)).median)
    capa = Image.new('RGB', (ancho, alto), color)
    azar = random.Random(x1 * 7919 + y1)
    for escala, fuerza in ((28, 0.30), (2, 0.16)):
        w, h = max(2, ancho // escala), max(2, alto // escala)
        ruido = Image.new('L', (w, h))
        ruido.putdata([azar.randint(70, 186) for _ in range(w * h)])
        ruido = ruido.resize((ancho, alto), Image.BICUBIC)
        capa = Image.blend(capa, ImageChops.overlay(capa, Image.merge('RGB', [ruido] * 3)), fuerza * 2)
    mascara = Image.new('L', capa.size, 255)
    pincel = ImageDraw.Draw(mascara)
    for k in range(difuminado):
        pincel.line([0, k, ancho, k], fill=int(255 * k / difuminado))
    img.paste(capa, (x1, y1), mascara)


# 1. El salón de música es un solo cuarto hasta la galería.
rellenar((34, 1040, 308, 1232), (140, 1000, 190, 1060), 80)
# 2. El tocador no tiene salida a la galería: su suelo baja hasta el muro.
rellenar((564, 1040, 788, 1232), (572, 960, 626, 1040), 80)
# 3. El corredor no comunica con la cocina.
img.paste(pintura.crop((804, 406, 954, 464)), (956, 406))  # mismo friso, tramo contiguo

# La puerta de la biblioteca salió bien pintada: se usa para P2 y se repite en P1.
HOJA_DOBLE = (930, 1124, 1068, 1240)
PUERTAS_PINTADAS = {'P1': (99, 1124), 'P2': (930, 1124)}

d = ImageDraw.Draw(img)
MURO, SOMBRA, HOJA = (232, 222, 200), (28, 20, 16), (132, 88, 52)


def muro(x1, y1, x2, y2):
    d.line([x1, y1, x2, y2], fill=SOMBRA, width=22)
    d.line([x1, y1, x2, y2], fill=MURO, width=14)


for nombre, (x1, y1, x2, y2) in SALAS.items():
    if nombre == 'galeria':
        continue
    a, b, c, e = x1 * E, y1 * E, x2 * E, y2 * E
    for tramo in ((a, b, c, b), (a, e, c, e), (a, b, a, e), (c, b, c, e)):
        muro(*tramo)

for nombre, (x1, y1, x2, y2) in PUERTAS.items():
    a, b, c, e = x1 * E, y1 * E, x2 * E, y2 * E
    if nombre in PUERTAS_PINTADAS:
        continue
    d.line([a, b, c, e], fill=SOMBRA, width=18)
    d.line([a, b, c, e], fill=HOJA, width=12)

for esquina in PUERTAS_PINTADAS.values():
    img.paste(pintura.crop(HOJA_DOBLE), esquina)

img.save(REV / 'plano.jpg', quality=92)
for q in range(86, 30, -8):
    img.save(REV / 'plano.webp', quality=q, method=6)
    if (REV / 'plano.webp').stat().st_size <= 300 * 1024:
        break
print(f"plano.webp: {(REV / 'plano.webp').stat().st_size // 1024} KB")

#!/usr/bin/env python3
"""Dibuja la guía geométrica del plano vertical de Villa Cipreses (requiere Pillow).

Las coordenadas (lienzo 400 x 533) son la fuente de las zonas pulsables del plano.
Uso: python3 scripts/guia-plano.py   ->  resources/plano-guia.png (1200 x 1600)
"""
import pathlib
from PIL import Image, ImageDraw

E = 3  # píxeles por unidad
SALAS = {
    'sala-estar': (10, 12, 105, 132), 'comedor': (105, 12, 195, 132), 'office': (195, 12, 295, 132),
    'cocina': (295, 12, 390, 132), 'salon': (10, 132, 105, 410), 'vestibulo': (105, 132, 185, 410),
    'corredor': (185, 132, 390, 205), 'tocador': (185, 205, 265, 410), 'biblioteca': (265, 205, 390, 410),
    'galeria': (10, 410, 390, 490),
}
# Vanos: (x1, y1, x2, y2) sobre el muro.
PUERTAS = {
    'P1': (31, 410, 81, 410), 'P2': (309, 410, 356, 410),
    'sala-comedor': (105, 60, 105, 90), 'comedor-office': (195, 60, 195, 90), 'office-cocina': (295, 60, 295, 90),
    'sala-salon': (40, 132, 72, 132), 'salon-vestibulo': (105, 255, 105, 290), 'vestibulo-corredor': (185, 152, 185, 186),
    'corredor-tocador': (210, 205, 238, 205), 'corredor-biblioteca': (292, 205, 324, 205),
}

img = Image.new('RGB', (1200, 1600), (18, 24, 34))
d = ImageDraw.Draw(img)
R = lambda c, color, **k: d.rectangle([v * E for v in c], fill=color, **k)
O = lambda c, color: d.ellipse([v * E for v in c], fill=color)

MADERA, BALDOSA, PIEDRA = (122, 78, 48), (172, 160, 140), (96, 104, 112)
for nombre, c in SALAS.items():
    suelo = BALDOSA if nombre in ('office', 'cocina', 'tocador') else PIEDRA if nombre == 'galeria' else MADERA
    R(c, suelo)

# Muebles
NEGRO, CUERO, OSCURA, BLANCO, METAL, ROJO, VERDE = (16, 14, 14), (92, 48, 28), (62, 36, 22), (225, 222, 212), (150, 150, 150), (120, 40, 34), (52, 84, 52)
# salón de música: piano de cola y banco, sillas del recital
d.polygon([(v[0] * E, v[1] * E) for v in [(20, 150), (75, 150), (75, 175), (58, 192), (52, 222), (20, 222)]], fill=NEGRO)
R((24, 212, 72, 220), BLANCO); R((32, 228, 62, 240), OSCURA)
for y in (300, 335, 370):
    R((24, y, 46, y + 20), CUERO); R((62, y, 84, y + 20), CUERO)
# sala de estar: chimenea y sillones
R((16, 40, 28, 100), NEGRO); O((20, 58, 32, 82), (230, 140, 50)); R((50, 30, 92, 50), ROJO); R((50, 92, 92, 112), ROJO); R((58, 62, 82, 80), OSCURA)
# comedor: mesa larga y sillas
R((130, 35, 170, 110), OSCURA)
for y in (40, 62, 84):
    R((116, y, 128, y + 14), CUERO); R((172, y, 184, y + 14), CUERO)
# office: mesón con lavadero, tablero de llaves, mesa con platillo
R((205, 18, 285, 38), METAL); O((222, 20, 250, 36), (90, 110, 130)); R((282, 95, 292, 125), OSCURA)
R((215, 80, 255, 108), OSCURA); O((226, 85, 244, 103), (205, 205, 215))
# cocina y bodega: fogón y estantes
R((305, 18, 345, 45), NEGRO)
for y in (22, 52, 82, 112):
    R((362, y, 384, y + 14), OSCURA)
# vestíbulo: escalera y mesa del teléfono
for i in range(9):
    R((115, 320 + i * 9, 175, 327 + i * 9), OSCURA)
R((150, 215, 176, 240), OSCURA); O((156, 220, 170, 234), NEGRO)
# corredor: alfombra larga
R((195, 158, 382, 180), ROJO)
# tocador: lavamanos, espejo y armario
R((190, 250, 212, 290), BLANCO); O((193, 258, 209, 282), (150, 170, 185)); R((186, 250, 189, 290), (170, 200, 220)); R((235, 370, 260, 402), OSCURA)
# biblioteca: estanterías, escritorio con silla, butaca, alfombra
R((270, 210, 288, 330), OSCURA); R((368, 210, 386, 300), OSCURA)
for y in range(214, 326, 9):
    R((272, y, 286, y + 6), VERDE if y % 2 else ROJO)
R((295, 320, 370, 400), (140, 62, 48))
R((320, 232, 366, 262), OSCURA); O((334, 266, 354, 286), CUERO); O((356, 236, 364, 246), (240, 200, 110))
R((280, 345, 312, 385), CUERO); R((284, 355, 306, 378), (126, 70, 40))
# galería: pilares y materas
for x in range(20, 390, 61):
    O((x, 476, x + 10, 486), BLANCO)
for x in (130, 235, 372):
    O((x, 418, x + 14, 432), VERDE)
# jardín bajo la lluvia
for x in range(6, 400, 11):
    d.line([(x * E, 494 * E), ((x - 6) * E, 530 * E)], fill=(110, 140, 175), width=2)

# Muros y vanos
for nombre, c in SALAS.items():
    if nombre != 'galeria':
        d.rectangle([v * E for v in c], outline=(232, 222, 200), width=10)
d.line([10 * E, 490 * E, 390 * E, 490 * E], fill=(200, 190, 170), width=5)
for nombre, (x1, y1, x2, y2) in PUERTAS.items():
    color = (240, 190, 90) if nombre in ('P1', 'P2') else MADERA
    d.line([x1 * E, y1 * E, x2 * E, y2 * E], fill=color, width=14)

salida = pathlib.Path(__file__).resolve().parent.parent / 'resources' / 'plano-guia.png'
img.save(salida)
print(salida)

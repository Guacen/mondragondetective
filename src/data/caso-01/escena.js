// Zonas tocables de la biblioteca, en porcentajes de la imagen 3:4 `meta.recursos.escenas.biblioteca`.

const zona = (tema, [x1, x2], [y1, y2]) => ({ tema, x: x1, y: y1, w: x2 - x1, h: y2 - y1 });

export default {
  grupo: 'escena',
  zonas: [
    zona('ESC-01', [52, 72], [85, 96]),
    zona('ESC-02', [59, 71], [42, 51]),
    zona('ESC-03', [32, 62], [8, 40]),
    zona('ESC-04', [2, 34], [40, 69]),
    zona('ESC-05', [71, 84], [48, 57]),
    zona('ESC-06', [85, 100], [52, 63]),
    zona('ESC-07', [4, 50], [71, 85]),
  ],
};

// Silencio y volumen, comunes a todos los casos.

const CLAVE = 'mondragon.preferencias';
const POR_DEFECTO = { version: 1, silencio: false, volumen: 0.5 };

function sanear(crudo) {
  const dato = crudo && typeof crudo === 'object' ? crudo : {};
  return {
    version: POR_DEFECTO.version,
    silencio: typeof dato.silencio === 'boolean' ? dato.silencio : POR_DEFECTO.silencio,
    volumen: Number.isFinite(dato.volumen)
      ? Math.min(1, Math.max(0, dato.volumen))
      : POR_DEFECTO.volumen,
  };
}

export function leerPreferencias(almacen) {
  try {
    return sanear(JSON.parse(almacen.getItem(CLAVE)));
  } catch {
    return { ...POR_DEFECTO };
  }
}

export function guardarPreferencias(almacen, cambios) {
  const nuevas = sanear({ ...leerPreferencias(almacen), ...cambios });
  try { almacen.setItem(CLAVE, JSON.stringify(nuevas)); } catch { /* sin almacén: no se recuerda */ }
  return nuevas;
}

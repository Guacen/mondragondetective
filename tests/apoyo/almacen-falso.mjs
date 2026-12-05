// Almacén en memoria con la interfaz de Storage. Con `fallar`, cada llamada lanza.
export function crearAlmacen({ fallar = false } = {}) {
  const datos = new Map();
  const comprobar = () => {
    if (fallar) throw new Error('Almacén no disponible');
  };
  return {
    datos,
    getItem(clave) {
      comprobar();
      return datos.has(clave) ? datos.get(clave) : null;
    },
    setItem(clave, valor) {
      comprobar();
      datos.set(clave, String(valor));
    },
    removeItem(clave) {
      comprobar();
      datos.delete(clave);
    },
  };
}

// Partida versionada en un almacén con la interfaz de Storage. Ningún fallo del almacén se propaga.
import { normalizarEstado } from './estado.js';

export const VERSION_GUARDADO = 2;

// Migraciones de versiones anteriores: { [versión]: (crudo) => crudo en la versión actual }.
const MIGRACIONES = {};

export const claveGuardado = (casoId) => `mondragon.partida.${casoId}`;

function apartar(almacen, clave, texto, aviso) {
  try { almacen.setItem(`${clave}.corrupta`, texto); } catch { /* sin espacio: se sigue sin copia */ }
  return { estado: null, aviso };
}

export function cargarPartida(almacen, caso) {
  const clave = claveGuardado(caso.id);
  let texto = null;
  try { texto = almacen.getItem(clave); } catch { /* almacén no disponible */ }
  if (texto === null || texto === undefined) return { estado: null, aviso: null };

  let crudo;
  try { crudo = JSON.parse(texto); } catch { return apartar(almacen, clave, texto, 'corrupta'); }
  if (!crudo || typeof crudo !== 'object') return apartar(almacen, clave, texto, 'corrupta');

  if (crudo.version !== VERSION_GUARDADO) {
    const migrar = MIGRACIONES[crudo.version];
    if (!migrar) return apartar(almacen, clave, texto, 'version');
    crudo = migrar(crudo);
  }

  let estado = null;
  try { estado = normalizarEstado(caso, crudo); } catch { /* forma inesperada */ }
  return estado ? { estado, aviso: null } : apartar(almacen, clave, texto, 'corrupta');
}

export function guardarPartida(almacen, estado) {
  try {
    almacen.setItem(claveGuardado(estado.casoId), JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export function borrarPartida(almacen, casoId) {
  try { almacen.removeItem(claveGuardado(casoId)); } catch { /* nada que borrar */ }
}

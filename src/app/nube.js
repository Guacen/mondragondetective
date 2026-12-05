// Adaptador de Supabase. Carga perezosa, solo sube y nunca bloquea el juego.
// Es el único archivo que importa src/supabase/. Sin claves, sync.js no hace nada.

const ESPERA_MS = 2000;

const avisar = (error) => console.warn('[Nube]', error?.message ?? error);

export function crearNube(casoId) {
  let temporizador = null;
  let modulo = null;
  const sync = () => {
    modulo ??= Promise.all([import('../supabase/auth.js'), import('../supabase/sync.js')])
      .then(([, s]) => s);
    return modulo;
  };

  return {
    guardar(estado) {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        sync().then((s) => s.saveProgress(casoId, estado)).catch(avisar);
      }, ESPERA_MS);
    },

    completar({ puntaje, ayudas, pistas, segundos, acusado }) {
      sync()
        .then((s) => s.recordCompletion({
          caseId: casoId,
          score: puntaje,
          correct: true,
          accused: acusado,
          hintsUsed: ayudas,
          cluesFound: pistas,
          timeTakenSeconds: segundos,
          chapterReached: 4,
        }))
        .catch(avisar);
    },
  };
}

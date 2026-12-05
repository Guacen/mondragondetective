# Caso I · Plan técnico ejecutable (Paso 4B)

> **Aviso para el hilo principal.** Este plan toca unos 50 archivos. Hay que pedir aprobación al usuario antes de delegar.
>
> **Decisiones que necesitan su visto bueno** (el plan ya las aplica; si alguna cambia, solo cambia el paso indicado):
>
> - **D1. Regla de rehúso.** Si se toma al pie de la letra («cerrado rehúsa los temas que no anotan nada»), el juego se puede trabar: CLO-01, CLO-03, CLO-07 e ISA-01 no anotan nada pero desbloquean pistas obligatorias, e Isabel puede quedar cerrada tras dos confrontaciones fallidas. Regla aplicada: un personaje cerrado rehúsa un tema solo si el tema no da nada **y** ningún `pide:` del caso lo nombra **y** no es el disparador de la nota del plano (CAR-03). (P4, P6)
> - **D2. CF-LOR-2** pide una sola pieza (P23). Se trata como **pregunta derivada**: aparece en la lista de temas de Lorenzo cuando el jugador tiene P23, nunca se rehúsa y no cambia la confianza. «Mostrar una prueba» siempre pide exactamente dos piezas, de cualquier tipo (D+P, D+D o P+P), así que los casos futuros también caben. (P3, P4)
> - **D3. Estados iniciales.** Clodomiro abierto, Beatriz cauta, Lorenzo cauto, Isabel abierta, Rodrigo cauto, Carmen abierta. Para «abierta con la música y cauta con Beatriz» se toma el primer estado. La reserva con Beatriz no tiene efecto mecánico: CAR-02 y CF-CAR-1 anotan algo y siempre responden. (P3)
> - **D4. El paso 6 de la acusación no trae objeción** en el doc 03. Si se rechaza, cuenta el error y solo se muestra el contador. Hay que pedirle la línea al autor. (P3, U7)
> - **D5. D12 + P17** (el diploma) no aparece en «Valen» ni entre D01 y D06. Literalmente le toca «Una cosa no contradice a la otra.». Se aplica así; conviene que el autor lo confirme.
> - **D6. Estadísticas de la colección.** Los docs no definen puntaje. Para que `index.html` y `case_completions.score` (0..100) sigan funcionando: `puntaje = max(0, 100 − 10·ayudas − 5·erroresTotales)` y `precision = round(100·6/(6+erroresTotales))`. Solo se registra al resolver, una vez por caso. (P5)
> - **D7. Del doc 01 se extraen solo dos tablas:** «Personas» (fichas) y «Dónde se escucha» (notas de acústica). Nada de «La verdad» ni de la cronología llega al bundle; hay una prueba que lo comprueba. (P3, P8)
> - **D8. Supabase solo sube:** `saveProgress` con debounce y `recordCompletion` una vez. No se restaura partida desde la nube. (P7)
> - **D9. El séptimo retrato es el doctor Marulanda**, junto a los seis interrogables. Como no tiene confianza, en el juego solo usa `neutro`; sus otros tres estados se generan para que la serie quede completa. La alternativa sería Mondragón, que hoy no aparece en pantalla. (C4)
> - **D10. Qué bucle suena y dónde.** Lluvia en el centro de capítulo y en los grupos de lugar; tensión de interrogatorio en la vista de un personaje y en la acusación; piano en la pantalla final (resuelto o no probado). Suena un bucle a la vez y nunca hay música distinta para un personaje concreto, para no señalar a nadie. (C4, U9)
> - **D11. Sonido por defecto:** activado al 50 %, pero no empieza hasta el primer gesto del usuario. Silencio y volumen se guardan en `mondragon.preferencias`. (P5, U9)
>
> **Rama.** El snapshot de git decía `main`. Antes de delegar, el hilo principal corre:
> `git -C "/Users/jorgeeduardolondonoarango/Library/CloudStorage/GoogleDrive-jorge.nebulanoir@gmail.com/Mi unidad/Mondragon" switch feat/poirot-narrative-upgrade || git -C "<misma ruta>" switch -c feat/poirot-narrative-upgrade`

Abreviatura usada abajo: `RAIZ` = `/Users/jorgeeduardolondonoarango/Library/CloudStorage/GoogleDrive-jorge.nebulanoir@gmail.com/Mi unidad/Mondragon` (siempre entre comillas en la shell).

---

## 1. Objetivo

Reemplazar `src/caso-01/game.js` por un motor genérico (`src/engine/`, lógica pura probada en Node) que lee datos puros generados de forma determinista desde los .md aprobados (`src/data/caso-01/`), con una interfaz nueva sin manejadores inline, guardado versionado, acusación progresiva, plano SVG, ilustraciones y audio locales con marcador noir y silencio cuando faltan, y fuentes locales. Casos II y III entrarán con una carpeta de datos más un shell HTML de 15 líneas, sin tocar el motor ni la UI.

## 2. Archivos a crear / tocar

**programador**
- `package.json` — modificar — scripts `test`, `datos`, `local`; dependencias `@fontsource/*`
- `package-lock.json` — modificar — lo regenera `npm install` en la copia fuera de Drive
- `vite.config.js` — modificar — descubrir `caso-*/index.html` y `caso-*/coming-soon.html` automáticamente
- `scripts/probar-fuera-de-drive.sh` — crear — copia a `~/mondragon-local`, instala, construye y prueba
- `scripts/convertir-guion.mjs` — crear — conversor determinista de .md a datos
- `src/data/caso-01/meta.js` — crear — mapa de prefijos y personajes, límites, rutas de recursos y audio (sin texto narrativo)
- `src/data/caso-01/plano.js` — crear — geometría del plano
- `src/data/caso-01/recursos-disponibles.js` — crear — `export default { rutas: [] }`; después lo sobrescribe el generador
- `src/data/caso-01/guion.generado.js` — crear (generado) — todo el texto del caso
- `src/data/caso-01/index.js` — crear — une generado + meta + plano + disponibles
- `src/engine/caso.js` — crear — `prepararCaso` (índices derivados)
- `src/engine/estado.js` — crear — crear y normalizar estado
- `src/engine/reglas.js` — crear — temas, confianza, confrontaciones, deducciones, capítulos, ayudas, notas
- `src/engine/acusacion.js` — crear — acusación progresiva y barajado con semilla
- `src/engine/guardado.js` — crear — partida versionada en localStorage
- `src/engine/estadisticas.js` — crear — `mondragon_save` compatible
- `src/engine/preferencias.js` — crear — silencio y volumen guardados
- `src/engine/validador.js` — crear — validación y simulación
- `src/engine/index.js` — crear — reexporta la API pública
- `src/app/partida.js` — crear — controlador: motor + guardado + nube + suscriptores
- `src/app/nube.js` — crear — adaptador Supabase perezoso que nunca bloquea
- `tests/apoyo/almacen-falso.mjs` — crear — almacén en memoria con la interfaz de Storage
- `tests/fidelidad.test.mjs`, `tests/validador.test.mjs`, `tests/motor.test.mjs`, `tests/acusacion.test.mjs`, `tests/guardado.test.mjs`, `tests/recorrido.test.mjs`, `tests/html.test.mjs`, `tests/recursos.test.mjs`, `tests/secretos.test.mjs` — crear
- `README.md` — modificar — sección «Probar en local» y estructura nueva

**especialista-ui**
- `index.html` — modificar — quitar Google Fonts, cambiar el script inline por un módulo
- `caso-01/index.html` — modificar (reescribir) — shell sin estilos inline ni `onclick`
- `caso-02/coming-soon.html`, `caso-03/coming-soon.html` — modificar — quitar Google Fonts y `onsubmit`
- `src/caso-01/game.js` — **borrar** (y la carpeta `src/caso-01/`)
- `src/ui/fuentes.js` — crear — importa los CSS de @fontsource
- `src/ui/estilos/base.css`, `src/ui/estilos/caso.css` — crear — tokens, móvil primero, safe-area, 44 px
- `src/ui/acciones-nombres.js` — crear — lista pura de acciones (la importa un test)
- `src/ui/acciones.js` — crear — delegación de eventos por `data-accion`
- `src/ui/main-caso.js` — crear — arranque de la página de caso
- `src/ui/texto.js` — crear — escape HTML y markdown en línea (`*x*`, `**x**`)
- `src/ui/vistas/capitulo.js`, `vistas/grupo.js`, `vistas/pestanas.js`, `vistas/acusacion.js`, `vistas/dialogos.js` — crear
- `src/ui/plano.js` — crear — SVG interactivo generado desde `plano.js`
- `src/ui/recursos.js` — crear — retratos, fondos y objetos con marcador noir
- `src/ui/audio.js` — crear — bucles, silencio, volumen, arranque tras gesto
- `src/ui/coleccion.js` — crear — estadísticas de `index.html`
- `src/ui/proximamente.js` — crear — formulario de aviso de las páginas «próximamente»
- `ASSETS_MANIFEST.md` — crear — en la raíz

**hilo principal** (no se delega a ninguno de los dos)
- `scripts/assets-prompts.json` — crear — rutas, formato y prompt de cada imagen y audio
- `scripts/generate-assets.mjs` — crear — generador de desarrollo; lee `GEMINI_API_KEY` solo de `.env.local`

`src/supabase/*.js`, `supabase/schema.sql` y `wrangler.jsonc` **no se tocan**.

## 3. Pasos para programador y especialista-ui

### 3.0 Contrato entre ambos (se fija antes de empezar y no lo cambia ninguno de los dos)

#### C1. Forma de los datos (`src/data/caso-01/index.js`, export default)

Objetos y arreglos planos. Ninguna función, `Map` ni `Set`. Todo texto es **subcadena literal** del .md de origen (solo se le quitan `**` de las respuestas correctas, los `«»` de las etiquetas de la tabla de interfaz y los prefijos `- A. `).

```js
{
  id: 'caso-01',
  fuentes: { '01': '<sha256>', '02': '<sha256>', '03': '<sha256>' },
  capitulos: [ // 4
    { n: 1, etiqueta: 'Capítulo I', titulo: 'La biblioteca', lugar: 'Villa Cipreses, miércoles 17 de septiembre, una de la madrugada',
      apertura: ['La lluvia llevaba…', …],       // párrafos tal cual (pueden tener «» y *x*)
      requisitos: [],                            // para ENTRAR a este capítulo
      cierre: ['Antes de salir, …', …] | null,   // se muestra al pasar al siguiente
      abreAcusacion: false }                     // true solo en el IV
  ],
  grupos: [ // en orden de aparición
    { id: 'escena', titulo: 'Examen de la escena', tipo: 'lugar', confianzaInicial: null, rehuso: null, fallo: null },
    { id: 'clodomiro', titulo: 'Clodomiro Pérez', tipo: 'personaje', confianzaInicial: 'abierto',
      rehuso: '«Con el respeto debido, señor inspector, eso ya se lo dije.»', fallo: null },
    { id: 'beatriz', …, confianzaInicial: 'cauto', rehuso: '«Pregúntele a quien le crea, inspector.»',
      fallo: { bloques: [{ tipo: 'dialogo', quien: 'Beatriz', texto: '«Eso no dice nada de mí. Traiga algo que sí.»' }], conf: -1 } },
    // lorenzo, isabel, rodrigo, carmen; luego 'registros' (tipo 'lugar') y 'marulanda' (tipo 'testigo', sin confianza)
  ],
  temas: [ // 64 temas + 15 confrontaciones, en orden del guion
    { id: 'ESC-07', titulo: 'El cuerpo', grupo: 'escena', tipo: 'tema', cap: 1, pide: ['ESC-03'], da: ['P07'], conf: 0, solo: null,
      bloques: [ { tipo: 'dialogo', quien: 'Marulanda', texto: '«Por lo frío…»' } ] },
    { id: 'CF-BEA-1', titulo: 'El tocador', grupo: 'beatriz', tipo: 'confrontacion', modo: 'prueba', cap: 3,
      pide: ['D01','P20'], da: ['D14'], conf: 0, solo: null, bloques: [ … ] },
    { id: 'CF-LOR-2', …, tipo: 'confrontacion', modo: 'pregunta', pide: ['P23'], da: [] }
  ],
  // bloques: { tipo:'narracion', texto } | { tipo:'dialogo', quien, texto } | { tipo:'acotacion', texto } | { tipo:'documento', lineas:[…] }
  pistas: [ { id: 'P01', nombre: 'Franjas en las uñas', descripcion: '…', origen: 'ESC-01' } ],          // 23
  declaraciones: [ { id: 'D01', quien: 'Beatriz', grupo: 'beatriz', dice: '…' } ],                      // 16
  deducciones: [ { id: 'X1', piezas: ['P03','P07','P10'], conclusion: '«El frío engañó…»' } ],           // 9
  deduccionFallida: '«Estas cosas son ciertas, pero todavía no se hablan entre sí.»',
  acusacion: {
    maxErrores: 3, sobrantes: 2,
    pasos: [
      { n: 1, tipo: 'opcion', pregunta: 'Reconstruya cómo murió', instruccion: null,
        opciones: [ { clave: 'A', texto: '…' }, … ], correcta: 'C', exige: ['P01','P02','P10'], objecion: '«Eso no explica…»' },
      { n: 3, tipo: 'pareja', pregunta: '…', instruccion: 'Se elige una declaración y una pista.',
        validas: [['D08','P13'],['D09','P12'],['D10','P19'],['D07','P05'],['D11','P14']],
        menores: { parejas: [['D01','P20'],['D02','P15'],['D03','P08'],['D04','P09'],['D05','P18'],['D06','P19']],
                   objecion: '«Una mentira, sí. ¿Es la que importa?»' },
        objecion: '«Una cosa no contradice a la otra.»' },
      { n: 5, tipo: 'multiple', pregunta: '…', instruccion: 'Tres respuestas.',
        subpreguntas: [ { titulo: 'El pañuelo y la puerta', opciones: [ … ], correcta: 'B' }, … ],
        exige: ['P08','P11','P15','P18','P20'], objecion: '«Mientras eso siga en pie, un juez dudará.»' },
      { n: 6, tipo: 'nombre', pregunta: 'Nombre', instruccion: null,
        opciones: [ { clave: 'beatriz', texto: 'Beatriz Villanueva' }, … ], correcta: 'isabel', objecion: null }
    ]
  },
  ayudas: [ { id: 'AY-1-1', capitulo: 1, texto: '«Antes de preguntar quién…»' }, … ],                    // 8
  maxAyudas: 3,
  textos: {
    pestanas: ['Pistas','Declaraciones','Libreta','Plano'],
    confrontar: 'Mostrar una prueba',
    confianza: { cerrado: 'No quiere seguir hablando.', cauto: 'Mide lo que dice.', abierto: 'Parece dispuesto a hablar.' },
    ajustaGenero: ['abierto'],
    capituloBloqueado: 'Quedan cosas por ver o por preguntar.',
    planoNota: { texto: 'El piano está en el salón. Ver notas de acústica.', tras: 'CAR-03' }
  },
  desenlace: {
    exito: ['Mondragón no levantó la voz…', …],
    epilogo: { titulo: 'Epílogo · Ocho de la mañana', parrafos: [ … ] },
    fracaso: { parrafos: ['Mondragón cerró la libreta. «…»'], titulo: 'Caso no probado.',
               botones: ['Volver a mis notas y pistas', 'Intentar otra reconstrucción'] }
  },
  personas: [ { id: 'isabel', nombre: 'Isabel Montoya', edad: 44, ficha: 'Médica de cabecera…', genero: 'f' }, … ], // doc 01
  acustica: [ { lugar: 'Biblioteca con P2 abierta', sonido: 'Clarísimo' }, … ],                         // doc 01
  meta: { /* meta.js, ver C4 */ },
  plano: { /* plano.js, ver P2 */ },
  disponibles: { rutas: [ /* recursos-disponibles.js, ver C4 */ ] }
}
```

#### C2. API del motor (`src/engine/index.js`)

Reglas generales: funciones puras, **sin DOM, sin `localStorage`, sin `Date`, sin `Math.random`, sin `import.meta`**. Las acciones devuelven `{ estado, resultado }` con un estado nuevo (`structuredClone`) y no mutan la entrada. Ningún archivo de `src/engine/` contiene ids ni nombres del caso.

```js
// caso.js
prepararCaso(datos) → Caso   // Caso = { ...datos, indice: { temas: Map, grupos: Map, pistas: Map, declaraciones: Map,
                             //   deducciones: Map, requeridos: Set<id>, cfPorGrupo: Map<grupo, tema[]>, disponibles: Set<ruta> },
                             //   tipoDe(id) → 'pista'|'declaracion'|'deduccion'|'tema'|null }
                             // requeridos = todo id que aparece en algún pide (temas y capítulos) + textos.planoNota.tras

// estado.js
crearEstado(caso, { semilla, ahoraMs }) → Estado
normalizarEstado(caso, crudo) → Estado | null   // descarta ids que ya no existen, acota capitulo a 1..4, rellena campos faltantes

// Estado v1
{ version: 1, casoId, capitulo: 1, vistos: [], pistas: [], declaraciones: [], deducciones: [],
  confianza: { [grupoId]: 'cerrado'|'cauto'|'abierto' }, ayudas: [], notas: '',
  acusacion: { estado: 'en-curso'|'no-probado'|'resuelto', paso: 1, fijados: [ { n, respuesta } ], errores: 0, semilla, intentos: 1 },
  erroresTotales: 0, resuelto: false, completadoRegistrado: false, inicioMs, actualizadoMs }

// reglas.js
tiene(estado, caso, id) → boolean            // pista/declaración/deducción obtenida o tema/CF en vistos
cumple(estado, caso, ids) → boolean
confianzaDe(estado, grupoId) → 'cerrado'|'cauto'|'abierto'|null
gruposVisibles(estado, caso) → [ { id, titulo, tipo, confianza, puedeConfrontar } ]
temasDe(estado, caso, grupoId) → [ { id, titulo, visto } ]   // cap ≤ capitulo, pide cumplido, solo:'abierto' exige abierto
                                                              // (si ya se vio, se lista igual), incluye CF modo 'pregunta', excluye modo 'prueba'
verTema(estado, caso, temaId) → { estado, resultado: { tipo: 'respuesta'|'rehusa'|'invalida', temaId, grupoId,
                                   bloques, nuevos: { pistas, declaraciones }, confianza: { antes, despues } } }
confrontar(estado, caso, grupoId, [idA, idB]) → { estado, resultado: { tipo: 'acierto'|'repetida'|'fallo'|'no-disponible'|'invalida',
                                   temaId?, bloques, nuevos, confianza } }
relacionar(estado, caso, piezas) → { estado, resultado: { tipo: 'deduccion'|'repetida'|'no-casan'|'invalida', id?, conclusion?, texto? } }
puedeAvanzar(estado, caso) → boolean
avanzarCapitulo(estado, caso) → { estado, resultado: { tipo: 'avanza'|'bloqueado'|'ultimo', capitulo?, cierre?, apertura?, texto? } }
ayudasDe(estado, caso) → [ { id, capitulo, pagada, texto|null } ]   // texto null mientras no esté pagada
ayudasRestantes(estado, caso) → number
pagarAyuda(estado, caso, id) → { estado, resultado: { tipo: 'pagada'|'ya-pagada'|'agotadas'|'no-disponible', texto? } }
escribirNotas(estado, texto) → { estado, resultado: { tipo: 'notas' } }
notaPlanoVisible(estado, caso) → boolean
pistasObtenidas / declaracionesObtenidas / deduccionesObtenidas(estado, caso) → objetos de datos en orden de obtención

// acusacion.js
vistaAcusacion(estado, caso) → { disponible, estado, errores, maxErrores, fijados: [ { n, pregunta, resumen } ],
                                  paso: { n, tipo, pregunta, instruccion, opciones?, subpreguntas?, admitePiezas } | null }
   // nunca incluye correcta, exige, validas, menores ni textos del desenlace; opciones barajadas con barajar(…, semilla + n)
responderPaso(estado, caso, respuesta) → { estado, resultado: { tipo: 'aceptado'|'rechazado'|'no-probado'|'resuelto'|'invalida',
                                   objecion?, n, desenlace?, fracaso? } }
   // respuesta: opcion   { opcion: 'C', piezas: ['P01',…] }
   //            pareja   { declaracion: 'D08', pista: 'P13' }
   //            multiple { subrespuestas: ['B','A','B'], piezas: [...] }
   //            nombre   { opcion: 'isabel' }
reintentarReconstruccion(estado, caso) → { estado, resultado: { tipo: 'reiniciada'|'invalida' } }
barajar(lista, semilla) → lista   // mulberry32, determinista

// guardado.js
VERSION_GUARDADO = 1
claveGuardado(casoId) → 'mondragon.partida.' + casoId
cargarPartida(almacen, caso) → { estado: Estado|null, aviso: null|'corrupta'|'version' }
guardarPartida(almacen, estado) → boolean
borrarPartida(almacen, casoId) → void

// estadisticas.js   (clave 'mondragon_save', forma heredada { totalScore, casesSolved, accuracy } + resueltos)
leerEstadisticas(almacen) → { totalScore, casesSolved, accuracy: number[], resueltos: string[] }
registrarResolucion(almacen, { casoId, puntaje, precision }) → estadisticas   // idempotente por casoId
calcularResultado(estado, caso) → { puntaje: 0..100, precision: 0..100 }

// preferencias.js   (clave 'mondragon.preferencias', común a todos los casos)
leerPreferencias(almacen) → { version: 1, silencio: boolean, volumen: number }   // por defecto { silencio:false, volumen:0.5 }; volumen acotado a 0..1
guardarPreferencias(almacen, cambios) → preferencias                              // mezcla, acota, devuelve el resultado

// validador.js
validarCaso(datos) → { errores: string[], avisos: string[] }
simular(caso, { forzarConfianza: null|'cerrado', capituloMax: 4 }) → { estado, alcanzados: { pistas, declaraciones, deducciones, temas } }
```

`almacen` es cualquier objeto con `getItem`, `setItem` y `removeItem`. Toda llamada va dentro de `try/catch`: un almacén que lanza excepciones no rompe nada.

#### C3. Controlador (`src/app/partida.js`) y nube (`src/app/nube.js`)

```js
crearPartida({ caso, almacen, nube = null, semilla = (Math.random()*2**32)>>>0, ahora = () => Date.now() }) → {
  get estado(),              // copia
  restaurada: boolean, aviso: null|'corrupta'|'version',
  suscribir(fn) → desuscribir,   // fn({ accion, resultado, estado })
  ejecutar(accion, ...args) → resultado,
     // accion ∈ 'verTema' | 'confrontar' | 'relacionar' | 'avanzarCapitulo' | 'pagarAyuda' | 'escribirNotas'
     //          | 'responderPaso' | 'reintentarReconstruccion'
     // después de cada acción: guardarPartida, nube?.guardar(estado), avisar a suscriptores.
     // si resultado.tipo === 'resuelto' y !completadoRegistrado: registrarResolucion + nube?.completar(...) + marca + guarda.
  reiniciar() → void         // borrarPartida + crearEstado nuevo; no toca mondragon_save ni mondragon.preferencias
}
crearNube(casoId) → { guardar(estado), completar({ puntaje, ayudas, pistas, segundos }) }
   // import() perezoso de ../supabase/auth.js y ../supabase/sync.js; si supabaseEnabled es false, no hace nada;
   // guardar con debounce de 2000 ms; completar llama recordCompletion({ caseId, score: puntaje, correct: true,
   // accused: acusacion.pasos[5].correcta, hintsUsed, cluesFound, timeTakenSeconds, chapterReached: 4 });
   // todo con .catch(console.warn). Nunca se espera con await desde la UI.
```

#### C4. Recursos visuales y audio (una sola fuente de rutas)

La **fuente única de rutas es `meta.recursos`** (la escribe el programador). `scripts/assets-prompts.json` (hilo principal) y `ASSETS_MANIFEST.md` (especialista-ui) repiten exactamente las mismas rutas, y `tests/recursos.test.mjs` exige que los tres conjuntos sean iguales.

Los archivos van en `public/assets/caso-01/…`. En los datos se escriben **sin barra inicial** (`assets/caso-01/…`) y la UI los resuelve con `import.meta.env.BASE_URL`. Todo es local; el juego no pide nada a internet.

| Tipo | Ruta | Formato | Cuáles |
|---|---|---|---|
| Retrato | `assets/caso-01/retratos/<grupo>-<estado>.webp` | 3:4, 600×800, WebP q≈75, ≤ 80 KB | clodomiro, beatriz, lorenzo, isabel, rodrigo, carmen, marulanda × neutro, reservado, alterado, quebrado (28) |
| Fondo | `assets/caso-01/fondos/<clave>.webp` | 16:9, 1600×900, foco centrado, ≤ 180 KB | `cap1-biblioteca`, `cap2-sala-de-estar`, `cap3-casa-de-noche`, `cap4-biblioteca-amanecer`, `epilogo-dispensario` (5) |
| Objeto | `assets/caso-01/objetos/<pista>-<clave>.webp` | 1:1, 768×768, fondo transparente, ≤ 60 KB | `P09-libreta-llamadas`, `P04-panuelo-bv`, `P05-borrador`, `P06-agenda`, `P19-programa-carmen`, `P17-carta-bogota` (6) |
| Audio | `assets/caso-01/audio/<bucle>.ogg` y `.mp3` | bucle sin cortes, 45 a 90 s, estéreo, ogg q≈4 y mp3 128 kbps | `lluvia-noche`, `tension-interrogatorio`, `piano` (3 × 2 = 6) |

```js
meta.recursos = {
  retratos: { [grupo]: { neutro, reservado, alterado, quebrado } },     // 7 grupos
  fondos:   { 1, 2, 3, 4, epilogo },
  objetos:  { P04, P05, P06, P09, P17, P19 },
  audio: {
    bucles: { lluvia: { ogg, mp3 }, interrogatorio: { ogg, mp3 }, piano: { ogg, mp3 } },
    contextos: { capitulo: 'lluvia', grupoLugar: 'lluvia', grupoPersonaje: 'interrogatorio', acusacion: 'interrogatorio', final: 'piano' }  // D10
  }
}
```

**Disponibilidad sin errores en consola.** `src/data/caso-01/recursos-disponibles.js` (`export default { rutas: [...] }`) lista los archivos que existen de verdad en `public/`. El programador lo crea vacío; el generador lo reescribe escaneando la carpeta (también con `--solo-listar`, sin llamar a la API). La UI **solo pide** rutas que están en `caso.indice.disponibles`; cualquier otra sale directamente como marcador noir o como silencio, sin petición y sin 404. El evento `error` queda como red de seguridad.

Estado del retrato en pantalla (lo calcula la UI, no el motor): abierto → `neutro`, cauto → `reservado`, cerrado → `alterado`. Mientras se muestra la respuesta de una confrontación acertada → `quebrado`; la de una fallida → `alterado`. Marulanda, siempre `neutro`. Es igual para todos los personajes y no señala a nadie.

#### C5. Acciones de la interfaz

- Ningún `on*=` en el HTML, ningún `.onclick =` ni `setAttribute('on…')` en `src/`.
- Todo elemento interactivo lleva `data-accion="<nombre>"` (y `data-id`, `data-grupo` u otros si hace falta). Un único `addEventListener('click')` en `document` despacha. El deslizador de volumen usa `data-control="volumen"` y un listener `input` delegado.
- `src/ui/acciones-nombres.js`: `export const NOMBRES_ACCIONES = ['abrir-grupo','volver-capitulo','ver-tema','avanzar','releer-apertura','pestana','abrir-prueba','elegir-pieza','mostrar-prueba','relacionar','abrir-ayudas','pagar-ayuda','cerrar-dialogo','empezar-de-nuevo','confirmar-reinicio','abrir-acusacion','responder-paso','reintentar','volver-notas','sala-plano','abrir-sonido','alternar-sonido'];`
- `src/ui/acciones.js`: `const MANEJADORES = { 'abrir-grupo': …, … }` con exactamente esas claves; al arrancar, en desarrollo, lanza un error si las claves no coinciden con `NOMBRES_ACCIONES`.
- Ningún texto que exista en los .md se escribe a mano en `src/ui/`: sale de `caso.textos`, `caso.desenlace` y compañía. Los textos genéricos que no están en los docs («Continuar», «Empezar de nuevo», «¿Seguro? Se borrará esta partida.», «Relacionar», «Defender este paso», «Cancelar», «Volver a la colección», «Ayudas», «Sonido», «Silencio», «Volumen») se reúnen en una constante `UI` dentro de `src/ui/texto.js`.

#### C6. Propiedad de archivos

Cada archivo tiene un solo dueño, el de la lista de la sección 2. Si uno necesita algo de un archivo ajeno, lo pide al hilo principal; no lo edita. Los tests (programador) pueden **leer** archivos de la UI y del hilo principal.

Orden: P1 → P2 → P3 → P4 → P5 (programador). U1 y U2 pueden empezar en paralelo con P1–P3. Desde U3, la UI necesita P4, P5 y P7 terminados. P8 corre al final de P7. H1 (hilo principal) va después de P2. P9 corre cuando la UI y H1 hayan terminado.

---

### 3.1 Programador

**P1. Infraestructura y prueba fuera de Drive**
1. `scripts/probar-fuera-de-drive.sh` (bash, `set -euo pipefail`):
   - `ORIGEN` = carpeta padre del script; `DESTINO="${MONDRAGON_COPIA:-$HOME/mondragon-local}"`.
   - `rsync -a --delete --exclude node_modules --exclude dist --exclude .git "$ORIGEN"/ "$DESTINO"/`. Los excluidos quedan protegidos en el destino; `.env.local` sí se copia (no entra en `dist/` porque Vite solo expone variables `VITE_`).
   - `cd "$DESTINO"`; `npm ci` si `package-lock.json` es más nuevo que `node_modules/.package-lock.json` o si no existe `node_modules`.
   - Según `$1`: vacío → `npm run build && npm test` (el build va primero para que `secretos.test` revise `dist/`); `dev` → `npm run dev`; `preview` → `npm run build && npm run preview`.
2. Una sola vez, en la copia (`bash scripts/probar-fuera-de-drive.sh` primero, luego `cd ~/mondragon-local`): `npm install @fontsource/im-fell-english @fontsource/cormorant-garamond @fontsource/josefin-sans`. Después copiar **solo** `package.json` y `package-lock.json` de vuelta a `RAIZ`. **Nunca correr `npm install` dentro de `RAIZ`.**
3. Scripts de `package.json`: `"test": "node --test tests/*.test.mjs"`, `"datos": "node scripts/convertir-guion.mjs"` (el script usa `process.argv[2] ?? 'caso-01'`), `"local": "bash scripts/probar-fuera-de-drive.sh"`. Los demás se quedan igual. El script del generador lo añade el hilo principal en H1.
4. `vite.config.js`: `input` = `{ main: index.html }` más cada `caso-*/index.html` y `caso-*/coming-soon.html` encontrados con `fs.readdirSync(__dirname)` (clave = nombre de carpeta + archivo, sin guiones). Se conservan `base`, `server` y `outDir`.
5. `README.md`: sección «Probar en local» con tres comandos (`npm test` se puede correr en Drive porque no usa dependencias, `npm run local`, `npm run local -- dev`) y la estructura nueva de carpetas.
- **Acepta:** el build termina en la copia con las páginas actuales; `RAIZ/node_modules` no existe.
- **Verifica:** `bash "RAIZ/scripts/probar-fuera-de-drive.sh" && test ! -d "RAIZ/node_modules"`

**P2. Datos hechos a mano**
1. `src/data/caso-01/meta.js`: `export default { prefijos: { ESC:'escena', CLO:'clodomiro', BEA:'beatriz', LOR:'lorenzo', ISA:'isabel', ROD:'rodrigo', CAR:'carmen', REG:'registros', MAR:'marulanda' }, gruposSinPersonaje: { escena:'lugar', registros:'lugar', marulanda:'testigo' }, personajes: { clodomiro:{nombre:'Clodomiro Pérez',genero:'m'}, beatriz:{nombre:'Beatriz Villanueva',genero:'f'}, lorenzo:{nombre:'Lorenzo Gaviria',genero:'m'}, isabel:{nombre:'Isabel Montoya',genero:'f'}, rodrigo:{nombre:'Rodrigo Salcedo',genero:'m'}, carmen:{nombre:'Carmen Vélez',genero:'f'}, marulanda:{nombre:'Doctor Marulanda',genero:'m'}, augusto:{nombre:'Augusto Villanueva Leal',genero:'m',victima:true} }, recursos: {…exactamente según C4, 39 imágenes y 6 audios} }`. Sin texto narrativo.
2. `src/data/caso-01/plano.js`, sacado del plano ASCII del doc 01. Norte arriba, `viewBox: '0 0 400 250'`:
   - `salas: [ {id:'sala-estar', nombre:'Sala de estar', x:0,y:0,w:110,h:70}, {id:'comedor', nombre:'Comedor', x:110,y:0,w:100,h:70}, {id:'office', nombre:'Office', detalle:'llaves, lavadero', x:210,y:0,w:90,h:70}, {id:'cocina', nombre:'Cocina y bodega', x:300,y:0,w:100,h:70}, {id:'salon', nombre:'Salón de música', detalle:'piano', x:0,y:70,w:110,h:110}, {id:'vestibulo', nombre:'Vestíbulo', detalle:'escalera, teléfono', x:110,y:70,w:100,h:110}, {id:'corredor', nombre:'Corredor este', x:210,y:70,w:190,h:40}, {id:'tocador', nombre:'Tocador', x:210,y:110,w:90,h:70}, {id:'biblioteca', nombre:'Biblioteca', x:300,y:110,w:100,h:70}, {id:'galeria', nombre:'Galería cubierta', detalle:'hacia el jardín', x:0,y:180,w:400,h:45} ]`
   - `puertas: [ {id:'P1', entre:['salon','galeria'], x:45,y:180,w:20}, {id:'P2', entre:['biblioteca','galeria'], x:340,y:180,w:20} ]`
   - `rosa: { norte:'Norte', sur:'Sur' }`
   - `acusticaPorSala: { biblioteca: [0,1], tocador: [2], corredor: [2] }` (índices de `caso.acustica`).
   - Los textos de las salas son subcadenas del doc 01 en otra caja de letra. La prueba de fidelidad compara sin distinguir mayúsculas.
3. `src/data/caso-01/recursos-disponibles.js`: `export default { rutas: [] };` (lo reescribe el generador; formato fijo: un arreglo ordenado de rutas sin barra inicial).
- **Acepta:** los tres archivos se importan en Node sin errores y no contienen funciones.
- **Verifica:** `cd "RAIZ" && node -e "import('./src/data/caso-01/meta.js').then(m=>import('./src/data/caso-01/plano.js').then(p=>console.log(Object.keys(m.default),p.default.salas.length)))"` → imprime las claves y `10`.

**P3. Conversor determinista `scripts/convertir-guion.mjs`**
- Exporta `convertir({ md01, md02, md03, meta }) → { datos, cobertura: { sinClasificar: [ {doc, linea, texto} ] } }` (pura) y, si se ejecuta como script (`casoId = process.argv[2] ?? 'caso-01'`), lee `docs/<casoId>/0{1,2,3}-*.md` y `src/data/<casoId>/meta.js` y escribe `src/data/<casoId>/guion.generado.js` así: comentario `// GENERADO por scripts/convertir-guion.mjs. No editar. Fuente: docs/<casoId>/` + `export default ` + `JSON.stringify(datos, null, 2)` + `;\n`. Sale con código 1 si `sinClasificar` no está vacío. Sin fechas ni nada que cambie entre corridas; `fuentes` guarda el sha256 de cada .md.
- Gramática del doc 02 (cada línea no vacía cae en una sola clase: texto emitido, código, encabezado o meta permitida):
  - `# Capítulo <romano> · <título>` → capítulo. El `### …` siguiente → `lugar`. Una línea `` `pide:…` `` justo debajo → `requisitos`. Los párrafos hasta el próximo `##` o `---` → `apertura`.
  - `## Cierre del capítulo I` + `` `pide:…` `` → `requisitos` del capítulo II; sus párrafos → `cierre` del capítulo I.
  - `## <Nombre>` que coincide con `meta.personajes[*].nombre` → grupo personaje. La línea `*Empieza <estado>… Cerrado: «…»*` → `confianzaInicial` (primer `abiert[oa]|caut[oa]|cerrad[oa]`, normalizado a masculino) y `rehuso` (el `«…»`).
  - `## Examen de la escena`, `## Registros` y `## El legista` → título del grupo de lugar o testigo correspondiente. `## Más sobre la salud del patrón` → encabezado sin grupo (los temas van por prefijo).
  - `### <ID> · <título>` con ID `^(ESC|CLO|BEA|LOR|ISA|ROD|CAR|REG|MAR)-\d{2}$` o `^CF-[A-Z]{3}-\d$` → tema o confrontación. El grupo sale del prefijo (`meta.prefijos`). La línea de código siguiente se parte por ` · ` en `cap:n`, `pide:a,b`, `da:x`, `conf:-1`, `solo:abierto`. Una línea de código suelta dentro del cuerpo (`` `da:D14` ``) se suma a `da`.
  - Cuerpo: `**Quien:** resto` → `dialogo` (resto literal, con sus `*acotaciones*`); línea entera `*…*` → `acotacion`; líneas `> …` consecutivas → un `documento`; el resto → `narracion`.
  - `CF-*`: `tipo:'confrontacion'`, `modo: pide.length === 2 ? 'prueba' : 'pregunta'`.
  - `### Confrontación que no encaja` → `grupo.fallo`; el `` `conf:-1` `` del final de la línea va a `fallo.conf`.
  - `# Desenlace`: `### Si la reconstrucción se sostiene` (meta) → `exito`; `### Epílogo · Ocho de la mañana` → `epilogo.titulo` + párrafos; `### Si no se sostiene (tercer error acumulado)` (meta) → `fracaso.parrafos`; de `**Caso no probado.** No se revela al culpable.` se saca `titulo`; de `Botones: *A* · *B*. …` se sacan `botones`.
  - Meta permitida (constante `META_PERMITIDA` con cada línea **literal**): la línea 2 `## Paso 4A, pendiente de aprobación`, el párrafo «**Cómo leerlo.** …», el párrafo «Confianza: …», `*Las siete zonas son obligatorias.*`, `*Se abre la acusación razonada (ver documento 03). …*` (marca `abreAcusacion:true`), los dos `### Si…` y los restos de las líneas «Caso no probado» y «Botones». Si una línea meta cambia en el .md, la conversión falla y obliga a revisarla.
- Gramática del doc 03:
  - Tabla «Las 23 pistas» → `pistas`. Tabla «Declaraciones» → `declaraciones` (`grupo` = personaje cuyo nombre empieza por `quien`). Tabla «Las 9 deducciones» → `deducciones`. `Piezas que no casan: «…»` → `deduccionFallida`.
  - `### <n>. <pregunta>` → paso. `- A. texto` → opción; el `**…**` marca `correcta` y se quita. `Exige: …` → `exige`; `Objeción: «…»` → `objecion`. `Valen: Dxx con Pyy, …` → `validas`. `Para D01, … con su desmentido: «…»` → `menores.objecion`; `menores.parejas` se **deriva** de la confrontación `modo:'prueba'` cuyo `pide` contiene cada D (falla si no hay exactamente una). `Para cualquier otra pareja: «…»` → `objecion`. Las líneas `**Título**` dentro del paso 5 → subpreguntas. La línea de nombres del paso 6 se parte por `, `; cada nombre se mapea a su id con `meta.personajes`; el que lleva `**` es `correcta`. Línea suelta sin prefijo dentro de un paso → `instruccion`.
  - Tabla «Ayudas» → `ayudas` con id `AY-<cap>-<k>`.
  - Tabla «Textos de interfaz» → `textos`. Se quitan los `«»` de las celdas. `(se ajusta el género)` → `ajustaGenero`. `(aparece tras CAR-03)` → `planoNota.tras`.
  - `maxErrores` (3), `sobrantes` (2) y `maxAyudas` (3) son constantes del conversor, y el conversor exige que el doc 03 contenga literalmente «Al tercer error», «sin más de dos sobrantes» y «Tres por partida». Si alguna frase falta, falla.
  - Meta permitida del doc 03: los párrafos de reglas («El texto de cada ficha…», «Se anotan aparte…», «El jugador elige las piezas…», «X1 parece absolver…», «Seis pasos que se defienden…», «Tres por partida…» y las viñetas de «Errores»).
- Doc 01: **solo** la tabla bajo `## Personas` (`edad` numérica o `null`; `id` y `genero` desde `meta.personajes`) y la tabla que empieza por `| Dónde se escucha |`. No se clasifica ninguna otra línea del doc 01.
- `src/data/caso-01/index.js`: `import guion from './guion.generado.js'; import meta from './meta.js'; import plano from './plano.js'; import disponibles from './recursos-disponibles.js'; export default { ...guion, meta, plano, disponibles };`
- **Acepta:** la salida contiene 23 pistas, 16 declaraciones, 9 deducciones, 64 temas, 15 confrontaciones (14 `prueba` + 1 `pregunta`), 8 ayudas y 6 pasos; `sinClasificar` está vacío; dos corridas seguidas dan un archivo idéntico byte a byte.
- **Verifica:** `cd "RAIZ" && npm run datos && shasum -a 256 src/data/caso-01/guion.generado.js && npm run datos && shasum -a 256 src/data/caso-01/guion.generado.js` (los dos hashes coinciden)

**P4. Motor: `caso.js`, `estado.js`, `reglas.js`, `acusacion.js`, `index.js`** (firmas en C2)
- Confianza: orden `['cerrado','cauto','abierto']`, con piso y techo. Valores iniciales de `grupo.confianzaInicial`; los grupos sin confianza no aparecen en `estado.confianza`.
- `verTema`: es `invalida` si el tema no está en `temasDe`. Es `rehusa` si `grupo.tipo === 'personaje'` y está cerrado y `tema.tipo === 'tema'` y `da` está vacío y el id no está en `indice.requeridos` (D1); en ese caso devuelve `bloques: [{ tipo:'dialogo', quien:<nombre corto>, texto: grupo.rehuso }]` y **no** lo marca como visto. Si responde, la primera vez marca el tema como visto, suma `da` y aplica `conf`. Volver a verlo no repite efectos.
- `confrontar`: es `invalida` si las piezas no son exactamente 2, si son iguales o si falta alguna en el estado. Busca entre `cfPorGrupo` (modo `prueba`) la que tenga el mismo **conjunto** `pide`. Si la encuentra con `cap > capitulo` → `no-disponible`, sin efecto. Si ya estaba vista → `repetida`, con los bloques y sin efectos. Si es la primera vez → `acierto`: la marca, suma `da` y sube un nivel. Si no hay ninguna → `fallo`: `grupo.fallo.bloques` y `conf -1`. Responde siempre, aunque el personaje esté cerrado.
- `relacionar`: las piezas tienen que estar todas obtenidas y sin repetir (si no, `invalida`). Una deducción con el mismo conjunto exacto → `deduccion` o `repetida`. Si no hay ninguna → `no-casan` con `texto: caso.deduccionFallida`.
- `avanzarCapitulo`: si `capitulo === 4` → `ultimo`. Si `cumple(requisitos del capítulo siguiente)` → `avanza`, con `cierre` del capítulo actual y `apertura` del nuevo. Si no → `bloqueado` con `textos.capituloBloqueado`, sin decir qué falta.
- Disponibilidad: un tema con `cap ≤ capitulo` sigue disponible en todos los capítulos posteriores, así que en el IV se puede volver a registros y careos.
- Ayudas: disponibles las de `capitulo ≤ estado.capitulo`; como máximo `maxAyudas` pagadas; cada una se paga una vez.
- `acusacion.js`: `disponible = capitulo === 4`. Aceptación:
  - `opcion`: `opcion === correcta` y `exige ⊆ piezas` y `|piezas \ exige| ≤ sobrantes`. Antes de comprobar, las piezas se filtran a pistas obtenidas.
  - `pareja`: si el par está en `validas` → aceptado; si está en `menores.parejas` → rechazado con `menores.objecion`; si no, rechazado con `objecion`.
  - `multiple`: todas las `subrespuestas` correctas más la regla de piezas.
  - `nombre`: `opcion === correcta`.
  - Si se acepta, se añade a `fijados` y `paso + 1`; si `n === 6` → `resuelto`, `estado.resuelto = true`, y el resultado trae `desenlace: { exito, epilogo }`.
  - Si se rechaza, `errores + 1` y `erroresTotales + 1`. Al llegar a `maxErrores` → `no-probado`, con `fracaso` en el resultado y sin el nombre de nadie.
  - `reintentarReconstruccion` solo funciona en `no-probado`: paso 1, `fijados: []`, `errores: 0`, `semilla` = siguiente LCG `(s*1103515245+12345)>>>0`, `intentos + 1`. Conserva todo lo demás.
  - El jugador puede salir de la acusación y volver: el estado persiste tal cual.
- **Acepta:** `node -e` importa `src/engine/index.js` sin errores; `grep` no encuentra ids del caso en el motor.
- **Verifica:** `cd "RAIZ" && node -e "import('./src/engine/index.js').then(m=>console.log(Object.keys(m).length))" && ! grep -RInE "caso-01|Isabel|Beatriz|CF-|ESC-|P[0-9]{2}" src/engine`

**P5. `guardado.js`, `estadisticas.js` y `preferencias.js`**
- `cargarPartida`: si no hay clave → `{ estado: null, aviso: null }`. Si el JSON es inválido → copia el texto crudo a `claveGuardado + '.corrupta'` y devuelve `aviso: 'corrupta'`. Si `version !== 1` y no hay migración en `MIGRACIONES` (objeto vacío por ahora) → misma copia y `aviso: 'version'`. Si todo está bien → `normalizarEstado`.
- `guardarPartida` pone `actualizadoMs` (que recibe del controlador) y devuelve `false` si el almacén lanza un error.
- `leerEstadisticas` tolera que `mondragon_save` no exista, sea JSON roto o traiga tipos raros (números no finitos → 0, `accuracy` filtrada a números, `resueltos` a strings). Nunca lanza.
- `registrarResolucion`: si `casoId` ya está en `resueltos`, devuelve sin cambios. Si no, `casesSolved + 1`, `totalScore + puntaje`, `accuracy.push(precision)` y `resueltos.push(casoId)`, conservando cualquier otro campo del objeto guardado.
- `calcularResultado` según D6. **No se borran** `mondragon_save` ni `mondragon_notes_c1`; la segunda simplemente se ignora.
- `preferencias.js` según C2: lectura tolerante (JSON roto o tipos raros → valores por defecto), `volumen` acotado a 0..1, nunca lanza.
- **Verifica:** lo cubre `tests/guardado.test.mjs` (P8).

**P6. `validador.js`**
- `validarCaso` agrega errores con el id culpable:
  - Referencias: todo id en `pide`, `da`, `piezas`, `exige`, `validas`, `menores`, `origen`, `requisitos` y `planoNota.tras` existe.
  - Huérfanos: cada pista y declaración tiene al menos un tema que la da; el `origen` de cada pista la da de verdad; el `grupo` de cada declaración es el del tema que la da. Una pista que nadie usa en deducciones, confrontaciones, acusación o puertas → aviso.
  - Alcance: `simular(caso)` alcanza las 23 pistas, las 16 declaraciones, las 9 deducciones, todos los temas, el capítulo 4 y todo lo que exige la acusación.
  - Puertas: para cada capítulo n ≥ 2, `simular(caso, { capituloMax: n−1 })` cumple `requisitos` de n.
  - Bloqueo por confianza cerrada: `simular(caso, { forzarConfianza:'cerrado' })` alcanza lo mismo salvo los temas `solo:'abierto'`, y además `notaPlanoVisible`.
  - Ningún `pide` ni `requisitos` nombra un tema `solo:'abierto'`.
  - Cada ruta de `disponibles.rutas` está en `meta.recursos`.
  - Los datos no contienen funciones.
- `simular` usa las funciones reales de `reglas.js`. En bucle hasta que nada cambia: ver todo tema disponible no visto; confrontar con el `pide` de cada CF modo `prueba` cuyas piezas ya se tienen; relacionar las piezas de cada deducción posible; avanzar si se puede y si `capitulo < capituloMax`. Con `forzarConfianza`, después de cada acción pone todas las confianzas en ese valor.
- **Verifica:** `cd "RAIZ" && node -e "Promise.all([import('./src/engine/index.js'),import('./src/data/caso-01/index.js')]).then(([m,d])=>{const r=m.validarCaso(d.default);console.log(r.errores);process.exit(r.errores.length?1:0)})"` → `[]`

**P7. `src/app/partida.js` y `src/app/nube.js`** (contrato C3)
- `partida.js` no importa nada de `src/supabase/` ni toca el DOM. Al crearse: `cargarPartida`; si devuelve `null`, `crearEstado`. `restaurada = estado !== null`.
- `nube.js` es el único archivo que importa `src/supabase/`, y lo hace con `import()` dinámico.
- **Verifica:** lo cubre `tests/recorrido.test.mjs`.

**P8. Pruebas** (`node:test` y `node:assert/strict`; sin dependencias)
- `tests/apoyo/almacen-falso.mjs`: `crearAlmacen({ fallar = false })`, un `Map` con `getItem`, `setItem` y `removeItem`, más una opción que lanza en cada llamada.
- `fidelidad.test.mjs`:
  - (a) `convertir(...)` sobre los .md actuales es igual (`deepStrictEqual`) al export de `guion.generado.js`.
  - (b) `cobertura.sinClasificar` está vacía.
  - (c) cada string de los datos generados es subcadena de su .md de origen (y los nombres de salas de `plano.js`, del doc 01, sin distinguir mayúsculas).
  - (d) los conteos de P3.
  - (e) ninguna línea del doc 01 fuera de las dos tablas aparece en `guion.generado.js`. Se prueba con todas las filas de «Cronología» y «Noche del martes» y con los párrafos de «La verdad».
  - (f) los datos no contienen funciones.
  - (g) los estados iniciales de D3.
- `validador.test.mjs`:
  - `validarCaso(datos).errores` vacío.
  - Cada mutación sobre una copia produce el error esperado: quitar `da:['P08']` de CLO-02; poner `pide:['ZZZ']` en un tema; poner `pide:['BEA-07']` en un tema; añadir `P14` (de cap 3) a los `requisitos` del capítulo III; meter en `disponibles.rutas` una ruta que no está en `meta.recursos`.
  - Con `confianzaInicial:'cerrado'` en los seis personajes, `errores` sigue vacío (prueba D1).
- `motor.test.mjs`:
  - Rehúso solo con cerrado, sin `da` y no requerido (BEA-04 tras BEA-06, con Beatriz en cerrado).
  - BEA-06 responde aunque Beatriz esté cerrada y su `conf:-1` se aplica una sola vez.
  - ISA-01 responde con Isabel cerrada.
  - CAR-03 responde con Carmen cerrada.
  - Confrontación acertada: +1. Repetida: sin cambio. Fallida: −1. Piso y techo de la escala.
  - `solo:abierto` oculto salvo con el personaje abierto.
  - CF-LOR-2 aparece en `temasDe` al tener P23 y nunca se rehúsa.
  - Confrontar en capítulo 2 con un par de cap 3 → `no-disponible`.
  - Puertas: avanzar sin requisitos → `bloqueado` con el texto y sin detalles; ESC-01 y REG-01 siguen disponibles en el capítulo 4.
  - Deducciones: conjunto exacto, superconjunto → `no-casan`, repetida.
  - Ayudas: texto `null` sin pagar; máximo 3; capítulo.
  - Nota del plano: visible solo tras CAR-03.
- `acusacion.test.mjs`:
  - Exige más 0, 2 y 3 sobrantes (aceptado, aceptado, rechazado).
  - Opción equivocada con piezas correctas → rechazado.
  - Paso 3: las 5 parejas válidas; D01+P20 → objeción de mentira menor; D12+P17 → objeción general (D5).
  - Paso 5: una subrespuesta mal → rechazado.
  - Los errores se suman entre pasos; al tercero → `no-probado` y `JSON.stringify(resultado)` no contiene «Isabel» ni ningún párrafo de `desenlace.exito`.
  - `reintentar` deja `paso 1`, `errores 0` y conserva pistas, declaraciones, deducciones y notas.
  - `JSON.stringify(vistaAcusacion(...))` no contiene `correcta`, `exige`, `validas` ni `menores` en ningún paso.
  - Con la misma semilla, mismo orden de opciones; con otra semilla, al menos un paso cambia de orden.
  - `vistaAcusacion` antes del capítulo 4 → `disponible: false`.
- `guardado.test.mjs`:
  - Ida y vuelta completa (capítulo, vistos, pistas, declaraciones, deducciones, confianza, ayudas, notas, acusación con fijados, errores y semilla).
  - JSON roto → `aviso 'corrupta'` y copia en `.corrupta`.
  - `version: 99` → `aviso 'version'`.
  - Ids desconocidos se filtran al restaurar.
  - `mondragon_save` con `"basura"`, `{"totalScore":"x"}` y la forma vieja válida → `leerEstadisticas` no lanza y conserva los valores válidos.
  - `registrarResolucion` es idempotente.
  - Preferencias: valores por defecto, ida y vuelta, `volumen: 7` → 1, JSON roto → por defecto; `reiniciar()` de la partida no las toca.
  - Un almacén que lanza en cada llamada no rompe `crearPartida`, `ejecutar` ni `leerPreferencias`.
- `recorrido.test.mjs`:
  - **Ganador**, con `crearPartida` y almacén falso; la secuencia va escrita en el test como constante:
    - Cap I: ESC-01…ESC-07; `avanzarCapitulo`.
    - Cap II: CLO-01…10, BEA-01…05 y luego BEA-06, LOR-01…06, ISA-01…08, ROD-01…06, CAR-01…06; `avanzarCapitulo`.
    - Cap III: REG-01…05, CLO-11, CLO-12, relacionar X1…X9 cuando haya piezas, MAR-01…03, las 14 CF de prueba con su `pide` (CF-BEA-1 antes de CF-BEA-2 antes de CF-ROD-2; CF-ROD-1 antes de CF-ROD-2; CF-LOR-1 antes de CF-LOR-2), BEA-07 e ISA-09 si están abiertos; `avanzarCapitulo`.
    - Acusación: paso 1 `{opcion:'C', piezas:['P01','P02','P10']}`, paso 2 `{opcion:'C', piezas:['P08','P13','P14','P16']}`, paso 3 `{declaracion:'D08', pista:'P13'}`, paso 4 `{opcion:'D', piezas:['P01','P12','P17']}`, paso 5 `{subrespuestas:['B','A','B'], piezas:['P08','P11','P15','P18','P20']}`, paso 6 `{opcion:'isabel'}` → `resuelto`.
    - Comprobar: `mondragon_save` actualizado una sola vez aunque se llame dos veces; en mitad del capítulo III, un `crearPartida` nuevo con el mismo almacén da `restaurada: true` y un estado igual.
  - **Fallido**: hasta el capítulo 4 y tres pasos 1 rechazados → `no-probado`; ningún texto de `resultado` ni de `vistaAcusacion` contiene el nombre del culpable; `reintentarReconstruccion` → paso 1 con lo investigado intacto; `reiniciar()` borra la partida y deja `mondragon_save` intacto.
- **Verifica:** `cd "RAIZ" && node --test tests/fidelidad.test.mjs tests/validador.test.mjs tests/motor.test.mjs tests/acusacion.test.mjs tests/guardado.test.mjs tests/recorrido.test.mjs`

**P9. `tests/html.test.mjs`, `tests/recursos.test.mjs` y `tests/secretos.test.mjs`** (cuando la UI y H1 estén terminados)
- `html.test.mjs`:
  - En `index.html`, `caso-*/*.html` y `src/**/*.js`: ningún atributo `/\son[a-z]+\s*=/i` en el HTML; ningún `.onclick`, `onsubmit`, `setAttribute('on` ni `window.<fn> =` en JS; ningún `fonts.googleapis` ni `fonts.gstatic`; ningún `http(s)://` en los HTML (se permite `mailto:`).
  - Todo `data-accion="x"` (o `dataset.accion = 'x'`) del HTML y de `src/ui/**` está en `NOMBRES_ACCIONES`, y cada nombre aparece como clave en `src/ui/acciones.js` (regex `['"]?nombre['"]?\s*:`).
  - Ningún archivo de `src/ui/` contiene literalmente «Mostrar una prueba», «No quiere seguir hablando», «Quedan cosas por ver», «Caso no probado», «Volver a mis notas» ni el nombre completo del culpable.
  - `src/caso-01/game.js` no existe.
- `recursos.test.mjs`:
  - El conjunto de rutas de `meta.recursos` (39 imágenes y 6 audios), el de `scripts/assets-prompts.json` (campo `ruta` de `imagenes` y `audio`) y el de `ASSETS_MANIFEST.md` (regex `assets/caso-01/[^\s|`)]+`) son **idénticos**.
  - Cada ruta de `recursos-disponibles.js` existe en `public/` y está en `meta.recursos`.
  - Ningún archivo en `public/assets/caso-01/` falta en `recursos-disponibles.js` (avisa si alguien añadió un archivo sin volver a listar).
  - Ninguna ruta de `src/ui/**` ni de los datos empieza por `http`.
- `secretos.test.mjs`:
  - En `src/**` y, si existe, en `dist/**` (si no, ese subtest se marca `skip`): no aparece `GEMINI_API_KEY`, `VITE_GEMINI`, `generativelanguage.googleapis.com` ni ninguna cadena con forma de clave de Google (`/AIza[0-9A-Za-z_\-]{35}/`).
  - Si `.env.local` existe y define `GEMINI_API_KEY`, su valor no aparece en ningún archivo de `src/`, `dist/`, `public/` ni `scripts/`.
  - `.gitignore` contiene `.env.local`.
  - Solo `scripts/generate-assets.mjs` menciona `GEMINI_API_KEY`, y ningún archivo de `src/` importa desde `scripts/`.
- **Verifica:** `bash "RAIZ/scripts/probar-fuera-de-drive.sh"` (build y después las 9 pruebas, con `dist/` presente)

### 3.2 Hilo principal (no se delega)

**H1. Generador de ilustraciones y audio** (después de P2; antes de P9)
- `scripts/assets-prompts.json`: `{ "caso": "caso-01", "salida": "public", "imagenes": [ { "ruta", "tipo": "retrato|fondo|objeto", "proporcion", "ancho", "alto", "maxKB", "prompt" } ], "audio": [ { "ruta", "formato": "ogg|mp3", "bucle": true, "segundos", "prompt" } ] }`. Las rutas se copian **tal cual** de `meta.recursos` (39 + 6); los prompts parten de las descripciones de `ASSETS_MANIFEST.md`.
- `scripts/generate-assets.mjs`:
  - Lee `GEMINI_API_KEY` **solo** analizando `.env.local` con `fs` (sin `process.env` heredado ni otros archivos). Nunca la imprime ni la escribe. El nombre **no** lleva prefijo `VITE_`, así que Vite no la expone aunque alguien la mueva.
  - Escribe en `public/<ruta>`, convierte a WebP o a ogg/mp3 dentro de los límites de C4, se salta lo que ya existe salvo con `--forzar`, y al final reescribe `src/data/caso-01/recursos-disponibles.js` escaneando `public/assets/caso-01/`.
  - `--solo-listar`: solo reescanea y reescribe la lista, sin llamar a la API.
  - Si la API no genera algún tipo (por ejemplo, audio), lo omite: el juego queda en silencio.
  - Se ejecuta en la copia fuera de Drive y se copian de vuelta `public/assets/caso-01/` y `recursos-disponibles.js`.
- Añade a `package.json` el script `"assets": "node scripts/generate-assets.mjs"` (único cambio del hilo principal en ese archivo; coordinar con el programador para no pisar P1).
- **Verifica:** `cd ~/mondragon-local && node scripts/generate-assets.mjs --solo-listar && node --test tests/recursos.test.mjs tests/secretos.test.mjs`

---

### 3.3 Especialista-ui

**U1. Fuentes, estilos base y páginas sin Google Fonts**
1. `src/ui/fuentes.js`: importar `@fontsource/im-fell-english/400.css` y `/400-italic.css`; `@fontsource/cormorant-garamond/300.css`, `300-italic`, `400`, `400-italic`, `600`, `600-italic` y `700`; `@fontsource/josefin-sans/300.css`, `400` y `600`. Si algún archivo no existe en el paquete instalado, se usa el peso más cercano disponible y se deja constancia en el commit.
2. `src/ui/estilos/base.css`: las variables de color actuales (`--cream`, `--ink`, `--gold`, `--teal`, `--burgundy`…), las familias, `min-height: 44px; min-width: 44px` para `button`, `[data-accion]` y `a`, `padding` con `env(safe-area-inset-*)`, `@media (prefers-reduced-motion: reduce)` sin animaciones y `:focus-visible` marcado. Móvil primero: el diseño base es para 360 px; desde 900 px, dos columnas.
3. Las 4 páginas: quitar el `<link>` de Google Fonts; meta viewport `width=device-width, initial-scale=1, viewport-fit=cover`; `<script type="module" src="/src/ui/fuentes.js"></script>`.
4. `index.html`: el `<script>` inline pasa a `<script type="module" src="/src/ui/coleccion.js">`, que importa `leerEstadisticas` de `../engine/estadisticas.js` y `../ui/fuentes.js`, y pinta lo mismo que hoy: casos, puntos, precisión, rango con los mismos umbrales y «Resuelto ✓» si `resueltos` incluye `'caso-01'` o, en guardados viejos sin `resueltos`, si `casesSolved > 0`. El resto del HTML y del `<style>` no cambia.
5. `caso-02/coming-soon.html` y `caso-03/coming-soon.html`: se borra el `onsubmit` y el `<script>` inline. El `<form>` lleva `data-asunto` y `data-cuerpo` con el texto que hoy arma cada `mailto` (sin cambiarlo), y `src/ui/proximamente.js` engancha `submit` con `addEventListener`.
- **Acepta:** las 4 páginas cargan sin peticiones externas (pestaña Red vacía de dominios ajenos con `npm run local -- dev`); el build trae `.woff2` en `dist/assets`.
- **Verifica:** `bash "RAIZ/scripts/probar-fuera-de-drive.sh" && ls ~/mondragon-local/dist/assets/*.woff2 | head -3 && ! grep -rl "fonts.googleapis" ~/mondragon-local/dist`

**U2. Shell del caso, acciones y arranque**
1. Reescribir `caso-01/index.html`: `<body data-caso="caso-01">`, sin `<style>` ni JS inline. Estructura:
   - `header.cabecera`: enlace `../index.html`, título del caso, botón `data-accion="abrir-ayudas"` con el contador, botón `data-accion="abrir-sonido"` (oculto si no hay audio disponible) y botón `data-accion="empezar-de-nuevo"`.
   - `main#principal` con las secciones `#vista-capitulo`, `#vista-grupo`, `#vista-acusacion` y `#vista-final`; todas menos una con `hidden`.
   - `nav.pestanas[role=tablist]` con 4 botones `data-accion="pestana" data-id="pistas|declaraciones|libreta|plano"` (etiquetas desde `caso.textos.pestanas`).
   - 4 `section[role=tabpanel]`.
   - `<dialog>`s: `#dlg-ayudas`, `#dlg-prueba`, `#dlg-confirmar` y `#dlg-sonido`.
   - `<script type="module" src="/src/ui/main-caso.js"></script>`.
   - En móvil, la barra de pestañas va fija abajo, con safe-area, y los paneles se abren como hoja; en ≥ 900 px, panel lateral fijo.
2. Borrar `src/caso-01/game.js` y la carpeta `src/caso-01/`.
3. `acciones-nombres.js` y `acciones.js` según C5.
4. `main-caso.js`:
   - `const cargadores = import.meta.glob('../data/*/index.js')`; carga el caso de `document.body.dataset.caso`, llama `prepararCaso`, `crearPartida({ caso, almacen: localStorage, nube: crearNube(caso.id) })`, `crearAudio({ caso, almacen: localStorage })` y monta las vistas.
   - Se suscribe a la partida para volver a pintar.
   - Si `partida.restaurada`, abre el centro del capítulo guardado con la apertura plegada; si no, muestra la apertura del capítulo 1.
   - Si `estado.acusacion.estado` es `no-probado` o `resuelto`, abre directamente la vista correspondiente.
   - Cada vez que cambia la vista, llama `audio.contexto(...)` con la clave de `meta.recursos.audio.contextos`.
5. `texto.js`: `escaparHtml(s)`, `enLinea(s)` (escapa y después convierte `**x**` a `<strong>` y `*x*` a `<em>`), `ajustarGenero(texto, genero)` (solo cambia `dispuesto` por `dispuesta` cuando el género es `f`), y la constante `UI` de C5.
- **Acepta:** la página carga sin errores en consola, con y sin `.env.local`, y con `public/assets/` vacío.
- **Verifica:** `cd "RAIZ" && ! grep -nE "on[a-z]+=" caso-01/index.html && test ! -e src/caso-01/game.js`

**U3. Capítulo, grupos y conversación** (`vistas/capitulo.js`, `vistas/grupo.js`, `recursos.js`)
- **Centro del capítulo:**
  - Fondo del capítulo, etiqueta, título, lugar, `apertura` (botón `releer-apertura`).
  - Tarjetas de `gruposVisibles` (`abrir-grupo`): retrato pequeño 3:4 y, para personajes, el texto de `textos.confianza[confianza]` ajustado por género. **Nunca números ni barras.**
  - Botón «Continuar» (`avanzar`); si el resultado es `bloqueado`, muestra `resultado.texto` y nada más.
  - En el capítulo 4, botón `abrir-acusacion`.
  - Al avanzar se muestran `cierre` y luego `apertura`.
- **Vista de grupo:**
  - Retrato grande 3:4 con el estado de C4, nombre, ficha de `caso.personas` y texto de confianza.
  - Lista de `temasDe` como botones idénticos entre sí. Visto = un discreto «✓» al final; sin color, borde, icono ni orden especial para ningún tema.
  - Si `puedeConfrontar`, un botón `abrir-prueba` con `textos.confrontar`.
  - La respuesta se pinta bloque a bloque con `enLinea`: `dialogo` con el nombre en versalitas, `acotacion` en cursiva, `documento` como hoja de papel, `narracion` como párrafo. Las pistas y declaraciones nuevas se anuncian con un aviso neutro («Anotado: <nombre de la pista>» o «<quien>: <dice>»).
  - `rehusa` muestra el texto de rehúso con el mismo estilo que cualquier respuesta.
  - Sin pensamientos de Mondragón, sin marcas de «clave» y sin puntos de «nuevo».
- `recursos.js`:
  - `retrato(grupo, estado)`, `fondo(capitulo|'epilogo')` y `objeto(pistaId)` devuelven un contenedor con `aspect-ratio` fijo (3/4, 16/9, 1/1).
  - Solo si la ruta está en `caso.indice.disponibles` se crea el `<img loading="lazy" decoding="async">`; si no, sale **directo** el marcador noir, sin petición: degradado oscuro, grano con SVG `feTurbulence`, silueta SVG de busto genérica para retratos, marco con el nombre de la pista para objetos, y el lugar en versalitas para fondos, con el nombre y el estado en texto pequeño.
  - El evento `error` (con `addEventListener`) también cambia al marcador, como red de seguridad.
- **Acepta:** se puede jugar todo el capítulo I y entrar al II en un móvil de 360 px sin desplazamiento horizontal; con `public/assets/` vacío, la pestaña Red no muestra ninguna petición a `assets/caso-01/` y la consola está limpia.
- **Verifica:** `bash "RAIZ/scripts/probar-fuera-de-drive.sh" dev` y recorrido manual del capítulo I en las herramientas de dispositivo (iPhone SE).

**U4. Pestañas y libreta** (`vistas/pestanas.js`)
- **Pistas:** `pistasObtenidas` (nombre, descripción y `objeto(id)` si hay ruta), en orden de obtención.
- **Declaraciones:** `declaracionesObtenidas` (quién y qué dice).
- **Libreta:**
  - `textarea` de notas: `input` con debounce de 500 ms → `ejecutar('escribirNotas', texto)`, y vaciado inmediato en `visibilitychange` (hidden) y en `pagehide`.
  - Debajo, «Relacionar»: chips seleccionables (`elegir-pieza`) de pistas y declaraciones obtenidas y el botón `relacionar`. El resultado `deduccion` agrega la conclusión a la lista de deducciones; `no-casan` muestra `resultado.texto`.
  - La lista de deducciones logradas muestra la conclusión y sus piezas.
- **Plano:** monta `plano.js` (U5).
- Las pestañas son accesibles con teclado (`aria-selected`, flechas).
- **Acepta:** las notas sobreviven a una recarga; una deducción lograda sigue ahí después de recargar.

**U5. Plano SVG interactivo** (`src/ui/plano.js`; sigue siendo SVG hecho en código, sin archivo de imagen)
- `montarPlano(contenedor, caso, estado)` crea un `<svg viewBox>` con `createElementNS` a partir de `caso.plano`:
  - `rect` por sala con `data-accion="sala-plano" data-id`, `role="button"`, `tabindex="0"` y `aria-label`; nombre y `detalle` en `text`.
  - Puertas P1 y P2 dibujadas como hueco en el muro con su etiqueta.
  - Rosa Norte/Sur.
  - Trazo tipo tinta sobre papel, sin colores que destaquen una sala.
- Al tocar una sala se resalta y aparece una ficha con su nombre. Si `notaPlanoVisible`, la ficha añade las filas de `caso.acustica` indicadas en `acusticaPorSala`, y en el plano aparece `textos.planoNota.texto` como rótulo fijo.
- Escala: `width: 100%`, sin desplazamiento horizontal en 360 px; las salas pequeñas siguen siendo tocables (el área de toque se amplía con un `rect` transparente de 44 px mínimo cuando haga falta).

**U6. Confrontar y ayudas** (`vistas/dialogos.js`)
- `#dlg-prueba`: dos listas (declaraciones y pistas obtenidas), selección de **exactamente dos** piezas de cualquier tipo, botón `mostrar-prueba` → `ejecutar('confrontar', grupo, [a, b])`. Pinta el resultado en la vista del grupo con el retrato `quebrado` (acierto) o `alterado` (fallo); `no-disponible` e `invalida` no muestran texto narrativo y dejan el diálogo abierto.
- `#dlg-ayudas`: `ayudasDe` agrupadas por capítulo; las no pagadas como «Ayuda del capítulo <romano>» con botón `pagar-ayuda` (desactivado si `ayudasRestantes === 0`); las pagadas con su texto. El contador de la cabecera muestra `ayudasRestantes`.
- `#dlg-confirmar` para `empezar-de-nuevo`: texto `UI.confirmarReinicio`, `confirmar-reinicio` → `partida.reiniciar()` y vuelta a la apertura del capítulo 1; «Cancelar» cierra.
- `#dlg-sonido`: botón `alternar-sonido` (`aria-pressed`) y `<input type="range" min="0" max="1" step="0.05" data-control="volumen">`, conectados a `audio.alternarSilencio()` y `audio.fijarVolumen(v)`.
- Cada `<dialog>` se cierra con Escape y con `cerrar-dialogo`, y devuelve el foco al botón que lo abrió.

**U7. Acusación y final** (`vistas/acusacion.js`)
- Solo pinta `vistaAcusacion`. Los pasos fijados aparecen como lista resumida; el paso actual muestra:
  - `opcion`: radios con las opciones y selector de pistas.
  - `pareja`: una declaración y una pista.
  - `multiple`: tres grupos de radios y selector de pistas.
  - `nombre`: radios con los seis nombres.
  - Botón `responder-paso`.
- Los pasos posteriores no se ven. Tampoco se muestran letras A–D (el orden está barajado).
- `rechazado`: muestra `objecion` (en el paso 6 no hay texto, D4) y el contador de errores como `n / maxErrores` (aquí sí hay números: no es confianza).
- Hay un botón `volver-notas` siempre visible que lleva a la Libreta sin perder nada.
- `no-probado`: `fracaso.parrafos`, `fracaso.titulo` y dos botones con `fracaso.botones` (`volver-notas` y `reintentar`). No aparece ningún nombre.
- `resuelto`: `#vista-final` con `desenlace.exito`, luego `epilogo` con el fondo `epilogo` y los botones «Volver a la colección» y «Empezar de nuevo» (con confirmación).
- **Acepta:** el recorrido ganador y el fallido de P8 se pueden reproducir a mano; al recargar en mitad del paso 3, los pasos 1 y 2 siguen fijados y las opciones salen en el mismo orden.

**U8. `ASSETS_MANIFEST.md`** (raíz)
- Cuatro tablas (retratos, fondos, objetos, audio) con estas columnas: ruta exacta de C4 (copiada de `meta.recursos`), formato y tamaño o duración, descripción, y tema de origen. El hilo principal usará estas descripciones como base de los prompts.
- Las descripciones salen **solo** de los docs y de la época: Caldas, 1952, estética noir, luz de lámpara y lluvia. No se añaden rasgos ni hechos que no estén escritos.
  - Retratos: la edad y la ficha de «Personas» y lo que el guion muestra de cada uno (Isabel con su broche, sin gafas, CF-ISA-6; Clodomiro de pie y aparte; Carmen al piano; Marulanda callado, legista, con su lámpara en ESC-01).
  - Expresiones: neutro (rostro en reposo, mirada al frente), reservado (boca cerrada, mirada de lado), alterado (ceño y mandíbula tensos), quebrado (mirada baja, hombros caídos).
  - Fondos: el texto de la apertura de cada capítulo y del epílogo.
  - Objetos: la descripción literal de la pista y de su tema (P09 la libreta del teléfono con las tres llamadas de CLO-06; P04 «de lino, doblado a medias, con las iniciales B. V.»; P05 el sobre «Salcedo, abogados» con «Notaría, jueves 18»; P06 la hoja del miércoles 17; P19 el programa con anotaciones a lápiz y la Polonesa tachada; P17 la carta con membrete de Bogotá). Ningún objeto muestra un texto legible distinto del que dice el guion.
  - Audio: lluvia nocturna sobre tejado y vidrio, continua, sin truenos ni voces; tensión de interrogatorio con cuerdas graves o pulsos lentos, sin melodía reconocible; piano solo, lento y en tono menor, **sin** citar el Nocturno de Chopin, para no colar una pista.
- Una nota de exportación: WebP sRGB dentro de los límites de C4, sin texto incrustado, retratos con el rostro en el tercio superior; bucles que empalman sin clic.
- **Acepta:** las 45 rutas de `meta.recursos` (28 retratos, 5 fondos, 6 objetos y 6 audios) están en el manifiesto y coinciden con `assets-prompts.json`; lo comprueba `tests/recursos.test.mjs`.

**U9. Audio** (`src/ui/audio.js`)
- `crearAudio({ caso, almacen }) → { contexto(nombre), alternarSilencio(), fijarVolumen(v), get estado() }`, con `estado = { silencio, volumen, hayAudio, sonando }`.
- Preferencias con `leerPreferencias` y `guardarPreferencias` del motor (D11).
- No se crea ningún `Audio` hasta el primer `pointerdown` o `keydown` del documento (listener `{ once: true }`). Antes, `contexto()` solo recuerda cuál toca.
- Para cada bucle se elige `ogg` si `canPlayType('audio/ogg; codecs=vorbis')` y la ruta está en `disponibles`; si no, `mp3` si está disponible; si no, silencio para ese bucle. `hayAudio = false` si no hay ningún archivo, y entonces el botón `abrir-sonido` queda oculto.
- Un solo bucle suena a la vez (`loop = true`), con fundido de 800 ms al cambiar de contexto (0 ms con `prefers-reduced-motion`). Cada `play()` lleva `.catch(() => {})` para no dejar promesas rechazadas en consola.
- Pausa con `visibilitychange` (hidden) y reanuda al volver si no hay silencio.
- **Acepta:** sin archivos de audio, no hay peticiones ni mensajes en consola y el botón de sonido no aparece; con archivos, nada suena hasta el primer toque y el silencio y el volumen sobreviven a una recarga.

## 4. Casos borde

- **Personaje cerrado antes de ver un tema requerido** (ISA-01, CLO-01, CLO-03, CLO-07, CAR-03): responde igual (D1). Lo prueban `motor.test` y `validador.test`.
- **Beatriz pasa a cerrada con BEA-06** (cauta −1): BEA-04 y BEA-05 se rehúsan si no se vieron antes; no bloquean nada. BEA-07 vuelve tras dos confrontaciones acertadas.
- **Confrontación correcta antes de su capítulo**: `no-disponible`, sin penalización y sin texto. En la práctica el botón no aparece hasta el capítulo III.
- **El mismo par otra vez**: `repetida`, se relee el texto y no cambia la confianza. Piezas iguales o no obtenidas: `invalida`.
- **Clodomiro no tiene confrontaciones**: no aparece «Mostrar una prueba» para él.
- **Deducción con piezas de más**: `no-casan` (el conjunto tiene que ser exacto).
- **Paso 6 rechazado**: sin objeción en los docs (D4), solo sube el contador.
- **Recarga durante la acusación**: se restauran paso, fijados, errores y semilla, así que el orden es el mismo. Tras `no-probado` o `resuelto`, la recarga abre esa pantalla. `recordCompletion` no se repite (`completadoRegistrado`).
- **Almacén no disponible** (modo privado o sin cuota): se juega en memoria; `guardarPartida` devuelve `false` y solo se avisa por consola. Las preferencias de sonido vuelven a los valores por defecto.
- **Guardado corrupto o de otra versión**: se aparta a `.corrupta` y empieza una partida nueva; nunca hay pantalla en blanco.
- **Claves antiguas**: `mondragon_save` se lee de forma tolerante y se escribe conservando sus campos; `mondragon_notes_c1` se ignora; el `case_progress.state` viejo de Supabase nunca se lee (D8).
- **Sin `.env.local` o sin red**: `nube.js` no hace nada o falla en silencio; el juego no espera nunca.
- **Dos pestañas abiertas**: gana la última que guarde. Se acepta; no se sincronizan.
- **Faltan imágenes o audio**: si la ruta no está en `recursos-disponibles.js`, no se pide; marcador noir con la misma proporción o silencio, sin 404 ni mensajes en consola.
- **Alguien copia un WebP a mano sin regenerar la lista**: el juego no lo usa hasta correr `npm run assets -- --solo-listar`; `recursos.test` lo avisa.
- **La lista dice que un archivo existe pero se borró**: `recursos.test` falla; en el navegador, el `error` cambia al marcador.
- **Autoplay bloqueado** (iOS, Android WebView): el audio solo arranca tras un gesto y `play()` rechazado se ignora.
- **La clave de Gemini**: nunca entra en `src/`, `public/` ni `dist/`; `secretos.test` lo revisa en Drive y en la copia después del build.
- **`GH_PAGES=true`**: las rutas de recursos pasan por `import.meta.env.BASE_URL`. Para Capacitor más adelante bastará con `base: './'`; no se cambia ahora.
- **Fuga de la solución**: los datos van en el bundle y se pueden leer en el código fuente. La UI solo usa `vistaAcusacion` y no pinta `desenlace` hasta `resuelto`. No se ofusca nada (fuera de alcance).
- **Edición de los .md sin regenerar**: `fidelidad.test` falla. Edición a mano de `guion.generado.js`: también falla.
- **Se añade una línea nueva de reglas a un .md**: el conversor sale con código 1 y la muestra en `sinClasificar`; hay que clasificarla en `META_PERMITIDA` o en la gramática.
- **Caso II**: `docs/caso-02/0{1,2,3}-*.md` + `src/data/caso-02/{meta,plano,recursos-disponibles,index}.js` + `npm run datos -- caso-02` + `caso-02/index.html` copiado del 01 con `data-caso="caso-02"`. Vite lo descubre solo; el motor y la UI no cambian.

## 5. Verificación para lector-logs-tests

Pruebas (no necesitan `node_modules`, se corren dentro de Drive; el subtest de `dist/` queda en `skip`):
```
cd "/Users/jorgeeduardolondonoarango/Library/CloudStorage/GoogleDrive-jorge.nebulanoir@gmail.com/Mi unidad/Mondragon" && node --test tests/*.test.mjs
```

Fidelidad de datos, build y secretos sobre `dist/` (en la copia fuera de Drive):
```
cd "/Users/jorgeeduardolondonoarango/Library/CloudStorage/GoogleDrive-jorge.nebulanoir@gmail.com/Mi unidad/Mondragon" && npm run datos && git diff --exit-code src/data/caso-01/guion.generado.js && bash scripts/probar-fuera-de-drive.sh && test ! -d node_modules && ! grep -rl "fonts.googleapis" ~/mondragon-local/dist && ls ~/mondragon-local/dist/caso-01/index.html ~/mondragon-local/dist/assets/*.woff2 >/dev/null && (cd ~/mondragon-local && node --test tests/secretos.test.mjs tests/recursos.test.mjs) && echo PASS
```

Prueba manual que deja el hilo principal al usuario: `npm run local -- dev`, abrir `http://localhost:4242/caso-01/index.html` en modo móvil con `public/assets/` vacío, comprobar que la consola y la pestaña Red están limpias, jugar el capítulo I, recargar y comprobar que sigue donde estaba.

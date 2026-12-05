# Las Memorias del Inspector Mondragón

Juego detective narrativo ambientado en la Colombia de 1952. Caso a caso, el jugador investiga crímenes siguiendo al Inspector Héctor Mondragón.

**Stack**: Vanilla JS + Vite + Supabase (auth anónimo + sync de progreso + leaderboard).

**Producción**: https://mondragondetective.jorge-nebulanoir.workers.dev/ (Cloudflare Pages, deploy automático en push a `main`).

---

## Setup local

```bash
cp .env.example .env.local
# Edita .env.local con tus keys de Supabase
```

Para instalar y levantar el juego, ver «Probar en local».

### Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_SUPABASE_URL` | Project URL (Settings → API) |
| `VITE_SUPABASE_KEY` | `anon` / `publishable` key (NUNCA la `service_role`) |

---

## Setup Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. **SQL Editor** → pegar y correr el contenido de `supabase/schema.sql`
3. **Authentication → Providers → Anonymous** → **Enable Anonymous Sign-Ins**
4. Copiar `Project URL` y `anon public` key a `.env.local`

---

## Probar en local

La carpeta del proyecto vive en Google Drive, así que **no se corre `npm install` dentro de ella**. El script `scripts/probar-fuera-de-drive.sh` la copia a `~/mondragon-local` (o a `$MONDRAGON_COPIA`) y trabaja allí.

```bash
npm test               # Pruebas del motor y los datos. No usa dependencias: se puede correr en Drive
npm run local          # Copia, instala, construye y prueba
npm run local -- dev   # Copia y levanta el servidor en http://localhost:4242
```

También existe `npm run local -- preview`, que construye y sirve el build en :4243.

---

## Estructura

```
mondragon/
├── index.html                 # Página de colección (entrypoint)
├── caso-01/index.html         # Caso I — El Último Invitado
├── caso-02/ caso-03/          # Próximos casos (coming-soon)
├── docs/caso-01/              # Canon, guion y acusación aprobados (fuente del texto)
├── src/
│   ├── engine/                # Motor genérico: lógica pura, probada en Node
│   ├── app/                   # Controlador de partida y adaptador de la nube
│   ├── data/caso-01/          # Datos del caso (guion.generado.js no se edita a mano)
│   ├── ui/                    # Interfaz
│   └── supabase/
│       ├── client.js          # Client singleton
│       ├── auth.js            # Sesión anónima + promoción a email
│       └── sync.js            # Save progress, record completion, leaderboard
├── public/assets/             # Ilustraciones y audio locales
├── scripts/                   # Conversor del guion, prueba fuera de Drive, generador de recursos
├── tests/                     # node --test
├── supabase/schema.sql        # Esquema completo para Supabase
└── vite.config.js
```

---

## Scripts

```bash
npm run dev      # Vite dev server con HMR en :4242
npm run build    # Build producción → dist/
npm run preview  # Servir build localmente en :4243
npm test         # node --test tests/*.test.mjs
npm run datos    # Regenera src/data/caso-01/guion.generado.js desde docs/caso-01/
npm run assets   # Generador de ilustraciones y audio (lee GEMINI_API_KEY de .env.local)
```

Para deploy a GitHub Pages (bajo `/mondragondetective/`):

```bash
GH_PAGES=true npm run build
```

---

## Flujo de datos

1. **Al cargar `caso-01`** → `ensureSession()` crea sesión anónima (transparente, cero fricción).
2. **Cada vez que cambia el estado** → `saveProgress` (debounced 2s) hace upsert en `case_progress.state` (JSONB).
3. **Al acusar** → `recordCompletion` inserta en `case_completions` con score, tiempo, pistas, hints usados.
4. **Profile** → agregados (`total_score`, `cases_solved`, `hints_used_lifetime`) se actualizan automáticamente.

### Conservar progreso entre dispositivos

Llamar `promoteToEmail(email)` de `src/supabase/auth.js` manda un magic link y conserva el `user_id` (progreso intacto).

---

## Analytics disponibles (vistas SQL)

- **`leaderboard`** — Mejor score por usuario por caso (solo opt-in).
- **`clue_stats`** — Qué % de jugadores encontró cada pista.
- **`accusation_stats`** — A quién acusan más y con qué accuracy.

---

## Caso I — El Último Invitado

**Ubicación:** Villa Cipreses, Caldas, Colombia, 1952
**Víctima:** Don Augusto Villanueva Leal
**Método:** Arsénico administrado en dosis graduales
**Dificultad:** Media-Alta

Interrogar a 5 sospechosos a lo largo de 4 capítulos. Resolver el caso requiere cruzar al menos 3 cadenas de evidencia independientes (arsénico, coartada, piano, testamento).

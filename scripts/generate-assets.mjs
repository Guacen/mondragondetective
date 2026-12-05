#!/usr/bin/env node
// Herramienta de desarrollo. La clave se lee de .env.local y nunca se imprime ni llega a Vite.
// Uso:  node scripts/generate-assets.mjs --preflight
//       node scripts/generate-assets.mjs --probe=<modelo-de-imagen>
//       node scripts/generate-assets.mjs --anclas [--forzar]
//       node scripts/generate-assets.mjs --solo=<ruta,ruta> [--forzar]
//       node scripts/generate-assets.mjs --corregir=<ruta,ruta>   (edita la imagen actual)
//       node scripts/generate-assets.mjs --reconvertir      (recorta y reconvierte; no usa la API)
//       node scripts/generate-assets.mjs --solo-listar      (no usa la API)
//       node scripts/generate-assets.mjs --icono            (imagen maestra del ícono)
//       node scripts/generate-assets.mjs --piano            (bucle de piano con Lyria)
//       node scripts/generate-assets.mjs --borrador=<nombre>  (a assets-originales/<caso>/revision/)
import { readFileSync, mkdirSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://generativelanguage.googleapis.com/v1beta';

function readKey() {
  let text = '';
  try { text = readFileSync(join(ROOT, '.env.local'), 'utf8'); } catch {}
  const line = text.split('\n').find((l) => l.startsWith('GEMINI_API_KEY='));
  const key = line?.slice('GEMINI_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
  if (!key) {
    console.error('Falta GEMINI_API_KEY en .env.local. No se hizo ninguna llamada.');
    process.exit(1);
  }
  return key;
}

async function call(key, path, body) {
  const res = await fetch(`${API}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${data.error?.message ?? 'sin detalle'}`);
  return data;
}

async function preflight(key) {
  const models = [];
  let token = '';
  do {
    const page = await call(key, `models?pageSize=200${token ? `&pageToken=${token}` : ''}`);
    models.push(...(page.models ?? []));
    token = page.nextPageToken ?? '';
  } while (token);

  const show = (title, test) => {
    console.log(`\n${title}`);
    const found = models.filter((m) => test(m.name));
    if (!found.length) console.log('  (ninguno en la lista)');
    for (const m of found) {
      console.log(`  ${m.name.replace('models/', '')}  [${(m.supportedGenerationMethods ?? []).join(', ')}]`);
    }
  };
  console.log(`Modelos visibles para esta clave: ${models.length}`);
  show('Imagen', (n) => /image|imagen/i.test(n));
  show('Música', (n) => /lyria|music/i.test(n));
  show('Voz y audio', (n) => /tts|audio/i.test(n));
  console.log('\nAparecer en la lista no garantiza cuota ni edición con referencia: use --probe=<modelo>.');
}

// Genera una imagen mínima y la edita pasándola como referencia (2 solicitudes).
async function probe(key, model) {
  const ask = async (parts) => {
    const data = await call(key, `models/${model}:generateContent`, {
      contents: [{ parts }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
    });
    const image = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (!image) throw new Error('La respuesta no trae imagen.');
    return image;
  };
  const out = join(tmpdir(), 'mondragon-probe');
  mkdirSync(out, { recursive: true });
  const save = (name, img) => {
    const file = join(out, `${name}.${img.mimeType.split('/')[1]}`);
    writeFileSync(file, Buffer.from(img.data, 'base64'));
    console.log(`  ${file} (${img.mimeType})`);
  };

  const base = await ask([{ text: 'Ink and wash drawing of a folded linen handkerchief, plain background.' }]);
  console.log('Generación: correcta');
  save('base', base);
  const edit = await ask([
    { inlineData: base },
    { text: 'Keep this exact handkerchief and drawing style. Place it on a leather armchair.' },
  ]);
  console.log('Edición con imagen de referencia: correcta');
  save('referencia', edit);
}

const leerPrompts = () => JSON.parse(readFileSync(join(ROOT, 'scripts/assets-prompts.json'), 'utf8'));
// Los originales se guardan fuera de public/: son la referencia de las variaciones.
const originalDe = (caso, ruta) => join(ROOT, 'assets-originales', caso, `${basename(ruta, '.webp')}.jpg`);

// Reescribe la lista de archivos que el juego puede pedir.
function listar(caso) {
  const publico = join(ROOT, 'public');
  const base = join(publico, 'assets', caso);
  const rutas = !existsSync(base) ? [] : readdirSync(base, { recursive: true })
    .map((n) => join(base, n))
    .filter((f) => statSync(f).isFile() && /\.(webp|mp3|ogg)$/.test(f))
    .map((f) => relative(publico, f))
    .sort();
  writeFileSync(join(ROOT, 'src/data', caso, 'recursos-disponibles.js'),
    `export default ${JSON.stringify({ rutas }, null, 2)};\n`);
  console.log(`Recursos disponibles: ${rutas.length}`);
}

// Convierte a WebP bajando la calidad hasta respetar el peso máximo.
function aWebp(origen, destino, { ancho, alto, maxKB, recorte = 0 }) {
  mkdirSync(dirname(destino), { recursive: true });
  // `recorte` quita esa fracción de cada borde (marcos que el modelo a veces añade).
  let corte = [];
  if (recorte) {
    const info = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', origen]).toString();
    const [w, h] = ['pixelWidth', 'pixelHeight'].map((k) => Number(info.match(new RegExp(`${k}: (\\d+)`))[1]));
    const [x, y] = [Math.round(w * recorte), Math.round(h * recorte)];
    corte = ['-crop', String(x), String(y), String(w - 2 * x), String(h - 2 * y)];
  }
  for (let q = 86; ; q -= 8) {
    execFileSync('cwebp', ['-quiet', '-q', String(q), ...corte, '-resize', String(ancho), String(alto), origen, '-o', destino]);
    const kb = statSync(destino).size / 1024;
    if (kb <= maxKB || q <= 38) return { kb: Math.round(kb), q };
  }
}

async function generar(key, { filtro, forzar, corregir = false }) {
  const cfg = leerPrompts();
  const lote = cfg.imagenes.filter(filtro);
  if (!lote.length) throw new Error('Ninguna imagen coincide.');
  mkdirSync(join(ROOT, 'assets-originales', cfg.caso), { recursive: true });
  let fallos = 0;

  for (const [i, item] of lote.entries()) {
    const destino = join(ROOT, cfg.salida, item.ruta);
    const original = originalDe(cfg.caso, item.ruta);
    const etiqueta = `[${i + 1}/${lote.length}] ${basename(item.ruta)}`;
    if (!forzar && existsSync(destino)) { console.log(`${etiqueta}: ya existe`); continue; }
    try {
      const referencias = item.referencias.map((r) => {
        const f = join(ROOT, cfg.salida, r);
        if (!existsSync(f)) throw new Error(`falta la referencia ${basename(r)}`);
        return { inlineData: { mimeType: 'image/webp', data: readFileSync(f).toString('base64') } };
      });
      if (corregir) {
        if (!item.correccion) throw new Error('no tiene campo "correccion"');
        referencias.length = 0;
        referencias.push({ inlineData: { mimeType: 'image/jpeg', data: readFileSync(original).toString('base64') } });
      }
      const data = await conReintentos(() => call(key, `models/${cfg.modeloImagen}:generateContent`, {
        contents: [{ parts: [...referencias, { text: `${cfg.biblia}\n\n${corregir ? item.correccion : item.prompt}` }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: item.proporcion }, seed: item.semilla },
      }));
      const imagen = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (!imagen) throw new Error(`sin imagen (${data.candidates?.[0]?.finishReason ?? 'sin motivo'})`);
      writeFileSync(original, Buffer.from(imagen.data, 'base64'));
      const { kb, q } = aWebp(original, destino, item);
      console.log(`${etiqueta}: ${kb} KB (calidad ${q})`);
    } catch (error) {
      fallos += 1;
      console.error(`${etiqueta}: ${error.message.replaceAll(key, '[clave]')}`);
    }
  }
  listar(cfg.caso);
  if (fallos) process.exitCode = 1;
}

async function conReintentos(fn) {
  for (let intento = 1; ; intento += 1) {
    try { return await fn(); } catch (error) {
      if (intento >= 3 || !/HTTP (429|5\d\d)/.test(error.message)) throw error;
      await new Promise((r) => setTimeout(r, intento * 15000));
    }
  }
}

async function generarIcono(key) {
  const cfg = leerPrompts();
  const data = await conReintentos(() => call(key, `models/${cfg.modeloImagen}:generateContent`, {
    contents: [{ parts: [{ text: `${cfg.biblia}\n\n${cfg.icono.prompt}` }] }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: cfg.icono.proporcion }, seed: cfg.icono.semilla },
  }));
  const imagen = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!imagen) throw new Error('sin imagen');
  const destino = join(ROOT, cfg.icono.salida);
  mkdirSync(dirname(destino), { recursive: true });
  const temporal = join(tmpdir(), 'icono-mondragon.jpg');
  writeFileSync(temporal, Buffer.from(imagen.data, 'base64'));
  execFileSync('sips', ['-s', 'format', 'png', '-z', '1024', '1024', temporal, '--out', destino]);
  console.log(`Ícono maestro: ${cfg.icono.salida}`);
}

// Imagen para revisar: no toca public/ ni lo que el juego carga.
async function borrador(key, nombre) {
  const cfg = leerPrompts();
  const item = cfg.borradores?.[nombre];
  if (!item) throw new Error(`No hay borrador "${nombre}".`);
  const referencias = item.referencias.map((r) => ({ inlineData: {
    mimeType: `image/${r.split('.').pop().replace('jpg', 'jpeg')}`, data: readFileSync(join(ROOT, r)).toString('base64') } }));
  const data = await conReintentos(() => call(key, `models/${cfg.modeloImagen}:generateContent`, {
    contents: [{ parts: [...referencias, { text: `${cfg.biblia}\n\n${item.prompt}` }] }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: item.proporcion }, seed: item.semilla },
  }));
  const imagen = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!imagen) throw new Error(`sin imagen (${data.candidates?.[0]?.finishReason ?? 'sin motivo'})`);
  const carpeta = join(ROOT, 'assets-originales', cfg.caso, 'revision');
  mkdirSync(carpeta, { recursive: true });
  const original = join(carpeta, `${nombre}.jpg`);
  writeFileSync(original, Buffer.from(imagen.data, 'base64'));
  const { kb } = aWebp(original, join(carpeta, `${nombre}.webp`), item);
  console.log(`${nombre}: ${kb} KB en WebP`);
}

// Pide el piano a Lyria y lo deja como bucle mono de 28 s con empalme fundido.
async function piano(key) {
  const cfg = leerPrompts();
  const item = cfg.audio.find((a) => a.origen === 'lyria');
  const data = await conReintentos(() => call(key, `models/${cfg.modeloAudio}:generateContent`, {
    contents: [{ parts: [{ text: `${item.prompt} Instrumental only: solo acoustic piano, no vocals, no other instruments.` }] }],
  }));
  const audio = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!audio) throw new Error(`sin audio (${data.candidates?.[0]?.finishReason ?? 'sin motivo'})`);
  const crudo = join(tmpdir(), 'piano-lyria');
  writeFileSync(crudo, Buffer.from(audio.data, 'base64'));
  const destino = join(ROOT, cfg.salida, item.ruta);
  mkdirSync(dirname(destino), { recursive: true });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', crudo, '-filter_complex',
    '[0]aresample=44100,asplit[x][y];[x]atrim=3:29,asetpts=PTS-STARTPTS[a];[y]atrim=0:3,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=3,loudnorm=I=-26:TP=-3',
    '-ac', '1', '-ar', '44100', '-codec:a', 'libmp3lame', '-b:a', '96k', destino]);
  console.log(`Piano: ${item.ruta} (${audio.mimeType})`);
  listar(cfg.caso);
}

// Reaplica recorte y compresión a partir de los originales guardados.
function reconvertir() {
  const cfg = leerPrompts();
  for (const item of cfg.imagenes) {
    const original = originalDe(cfg.caso, item.ruta);
    if (existsSync(original)) aWebp(original, join(ROOT, cfg.salida, item.ruta), item);
  }
  listar(cfg.caso);
}

const arg = process.argv[2] ?? '';
const forzar = process.argv.includes('--forzar');
if (arg === '--solo-listar') {
  listar(leerPrompts().caso);
  process.exit(0);
}
if (arg === '--reconvertir') {
  reconvertir();
  process.exit(0);
}
const key = readKey();
try {
  if (arg === '--preflight') await preflight(key);
  else if (arg.startsWith('--probe=')) await probe(key, arg.slice('--probe='.length));
  else if (arg === '--icono') await generarIcono(key);
  else if (arg.startsWith('--borrador=')) await borrador(key, arg.slice('--borrador='.length));
  else if (arg === '--piano') await piano(key);
  else if (arg === '--anclas') await generar(key, { filtro: (i) => i.ancla, forzar });
  else if (arg.startsWith('--solo=')) {
    const pedidas = arg.slice('--solo='.length).split(',');
    await generar(key, { filtro: (i) => pedidas.some((p) => i.ruta.endsWith(p)), forzar });
  } else if (arg.startsWith('--corregir=')) {
    const pedidas = arg.slice('--corregir='.length).split(',');
    await generar(key, { filtro: (i) => pedidas.some((p) => i.ruta.endsWith(p)), forzar: true, corregir: true });
  } else console.log('Opciones: --preflight | --probe=<modelo> | --anclas | --solo=<rutas> | --corregir=<rutas> | --reconvertir | --solo-listar');
} catch (error) {
  console.error(error.message.replaceAll(key, '[clave]'));
  process.exit(1);
}

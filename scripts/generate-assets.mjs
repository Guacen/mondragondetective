#!/usr/bin/env node
// Herramienta de desarrollo. La clave se lee de .env.local y nunca se imprime ni llega a Vite.
// Uso:  node scripts/generate-assets.mjs --preflight
//       node scripts/generate-assets.mjs --probe=<modelo-de-imagen>
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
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

const arg = process.argv[2] ?? '';
const key = readKey();
try {
  if (arg === '--preflight') await preflight(key);
  else if (arg.startsWith('--probe=')) await probe(key, arg.slice('--probe='.length));
  else console.log('Opciones: --preflight | --probe=<modelo>');
} catch (error) {
  console.error(error.message.replaceAll(key, '[clave]'));
  process.exit(1);
}

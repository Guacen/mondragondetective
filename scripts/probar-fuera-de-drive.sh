#!/usr/bin/env bash
# Copia el proyecto fuera de Google Drive y allí instala, construye y prueba.
# Uso:  bash scripts/probar-fuera-de-drive.sh [dev|preview]
# Destino: $MONDRAGON_COPIA, o ~/mondragon-local si no está definida.
set -euo pipefail

ORIGEN="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESTINO="${MONDRAGON_COPIA:-$HOME/mondragon-local}"
MODO="${1:-}"

case "$MODO" in
  ''|dev|preview) ;;
  *) echo "Uso: bash scripts/probar-fuera-de-drive.sh [dev|preview]" >&2; exit 2 ;;
esac

# rsync --delete borra lo que sobre: solo se acepta una carpeta nueva, vacía o que ya sea una copia.
if [ -d "$DESTINO" ] && [ -n "$(ls -A "$DESTINO")" ] && ! grep -qs '"mondragon-detective"' "$DESTINO/package.json"; then
  echo "El destino '$DESTINO' tiene archivos y no es una copia de este proyecto. No se toca." >&2
  exit 1
fi

mkdir -p "$DESTINO"
rsync -a --delete --exclude node_modules --exclude dist --exclude .git \
  --exclude .env.local --exclude assets-originales --exclude entregas \
  --exclude android/.gradle --exclude android/build --exclude android/app/build \
  --exclude android/capacitor-cordova-android-plugins --exclude android/local.properties \
  "$ORIGEN"/ "$DESTINO"/
# A la copia solo pasan las variables públicas que usa Vite: la clave de generación se queda aquí.
rm -f "$DESTINO/.env.local"
if [ -f "$ORIGEN/.env.local" ]; then grep '^VITE_' "$ORIGEN/.env.local" > "$DESTINO/.env.local" || true; fi
cd "$DESTINO"

if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci
fi

case "$MODO" in
  dev)
    npm run dev
    ;;
  preview)
    npm run build
    npm run preview
    ;;
  *)
    # El build va primero para que las pruebas puedan revisar dist/.
    npm run build
    npm test
    ;;
esac

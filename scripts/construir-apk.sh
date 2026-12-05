#!/usr/bin/env bash
# Compila el APK de prueba fuera de Google Drive y lo deja en entregas/.
set -euo pipefail

ORIGEN="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESTINO="${MONDRAGON_COPIA:-$HOME/mondragon-local}"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"

# Sincroniza, instala, construye y prueba.
bash "$ORIGEN/scripts/probar-fuera-de-drive.sh"

cd "$DESTINO"
npx cap sync android
(cd android && ./gradlew --no-daemon -q assembleDebug)

mkdir -p "$ORIGEN/entregas"
cp android/app/build/outputs/apk/debug/app-debug.apk "$ORIGEN/entregas/inspector-mondragon-debug.apk"
echo "APK: $ORIGEN/entregas/inspector-mondragon-debug.apk"

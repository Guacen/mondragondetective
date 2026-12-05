#!/usr/bin/env bash
# Genera íconos y pantallas de arranque de Android a partir de resources/icono-maestro.png (ffmpeg).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
M=resources/icono-maestro.png
RES=android/app/src/main/res
FONDO_ICONO=222e3a   # color del fondo de la pintura maestra
NOCHE=0c1118         # fondo del juego
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
f() { ffmpeg -loglevel error -y "$@"; }

# Emblema con borde difuminado, para posarlo sobre el fondo del juego.
f -i "$M" -vf "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip((W*0.49-hypot(X-W/2,Y-H/2))/(W*0.07),0,1)'" "$T/halo.png"

for par in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
  IFS=: read -r d lado capa <<< "$par"
  # Ícono clásico (recorte leve para que el emblema se lea) y su versión redonda.
  f -i "$M" -vf "crop=iw*0.88:ih*0.88,scale=$lado:$lado" "$RES/mipmap-$d/ic_launcher.png"
  f -i "$M" -vf "crop=iw*0.94:ih*0.94,scale=$lado:$lado,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(W/2-hypot(X-W/2+0.5,Y-H/2+0.5),0,1)'" "$RES/mipmap-$d/ic_launcher_round.png"
  # Capa frontal adaptativa: el emblema queda dentro de la zona segura.
  arte=$(( capa * 68 / 100 ))
  f -i "$M" -vf "scale=$arte:$arte,pad=$capa:$capa:(ow-iw)/2:(oh-ih)/2:0x$FONDO_ICONO" "$RES/mipmap-$d/ic_launcher_foreground.png"
done
printf '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#%s</color>\n</resources>\n' "$FONDO_ICONO" > "$RES/values/ic_launcher_background.xml"

# Pantallas de arranque, una por cada tamaño que trae la plantilla.
for s in "$RES"/drawable*/splash.png; do
  W=$(sips -g pixelWidth "$s" | awk '/pixelWidth/{print $2}'); H=$(sips -g pixelHeight "$s" | awk '/pixelHeight/{print $2}')
  lado=$(( (W < H ? W : H) * 55 / 100 ))
  f -f lavfi -i "color=c=0x$NOCHE:s=${W}x${H}" -i "$T/halo.png" -filter_complex "[1]scale=$lado:$lado[e];[0][e]overlay=(W-w)/2:(H-h)/2:format=auto" -frames:v 1 "$s"
done

# Ícono de la pantalla de arranque de Android 12 en adelante (se recorta en círculo).
mkdir -p "$RES/drawable-nodpi"
f -i "$T/halo.png" -vf "scale=760:760,pad=1152:1152:(ow-iw)/2:(oh-ih)/2:color=black@0" "$RES/drawable-nodpi/splash_icon.png"
echo "Íconos y arranque generados."

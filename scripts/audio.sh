#!/usr/bin/env bash
# Lluvia y efectos de interfaz sintetizados con ffmpeg (no usan ninguna API).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
D=public/assets/caso-01/audio; mkdir -p "$D"
f() { ffmpeg -loglevel error -y "$@"; }
MP3=(-ac 1 -ar 44100 -codec:a libmp3lame -b:a 96k)

# Lluvia: cortina suave más gotas agudas; el final se funde con el principio para que el bucle no salte.
f -f lavfi -i "anoisesrc=color=pink:duration=34:seed=1952:amplitude=0.5" \
  -f lavfi -i "anoisesrc=color=white:duration=34:seed=1916:amplitude=0.25" \
  -filter_complex "[0]highpass=f=250,lowpass=f=4200,tremolo=f=0.13:d=0.18[c];[1]highpass=f=3500,lowpass=f=9000,tremolo=f=9.7:d=0.85,volume=0.22[g];\
[c][g]amix=inputs=2:normalize=0,volume=0.45,asplit[x][y];[x]atrim=4:34,asetpts=PTS-STARTPTS[a];[y]atrim=0:4,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=4:c1=tri:c2=tri" \
  "${MP3[@]}" "$D/lluvia-noche.mp3"

# Paso de página: roce breve.
f -f lavfi -i "anoisesrc=color=pink:duration=0.28:seed=7:amplitude=0.8" \
  -af "highpass=f=900,lowpass=f=6000,afade=t=in:d=0.04,afade=t=out:st=0.07:d=0.21,volume=0.55" "${MP3[@]}" "$D/pagina.mp3"

# Pista anotada: dos notas de campana muy tenues.
f -f lavfi -i "sine=frequency=784:duration=0.9" -f lavfi -i "sine=frequency=1175:duration=0.8" \
  -filter_complex "[0]afade=t=out:st=0.03:d=0.87:curve=exp,volume=0.5[a];[1]adelay=110,afade=t=out:st=0.14:d=0.7:curve=exp,volume=0.35[b];[a][b]amix=inputs=2:normalize=0" \
  "${MP3[@]}" "$D/pista.mp3"

# Impacto al romper una mentira: golpe grave y seco.
f -f lavfi -i "sine=frequency=62:duration=0.7" -f lavfi -i "anoisesrc=color=brown:duration=0.12:seed=3:amplitude=0.9" \
  -filter_complex "[0]afade=t=out:st=0.02:d=0.68:curve=exp,volume=1.6[a];[1]lowpass=f=900,afade=t=out:st=0.01:d=0.11[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9" \
  "${MP3[@]}" "$D/impacto.mp3"
echo "Audio sintetizado en $D"

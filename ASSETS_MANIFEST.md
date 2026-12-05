# Manifiesto de ilustraciones y audio · Caso I

Las rutas son las de `src/data/caso-01/meta.js` (`recursos`), sin barra inicial y relativas a `public/`. Mientras un archivo no figure en `recursos-disponibles.js`, el juego muestra el marcador noir o se queda en silencio.

Marco común: Caldas, 1952, noche lluviosa. Novela gráfica noir de mediados de siglo: tinta fina con aguada y gouache, papel antiguo y claroscuro; azul noche pizarra, carbón, caoba y ámbar de lámpara de tungsteno. Sin 3D, anime, fotorrealismo ni neón. Sin texto incrustado salvo el que se indica en cada objeto. Los objetos van sobre caoba oscura. El texto exacto de cada petición está en `scripts/assets-prompts.json`.

## Retratos

Formato de todos: WebP 600×800 (3:4), calidad cercana a 75, 80 KB como máximo, rostro en el tercio superior.

Expresiones, iguales para los siete personajes con estados (Marulanda solo tiene neutro):

- `neutro`: rostro en reposo, mirada al frente.
- `reservado`: boca cerrada, mirada de lado.
- `alterado`: ceño y mandíbula tensos.
- `quebrado`: mirada baja, hombros caídos.

| Ruta | Formato | Descripción | Origen |
|---|---|---|---|
| assets/caso-01/retratos/mondragon-neutro.webp | WebP 600×800, ≤ 80 KB | Hombre, 46–50. Rostro anguloso, mirada analítica serena, bigote fino, pelo oscuro peinado atrás con sienes grises. Terno gris pardo, camisa marfil, corbata oscura, gabardina gris sobre los hombros. Neutro. | Biblia visual |
| assets/caso-01/retratos/mondragon-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/mondragon-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/mondragon-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/beatriz-neutro.webp | WebP 600×800, ≤ 80 KB | Mujer, 26–28. Facciones finas, porte contenido, pelo castaño oscuro en ondas suaves de 1952 hasta el cuello. Vestido de noche granate de cuello cerrado, collar corto de perlas. Neutro. | Biblia visual |
| assets/caso-01/retratos/beatriz-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/beatriz-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/beatriz-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/isabel-neutro.webp | WebP 600×800, ≤ 80 KB | Mujer, 44. Presencia serena, cálida y firme, sin gafas; pelo negro con hebras plateadas en moño bajo. Sastre verde musgo, blusa crema cerrada, broche dorado pequeño. Neutro. | Biblia visual |
| assets/caso-01/retratos/isabel-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/isabel-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/isabel-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/lorenzo-neutro.webp | WebP 600×800, ≤ 80 KB | Hombre, 52–56. Algo robusto, rostro curtido, ojeras leves, pelo entrecano peinado atrás. Traje cruzado gris carbón algo gastado, camisa blanca, corbata burdeos con alfiler. Neutro. | Biblia visual |
| assets/caso-01/retratos/lorenzo-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/lorenzo-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/lorenzo-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/rodrigo-neutro.webp | WebP 600×800, ≤ 80 KB | Hombre, 50. Delgado y pulcro, expresión tensa, pelo negro con raya lateral; gafas finas de carey, el único con gafas. Traje azul marino con chaleco, camisa blanca, corbata azul grisácea. Neutro. | Biblia visual |
| assets/caso-01/retratos/rodrigo-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/rodrigo-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/rodrigo-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/carmen-neutro.webp | WebP 600×800, ≤ 80 KB | Mujer, 27. Aire artístico y melancólico, tez clara, pelo castaño muy oscuro en recogido suelto. Vestido de recital azul petróleo, chal ligero de encaje. Neutro. | Biblia visual |
| assets/caso-01/retratos/carmen-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/carmen-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/carmen-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/clodomiro-neutro.webp | WebP 600×800, ≤ 80 KB | Hombre, 68. Delgado, hombros algo encorvados, pelo blanco, bigote cano pulcro, ojos entrecerrados. Chaqueta negra de servicio, camisa blanca, corbatín negro. Neutro. | Biblia visual |
| assets/caso-01/retratos/clodomiro-reservado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: reservado. | Biblia visual |
| assets/caso-01/retratos/clodomiro-alterado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: alterado. | Biblia visual |
| assets/caso-01/retratos/clodomiro-quebrado.webp | WebP 600×800, ≤ 80 KB | La misma persona que en el ancla neutra; cambia solo la expresión: quebrado. | Biblia visual |
| assets/caso-01/retratos/marulanda-neutro.webp | WebP 600×800, ≤ 80 KB | Hombre, sin edad fijada. Médico legista callado, gabán húmedo. Sin ancla todavía. Neutro. | Biblia visual |

## Fondos

| Ruta | Formato | Descripción | Origen |
|---|---|---|---|
| assets/caso-01/fondos/cap1-biblioteca.webp | WebP 1600×900, ≤ 180 KB, foco centrado | Biblioteca de Villa Cipreses a la una de la madrugada: alfombra, puerta a la galería abierta, aire de montaña, vidrio del reloj empañado, lluvia sobre la cordillera. Sin cuerpo a la vista. | Apertura cap. I |
| assets/caso-01/fondos/cap2-sala-de-estar.webp | WebP 1600×900, ≤ 180 KB, foco centrado | Sala de estar a las dos de la madrugada: chimenea, café, una silla de espaldas al fuego. | Apertura cap. II |
| assets/caso-01/fondos/cap3-casa-de-noche.webp | WebP 1600×900, ≤ 180 KB, foco centrado | La casa a las tres y media de la madrugada; una libreta abierta por una página con dos columnas, sin letra legible. | Apertura cap. III |
| assets/caso-01/fondos/cap4-biblioteca-amanecer.webp | WebP 1600×900, ≤ 180 KB, foco centrado | Biblioteca a las seis, amanecer sin sol: puerta de la galería cerrada, alfombra oscura donde entró la lluvia, sin cuerpo, sillas ocupadas a distintas distancias. | Apertura cap. IV |
| assets/caso-01/fondos/epilogo-dispensario.webp | WebP 1600×900, ≤ 180 KB, foco centrado | Fila ante el dispensario de la vereda desde temprano; un automóvil detenido en el camino. | Epílogo |

## Objetos

Fondo transparente. Ningún objeto muestra texto legible distinto del que dice el guion.

| Ruta | Formato | Descripción | Origen |
|---|---|---|---|
| assets/caso-01/objetos/P04-panuelo-bv.webp | WebP 1024×1024, ≤ 150 KB | «Un pañuelo de lino, doblado a medias, con las iniciales B. V.» | P04; ESC-04 |
| assets/caso-01/objetos/P05-borrador.webp | WebP 1024×1024, ≤ 150 KB | Sobre abierto de «Salcedo, abogados» con un borrador dentro y la nota a lápiz «Notaría, jueves 18». El resto del borrador, ilegible. | P05; ESC-05 |
| assets/caso-01/objetos/P06-agenda.webp | WebP 1024×1024, ≤ 150 KB | Agenda abierta en la hoja del miércoles 17, letra firme: «8 a. m. Dr. Ocampo. Guardarle un sello. Cigarrera». | P06; ESC-06 |
| assets/caso-01/objetos/P09-libreta-llamadas.webp | WebP 1024×1024, ≤ 150 KB | Libreta del teléfono con tres llamadas apuntadas: cinco y cuarenta, don Augusto, Manizales, doctor Ocampo; ocho y media, don Lorenzo, Manizales; once y veinte, doctor Salcedo, la policía. | P09; CLO-06 |
| assets/caso-01/objetos/P17-carta-bogota.webp | WebP 1024×1024, ≤ 150 KB | Carta con membrete de Bogotá, fechada el 25 de julio. El cuerpo, ilegible. | P17; REG-04 |
| assets/caso-01/objetos/P19-programa-carmen.webp | WebP 1024×1024, ≤ 150 KB | Programa de la velada con anotaciones a lápiz; la hora de la Polonesa, «10:17», tachada y encima «10:25». | P19; CAR-01 |

## Audio

Tres bucles, cada uno en OGG (calidad cercana a 4) y MP3 (128 kbps), estéreo, de 45 a 90 s, que empalmen sin clic.

| Ruta | Formato | Descripción | Origen |
|---|---|---|---|
| assets/caso-01/audio/lluvia-noche.ogg | OGG, 45 a 90 s | Lluvia nocturna sobre tejado y vidrio, continua, sin truenos ni voces. | Apertura cap. I |
| assets/caso-01/audio/lluvia-noche.mp3 | MP3, 45 a 90 s | El mismo bucle en MP3. | Apertura cap. I |
| assets/caso-01/audio/tension-interrogatorio.ogg | OGG, 45 a 90 s | Cuerdas graves o pulsos lentos, sin melodía reconocible. | Interrogatorios y acusación |
| assets/caso-01/audio/tension-interrogatorio.mp3 | MP3, 45 a 90 s | El mismo bucle en MP3. | Interrogatorios y acusación |
| assets/caso-01/audio/piano.ogg | OGG, 45 a 90 s | Piano solo, lento y en tono menor. No cita el Nocturno de Chopin, para no colar una pista. | Pantalla final |
| assets/caso-01/audio/piano.mp3 | MP3, 45 a 90 s | El mismo bucle en MP3. | Pantalla final |

## Exportación

- WebP en sRGB, dentro de los tamaños de cada tabla y sin texto incrustado fuera del indicado en los objetos.
- Retratos con el rostro en el tercio superior.
- Bucles que empalmen sin clic.
- Después de copiar archivos a `public/`, correr `npm run assets -- --solo-listar` para actualizar la lista de disponibles.

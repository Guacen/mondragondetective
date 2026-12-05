# Paso 2 · Especificación aprobada (versión visual)

Contrato entre `programador` (A) y `especialista-ui` (B). La solución, el giro y las 23 pistas no cambian.
Los textos entre «» de este documento están aprobados: se copian tal cual.

**Ya hecho por el hilo principal (no tocar):** `scripts/`, `public/assets/`, `src/data/caso-01/recursos-disponibles.js`, `ASSETS_MANIFEST.md` y `meta.recursos` (`retratos`, `escenas.{biblioteca,plano}`, `fondos` {2,3,4,epilogo,salon,office,tocador,galeria,bodega}, `vinetas` {lampara,unas,office,tocador}, `objetos`, `audio.{bucles,efectos{pagina,pista,impacto},contextos}`).

**Principio anti-spoiler:** la pantalla solo muestra lo que el jugador ya sabe. Nada señala al culpable antes de resolver. Los gestos de los rostros cambian por confianza o al confrontar, igual para todos, nunca porque alguien mienta.

---

## A. Mecánica (programador)

### A1. Nueve deducciones como preguntas
Cada una aparece en la libreta cuando el jugador tiene su primera pieza. Tiene exactamente las ranuras indicadas. Al probar responde cuántas encajan («2 de 3»), sin señalar cuáles. Con todas, aparece la conclusión (las de X1 a X7 no cambian).

| ID | Pregunta | Piezas | Ayuda suave | Ayuda directa |
|---|---|---|---|---|
| X1 | «¿A qué hora murió don Augusto?» | P03, P07, P10 | «Vuelva a la biblioteca y a lo que pasó a las diez.» | «El primer dictamen choca con la voz que habló tras la puerta.» |
| X2 | «¿Cuándo llegó el pañuelo a la butaca?» | P04, P08 | «Pregunte por la ronda del mayordomo.» | «El pañuelo contra la butaca recién sacudida.» |
| X3 | «¿Dónde estaba Beatriz durante el Nocturno?» | P18, P20, P21 | «Mire el plano a las diez y diez.» | «Lo que ella oyó contra el sitio donde dice haber estado.» |
| X4 | «¿Prueban los papeles que él seguía vivo?» | P22, D15 | «Averigüe quién más entró en la biblioteca.» | «El ruido tras la puerta contra la confesión de Beatriz.» |
| X5 | «¿Se usó el veneno traído de Aguadas?» | D13, P15 | «Baje a la bodega.» | «El encargo del mayordomo contra el sello de la lata.» |
| X6 | «¿Por qué don Augusto mejoró una semana?» | P11, P16 | «Pregunte por su salud y revise las cuentas de la botica.» | «La semana buena contra las facturas.» |
| X7 | «¿Cuándo empezó a sentirse mal esa noche?» | P02, P08, P10 | «Mire la copa y pregunte por el sello.» | «La copa llena contra su costumbre, y la lámpara contra la bombilla nueva.» |
| X8 | «¿Qué había en juego el dieciocho?» | P05, P12, P17 | «Revise el sobre y la caja del escritorio.» | «La carta de Bogotá contra la frase de julio.» |
| X9 | «¿Por qué tenía que ser esa noche?» | P06, P09, P13 | «Mire la agenda y la libreta del teléfono.» | «La visita anunciada contra quién preguntó por ella.» |

Conclusiones nuevas:
- X8: «El legado ya no existía. Quedaba una carta y una fecha: el dieciocho.»
- X9: «Mañana iban a mirarle las uñas. Alguien lo supo a las ocho menos ocho.»

### A2. Ayudas en dos niveles
Por pregunta abierta, sin límite de cantidad. La directa exige haber visto la suave. Cada una se paga una vez: suave −3, directa −7. Reemplazan a las tres ayudas por capítulo. Puntaje = max(0, 100 − 3·suaves − 7·directas − 5·errores).

### A3. Acusación con deducciones
Siguen seis pasos, uno por uno, y tres errores. Las opciones no cambian. Como prueba se adjuntan pistas obtenidas y deducciones logradas, en ranuras exactas (sin sobrantes):

| Paso | Ranuras | Exige |
|---|---|---|
| 1 | 2 | P01, X7 |
| 2 | 3 | X6, X9, P14 |
| 3 | declaración + pista | sin cambios |
| 4 | 2 | P01, X8 |
| 5 | 3 | X3, X5, X6 |
| 6 | nombre | sin cambios |

**Pruebas obligatorias:** P19 (programa) sigue en CF-CAR-1, CF-ISA-4 y el reloj; P01 (uñas) es exigida en los pasos 1 y 4; P14 (platillo) es exigida en el paso 2, sigue en CF-ISA-5 y activa la marca «sin hora» del tocador.

### A4. Reloj del plano
Datos puros en `src/data/caso-01/linea.js` y función de vista en el motor que devuelve solo lo conocido. Horas: `20:00 20:15 20:30 21:45 22:00 22:10 22:18 22:25 23:00`.
Cada ficha: persona (o `sombra`), sala, quién lo asegura (texto corto), `propio` (lo dice él: borde punteado) o confirmado (borde continuo), y `requiere` (temas vistos, pistas, declaraciones o deducciones). Dos fichas de la misma persona a la misma hora en salas distintas se marcan en conflicto (línea roja) mientras no se resuelva.

| Hora | Fichas (requisito) |
|---|---|
| 20:00 | Clodomiro cocina (CLO-03, propio); Isabel office y Beatriz office (CLO-03, «Clodomiro»); platillo en office (P08); **sombra** con el platillo en office (X6 y X7) |
| 20:15 | Augusto y Clodomiro en biblioteca (P08); P2 cerrada (P08) |
| 20:30 | Lorenzo vestíbulo (P09); Rodrigo y Augusto biblioteca (ROD-01, propio); Lorenzo biblioteca (P23, propio) |
| 21:45 | Augusto biblioteca; Isabel biblioteca (D11, propio); Carmen salón (P19); Lorenzo salón (LOR-02, propio); Beatriz salón (D01, propio); Rodrigo salón (CAR-02 o LOR-02) |
| 22:00 | Augusto biblioteca y Clodomiro corredor (P10); Carmen, Lorenzo, Rodrigo, Beatriz salón; Isabel salón (LOR-03 o CAR-04, confirmado) |
| 22:10 | Beatriz galería (P18, «Lorenzo»); Beatriz tocador (D01, propio; desaparece con D14); **sombra** entrando por P2 a la biblioteca (P03 y P04), que pasa a ser Beatriz con D14; Lorenzo salón (P18); Carmen salón (P19) |
| 22:18 | Rodrigo cocina (D05, propio; desaparece con P22); Rodrigo corredor (P22, propio); **sombra** pasando hojas en biblioteca (P22), que pasa a ser Beatriz con D15 |
| 22:25 | Beatriz salón (P19 o P21); Carmen salón (P19) |
| 23:00 | Clodomiro y Augusto biblioteca (CLO-07); aviso «falta el platillo» (CLO-07) |

Marca **«sin hora»** en el tocador, visible a cualquier hora desde que se tiene P14.
La sombra nunca lleva id de persona en la salida de la vista mientras no se cumpla su requisito de revelado; una prueba lo comprueba.
**Solo con el caso resuelto**, modo reconstrucción: 20:00 Isabel cambia el sello en el office; 21:45 Isabel en la biblioteca; `21:52` (hora extra) Isabel lava el platillo en el tocador; 22:10 Beatriz entra por P2; 22:18 Rodrigo en la puerta.

Geometría (lienzo 400×533, la de `scripts/guia-plano.py`): actualizar `plano.js` con esas salas y puertas (P1 31–81, P2 309–356 en y=410). La imagen es `meta.recursos.escenas.plano` (3:4).

### A5. Indicadores
Por personaje, dos booleanos y **ninguna cifra**: `novedad` (tema disponible sin ver) y `careo` (el jugador ya tiene las dos piezas de una confrontación no vista y está en su capítulo).

### A6. Tarjetas de lectura
Función pura que parte cada bloque (diálogo, narración, aperturas, desenlace) en tarjetas de máximo 110 caracteres: por frases; si una frase excede, por `,` `;` `:`; nunca parte palabras; respeta `*acotaciones*` sin dejar asteriscos huérfanos. Unir las tarjetas reproduce el texto original (prueba sobre todos los textos del caso).

### A7. Biblioteca tocable
Datos en `src/data/caso-01/escena.js`, en porcentajes de la imagen 3:4: ESC-01 x52–72 y85–96; ESC-02 x59–71 y42–51; ESC-03 x32–62 y8–40; ESC-04 x2–34 y40–69; ESC-05 x71–84 y48–57; ESC-06 x85–100 y52–63; ESC-07 x4–50 y71–85.

### A8. Guardado y documentos
Versión 2 del guardado; una partida v1 se aparta y empieza una nueva. Actualizar los .md (preguntas, ayudas, conclusiones X8/X9, tabla de la acusación) y el conversor, regenerar datos, y actualizar validador y pruebas.

---

## B. Novela gráfica en viñetas (especialista-ui)

Referencia: cómic europeo noir clásico. Lectura vertical en celular (360 px), sin imágenes nuevas.

1. **Página de viñetas:** fondo oscuro de tinta con grano sutil; viñetas con borde de tinta oscuro y filete claro interior; calles bien definidas. Sustituye la apariencia de app con tarjetas y pestañas. Se revelan en secuencia al tocar; 2–3 líneas por globo o cartucho; botón «ver todo».
   - Viñeta superior panorámica: fondo de la estancia (lluvia y luz cálida sutiles).
   - Viñeta principal: retrato enmarcado con su expresión.
   - Encuadres dinámicos por CSS sobre las mismas imágenes: tira estrecha con zoom a los ojos; composición 2/3 escena + 1/3 inserto.
2. **Cartuchos y globos:** narración y Mondragón en cartuchos rectangulares crema `#efe6d2` con borde de tinta y serif; diálogo en globos legibles con cola hacia la viñeta del hablante y etiqueta de nombre.
3. **Impacto:** confrontación acertada = doble viñeta (objeto/evidencia + primer plano alterado o quebrado), micro-animación seca y efecto `impacto`. Pista o deducción nueva = recorte destacado que se incorpora a la libreta (efecto `pista`). Pasar tarjeta = efecto `pagina`.
4. **Portadillas** a pantalla completa al abrir cada capítulo y el epílogo (viñeta atmosférica + cartucho «CAPÍTULO I · 01:00 · LA BIBLIOTECA»), avanzan con un toque.
5. **Biblioteca:** splash panel a página completa con `escenas.biblioteca`, pines de tinta discretos en las zonas de A7 (mínimo 44 px de toque), visto marcado, y botón de lista.
6. **Plano:** «plano de expediente» (textura de papel) a pantalla completa con `escenas.plano`, SVG transparente encima, selector de horas, fichas circulares con retratos (borde punteado/continuo), sombra anónima genérica sin rasgos de sexo, líneas rojas de tinta en conflictos, marca «sin hora», y al tocar una ficha quién lo asegura. Disimular las zonas lisas de la pintura con una textura sutil de papel/tinta.
7. **Desenlace:** secuencia encadenada de 4–5 viñetas con `vinetas.*` y retratos de Mondragón, Isabel y Beatriz, usando como cartuchos los párrafos del desenlace; después el reloj en modo reconstrucción y el epílogo.
8. **Viñetas de pista:** `vinetas.unas` al anotar P01; `vinetas.lampara` al anotar P10; `vinetas.tocador` al anotar P14; `vinetas.office` solo tras X6 y X7.
9. **Fondos:** salón y Carmen `salon`; Clodomiro y vestíbulo `office`; registros según tema (REG-01 `tocador`, REG-02 `bodega`, REG-03 `office`, REG-04/05 biblioteca); galería en el plano o al hablar de la galería (`galeria`).
10. **Barra de dossier:** una sola barra compacta (Plano, Pistas, Declaraciones, Libreta, Sonido) estilo encuadernación, respetando `safe-area-inset`. Cabecera mínima. Botón de silencio siempre accesible.
11. **Arreglo:** «Volver a mis notas» no flota sobre las pruebas (barra fija propia arriba o dentro del flujo).
12. **Sin cambios de comportamiento:** botón Atrás (`src/ui/nativo.js`), visor de objetos, accesibilidad, `prefers-reduced-motion`, objetivos de 44 px, nada de manejadores inline, nada externo. Si un recurso no está disponible, marcador noir.

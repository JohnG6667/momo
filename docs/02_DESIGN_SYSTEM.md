# 02 · Dirección artística y sistema visual

## Principio rector
Neo tradicional como influencia de línea, ritmo botánico, pigmento y ornamento selectivo. No copiar dibujos específicos ni hacer de MOMO una marca exclusivamente neotradicional; su portafolio puede ser diverso. Combinar espacio contemporáneo de galería, detalles artísticos e identidad editorial.

| Token | Hex | Uso sugerido |
|---|---|---|
| paper | #F1E8D7 | Pared marfil, texto claro en fondo oscuro |
| forest | #182D27 | Puertas, sala foto, secciones oscuras |
| ink | #211F1D | Texto principal, líneas |
| oxide | #A34536 | Acento pequeño |
| brass | #B69555 | Filetes/metal, no texto pequeño de bajo contraste |
| clay | #D39B83 | Cerámica, fondos secundarios |

Usar colores funcionales adicionales solo para errores/estados y comprobar contraste. En 3D, sRGB para texturas de color, espacio lineal para cálculo de iluminación. Acentos virtuales no se superponen a la obra. Texturas metales/madera/estuco no repetitivas perceptiblemente.

## Salas
- Entrada: papel marfil, líneas tinta, puerta bosque, relieve botánico en latón.
- Vestíbulo y planta uno: cal/estuco marfil, piedra mate, roble/ nogal oscuro, marcos delgados o ajustados al carácter de cada obra.
- Mural: muro protagonista, arquitectura se retira; color de la obra aporta energía.
- Planta dos: arcilla, arena cálida, terracota, madera clara y vitrina con perfiles finos, luz dirigida.
- Planta tres: carbón/verde, luz de museo, prints puros, contraste calmado.
- Taller: objetos y texturas reales, luz natural, no caos decorativo.
- Cierre: pared clara, luz cálida, apertura visual.

## Tipografía
Propuesta inicial (no identidad aprobada): serif editorial Cormorant Garamond, sans Manrope. Usa WOFF2 local con licencia documentada y fallback Georgia/system-ui. No depende de Google Fonts en runtime. Considera acentos e idioma español. Wordmark MOMO con tracking moderado, versión clara/oscura, tamaño fluido. No convertir textos en imágenes.
- Hero: clamp(3.2rem, 10vw, 10rem) según composición y breakpoint; en móvil verificar que no recorte.
- Títulos: clamp(2rem, 4.5vw, 4.25rem), interlineado ~1.04.
- Texto: 1rem–1.125rem, 1.5–1.7 line-height; máximo 60–68ch.
- Cartela: etiqueta ~0.875rem, título 1.3–1.7rem, dato técnico legible.
- CTA 1rem, altura táctil mínima 44 px.
- Usa una jerarquía tipográfica clara, evita mayúsculas innecesarias. Integra títulos sobre fondo quieto o panel de contraste sólido, never sobre obra importante.

## Layout y UI
Desktop: retícula 12 columnas con margen clamp(24px, 5vw, 96px), ancho de lectura limitado. Mobile: 4 columnas, margen 16–20px y safe-area. No mantener overlay desktop sobre toda la imagen vertical; recomponer DOM debajo del encuadre o panel inferior cuando convenga.
Cabecera: MOMO, Exposición, Archivo, Contacto y opción directorio/menú en móvil. Marca no requiere slogan permanente. Sobre el tour, indicador discreto «Trazo y pigmento», progreso y modo sencillo. Evita duplicar acciones.
Archivo: grilla editorial flexible (3 columnas escritorio, 2 tablet, 1–2 móvil según proporción), fotos enteras, filtros claros, título/s datos; no usar cajas de producto con sombras/etiquetas artificiales. En resultados vacíos, mostrar estado comprensible y reiniciar filtro. En ficha: protagonista imagen, metadata, disponibilidad solo confirmada, botón consulta y piezas/serie relacionadas pertinentes.
Transiciones: movimiento con propósito, ease suave continuo, cero bounce artificial; respetar reduced-motion. Para texto, entrada de 150–350 ms en elementos pequeños y por progreso en capítulos; no dividir palabras en spans sin espacios ni lectores de pantalla duplicados.
Detalles: filetes discretos, línea fina orgánica, formas botánicas abstractas originales, sombras plausibles, grano de papel muy leve. Un ornamento importante por composición, no múltiples motivos en cada botón. No usar emojis en la web, badges decorativos, numeración de sala sin utilidad, glassmorphism por estética, parallax infinito, sliders de texto, ni copy genérico de lujo.
## Matriz de revisión visual
- Obra intacta: sin recorte, deformación, recolor o watermark falso.
- Dirección clara: un protagonista por plano, capas legibles.
- Interfaz: navegación visible, contraste AA, acción clara.
- Arquitectura: escala y materiales coherentes, luces con sombras de contacto.
- Títulos: comprobar largo máximo en 360x800 y 390x844, no truncar.
- Coherencia: los motivos de tinta y pigmento crean continuidad, no saturación barroca.
- Autenticidad: reemplazar nombre de materiales/fechas/títulos fake, no usar retrato ficticio sin aviso.

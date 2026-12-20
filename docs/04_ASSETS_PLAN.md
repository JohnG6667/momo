# 04 · Plan de recursos visuales

## Contrato de recursos
El usuario todavía no ha entregado archivos originales de obras ni datos aprobados. Las imágenes del ZIP son capturas de Instagram privadas: no utilizar sus miniaturas, números de teléfono, retratos, personajes, publicaciones ni carteles como assets. No copiar sus imágenes para simular pinturas auténticas. Generar material temporal propio o buscar contenido con licencia compatible comprobada. La marca MOMO no debe atribuirse a arte temporal, y tampoco se deben generar firmas falsas.
El prototipo debe tener composición realista. Codex puede consultar herramientas de imágenes disponibles; no asumir que tiene ImageGen, acceso web o Blender. Si tiene generador, producir archivos localmente; si no, puede preparar prompts y pedir lotes a John/ChatGPT después de montar arquitectura; mientras tanto usar fuentes autorizadas o recursos originales propios. No descargar imágenes de previews de buscadores ni redes sin licencia. No depender de URL externa en el sitio. Conservar registro de origen y licencias de todos los assets, incluidos fonts, HDRI, modelos y texturas.
Las cantidades son objetivos iniciales ajustables para evitar carga innecesaria; el tour usa solo destacados. El contenido provisional se identifica en la UI de demo y en el manifest.

## Briefs para generación de imágenes (usar por separado)
Estilo general: originales, sin firma, sin agua, logos, texto incrustado, marcas identificables o personajes de terceros. No «en el estilo exacto de Momo» ni referencia uno-a-uno a una obra: inspiración general neotradicional, botánica y artesanal. No generar título ni cartela dentro de imagen. Guardar máster y variantes.

| ID / cantidad | Prompt de diseño (adaptar a la herramienta) | Formato/aspecto | Uso |
|---|---|---|---|
| illust-01 a 04 | Ilustración original en tinta negra sobre papel marfil, retrato femenino imaginario y flora (peonía, crisantemo, orquídea en composiciones distintas), línea fuerte y tramado delicado, neotradicional, composición asimétrica con aire, imagen plana frontal; sin firma | 4:5, 1600–2400px lado largo | Lienzo/papel en C y detalle |
| paint-01 a 04 | Obras originales diversas: bodegón clásico con frutos y flores sobre luz lateral; pintura figurativa de flora y paisaje; composición expresiva con pigmentos terrosos; geometría orgánica contemporánea. Textura tangible, fotografía frontal rectificada, sin marco | 4:5 / 5:4 / 3:2 | C y archivo |
| mural-01 a 03 | Mural original horizontal de aves imaginarias/nativas y flores, composición neotradicional con verde, coral y dorado antiguo; segunda variante floral con ondas de paisaje; tercera composición botánica abstracta. Pintura plana frontal, totalidad de la imagen, sin paredes laterales ni mobiliario | 2:1 o 3:2, máster 3–4K | D textura de pared |
| figure-01 a 04 | Figura artesanal fantástica original de arcilla, cuernos pequeños o formas orgánicas, expresiones distintivas, irregularidades realistas de cerámica hecha a mano, luz neutra suave, foto de producto sobre fondo neutro sin sombras exageradas | 1:1, 1600px | F, ficha |
| ceramic-01 a 02 | Objetos de cerámica original: cuenco irregular, pequeña escultura botánica, textura mate/esmaltada realista, ángulo 3/4, luz de taller | 1:1 o 4:5 | F |
| object-01 a 04 | Llaveros artesanales originales pequeños con formas de flor, hoja o criatura inventada, materiales realistas, sin logotipos, foto cercana neutra, fondo separable | 1:1 | Vitrina/Ficha |
| photo-series-a 01–06 | Serie de fotografía artística documental, luz de bosque y sombras, ambientes de contemplación, tonos naturales, detalles de vegetación, escala humana, grano óptico sutil, sin personas identificables | 3:2 / 4:5 | H |
| photo-series-b 01–06 | Serie editorial independiente centrada en luz, forma, reflejos, arquitectura cotidiana y claroscuros, composición fotográfica sobria, sin texto | 3:2 / 4:5 | H |
| studio-01 a 04 | Fotografía de referencia de manos trabajando arcilla, pigmentos, pinceles, cuaderno sin firmas, mesa de taller con luz natural. No simular un retrato ni afirmar que es el taller real de Momo | 16:9 / 4:5 | B/I |
| ornament-01 | Motivo botánico original de curvas equilibradas y flor estilizada, líneas coherentes; sin marca. Diseñar trazados vectoriales propios para animar por longitud | SVG propio o raster de referencia | A, relieve |
| scene-poster A–J | Render real de la escena correspondiente (capturado por el propio motor o render local) sin textos de overlay; encuadre fiel a la geometría, luz y ambiente aprobados | 16:9 + móvil cuando sea útil | Posters/fallback |

Evitar que todos los ejemplos sean neotradicionales; modelar diversidad. Cada figura/arte es un recurso de demostración, no una pieza real de Momo. Para generar objetos con vista frontal/trasera/ángulo 3/4, exigir consistencia pero no declarar modelo preciso a partir de fotos independientes generadas. 
## Modelos originales del prototipo
| Recurso | Método | Requisitos |
|---|---|---|
| museo | Geometría paramétrica Three.js o Blender | paredes, vanos, plantas y escaleras en escala; no un cubo vacío |
| puerta | Geometría/GLB original | bisagras separadas, paneles, relieve procedural, manijas sin marcas |
| marcos | Geometría reutilizable | grosor/altura parametrizados, passe-partout opcional, textura |
| escalera | Geometría paramétrica | peldaños, descansos, pasamanos y paredes; subir físicamente |
| vitrinas | Meshes de vidrio simple y metal | peanas interiores, sombra y reflejo sobrios, no oscurecer objetos |
| figuras temporales | Modelos originales low/moderate poly, materiales de arcilla | 2–4 diferentes, no copiar criatura de Instagram, sin claims de fidelidad |
| cámara | Original sin marca, lente y diafragma | cuerpo, cilindros, anillos, 6–9 blades articulables, silhouette legible |
| estudio | Props originales reutilizables | pincel, recipiente, papeles, mesa, materiales genéricos |
Los modelos pueden sustituirse por GLB propios aprobados o con licencia compatible documentada. Registrar polígonos, tamaño, variantes y materiales usados.

## Preparación y nombres
Usar slugs estables: `artwork/illust-01/preview-640.webp`, `detail-1600.webp`, `texture-1024.webp`, `models/camera-original.glb`, etc. Los originales privados no se sirven: guardar fuera de public/ y no subir a repositorios públicos. 
- Mantener archivo máster sin transformaciones; derivados sin información EXIF sensible, no añadir watermark falso. Color sRGB y orientación EXIF correctamente interpretada.
- Generar miniaturas 320/640 px y detalle 1600–2400 px según material; respetar aspecto; formato WebP/AVIF, PNG si requiere alfa. No borrar transparencia.
- Modelos .glb optimizados e imágenes 1k–2k. Video solo si la transición realmente mejora, MP4 compatible H.264 local, poster, sin audio automático, GOP corto o secuencia de frames para seek eficiente; medir ancho de banda. No incorporar los dos videos de referencia.
- En móvil, escoger srcset/sizes y resoluciones de textura adaptadas. Precargar solo vista próxima, no todas las fotografías.
- Mantener créditos y licencias con fuente URL (si corresponde), autor, fecha, restricciones, assetId, path, variante, dimensiones, estado demo/aprobado y checksum opcional. 
- Codex debe completar `templates/assets_manifest.csv` o crear equivalente validable. No declarar fuente/licencia no verificada. Si faltan permisos, bloquear release.

# Decisiones de implementación

## 2026-12-20 · Primera entrega

1. **Alcance verificable:** construir y revisar A–C antes de abrir D–J. El cierre del prototipo informa que las siguientes salas están en preparación; no finge un tour completo.
2. **Repositorio:** remoto vacío, rama `main`, primer commit `63e719f`. Se publica código por solicitud expresa de John; no se despliega el sitio. Las capturas y videos privados nunca entran en Git, `public/` o `dist/`.
3. **Entorno:** Windows, Node 24.14.1 y npm 11.11.0. Se comprobó compatibilidad en [Vite](https://vite.dev/guide/) y [R3F](https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/installation.mdx). React 19 y R3F 9; versiones exactas en package.json y package-lock.json.
4. **Una cámara, una fuente de progreso:** ScrollTrigger observa scroll nativo; un store imperativo sincroniza cámara, puertas y cartelas. R3F trabaja bajo demanda, sin animación ambiental continua ni renders React por fotograma. No Lenis ni captura de wheel. Las poses son funciones puras y las estaciones sostienen el encuadre durante lectura.
5. **Arquitectura original:** puerta de dos hojas con bisagras, arco extruido, paneles, relieve botánico, piedra, suelo, marcos, luminarias, banco y pedestal paramétricos. No se copió geometría de las referencias. El vestíbulo y la galería pertenecen a una sola planta continua; el modelo no representa un edificio real.
6. **Dirección del prototipo:** la puerta verde ya es visible al entrar para dar profundidad inmediata. El match cut exacto entre tinta plana y relieve del guion sigue pendiente de pulido; no se declara finalizado. El vestíbulo presenta la galería, sin simular un retrato o taller real.
7. **Color de obras:** texturas sRGB con material básico sin tone mapping; proporción derivada del archivo. La imagen ampliada es el derivado original, no una captura del 3D. No filtros de color ni recorte.
8. **Accesibilidad y capacidades:** modo sencillo explícito/persistente, preferencia del SO, fallback sin WebGL y por pérdida de contexto. Ventanas de hasta 500 px de alto usan lectura editorial porque las cartelas cinematográficas resultaron demasiado densas en las capturas horizontales. La preferencia usa almacenamiento local, sin analítica.
9. **Fuentes:** Cormorant Garamond y Manrope locales mediante Fontsource. Licencias OFL copiadas en `public/assets/fonts/`. Ver [Cormorant](https://fontsource.org/fonts/cormorant-garamond/about) y [Manrope](https://fontsource.org/fonts/manrope/about).
10. **Arte provisional:** cuatro imágenes generadas mediante la herramienta integrada image_gen; prompts exactos en `docs/asset-prompts.json`, másteres privados en `incoming/generated/`, doce WebP en `public/assets/artwork/`, inventario en `src/data/assets.json`. Todas son demo, sin firma ni atribución a MOMO. Revisión humana pendiente antes de release.
11. **Herramientas:** Python, Blender y FFmpeg no estaban en PATH. Se añadió `ffmpeg-static` como dependencia local de desarrollo para revisar los videos offline, sin subirlos a servicios. Las hojas de contacto están en `qa/references/`. No se analizó audio, innecesario para la dirección de movimiento.
12. **Rutas y contenido:** React Router y catálogo único. Filtros en URL, detalle navegable, visor nativo dialog, contacto que solo copia referencia. Biografía, precios, fechas, dimensiones y contactos permanecen nulos.
13. **Publicación separada:** demo noindex. `build:release` se bloquea por contenido provisional y por pipeline de prerender aún pendiente. El HTML sin JavaScript muestra un aviso útil, pero no se declara SEO completo ni catálogo navegable sin JS.

## Referencias observadas

- Video del avión: aproximación a ventana, oclusión luminosa y salida a un plano exterior. Se toma la continuidad por oclusión, no el avión ni el código externo.
- Video de construcción: objetos que conducen la lectura y cambios de escala/perspectiva. Se aplica a la puerta y las obras; no se replica su identidad.
- Capturas: diversidad de tinta, flores, pintura figurativa, murales y pequeños objetos. Ninguna miniatura, firma, teléfono, retrato o personaje se reutiliza.

## Pendientes de las siguientes fases

Mural con máscara, escalera y segunda planta, objetos/cerámica, cámara y diafragma, series fotográficas, taller, cierre arquitectónico; fotografía contextual demo; normal maps/materialidad e iluminación más rica; match cut de tinta; clasificación de recursos por sala; prerender de rutas; rendimiento en hardware móvil físico y navegadores adicionales.

## 2026-12-20 · Ampliación A–F

- Se ejecutaron mural, escalera y segunda planta del listado anterior. No se marcan completas las fases de mundo A–J ni pulido final.
- Mural sobre el muro este x=6.31; abertura al frente del ala para evitar atravesar la pared. La escalera sube desde x=7 hasta x=13.4 y conecta con suelo y=3.6. Tests comprueban margen de cámara sobre cada peldaño y continuidad de poses en escritorio/móvil.
- La máscara es geometría delante de la imagen: conserva la textura sRGB, sin recolorear. La prueba de inversión compara capturas exactas del canvas.
- Las tres piezas se modelan en `Expansion.tsx`; sus fotos de catálogo son renders generados por `ObjectStudio`, identificados como modelos. No se presume correspondencia con piezas reales.
- Sombras de renders con normal bias para eliminar acne, perfiles de vasija/cuenco suavizados mediante spline. Instancing de peldaños y soportes evita 58 draw calls respecto a la implementación inicial.
- La ruta de captura solo existe en desarrollo. Importación condicional y lazy evita incluir el estudio en producción o cargar WebGL al abrir páginas editoriales.
- Recursos con `origin=ai|model|approved` validado; falta revisión humana para publicación. No se publicaron referencias ni se desplegó el sitio.

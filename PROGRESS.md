# MOMO — PROGRESS

Fecha: 2026-12-20. Prototipo A–F funcional; avance global orientativo del 40 %.

Entorno: Windows, Node 24.14.1, npm 11.11.0, Git 2.49.0.

## Gates
- [x] 0 Preparación: stack, dependencias exactas, lockfile y repositorio.
- [x] 1 Vertical slice A–C funcional y revisado; pulido artístico final pendiente.
- [ ] 2 Mundo completo A–J: A–F implementados; G–J pendientes.
- [ ] 3 Pulido artístico y recursos.
- [ ] 4 Catálogo y funcionalidad.
- [ ] 5 Auditoría.
- [ ] 6 Contenido real aprobado.
- [ ] 7 Entrega y revisión previa a publicación.

## Decisiones iniciales
- Repositorio remoto vacío comprobado con git ls-remote. Se conserva íntegro el brief.
- Referencias privadas excluidas antes del primer commit.
- Prototipo local y commits autorizados; no despliegue del sitio.
- Obras, biografía y contactos reales pendientes. Contenido de demo no atribuible a MOMO.
- Python, Blender, FFmpeg y GitHub CLI no están disponibles en PATH. Se usa Node, Git y geometría paramétrica.

## Cambios implementados
- Umbral con puertas articuladas, vestíbulo y galería de tres estaciones. Cámara reversible, scroll nativo, un canvas lazy y render bajo demanda.
- Archivo con filtros y búsqueda, ficha por URL, visor ampliable, directorio por teclado, restauración de scroll y foco.
- Rutas de artista, eventos y contacto sin información inventada; contacto solo copia referencias.
- Modo sencillo persistente, reduced motion, fallback sin WebGL y por pérdida de contexto. Ventanas de hasta 500 px de alto usan lectura editorial.
- Cinco imágenes originales generadas con IA y tres renders de modelos propios: veinticuatro derivados WebP locales. No son obras de MOMO.
- Sombras cacheadas salvo movimiento de puertas; transición gradual del encuadre móvil.

## Decisiones y recursos
Ver `docs/decisiones.md`, `docs/asset-prompts.json`, `src/data/assets.json` y `src/data/content.json`.
Másteres privados en `incoming/generated/`; derivados en `public/assets/artwork/`. Fuentes locales con OFL en `public/assets/fonts/`.
FFmpeg se incorporó como dependencia local de desarrollo para revisar videos offline; no se subieron referencias a servicios.
La puerta verde aparece desde el inicio: el match cut preciso tinta/relieve sigue pendiente. No se simula retrato ni taller real.

## Pruebas y evidencias
| Comando | Resultado registrado |
|---|---|
| npm run typecheck | Correcto |
| npm run lint | Correcto |
| npm test | 5 pruebas de cámara aprobadas |
| npm run test:e2e | 12 pruebas Chromium aprobadas; test-results/.last-run.json: passed |
| npm run build | Correcto; catálogo y medios validados |
| npm run build:release | Bloqueo esperado por demo, permisos y prerender pendiente |
| npm audit --omit=dev | 0 vulnerabilidades en la ejecución registrada |

Capturas privadas revisadas en `qa/`: `desktop-entrada.png`, `desktop-vestibulo.png`, `desktop-trazo.png`, `transition-*.png`, y variantes 390x844, 360x800, 1920x1080, 3440x1440 y 844x390. Se corrigieron cartelas superpuestas, encuadres, restauración de anclas y una lectura DOM durante desmontaje. No constituye aprobación artística definitiva.

## Rendimiento y limitaciones
Medición del build en Chromium 161.0.8219.4, Windows, sin throttling, ANGLE/SwiftShader (software). Registro: `qa/metrics.json`.
- Medición A–F del 20 de diciembre, 21:11 UTC: JS incluyendo 3D, 379550 bytes gzip (~371 KiB); imágenes/fuentes iniciales, 957140 bytes (~935 KiB).
- CLS inicial: 0.0036 escritorio / 0.0109 móvil. Incluyendo scroll programático móvil: 0.1809; pendiente reducir cambios de composición.
- Cadencia rAF durante scroll: ~20.5 FPS a 1440x900 y ~59.8 FPS a 390x844; p95 de intervalo entre frames: 66.7 / 16.8 ms. No es benchmark de GPU física; la meta de escritorio no está cumplida en SwiftShader.
- Sin errores JS en la medición. Avisos: THREE.Clock obsoleto dentro de R3F y stalls ReadPixels del renderizador de software.
- Pendientes G–J, fotografía contextual, nuevas disciplinas y series, materialidad final, prerender SEO y dispositivos físicos. El HTML sin JS ofrece aviso útil, pero no un catálogo completo.

## Próximo paso ejecutable
Implementar G, transición de cámara y diafragma, y H, sala fotográfica con dos series demo identificadas. Después I–J: taller y cierre arquitectónico. Afinar iluminación/materialidad de la segunda planta antes de considerarla arte final.

## Ampliación de esta sesión: D–F
- Mural `Jardín del viento`, original generado con image_gen, imagen completa 2:1 en muro lateral. Revelación mediante máscara geométrica irregular reversible; no representa un video del proceso de MOMO.
- Paso abierto hacia ala lateral, escalera de 20 contrahuellas de 18 cm y huellas de 32 cm, subida de 3.6 m con barandas. Peldaños y soportes instanciados en dos draw calls.
- Segunda planta con tres piezas paramétricas originales: vasija, criatura-semilla y cuenco, pedestales y vidrio simple.
- Renders del catálogo capturados de esos mismos modelos; no son fotografías ni obras reales de MOMO. Reproducción: `node scripts/capture-objects.mjs` con dev activo, luego `node scripts/prepare-assets.mjs`.
- Archivo ampliado a 8 estudios y 24 derivados WebP; filtros de murales y cerámica. Las seis escenas existen también en modo sencillo.
- Cámara móvil centralizada en `viewPose`, con continuidad numérica comprobada entre capítulos. Corrección de columna/pedestal que ocultaban el mural y de aliasing de sombras en renders.
- Typecheck, lint y build aprobados. 5 pruebas unitarias y 12 pruebas de navegador; las muestras de avance/retroceso y la matriz responsive cubren A–F. Prueba adicional compara píxeles de la máscara antes/después de invertir scroll y abre las tres fichas de objetos.
- Capturas nuevas en `qa/`: `transition-murales-*.png`, `transition-ascenso-*.png`, `transition-materia-*.png`, `mural-half.png` y estaciones a 390x844, 360x800, 1920x1080, 3440x1440 y 844x390. Revisión visual efectuada; arte y materiales aún provisionales.
- Build mantiene carga diferida del motor. El estudio de captura `/__qa/object/:kind` solo está disponible en desarrollo y queda excluido del build.
- Las métricas de la sección anterior ya incluyen A–F. Registro completo local en `qa/metrics.json`.

## Arranque verificado
Servidor local: http://127.0.0.1:5173/ (HTTP 200 comprobado).
Desde `D:\PROJECTS\momo`: `npm ci` y `npm run dev -- --port 5173 --strictPort`.
QA: `npx playwright install chromium` y `npm run test:e2e`.

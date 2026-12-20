# MOMO — PROGRESS

Fecha: 2026-12-20. Prototipo funcional; avance global orientativo del 25 %.

Entorno: Windows, Node 24.14.1, npm 11.11.0, Git 2.49.0.

## Gates
- [x] 0 Preparación: stack, dependencias exactas, lockfile y repositorio.
- [x] 1 Vertical slice A–C funcional y revisado; pulido artístico final pendiente.
- [ ] 2 Mundo completo A–J.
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
- Cuatro imágenes originales generadas con IA y doce derivados WebP locales. No son obras de MOMO.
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
| npm test | 4 pruebas de cámara aprobadas |
| npm run test:e2e | 11 pruebas Chromium aprobadas |
| npm run build | Correcto; catálogo y medios validados |
| npm run build:release | Bloqueo esperado por demo, permisos y prerender pendiente |
| npm audit --omit=dev | 0 vulnerabilidades en la ejecución registrada |

Capturas privadas revisadas en `qa/`: `desktop-entrada.png`, `desktop-vestibulo.png`, `desktop-trazo.png`, `transition-*.png`, y variantes 390x844, 360x800, 1920x1080, 3440x1440 y 844x390. Se corrigieron cartelas superpuestas, encuadres, restauración de anclas y una lectura DOM durante desmontaje. No constituye aprobación artística definitiva.

## Rendimiento y limitaciones
Medición del build en Chromium 161.0.8219.4, Windows, sin throttling, ANGLE/SwiftShader (software). Registro: `qa/metrics.json`.
- JS incluyendo 3D: 376481 bytes gzip (~368 KiB); imágenes/fuentes iniciales: 782836 bytes (~765 KiB).
- CLS inicial: 0.0036 escritorio / 0.0109 móvil. Incluyendo scroll programático móvil: 0.1685; pendiente reducir cambios de composición.
- Cadencia rAF durante scroll: ~19 FPS a 1440x900 y ~60 FPS a 390x844. No es benchmark de GPU física; la meta de escritorio no está cumplida en SwiftShader.
- Sin errores JS en la medición. Avisos: THREE.Clock obsoleto dentro de R3F y stalls ReadPixels del renderizador de software.
- Pendientes D–J, fotografía contextual, nuevas disciplinas y series, materialidad final, prerender SEO y dispositivos físicos. El HTML sin JS ofrece aviso útil, pero no un catálogo completo.

## Próximo paso ejecutable
Implementar D, Muros vivos: mural provisional original, máscara reversible y estación accesible. Después E–F: escalera, segunda planta y vitrinas. Mantener revisión visual por escena.

## Arranque verificado
Servidor local: http://127.0.0.1:5173/ (HTTP 200 comprobado).
Desde `D:\PROJECTS\momo`: `npm ci` y `npm run dev -- --port 5173 --strictPort`.
QA: `npx playwright install chromium` y `npm run test:e2e`.

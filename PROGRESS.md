# MOMO — PROGRESS

Fecha: 2026-12-29. Base funcional A–J preparada para integrar material definitivo. IA local con verificación e integración acotada, prerender y mínimos de recursos de demo implementados. La aprobación artística, el contenido real y la revisión en dispositivos físicos siguen abiertos; no se declara producción terminada.

Entorno: Windows, Node 24.14.1, npm 11.11.0, Git 2.49.0.

## Gates
- [x] 0 Preparación: stack, dependencias exactas, lockfile y repositorio.
- [x] 1 Vertical slice A–C funcional y revisado; pulido artístico final pendiente.
- [x] 2 Mundo completo A–J: recorrido de prototipo implementado y revisado; pulido artístico pendiente.
- [ ] 3 Pulido artístico y recursos: primera pasada A–J, transición tinta/relieve y mínimos de recursos completos; aprobación artística final pendiente.
- [x] 4 Catálogo y funcionalidad del prototipo: archivo, filtros, fichas, series, contacto de demo y rutas estáticas.
- [ ] 5 Auditoría: automatización y primer perfil RTX completados; móviles físicos y revisión del host pendientes.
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
- Once imágenes de catálogo generadas con IA, un mural vectorial original y cuatro renders de modelos propios; dos imágenes contextuales adicionales. Total: 54 derivados WebP locales. No son obras de MOMO.
- Cámara con diafragma reversible, sala fotográfica y dos series navegables desde tour, archivo y fichas.
- Sombras cacheadas salvo movimiento de puertas; transición gradual del encuadre móvil.

## Decisiones y recursos
Ver `docs/decisiones.md`, `docs/asset-prompts.json`, `src/data/assets.json` y `src/data/content.json`.
Másteres privados en `incoming/generated/`; derivados en `public/assets/artwork/`. Fuentes locales con OFL en `public/assets/fonts/`.
FFmpeg se incorporó como dependencia local de desarrollo para revisar videos offline; no se subieron referencias a servicios.
La entrada dibuja el motivo sobre una puerta clara y lo transforma en relieve al adquirir el acabado verde. SVG y geometría comparten coordenadas; la transición es reversible. No se simula retrato ni taller real.

## Pruebas y evidencias
| Comando | Resultado registrado |
|---|---|
| npm run typecheck | Correcto |
| npm run lint | Correcto |
| npm test | 9 pruebas de cámara, oclusión, puertas y desplazamiento por paso de rueda aprobadas |
| npm run test:e2e | 32 casos verificados: 31 pasaron en la suite; el restante pasó tras adaptar su espera al viaje suave. Incluye cartelas y navegación interpolada |
| npm run build | Correcto; catálogo y medios validados |
| npm run build:release | Bloqueo esperado por demo, permisos, dominio y metadatos pendientes |
| npm audit --omit=dev | 0 vulnerabilidades en la ejecución registrada |

Capturas privadas revisadas en `qa/`: `desktop-entrada.png`, `desktop-vestibulo.png`, `desktop-trazo.png`, `transition-*.png`, y variantes 390x844, 360x800, 1920x1080, 3440x1440 y 844x390. Se corrigieron cartelas superpuestas, encuadres, restauración de anclas y una lectura DOM durante desmontaje. No constituye aprobación artística definitiva.

## Rendimiento y limitaciones
Medición histórica A–H del build en Chromium 161.0.8219.4, Windows, sin throttling, ANGLE/SwiftShader (software). La medición actual A–J figura al final; `qa/metrics.json` contiene esa ejecución más reciente.
- Medición A–H del 22 de diciembre, 17:24 UTC: JS incluyendo todos los chunks 3D, 384173 bytes gzip (~375 KiB); imágenes/fuentes iniciales, 957140 bytes (~935 KiB). Las fotos no incrementan la descarga inicial del tour.
- CLS inicial: 0.0032 escritorio / 0.0109 móvil. Incluyendo scroll programático móvil: 0.1832; pendiente reducir cambios de composición. LCP local observado: 112 / 76 ms, sin throttling; no representa una conexión real.
- Cadencia rAF durante scroll: ~20.3 FPS a 1440x900 y ~58.8 FPS a 390x844; p95 de intervalo entre frames: 83.3 / 16.8 ms. Antes de desactivar las plantas/luces fuera de vista se observaron 16.8 / 57.1 FPS en una pasada del mismo recorrido. Son muestras de laboratorio, no benchmark de GPU física; la meta de escritorio no está cumplida en SwiftShader.
- Sin errores JS en la medición. Avisos: THREE.Clock obsoleto dentro de R3F y stalls ReadPixels del renderizador de software.
- Las métricas anteriores son históricas. La medición RTX A–J del 29 de diciembre figura al final: 51.5/59.8 de cadencia rAF, no FPS GPU. El catálogo sin JavaScript y los mínimos de recursos ya están implementados. No se ha probado un teléfono físico ni el hosting definitivo.

## Próximo paso ejecutable
Incorporar el material definitivo según `docs/06_CONTENT_HANDOFF.md`, conservando originales y permisos. Revisar encuadres, cartelas y metadatos con ese contenido antes de retirar los avisos demo; validar en móvil físico y host elegido antes de publicación. No hacen falta nuevos recursos de demo para cumplir las cantidades mínimas.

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
- Esta ampliación se midió originalmente con A–F. La sección de rendimiento y `qa/metrics.json` contienen ahora la medición más reciente, A–H.

## 2026-12-22 · Ampliación G–H
- Objetivo genérico de geometría propia, pedestal y ocho láminas de diafragma. Cierre dependiente del scroll, vértices reutilizados y normales planas corregidas. El cambio de planta está oculto por completo entre p=0.70 y 0.82 y funciona al retroceder.
- Sala verde/carbón en y=7.2 con dos impresiones principales a color fiel; estaciones de lectura estables en escritorio/móvil. Plantas y luces ajenas a la vista se desactivan tras la oclusión.
- Seis imágenes de apariencia fotográfica generadas mediante image_gen integrado, revisadas y copiadas a `incoming/generated/photo-a-01.png`…`photo-b-03.png`. Series `Respirar el bosque` y `La luz habita`; no son fotografías documentales ni obras de MOMO. Prompts exactos en `docs/asset-prompts.json`; dieciocho WebP nuevos en `public/assets/artwork/photo-*`.
- Catálogo de 14 estudios, dos series y 42 variantes locales; relaciones y portadas validadas. Rutas `/serie/respirar-el-bosque` y `/serie/la-luz-habita`, filtro Fotografía y navegación entre fichas de la misma serie. Historial restaura la estación del tour.
- La sala se carga al llegar a materia/objetivo/mirada; solo dos texturas 3D destacadas. Prueba de red comprueba ausencia de fotos al inicio. Con carga lenta, imagen HTML y enlaces visibles hasta que el 3D esté listo.
- Pruebas: 7 unitarias y 14 de navegador. Muestras adelante/atrás A–H, oclusión total antes/después del cambio de planta, comparación exacta de píxeles del diafragma al invertir scroll, dos series, seis fotos, navegación, axe, modo sencillo y carga diferida.
- Capturas privadas: `qa/lens-half.png`, `qa/lens-0.64.png`, `qa/lens-0.74.png`, `qa/lens-0.76.png`, `qa/lens-0.9.png`; `qa/transition-mirada-*.png`, variantes G/H a 360x800, 390x844, 1920x1080, 3440x1440 y 844x390. Revisión editorial: `qa/1440-serie-*.png`, `qa/390-serie-*.png`, `qa/1440-lens-final.png`, `qa/390-mirada-serie-2.png`.
- Correcciones visuales: hojas del iris contenidas dentro del objetivo, cámara fuera de la cartela, prints completos con margen, altura natural de imágenes en páginas de serie para evitar vacíos en móvil.
- G/H son prototipos funcionales revisados. Materialidad final, transición H→taller y contenido aprobado siguen pendientes. No se desplegó el sitio.

## Arranque verificado
### Taller editorial incorporado
- Ruta `/taller`, accesible desde el directorio y el cierre del recorrido, con enlaces a artista, eventos y contacto. La escena 3D I y el cierre J siguen pendientes; el tour conserva ocho capítulos.
- Dos recursos contextuales originales generados con image_gen integrado: `incoming/generated/studio-01.png` y `studio-02.png`. Seis derivados en `public/assets/context/`; prompts en `docs/asset-prompts.json`. Están separados de las obras, identificados como demo y validados con bloqueo de release.
- Inventario actual: 14 estudios y 2 imágenes contextuales, 48 variantes locales. No se inventó información de trayectoria.
- Typecheck, lint y build correctos. Dos nuevas pruebas Playwright aprobadas: carga de imágenes, accesibilidad axe, navegación y ausencia de desbordamiento a 1440 y 390 px. Capturas observadas: `qa/1440-taller-editorial.png` y `qa/390-taller-editorial.png`.
- Las métricas A–H anteriores no se han repetido para este cambio editorial.

Servidor local: http://127.0.0.1:5173/ (HTTP 200 comprobado).
Desde `D:\PROJECTS\momo`: `npm ci` y `npm run dev -- --port 5173 --strictPort`.
QA: `npx playwright install chromium` y `npm run test:e2e`.

## 2026-12-22 · Taller y cierre, I–J
- Recorrido ampliado a diez capítulos, con pasos abiertos entre fotografía, taller y cierre en la tercera planta. Cámara continua y reversible, con estaciones para las dos imágenes contextuales y altura constante sobre el suelo. Carga diferida también al entrar directamente por `/#taller` o `/#contacto`.
- Taller paramétrico con mesa, recipientes, papel e imágenes de demo; cierre con banco y ventana luminosa. Son geometrías e iluminación provisionales: falta profundidad material, sombras y tratamiento final de la luz natural. No representan el taller real de MOMO.
- Contenido HTML disponible en modo sencillo; enlaces funcionales a taller editorial, trayectoria, contacto, archivo e inicio. Directorio corregido para mostrar el capítulo 10.
- Revisión visual de escritorio y móvil: `qa/1920x1080-taller.png`, `qa/390x844-taller.png`, `qa/1920x1080-contacto.png`, `qa/390x844-contacto.png`, además de muestras de transición y matriz responsive. Se corrigió interferencia entre planos de imagen y marcos separando sus superficies.
- Typecheck, lint, build y 8 pruebas unitarias correctos. Suite Chromium: 16 casos aprobados; el nuevo caso de navegación encontró un selector ambiguo entre enlaces del taller y del pie. Se acotó al capítulo y pasó en repetición aislada. Los 17 casos quedan verificados, incluidos avance/retroceso, anclas directas y cinco tamaños de pantalla.
- Una ejecución anterior de Playwright se solapó con otra y perdió archivos de trazas; se descartó como evidencia y se repitieron las comprobaciones secuencialmente. No se han vuelto a medir FPS ni rendimiento de red de A–J.
- Sin nuevas dependencias ni assets generados en esta ampliación. Se reutilizan las dos imágenes contextuales con procedencia registrada. No se desplegó el sitio.

## 2026-12-22 · Pulido artístico: primera pasada H–J
- Sala fotográfica con menor luz ambiental, conservando el color de los prints. Taller con estuco sutil, mesa de madera oscura con cantos suaves, recipientes abiertos y pinceles detallados. Foco de trabajo con sombras reales sobre mesa y muro.
- Cierre con alféizar de piedra y banco de madera, luz exterior que atraviesa la ventana y proyecta sombras geométricas. Muro modelado como una sola pieza con abertura para eliminar juntas luminosas alrededor de la ventana.
- Tres texturas procedurales originales de arquitectura, compartidas y liberadas al desmontar. Sin descargas externas, nuevas dependencias ni alteraciones de las imágenes. Procedencia y decisiones en `docs/decisiones.md`.
- Se revisaron capturas reales del taller, fotografías y cierre en escritorio y móvil. Corregida una primera textura de estuco demasiado repetitiva. Evidencias: `qa/1920x1080-taller.png`, `qa/1920x1080-contacto.png`, `qa/390x844-taller.png`, `qa/390x844-contacto.png`, `qa/390x844-mirada.png`; transiciones `qa/transition-*.png` y matriz responsive completa.
- Typecheck, lint y build correctos; 8 pruebas unitarias y 17 de navegador aprobadas. Tras ajustar el muro se repitieron 3 casos: recorrido de todos los capítulos adelante/atrás con axe, escritorio 1920×1080 y móvil 390×844; correctos.
- Fase 3 continúa abierta. Pendiente extender el tratamiento al resto de escenas, afinar materiales de mobiliario y luz indirecta, y revisar hardware físico. No se declara acabado fotorrealista ni aprobación artística final.
- Tras limitar las luces por sala se repitieron typecheck, lint, build y los 3 casos de recorrido/responsive anteriores: correctos. Capturas finales revisadas; no se altera el encuadre ni el catálogo.

### Medición A–J tras el pulido
- `node scripts/measure.mjs`, 2026-12-22 20:48 UTC. Chromium 161.0.8219.4, Windows, preview local, sin throttling, ANGLE/SwiftShader. El script ahora recorre hasta contacto; no comparar directamente con la pasada antigua A–H. Registro: `qa/metrics.json`.
- JS total incluyendo chunks diferidos: 388571 bytes gzip (~379 KiB). Multimedia inicial: 957140 bytes (~935 KiB). No hay nuevas descargas de texturas arquitectónicas: se generan al cargar la sala.
- Cadencia rAF en scroll: 17.3 FPS a 1440×900 y 57.4 a 390×844; p95 de intervalo: 116.7 / 16.8 ms. La pasada previa a limitar luces dio 15.4 / 56.5 FPS y p95 100 / 16.8 ms (`qa/metrics-before-light-culling.json`). La media mejora en esta muestra, pero la cola de escritorio no; son observaciones aisladas, no garantía de mejora sostenida. Meta de escritorio pendiente y GPU física sin verificar.
- CLS inicial: 0.0036 / 0.0109; incluyendo scroll programático: 0.0038 / 0.1840. El desplazamiento acumulado móvil sigue pendiente. LCP local 92 ms en ambas vistas; no representa una conexión real.
- Sin errores JS. Persisten avisos de THREE.Clock interno de R3F y ReadPixels del renderizador de software.

## 2026-12-22 · Pulido artístico A–C
- Puertas de madera pintada con cantos suavizados y relieve botánico más fino, arco de piedra mate, muros de estuco y banco de madera. Marcos menos dominantes: madera, filete metálico estrecho y paspartú claro, sin cambiar tamaño, proporción ni color de las imágenes.
- Foco amplio sobre el muro de obras, sin mapa de sombras adicional. Luz ambiental ajustada con restitución gradual al salir del mural. Detalles de luminarias y remate superior del muro.
- Materiales compartidos por todo el canvas en `ArchitecturalMaterials.tsx`; se elimina el proveedor duplicado del taller y el ruido anterior del suelo. Las 34 juntas del suelo usan una malla instanciada. Sin nuevas dependencias ni recursos externos.
- Revisión visual: `qa/1920x1080-entrada.png`, `qa/1920x1080-vestibulo.png`, `qa/1920x1080-trazo.png`, `qa/390x844-entrada.png`, `qa/390x844-vestibulo.png`; matriz responsive y transiciones regeneradas. Se ajustaron el normal bias y alcance de la sombra principal tras detectar punteado en el muro móvil; queda grano/aliasing fino a revisar en hardware físico.
- Typecheck, lint, 8 pruebas unitarias, build y suite completa de 17 pruebas Chromium correctos. Después de los ajustes de sombras se repitieron escritorio/móvil y reversibilidad del mural (3 casos), y una última pasada móvil de todos los capítulos; correctos. No se marca terminada la fase artística.
- Servidores dev 5173 y preview 4173 reiniciados en segundo plano con ventana oculta. No se desplegó el sitio.
- La primera medición con relieve en todas las superficies dio 12.5 FPS escritorio / 52.0 móvil en SwiftShader. Se retiró el bump mapping de las superficies grandes de la primera planta, conservando su textura de color y el relieve previo del taller. Typecheck, lint, build y dos casos responsive de todo el recorrido volvieron a pasar; capturas finales revisadas. Registro de esa primera pasada: `qa/metrics-first-floor-with-bump.json`.
- Medición final: 23 de diciembre 02:37 UTC (22 de diciembre, hora local), Chromium 161.0.8219.4, preview sin throttling, SwiftShader. Cadencia rAF 13.6 FPS escritorio 1440×900 / 54.3 móvil 390×844; p95 166.7 / 33.3 ms. No se alcanza la meta de escritorio; frente al registro anterior de H–J (17.3 / 57.4) esta pasada es inferior. Hace falta perfilar y verificar hardware físico antes de ampliar el coste visual. No se declara mejora global de rendimiento.
- JS total 388567 bytes gzip; multimedia inicial 957140 bytes. LCP local 96 / 96 ms; CLS inicial 0.0036 / 0.0109 y con scroll programático 0.0038 / 0.1891. Sin errores JS, mismos avisos de THREE.Clock y ReadPixels. `qa/metrics.json` contiene esta ejecución; `qa/metrics-before-first-floor-polish.json` conserva la anterior.

## 2026-12-23 · Optimización del render y perfilado
- Estuco y piedra mate pasan a iluminación difusa Lambert; madera y objetos conservan materiales físicos. Luces de plantas ajenas desactivadas y entrada gradual de iluminación de escalera. No se reduce resolución ni se modifica ninguna imagen del catálogo.
- Eliminadas invalidaciones repetidas de cámara, máscara del mural, diafragma y luces cuando su estado visual no cambia. Las pausas de lectura dejan dormir el canvas mientras el progreso y la interfaz siguen respondiendo al scroll. Los cambios de cámara y efectos continúan activando el render en ambos sentidos.
- Nueva prueba `tests/browser/render-demand.spec.ts`: comprueba el contador real de frames de R3F al avanzar por una estación quieta, viajar y retroceder. No basta con medir rAF, que también incluye frames donde solo cambia el DOM.
- Typecheck, lint, build y 8 pruebas unitarias correctos. Informe Playwright recuperado y comprobado: 18 esperadas de 18, cero inesperadas, omitidas o inestables. Cubre mural/diafragma reversibles, navegación directa, fallback, teclado y matriz responsive. Capturas finales revisadas: `qa/1920x1080-trazo.png`, `qa/390x844-entrada.png`, `qa/390x844-taller.png`, `qa/390x844-contacto.png`.
- Perfilador de desarrollo `scripts/profile-scenes.mjs`, documentado en README, sin código de diagnóstico en producción. Evidencia privada: `qa/scene-profile-baseline.json`, `qa/scene-profile-light-isolation.json`, `qa/scene-profile-after.json`. La comparación inicial de DPR reducido se descartó porque el tamaño real del canvas no cambió; no se usa como evidencia.
- Las mediciones por escena anteriores a la pausa del canvas mostraron coste relevante de iluminación, con pocos miles de triángulos en las salas de lectura. Su variación entre pasadas impide tratarlas como benchmark de hardware. Sigue pendiente optimizar travelling en escritorio y verificar GPU física.
- Medición del build del 23 de diciembre, 16:00 UTC: rAF durante recorrido A–J 26.3 FPS en 1440×900 y 56.1 en 390×844; p95 83.4 / 16.8 ms. Registro anterior 13.6 / 54.3, conservado en `qa/metrics-before-demand-render.json`. La mejora incluye periodos sin repintado 3D; no representa 26/56 renders GPU por segundo ni garantiza rendimiento de hardware físico. Meta de escritorio todavía pendiente.
- JS total 388754 bytes gzip; multimedia inicial 957140 bytes. LCP local 308 / 84 ms; CLS inicial 0.0036 / 0.0109 y con scroll 0.0038 / 0.1866. Sin errores JS, avisos conocidos de THREE.Clock y ReadPixels. `qa/metrics.json` contiene esta ejecución. CLS móvil y primeras compilaciones de shaders siguen pendientes.
- Perfil final `qa/scene-profile-demand-render.json`: mismo canvas 1440×900, geometría conservada. En las muestras de 1.4 s, taller y cierre realizaron 8 renders cada uno frente a una cadencia rAF de ~46 FPS, porque parte de la muestra recorre una pausa. Escalera realizó 33 renders al estar la cámara en movimiento. La prueba automatizada verifica además cero renders adicionales dentro de una estación completamente quieta.

## 2026-12-23 · Salas D–G y encuadre móvil estable
- Huellas de madera instanciadas, pasamanos cilíndricos, techo y luminaria suspendida en segunda planta; pedestales con cantos suaves, zócalo y tapas. Dos vitrinas con doce perfiles cada una en una llamada de dibujo por vitrina, vidrio tenue y sin refracción.
- Foco de galería con mapa de sombras estático de 512²; se actualiza al activar la sala. Se suavizó la veta de madera tras observar repetición excesiva, y se retiró la recepción de sombras en las cerámicas para evitar bandas de autosombra; siguen proyectando sombra sobre su soporte. No cambia la geometría ni las imágenes del catálogo.
- Cámara genérica con cantos suaves, visor y mandos estriados instanciados; anillo frontal más fino. Mural acercado al muro y máscara con el mismo material de estuco. Todos son detalles originales paramétricos.
- Canvas móvil de tamaño constante: desplazamiento y recorte CSS, con FOV compensado para conservar proporciones. La medida usa offsetSize para evitar que transformaciones fraccionarias cambien el buffer un píxel. Nueva prueba verifica tamaño constante y CLS de la entrada inferior a 0.03, en ambos sentidos.
- Typecheck, lint, build, 8 pruebas unitarias y 19 pruebas Chromium aprobadas. Revisión de `qa/1920x1080-ascenso.png`, `qa/390x844-materia.png`, `qa/1920x1080-objetivo.png`, matriz responsive y transiciones. Pendiente medir el recorrido completo después de integrar la transición de entrada.

## 2026-12-23 · Entrada de tinta a relieve y verificación final
- Motivo botánico original centralizado en `src/data/ornament.ts`, compartido por SVG y geometría 3D. El trazo se revela entre p=0.02–0.40; entre 0.36–0.60 adquiere volumen y latón mientras la puerta pasa de papel claro a madera verde. La apertura mantiene su intervalo 0.62–0.84. No hay sustitución de cámara ni ciclo de animación adicional.
- Nueva prueba compara la captura inicial con la obtenida al volver desde la puerta abierta: igualdad exacta del canvas. Capturas observadas: `qa/entrance-paper.png`, `qa/entrance-relief.png` y `qa/390x844-entrada.png`; matriz responsive y recorrido inverso cubiertos por la suite.
- Typecheck, lint, build y 8 unitarias correctos. Informe completo de Playwright: 20 esperadas, cero fallidas, inestables u omitidas. Incluye navegación directa, fallback, teclado, accesibilidad y encuadre móvil estable.
- Medición del 24 de diciembre 01:17 UTC (23 de diciembre, hora local): Chromium 161, preview, sin throttling, SwiftShader. CLS móvil con scroll baja de 0.1866 a 0.0125; escritorio 0.0038. CLS inicial 0.0036 / 0.0120. El cambio resuelve el desplazamiento del canvas en este recorrido de laboratorio; queda verificar barras dinámicas y GPU de dispositivos físicos.
- Cadencia rAF 22.5 FPS escritorio / 53.1 móvil, p95 100 / 33.3 ms, frente a 26.3 / 56.1 de la pasada anterior. No se declara mejora global de rendimiento: la meta de escritorio sigue pendiente y rAF no equivale a renders GPU. JS total 390025 bytes gzip, multimedia inicial 957140 bytes; LCP local 196 / 80 ms. Sin errores JS; avisos conocidos de THREE.Clock y ReadPixels.
- Evidencias: `qa/metrics.json` y anterior `qa/metrics-before-mobile-polish.json`. El primer intento no pudo conectar al preview; se reiniciaron ambos servidores en segundo plano y se repitió la medición completa. Sin nuevas dependencias, música ni recursos externos. Continúa pendiente aprobación artística final, contenido real, recursos mínimos y prerender.

## 2026-12-23 · Fluidez: resolución adaptativa y sombras
- Presupuesto inicial del canvas de 900000 píxeles y DPR máximo 1.25. Reducción escalonada por coste de envío del render y cadencia de ráfagas continuas; pausas espaciadas reinician la muestra. Estado controlado del Canvas, sin bucle adicional ni scroll suavizado artificialmente. El HTML conserva resolución nativa. La vista 3D sacrifica algo de nitidez al bajar resolución; las fuentes y el visor de obras no cambian.
- Mapa de sombras principal de 1024² en lugar de 2048². La geometría, iluminación y composición permanecen; se revisaron capturas reales de entrada, trazo, escalera y materia móvil, además de la matriz responsive y reversibilidad de la suite.
- Typecheck, lint y build correctos; 8 unitarias y 21 pruebas de navegador aprobadas. Nueva prueba de carga fuerza render costoso, verifica reducción efectiva del buffer y cero renders extra al terminar. La prueba móvil verifica tamaño CSS y CLS: la resolución interna ahora puede variar deliberadamente. Primera ejecución falló por la antigua expectativa de buffer fijo; se actualizó esa expectativa al nuevo comportamiento y la suite completa pasó.
- Medición final: 24 diciembre 01:26 UTC (23 diciembre local), Chromium 161, SwiftShader, sin throttling. Recorrido completo A–J: rAF 26.3 FPS escritorio / 52.3 móvil, p95 83.3 / 33.3 ms. Anterior: 22.5 / 53.1 y p95 100 / 33.3. Mejora parcial de escritorio; no se declara fluidez resuelta ni 60 FPS. Móvil no mejora en esta muestra. CLS con scroll 0.0038 / 0.0113; sin errores JS; avisos conocidos THREE.Clock y ReadPixels.
- Buffer escritorio 1200×750 inicial y 960×600 final, frente a 1440×900 anterior. Móvil conserva 390×494. JS total 390433 bytes gzip, multimedia 957140 bytes. El informe incluye buffers para no atribuir el beneficio a igual calidad de render. LCP local 92 ms en ambas vistas, sin valor como benchmark de red real.
- Perfil de escenas calentadas: entrada 12.4→20.0, escalera 15.0→27.1 y objetivo 23.7→42.1 FPS de cadencia rAF; otras salas entre 50 y 59 en la pasada final. Incluye pausas sin render; no son FPS GPU. Buffer final 864×540 en segunda/tercera planta. Capturas revisadas `qa/entrance-relief.png`, `qa/1920x1080-trazo.png`, `qa/1920x1080-ascenso.png`, `qa/390x844-materia.png`.
- Evidencias: `qa/metrics-before-render-budget.json`, `qa/metrics.json`, `qa/scene-profile-before-fluidity.json` y `qa/scene-profile-final-fluidity.json`. La pasada intermedia basada solo en envío dio 27.3 FPS sin adaptación adicional; la variación entre muestras impide prometer mejoras uniformes. El perfil `scene-profile-after-fluidity` corresponde al detector inicial descartado, no a la implementación final.
- Pendiente comprobar navegación con GPU física y primeras compilaciones de shaders. Entrada y escalera siguen siendo los tramos más costosos en software. No se ha desplegado ni añadido dependencias.

## 2026-12-23 · Corrección de saltos con rueda
- Síntoma precisado por John: rueda del ratón, avance a saltos con cada giro. Reproducción antes del cambio: paso nativo de 120 px, progreso de escalera 0.5000→0.6905 en un único estado visual. El benchmark de scroll continuo no detectaba este problema de interacción.
- Interpolación visual breve sobre el ticker existente de GSAP, compartida por cámara, efectos y UI. Scroll nativo intacto, sin preventDefault, sin escritura de scrollY ni librerías nuevas. Navegación directa y touch mantienen posicionamiento directo; callback de animación retirado al asentarse. Se limita el estado React a cambios reales y se cachea la altura total fuera del bucle.
- Ascenso y objetivo reciben el doble de distancia efectiva: 140vh en lugar de 70vh. Se mantiene su trayectoria y estaciones, con 1.4 pantallas adicionales en el conjunto. La rueda de 120 px mueve ahora ~9.5 % de esos tramos a 900 px de alto.
- Prueba final contra preview compilado, 24 diciembre 01:40 UTC: 14 valores visuales observados durante el mismo paso nativo, frente a uno antes; destino final 0.5952 y scroll íntegro de 120 px. No se interpreta como aumento de FPS. Evidencias `qa/wheel-before-interpolation.json`, `qa/wheel-after-interpolation.json` (antes del ajuste de distancias) y `qa/wheel-final-preview.json`.
- Typecheck, lint, build, 8 unitarias y suite completa de 22 pruebas aprobados. Tras corregir el tiempo del primer tick al despertar GSAP, se repitieron typecheck, lint, build y tres regresiones: rueda adelante/atrás, reposo del renderer y tinta/relieve; todas correctas. El primer tick ya no consume el tiempo que estuvo inactivo el ticker.
- Captura observada `qa/wheel-ascenso.png`; suite responsive de cinco tamaños y muestras de todos los capítulos, incluidos retroceso, diafragma y accesos directos. No se declara validación subjetiva de fluidez en GPU física: queda comprobarla en el navegador de John. Las métricas FPS anteriores siguen siendo históricas y no se han repetido para el recorrido más largo.

## 2026-12-28 · IA local híbrida y primera tarea delegada
- Auditoría: repositorio limpio en 57cd451; rama de restauración `restore/pre-local-ai-20261227`, sin revertir trabajo. Hardware verificado: i7-14700K, 32 GB, RTX 5070 12 GB, controlador 621.47. Stack web conservado.
- Ollama portable oficial 0.40.26 en D:\AI, ZIP comprobado contra hash publicado y firma válida. Sin servicios, WSL/Docker, firewall nuevo ni inicio automático. Accesos manuales de inicio/estado/apagado creados. Localhost, nube desactivada, un modelo, contexto 8192, retención 60 s.
- Comparación real: Qwen 2.5 Coder 7B no produjo herramienta estructurada y se descartó; Qwen 3.5 9B Q4_K_M usa CUDA y /api/ps confirma todos sus ~5.88 GB cargados en VRAM. Generación observada ~96 tokens/s en tareas pequeñas; prueba visual 98.3 tokens/s y descripción correcta de una captura. Se conserva solo el 9B; modelos mayores no descargados por presupuesto de memoria. No se infiere ahorro de cuota.
- Coordinador local con modos LOCAL/HYBRID y CODEX mediante handoff manual; ninguna escalada remota automática. Archivos permitidos, worktree separado, registro privado, ocho turnos de herramientas, checkpoints y revisión antes de integrar. Codex CLI local usa perfil aislado y MXC; lectura, escritura de fixture y comprobación reales correctas. Logs de la CLI alpha presentan advertencias de metadatos/rollout, por eso se conservan evidencias externas.
- Checks del agente pasan por sandbox MXC :workspace, sin modelo remoto ni shell libre. Escritura fuera del worktree rechazada. Una junction de dependencias causó EPERM en caché Vitest; se sustituyó por dependencias propias (`npm ci --ignore-scripts`, 0 vulnerabilidades) y typecheck/test locales pasaron dentro del sandbox. Un fallo inicial de serialización del registro de agentes se corrigió y se repitió Stop, incluida la detención de un proceso registrado.
- Primera tarea real: búsqueda tolerante a acentos/espacios, commit local `a0b994d`. Qwen 9B produjo dos tentativas; la primera omitía diacríticos y fue rechazada. Se revisó e integró la segunda, sin cambiar diseño ni obras. Typecheck, lint, build, 8 unitarias y 3 pruebas browser pertinentes correctos. Capturas observadas `qa/ai/archive-search-1440.png` y `qa/ai/archive-search-390.png`.
- Evidencias privadas en `qa/ai/`: resultados por tarea, vision.json, codex-smoke.log, codex-write-smoke.log, security.json y status-final.json. Última validación del agente con sandbox: `2026-12-28T23-43-10-259Z-25312`, typecheck/test aprobados. Estado final apagado: cero listener, procesos propios, RAM propia y modelos cargados; otras aplicaciones/GPU de escritorio preservadas.
- Documentación operativa: `docs/ai/LOCAL_AI_SETUP.md`, `PROJECT_STATE.md`, `HANDOFF.md`; scripts en `scripts/ai/`. Cursor no detectado en las ubicaciones comprobadas; integración por terminal preparada. Pendientes manuales: reinicio real de Windows, TUI/Cursor, sesiones prolongadas y contexto mayor. Ningún push ni deploy realizado. La infraestructura no marca como terminados el pulido, contenido real, recursos pendientes ni prerender de MOMO.

## 2026-12-28 · Integración local condicionada a pruebas
- Añadido verificador independiente para utilidades puras con contratos de archivos, tests de aceptación protegidos, typecheck/lint/test/build en MXC, comprobación de diff y hashes antes del commit y fast-forward local. Sin push ni llamadas remotas.
- Launcher admite `-AutoIntegrate <contrato>`; un fallo conserva el worktree. Primer contrato: inventario de rutas para prerender. La verificación completa del circuito se registra en la siguiente entrada tras ejecutarla; esta entrada no declara su éxito anticipadamente.

## 2026-12-29 · Integración automática y páginas estáticas
- Qwen 3.5 9B local implementó `publicRoutes.ts`. Integración automática comprobada desde `agent.ps1`: typecheck, lint, 8 unitarias, build y aceptación independiente; commit final `8523c84`. La revisión descubrió orden alfabético no solicitado en la primera versión: se amplió el test y se corrigió en la segunda tentativa. No se oculta que el primer contrato tenía cobertura insuficiente.
- Rechazos comprobados: checkout principal sucio, archivo fuera de contrato e implementación vacía que compilaba pero fallaba aceptación. No se integraron. Informes privados: `qa/ai/integrations/1798502649933`, `1798502678333`, `1798502716871`. Launcher corregido para conservar el handle y leer ExitCode en PowerShell. Ollama y procesos propios detenidos tras la tarea.
- Prerender usa el catálogo y el modo de lectura existentes; 23 HTML con títulos/descripciones por ruta, directorio HTML, imágenes ampliables por enlace y 404. React recupera interacción al cargar JS. Sin dependencias nuevas ni servicios en producción. Demo mantiene noindex; canonical/sitemap exigen dominio y metadatos aprobados.
- Prueba sin JavaScript detectó navegación que dependía del fallback SPA; corregida con enlaces a directorios y redirección de rutas conocidas en preview. Detectado y retirado un enlace de imagen con dirección temporal del servidor. El verificador impide direcciones localhost en HTML exportado.
- Typecheck, lint, build, 8 unitarias, 24 pruebas Playwright y verificación de los 23 HTML correctos. Comprobados archivo→ficha→atrás, imagen real HTTP 200, móvil 390, escritorio 1440, visor interactivo tras montaje React y metadatos con slash final. Capturas observadas `qa/prerender/work-390.png` y `work-1440.png`; también archivo en ambas anchuras. El build público rechaza correctamente recursos, identidad, modo demo y dominio no aprobados.
- La prohibición incondicional de release se sustituye por verificaciones concretas de contenido/metadatos y verificación del HTML generado. No autoriza publicar ni sustituye la revisión editorial al incorporar el material real. Recursos mínimos y aprobación artística siguen pendientes. Preview local iniciado en 4173; sin push/deploy.

## 2026-12-29 · GPU física y pruebas locales del nuevo build
- Chromium headless 161 confirmó `ANGLE (NVIDIA GeForce RTX 5070, Direct3D11)` en ambas vistas. Nuevo modo `--hardware` en medición y perfil de rueda; conserva informes SwiftShader anteriores.
- Preview compilado sin throttling: cadencia rAF durante scroll A–J 51.5 FPS escritorio 1440×900 y 59.8 viewport 390×844; p95 16.8 ms en ambos. CLS con scroll 0.00023 / 0.00042. LCP local 384 / 108 ms, sin valor como benchmark de red. Cero errores JS; aviso conocido THREE.Clock. JS total gzip 391165 bytes; multimedia inicial 1025870 / 1215260 bytes.
- Buffer escritorio 1200×750→960×600: conserva adaptación, por lo que no se afirma igual nitidez ni 60 FPS sostenidos. Móvil usa la misma GPU de escritorio, no un teléfono real. Evidencia `qa/metrics-hardware.json`.
- Rueda real de Playwright sobre RTX: 120 px nativos, 21 posiciones visuales, destino 0.5952. `qa/wheel-hardware.json`. No sustituye la valoración de sensación con el ratón habitual de John.
- Nuevo build probado en worktree dentro de MXC: inicialmente falló porque LOCALAPPDATA apuntaba al perfil aislado sin Chromium. Los lanzadores pasan ahora la ruta explícita del navegador instalado; build, 23 prerenders y su verificación pasaron dentro del sandbox. No se relajaron permisos ni se hicieron consultas remotas.

## 2026-12-29 · Recursos mínimos y preparación para contenido definitivo
- Catálogo: 16 estudios (4 ilustración/pintura, 2 murales, 4 piezas, 6 imágenes en dos series) más 2 imágenes contextuales. 54 derivados WebP. Segundo mural `Jardín mineral`: composición vectorial original reproducible en `scripts/create-mural-study.mjs`, no una obra ni un mural realizado por MOMO. Cuarta pieza `Umbral de arcilla`: geometría original en `ClayArch.tsx`, capturada desde ObjectStudio. Ambos llevan placeholder, aprobación pendiente y procedencia explícita.
- El segundo mural y la cuarta pieza están en archivo, ficha y modo de lectura. El recorrido conserva tres estaciones físicas y enlaza el resto del catálogo. Se evita crear un cuarto botón con un destino de scroll inexistente. No se modificó el motor ni las imágenes previas.
- Se intentó delegar ClayArch a Qwen local: primera tarea agotó su presupuesto con objetos Three usados incorrectamente como hijos React; segunda no produjo cambios. Ambos intentos se rechazaron y quedaron aislados (`qa/ai/2026-12-29T22-19-03-253Z-4328`, `2026-12-29T22-20-41-894Z-16380`, checkpoint 249ade0). El componente definitivo se escribió y revisó en esta sesión Codex ya activa, sin abrir otra consulta ni integrar ese checkpoint. Ollama detenido.
- Revisión del render detectó uniones demasiado visibles y apoyos que atravesaban la base; se igualaron segmentos de las superficies, elevó el arco y ajustó el encuadre de captura. Recurso provisional; no se presenta como cerámica fotografiada.
- Build con 25 HTML, typecheck, lint, 8 unitarias y suite completa de 26 tests correctos. Nuevas pruebas comprueban ambas fichas, atribución, imágenes cargadas y navegación a las cuatro piezas. La búsqueda `jardin` encuentra ahora los dos murales: regresión actualizada para el contenido real de la demo.
- Capturas observadas: másteres privados nuevos, `qa/mural-02-detail.png`, `qa/object-04-detail.png`, `qa/390x844-murales.png`, `qa/390x844-materia.png`. Se detectaron enlaces pegados en cartelas móviles y se corrigió texto/separación; se repiten los casos afectados antes del commit.
- La base está preparada para importar material definitivo. Siguen pendientes la aprobación artística con esas obras, textos y canales reales, dominio aprobado, prueba en teléfono físico y verificación del host; no se declara producción aprobada ni se publica.
- Cierre de la verificación: las cinco regresiones de fichas/enlaces y layouts 360/390/1920 pasaron tras separar las cartelas. Captura móvil final observada. Build final y lectura de los 25 HTML sin JavaScript correctos. Estado IA: sin listener, modelo cargado, agentes ni RAM propia; aplicación web independiente disponible localmente.

## 2026-12-29 · Cartelas centradas en la obra y transiciones más suaves
- Petición de John a partir de dos capturas: corregir texto pegado al borde, priorizar título/descripción de obra sobre nombre de sala y suavizar el paso entre cuadros/piezas.
- Causa comprobada del espaciado: reglas de escritorio con padding izquierdo cero en `tour.css` y `refinements.css`. Qwen local produjo `labelSpacing.css` en la segunda tentativa; se revisó el archivo exacto y se integró. La primera no escribió cambios, no se cuenta como éxito. Worktree `momo-local-labels`, evidencia `qa/ai/2026-12-30T03-50-07-341Z-6400`; lint/typecheck locales correctos. Runtime detenido tras la tarea.
- Componente `TourCaption` compartido por cuadros, mural, piezas y series: h2 con título de la obra/serie, descripción del catálogo, acciones y nombre de sala al pie en pequeño. Se preserva la atribución demo. Descripción visual de obras tomada del alt existente, sin inventar datos de autoría; las series usan su descripción editorial. Padding horizontal de 24–32 px en escritorio y al menos 18 px en móvil. Títulos contenidos y cambio de texto con entrada de 240 ms; reduced-motion sin esa animación.
- Navegación de estaciones mediante scroll smooth nativo, con posicionamiento directo en reduced-motion. Sin GSAP adicional, captura del scroll ni actualización de React por frame. Saltos de directorio e historial conservan comportamiento directo. Los desplazamientos de cámara entre cuadros/piezas se amplían del 8 % al 17–19 % del tramo; se mantienen las posiciones de las tres estaciones y pausas de lectura. Respuesta visual de rueda 50→85 ms en el ticker compartido.
- Nuevas pruebas: padding y límites reales del texto en 1440/768/601/390/360, jerarquía título/descripción/sala y posiciones intermedias adelante/atrás con botones en tres salas. Las seis pasaron. Unitarias ampliadas a nueve: límite del desplazamiento de cámara ante un paso de rueda de 120 px. Capturas observadas `qa/captions-1440-trazo.png`, `captions-1440-vestibulo.png`, `captions-390-trazo.png`, `captions-390-mirada.png`.
- La suite completa y build se registran al cerrar esta entrada. Las pruebas de abrir ficha tras elegir una estación ahora esperan el final del viaje; antes asumían un salto instantáneo, comportamiento que esta petición elimina.
- Cierre: typecheck, lint y 9 unitarias correctos. Suite de 32 casos: 31 pasaron; la prueba antigua de abrir `Lo que permanece` falló al abrir la ficha antes de acabar el nuevo viaje. Se añadió espera al destino y título; la regresión completa de directorio, visor y vuelta al punto pasó al repetirla. Los otros 31 casos no requirieron cambios adicionales.
- Build final correcto y 25 páginas verificadas sin JavaScript. Prueba adicional sobre preview compilado con RTX 5070/D3D11: del primer al tercer cuadro se observaron 36 posiciones intermedias en 1440 y 34 en 390, padding 30.24/18 px, cero desbordamiento y cero errores JS. Evidencia `qa/captions-preview.json`; capturas `qa/captions-preview-1440.png` y `captions-preview-390.png`, observadas. Son muestras de transición, no cifras de FPS.
- El h2 conserva su nodo al cambiar de obra para preservar el foco; solo se anima su texto. No se añadieron dependencias, nuevos ciclos de cámara ni push. Preview actualizado en 4173 y dev en 5173. IA local apagada.

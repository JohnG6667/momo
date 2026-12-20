# 05 · Roadmap, control de calidad y entregables

## Fases y gates
| Fase | Entrega | Criterio para continuar |
|---|---|---|
| 0 · Preparación | Repo, entorno, dependencias, scripts, estructura, PROGRESS.md | Instalación/build mínima, sin sobrescribir brief, referencias privadas excluidas |
| 1 · Vertical slice | A–C, 3D, identidad, navegación, 1 obra con ficha, archivo básico, fallback | Tour reversible sin parpadeos, cámara coherente y obra visible/funcional; screenshots desktop/móvil |
| 2 · Mundo completo | D–J, escalera, vitrinas, cámara y salas | Capturas de cada estación, transición hacia/desde cada sala, no atravesar geometría |
| 3 · Pulido artístico | Assets de demo, materiales, iluminación, refinamiento de encuadres y transiciones | Registro de recursos, proporciones de obras, coherencia de paleta/ornamento; sin caja gris genérica como escena acabada |
| 4 · Funcionalidad | Archivo, filtros, rutas, obra, series, artista, eventos y consultas | E2E de recorrido, filtros, back/forward, contacto en demo sin mandar datos; no datos inventados |
| 5 · Auditoría | Responsive, a11y, performance, SEO, build | Checks y browser real; documentar mediciones, errores resueltos, excepciones visibles |
| 6 · Contenido real | Sustituir placeholders y datos; aprobación artística | Todos los elementos públicos confirmados, release guard pasa, revisión humana |
| 7 · Entrega | Build estático y documentación | Prueba local y rutas directas en host de prueba si autorizado; sin publicación automática |

Si una fase no se alcanza en una sesión, conserva un último estado funcional y escribe exactamente qué no se ha implementado. No conviertas una maqueta de captura en una web funcional. No marques «validado» cuando solo ejecutaste typecheck.

## Pruebas a automatizar (Playwright, o equivalente real disponible)
- Carga inicial: H1 MOMO, CTA, sin errores de consola capturados (filtrar únicamente avisos explicados), sin requests 404 activos.
- Tour: cada estación alcanzable por menú directo; en escritorio recorrer p=0,.25,.5,.75,1 (o muestras equivalentes) por capítulo, adelante y atrás. Verificar no NaN en pose, posiciones continuas, sin sección sin pintar; tomar capturas.
- Abrir detalle desde obra destacada; back devuelve sala/punto; /obra/:slug directo carga, 404 útil.
- Archivo: filtrar una y todas las categorías, buscar si implementado; resultado vacío, restablecer filtro; abrir ficha; teclado y foco.
- Hotspots: DOM presenta todas las acciones incluso sin click 3D; Escape, volver al foco.
- En móvil vertical y orientación horizontal, sin scroll horizontal involuntario ni texto cortado; menús accesibles, CTA visibles.
- Reduced motion y modo sencillo muestran todo contenido y no reproducen travelling; simular WebGL no disponible o pérdida de contexto y confirmar alternativa.
- Probar que demo no contacta a una persona ficticia, placeholder claramente indicado. Revisar que página no ofrece checkout.
- Revisar status HTTP y rutas de media; build no importa referencias/privadas. En release, rechaza placeholders públicos, permisos faltantes, datos ficticios y leaks.
- Teclado: tab/shift-tab, enter/space, Escape, enlace Saltar a contenido. Evaluar contraste y herramientas axe si disponibles.
- Typecheck, lint, tests, build. Crear README de comandos que realmente funcionan. Sugerencia npm run dev, npm run typecheck, npm run lint, npm test, npm run test:e2e, npm run build, npm run preview, npm run build:release. Si algún script no existe, crearlo o documentar alternativa.

## Checklist visual (observación manual real obligatoria antes de etiquetar polished)
- Capturas 1440x900, 1920x1080, 3440x1440, 390x844, 360x800 y una orientación horizontal móvil.
- Guardar en carpeta privada de QA, no public/. Por escena estación principal y transición final. Extra: puertas entreabiertas, mural 50%, escalera a mitad, vitrina en primer plano, lente antes/durante/después, final.
- Revisar a tamaño completo: arquitectura, proporción de obras, jerarquía tipográfica, contraste, navegación y cartelas no cubren piezas, sin elementos cortados; no hay flicker ni popping de escena; scroll inverso revierte.
- Comprobar si los materiales parecen tangibles, hay perspectiva, historia y una intención visual diferenciada; no basta que sean cubos con imágenes o una secuencia de fundidos.
- Ver documentación, archivos de ejemplo y estados; auditar accesos HTML, pantalla pequeña, pérdida WebGL y errores de carga.
- Comparar concepto de referencias con ejecución (continuidad cinematográfica, transformación, objetos protagonistas), no intentar hacer una copia.

## Revisiones con John
Por fase, preparar 6–10 capturas representativas o grabación corta del tour (sin datos personales) y registrar decisiones. Sugerir primero correcciones visuales de prioridad alta (continuidad, identidad, composición y obra visible); luego detallado. Si ChatGPT revisa una captura, transformar observaciones en issues verificables. No modificar toda la arquitectura por una preferencia menor sin analizar impacto.
## Métricas
Registrar entorno real, versión del navegador, GPU cuando se conoce, LCP/CLS estimadas/test, tiempo de carga, JS comprimido, assets descargados, FPS medidos, errores. Objetivos técnicos en 03_TECHNICAL_SPEC.md. Si un umbral no se logró explicar motivo, optimización aplicada y diferencia. Las métricas de laboratorio no equivalen a datos de usuarios en campo. 

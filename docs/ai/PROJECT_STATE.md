# Estado compartido de MOMO

Auditoría: 2026-12-27. Base inspeccionada: `main`, `57cd451`; árbol limpio al comenzar. Este archivo orienta a los agentes; el historial de resultados y fases permanece en [PROGRESS.md](../../PROGRESS.md).

## Fuentes de verdad

- [AGENTS.md](../../AGENTS.md): restricciones de ingeniería y contenido. Las instrucciones explícitas más recientes de John prevalecen; la petición de infraestructura híbrida exige autorización para push, despliegue y escalamiento remoto.
- [MASTER_PROMPT.txt](../../MASTER_PROMPT.txt), [storyboard](../01_STORYBOARD.md), [sistema visual](../02_DESIGN_SYSTEM.md) y [especificación técnica](../03_TECHNICAL_SPEC.md): dirección artística y contratos.
- [Roadmap](../05_ROADMAP_QA.md), [plan de assets](../04_ASSETS_PLAN.md), [entrega de contenido real](../06_CONTENT_HANDOFF.md) y [decisiones](../decisiones.md): requisitos pendientes y evolución. Las entradas antiguas son históricas; consultar las últimas antes de repetir trabajo.
- `src/data/content.json`, `assets.json` y `catalog.ts`: catálogo único, procedencia y derivados. `src/engine/timeline.ts`: capítulos, estaciones y cámara. No duplicar estos datos aquí.
- [README](../../README.md): comandos de ejecución y QA. Versiones exactas en `package.json` y `package-lock.json`.

## Arquitectura y estado

Vite, React, TypeScript, R3F/Drei/Three.js y GSAP/ScrollTrigger. Un canvas principal diferido, render bajo demanda y progreso compartido. `wheelProgress.ts` interpola la entrada por rueda sin cancelar el scroll nativo; `RenderBudget.tsx` adapta resolución. La app pública no necesita servicios de IA.

Tour A–J, archivo filtrable, fichas y series por URL, taller editorial, directorio, historial y foco están implementados. Modo sencillo, reduced-motion y fallback WebGL comparten el catálogo HTML. Contacto de demo solo copia referencias. Hay 16 estudios y dos imágenes contextuales; no son obras ni documentación real de MOMO.

Última validación registrada antes de esta auditoría: typecheck, lint, build, 8 unitarias y 22 pruebas de navegador; tres regresiones repetidas tras el último ajuste de rueda. **No se volvieron a ejecutar durante esta auditoría documental.** Capturas/informes locales en `qa/`; no publicar esa carpeta.

Actualización posterior del 28 de diciembre: infraestructura local probada según [LOCAL_AI_SETUP.md](LOCAL_AI_SETUP.md). La primera tarea local corrigió la búsqueda del archivo, integrada en `a0b994d`; typecheck, lint, build, 8 unitarias y tres casos de navegador pertinentes pasaron. La suite completa anterior no se repitió para ese cambio acotado.

## Pendientes priorizados

1. Primera medición en RTX 5070/D3D11 realizada: cadencia rAF 51.5 escritorio / 59.8 viewport móvil, p95 16.8 ms; 21 posiciones visuales con un paso de rueda. No son FPS GPU ni una prueba en móvil físico. Quedan primeras compilaciones, sensación en la sesión habitual de John y dispositivos móviles reales.
2. Prerender implementado: inventario dinámico (25 HTML con el catálogo actual), rutas estáticas con directorios, metadatos por ficha/serie y noindex en demo. Antes de publicar: completar dominio/metadatos aprobados y verificar reglas del host. `build:release` sigue rechazando contenido provisional.
3. Mínimos de recursos completados (segundo mural y cuarta pieza incluidos). La revisión artística final debe realizarse con el material definitivo; no se necesita generar más contenido provisional para completar cantidades.
4. Incorporar obras, biografía, statement, contactos y permisos aprobados cuando John los proporcione.
5. Mejoras pequeñas de catálogo accesible pueden delegarse localmente con criterios cerrados; véase [HANDOFF.md](HANDOFF.md).

## Precauciones de trabajo

No cambiar arte ni arquitectura para simplificar el trabajo de un modelo local. Nunca enviar `incoming/`, `referencias/privadas/`, `.env` ni credenciales a terceros. Las plantillas son ejemplos. Utilizar un worktree/rama por tarea, revisión del diff y pruebas antes de integrar. No ejecutar dos Playwright a la vez: comparten salida y distorsionan mediciones. Las instalaciones/configuración de IA deben permanecer separadas del runtime de la web.

Actualización de cartelas: título/descripcion de obra o serie como contenido principal y sala como pie; espaciado interior corregido en escritorio. Selectores de estaciones usan scroll suave nativo y los viajes de cámara entre cuadros/piezas ocupan 17–19 % del tramo. Ver últimas evidencias y detalle de la regresión repetida en PROGRESS.

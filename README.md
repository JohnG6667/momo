# MOMO · Una galería viva

Prototipo de exposición digital narrada por scroll. Diez capítulos: umbral, vestíbulo, galería, mural, ascenso, materia, objetivo, fotografía, taller y cierre; con archivo, series y fichas independientes. Ver estado y limitaciones en [PROGRESS.md](PROGRESS.md).

## Ejecutar localmente

El entorno de desarrollo con IA local se documenta en [docs/ai/LOCAL_AI_SETUP.md](docs/ai/LOCAL_AI_SETUP.md). Inicio y apagado exclusivamente manuales; la aplicación web sigue funcionando sin Ollama.

Node 22.12 o superior; verificado con Node 24.14.1 y npm 11.11.0.

```powershell
cd D:\PROJECTS\momo
npm ci
npm run dev -- --port 5173 --strictPort
```

Abrir http://127.0.0.1:5173/. Si ese puerto ya ejecuta MOMO, usar el servidor existente. No requiere claves de IA ni servicios externos.

## Verificar

```powershell
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview -- --port 4173 --strictPort
```

Con preview activo, `node scripts/measure.mjs` registra métricas locales. Capturas, trazas e informes quedan excluidos de Git en `qa/`, `test-results/` y `playwright-report/`.

Con dev activo en 5173, `node scripts/profile-scenes.mjs` perfila nueve escenas representativas y guarda `qa/scene-profile.json`: cadencia rAF, renders, tamaño real del canvas, llamadas de dibujo y triángulos. Usa las raíces exportadas de la versión fijada de R3F solo desde el navegador de prueba; no añade diagnóstico al build. `node scripts/profile-scenes.mjs light-isolation no-local-lights` permite aislar el coste de luces locales en esa sesión de prueba. Ejecutar estas mediciones sin otras pruebas de navegador simultáneas; no equivalen a un benchmark de GPU física.

## Organización

- `src/engine/`: cámara, scroll e historial.
- `src/scenes/`: arquitectura y render bajo demanda.
- `src/pages/`: recorrido y páginas HTML accesibles.
- `src/data/`: catálogo e inventario de recursos.
- `public/assets/`: derivados locales y licencias tipográficas.
- `scripts/`: preparación de imágenes, validación y medición.

El archivo contiene once imágenes de demo generadas con image_gen y tres renders de modelos paramétricos originales; no se atribuyen a MOMO. Las seis imágenes de apariencia fotográfica se organizan en dos series: `/serie/respirar-el-bosque` y `/serie/la-luz-habita`. Prompts exactos en `docs/asset-prompts.json`; cuarenta y dos derivados WebP en `public/assets/artwork/`; másteres privados en `incoming/generated/`. Para capturar los modelos con dev activo: `node scripts/capture-objects.mjs`. Para regenerar derivados con los másteres disponibles: `node scripts/prepare-assets.mjs`. El repositorio ya contiene los WebP necesarios para ejecutar una clonación limpia.

El contacto solo copia una referencia. Biografía, retrato, precios, dimensiones, fechas y contactos reales siguen pendientes. La demo tiene noindex; `npm run build:release` se bloquea hasta integrar contenido aprobado y prerender de rutas.

## Hosting futuro

El taller editorial está disponible en `/taller`, con dos imágenes contextuales de demo y seis derivados adicionales en `public/assets/context/`. Su sala 3D y el cierre arquitectónico son accesibles directamente en `/#taller` y `/#contacto`.

React Router usa History API: servir archivos existentes y resolver otras rutas a `index.html`. Se incluye `public/_redirects` para hosts compatibles. En Nginx, la regla equivalente es `try_files $uri $uri/ /index.html;`. No se ha desplegado el sitio. Antes de publicar, completar prerender y metadatos aprobados.

Ver decisiones y licencias en `docs/decisiones.md`; integración del contenido real en `docs/06_CONTENT_HANDOFF.md`. Pulido artístico final, optimización, prerender y pruebas en dispositivos físicos siguen pendientes.

El tour utiliza resolución 3D adaptativa: presupuesto inicial de 900000 píxeles, DPR máximo 1.25 y reducción escalonada si el envío del render tarda demasiado. La interfaz y el visor HTML mantienen resolución nativa. La resolución 3D se conserva durante las pausas para evitar oscilaciones y se recalcula al cambiar el tamaño de ventana. `measure.mjs` registra los tamaños inicial y final del buffer para hacer explícito ese compromiso entre nitidez y fluidez.

Para comprobar los saltos de rueda: `node scripts/profile-wheel.mjs http://127.0.0.1:4173 wheel-profile`. Registra un paso nativo de 120 px y las posiciones intermedias del recorrido en `qa/wheel-profile.json`; no mide FPS. El tour interpola el progreso visual de la rueda con el ticker de GSAP y mantiene el scroll del navegador sin cancelarlo. La posición final coincide exactamente con el scroll nativo; navegación directa y touch conservan posicionamiento directo.

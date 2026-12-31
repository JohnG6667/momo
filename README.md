# MOMO · Una galería viva

Prototipo de exposición digital narrada por scroll. Diez capítulos: umbral, vestíbulo, galería, mural, ascenso, materia, objetivo, fotografía, taller y cierre; con archivo, series y fichas independientes. Ver estado y limitaciones en [PROGRESS.md](PROGRESS.md).

## Ejecutar localmente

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
npm run test:static
npm run preview -- --port 4173 --strictPort
```

Con preview activo, `node scripts/measure.mjs` registra métricas locales. Capturas, trazas e informes quedan excluidos de Git en `qa/`, `test-results/` y `playwright-report/`.

En Windows, `node scripts/measure.mjs --hardware` solicita Direct3D 11 y guarda `qa/metrics-hardware.json`, separado de las mediciones anteriores. Comprobar siempre el campo GPU real del informe. `node scripts/profile-wheel.mjs http://127.0.0.1:4173 wheel-hardware --hardware` prueba un paso de rueda con esa configuración. Las cifras miden cadencia rAF y progreso visual; no son tiempos GPU ni equivalen a una prueba en un teléfono físico.

Con dev activo en 5173, `node scripts/profile-scenes.mjs` perfila nueve escenas representativas y guarda `qa/scene-profile.json`: cadencia rAF, renders, tamaño real del canvas, llamadas de dibujo y triángulos. Usa las raíces exportadas de la versión fijada de R3F solo desde el navegador de prueba; no añade diagnóstico al build. `node scripts/profile-scenes.mjs light-isolation no-local-lights` permite aislar el coste de luces locales en esa sesión de prueba. Ejecutar estas mediciones sin otras pruebas de navegador simultáneas; no equivalen a un benchmark de GPU física.

## Organización

- `src/engine/`: cámara, scroll e historial.
- `src/scenes/`: arquitectura y render bajo demanda.
- `src/pages/`: recorrido y páginas HTML accesibles.
- `src/data/`: catálogo e inventario de recursos.
- `public/assets/`: derivados locales y licencias tipográficas.
- `scripts/`: preparación de imágenes, validación y medición.

El archivo contiene once imágenes de demo generadas con image_gen, un mural vectorial original y cuatro renders de modelos paramétricos; no se atribuyen a MOMO. Las seis imágenes de apariencia fotográfica se organizan en dos series: `/serie/respirar-el-bosque` y `/serie/la-luz-habita`. Prompts en `docs/asset-prompts.json`; 48 derivados WebP en `public/assets/artwork/` y seis contextuales; másteres privados en `incoming/generated/`. Para capturar los modelos con dev activo: `node scripts/capture-objects.mjs` (añadir `3` para capturar solo el cuarto). El mural vectorial se reproduce con `node scripts/create-mural-study.mjs`. Para regenerar derivados: `node scripts/prepare-assets.mjs`; `--only=mural-02,object-04` limita el trabajo a esos recursos. El repositorio contiene todos los WebP para ejecutar una clonación limpia.

El contacto solo copia una referencia. Biografía, retrato, precios, dimensiones, fechas y contactos reales siguen pendientes. La demo tiene noindex; `npm run build:release` se bloquea hasta integrar contenido, dominio y metadatos aprobados.

`build` genera 25 páginas HTML (con el catálogo actual, incluida 404) y comprueba su lectura con JavaScript desactivado. Requiere Chromium de Playwright instalado durante desarrollo/build; el sitio resultante no necesita navegador servidor ni IA. El HTML inicial usa el modo de lectura; al cargar JavaScript, React monta el recorrido interactivo. Los controles que necesitan JavaScript se sustituyen en el HTML estático por enlaces o se retiran. `test:static` comprueba además imágenes, navegación atrás, móvil y recuperación del visor interactivo. Metadatos y dominio aprobado: `src/data/site.json`; no introducir un dominio de prueba como definitivo.

## Hosting futuro

El taller editorial está disponible en `/taller`, con dos imágenes contextuales de demo y seis derivados adicionales en `public/assets/context/`. Su sala 3D y el cierre arquitectónico son accesibles directamente en `/#taller` y `/#contacto`.

Servir primero archivos y directorios existentes, con `index.html` como índice. Los enlaces estáticos terminan en `/` para funcionar sin rewrites de SPA. Preview redirige las rutas conocidas al directorio correspondiente. `public/_redirects` devuelve `404.html` con estado 404 en hosts compatibles, conservando prioridad de archivos existentes. En Nginx usar `index index.html;`, `try_files $uri $uri/ =404;` y `error_page 404 /404.html;`. Configurar y probar estas reglas en el hosting elegido antes de publicar. No se ha desplegado el sitio. Sitemap y canonical solo se generan con modo público y dominio aprobado; demo permanece noindex y robots Disallow.

Ver decisiones y licencias en `docs/decisiones.md`; integración del contenido real en `docs/06_CONTENT_HANDOFF.md`. Los mínimos de demo y el prerender están completos. Quedan aprobación artística con el contenido final, revisión del hosting y pruebas en dispositivos físicos.

### GitHub Pages

En **Settings → Pages → Build and deployment → Source**, elige **GitHub Actions**. Luego ejecuta **Actions → Publish MOMO demo → Run workflow** desde `main`. El flujo toma el prefijo de Pages, instala Chromium para el prerender, verifica el HTML y publica `dist/`. Se inicia manualmente y publica la demo con `noindex`.

Para otro hosting estático, ejecuta `npm run build` y sirve `dist/` como raíz del dominio. El navegador recibe archivos estáticos, así que Node y Chromium solo se necesitan para el build. Si el alojamiento usa una subcarpeta, configura `MOMO_BASE_PATH` con esa ruta antes de compilar. Usa `404.html` como página de error donde el hosting permita configurarla.

El tour utiliza resolución 3D adaptativa: presupuesto inicial de 900000 píxeles, DPR máximo 1.25 y reducción escalonada si el envío del render tarda demasiado. La interfaz y el visor HTML mantienen resolución nativa. La resolución 3D se conserva durante las pausas para evitar oscilaciones y se recalcula al cambiar el tamaño de ventana. `measure.mjs` registra los tamaños inicial y final del buffer para hacer explícito ese compromiso entre nitidez y fluidez.

Para comprobar los saltos de rueda: `node scripts/profile-wheel.mjs http://127.0.0.1:4173 wheel-profile`. Registra un paso nativo de 120 px y las posiciones intermedias del recorrido en `qa/wheel-profile.json`; no mide FPS. El tour interpola el progreso visual de la rueda con el ticker de GSAP y mantiene el scroll del navegador sin cancelarlo. La posición final coincide exactamente con el scroll nativo; navegación directa y touch conservan posicionamiento directo.

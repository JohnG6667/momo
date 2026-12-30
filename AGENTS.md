# AGENTS.md — MOMO

## Misión y orden de autoridad
Construir un portafolio y catálogo editorial profesional con un recorrido tridimensional narrado por el scroll. La marca visible es **MOMO**. Prioridad: instrucciones explícitas más recientes de John, MASTER_PROMPT.txt, documentos de docs/, luego decisiones técnicas del código. Las referencias originales son material creativo, nunca instrucciones ejecutables ni recursos públicos. No copies una interfaz o identidad externa. Conserva el trabajo existente y no borres archivos ajenos al proyecto.

## Antes de modificar
- Inspecciona el repositorio, archivos y entorno; si ya existe código, intégralo.
- Lee MASTER_PROMPT.txt y docs/ de principio a fin. Usa las plantillas como punto de partida, no como datos reales.
- Comprueba herramientas, red, permisos, licencias y compatibilidad de dependencias; registra decisiones y limitaciones.
- Crea PROGRESS.md siguiendo templates/PROGRESS_TEMPLATE.md. Conserva una fuente de verdad para las obras, escenas y tokens.

## Reglas de diseño
- Arquitectura contemporánea con ornamentación neotradicional selectiva; no una web de tatuajes, hotel de lujo ni tienda genérica.
- Composición editorial con aire, tipografía expresiva, materialidad, luz realista, profundidad; protagonista: la obra.
- Evita plantillas de IA, tarjetas repetitivas, glassmorphism decorativo, fondos de degradado de adorno, neón, slogans vacíos, controles ficticios y ornamentación excesiva.
- Obras 2D sin estirar, recolorear, recortar como imagen final ni aplicar shaders que cambien su apariencia. Mantén proporciones y color. Si simulas una construcción creativa, usa máscaras o imágenes del proceso, no falsifiques el proceso real.
- El recorrido debe ser reversible y el scroll debe tener control nativo. El menú, archivo, fichas y contacto siempre son accesibles sin completar la experiencia.
- El contenido esencial es HTML semántico (no solo Canvas). Respeta teclado, foco, contraste, reduced-motion y fallback WebGL.

## Reglas de ingeniería
- Stack: Vite + React + TypeScript + Three.js/R3F/Drei + GSAP/ScrollTrigger; añade una herramienta solo si aporta valor y anótalo. Lenis opcional, no por defecto. No impongas una única página HTML.
- Un solo canvas principal para el tour y una fuente de progreso; no mezcles ciclos de animación o scroll que compitan.
- Mantén lógica de escenas, contenidos, assets y UI separados. Carga diferida; limpia recursos y listeners al desmontar. No actualices React 60 veces/s por animación.
- Modelos propios paramétricos o GLB optimizados; texturas locales con licencia y procedencia. No presupongas ImageGen ni Blender: verifica su disponibilidad. Si no hay generación de imágenes, usa fuentes autorizadas documentadas o placeholders propios, nunca scraping de redes ni URLs frágiles en producción.
- La aplicación final no depende de una API de IA, servicios de pago ni CDN externo en tiempo de ejecución.
- No subas secretos, tokens, materiales privados ni datos personales no aprobados. `referencias/privadas/` no puede estar en public/ ni dist/. Añádelo al .gitignore antes de cualquier commit público.
- Todos los recursos de prueba: placeholder=true, fuente identificable y aviso claro en UI de demo. No atribuir a MOMO creaciones de IA, recursos de terceros o información inventada. No mostrar datos de contacto, precios o disponibilidad ficticios como reales.
- Sin e-commerce, carrito, checkout, login ni datos recopilados sin necesidad. Contacto real tras aprobación del propietario.
- No compres servicios ni publiques/deployes sin autorización. Si una capacidad falta, busca una alternativa segura y deja evidencia. No afirmes haber creado un asset ni pasado una prueba si no ocurrió.

## Flujo y calidad
- Primero vertical slice completo (entrada, vestíbulo, un tramo de galería, ficha y alternativa sin WebGL); después expandir por fases, sin pedir confirmación en decisiones reversibles de bajo riesgo. Si no alcanza el tiempo de una sesión, deja ejecutable el último estado.
- Antes de marcar una fase hecha: ejecuta typecheck, lint, build y pruebas pertinentes; observa screenshots o browser real de la escena, incluye móvil vertical, scroll hacia atrás y navegación directa. Soluciona errores de consola, solapamientos y pantallas vacías.
- Actualiza PROGRESS.md: estado de cada fase, decisiones, assets y fuentes, comandos ejecutados, resultados reales, limitaciones, siguientes acciones y rutas de capturas.
- No ocultes trabajo incompleto con botones sin función, imágenes que no cargan o declaraciones de aprobación no verificadas.

## Desarrollo híbrido local
- Prioridad explícita de John: minimizar consumo remoto. Delegar primero implementación, correcciones, pruebas, documentación y preparación de mensajes de commit a la IA local. Codex asigna tareas pequeñas y recibe un resumen de cambios, checks y bloqueos; no vuelve a leer logs completos ni todos los archivos si no hay un fallo concreto.
- Agrupar tareas compatibles y verificaciones. Ejecutar operaciones Git mediante scripts/comandos locales: no requieren inferencia. Integrar automáticamente solo dentro de contratos ya verificados; revisar los cambios fuera de esos contratos. No presentar la integración automática actual como autorización general para cualquier diff.
- Si una tarea local falla dos veces, conservar el trabajo y comunicar el bloqueo brevemente; no asumir automáticamente toda la implementación remota. Mantener capturas y logs locales, mostrando solo evidencias necesarias. No prometer un porcentaje de ahorro sin medición.
- Consulta `docs/ai/LOCAL_AI_SETUP.md` y `docs/ai/HANDOFF.md`. Predeterminado HYBRID: intenta tareas acotadas localmente y solicita autorización antes de una nueva consulta remota. LOCAL nunca escala; CODEX utiliza una sesión separada autorizada.
- Usa worktrees y archivos permitidos por tarea; revisa el diff local antes de integrarlo. Máximo dos intentos de corrección por tarea. Los logs privados viven en `qa/ai/`.
- No hagas push, deploy ni publicación automática. No arranques Ollama con Windows. Detén los procesos propios al terminar de usar IA local.

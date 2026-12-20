# MOMO · Paquete de desarrollo para Codex
Versión 1.0 · 20 de diciembre de 2026

Este paquete es una especificación creativa y técnica para construir el portafolio inmersivo de Momo. **No es la web ya programada** ni contiene obras definitivas para publicar. Incluye referencias privadas y plantillas de contenido, para que Codex pueda empezar a desarrollar sin esperar las fotografías oficiales.

## Inicio en Windows (IDE o terminal)

1. Crea una carpeta vacía dedicada al proyecto, por ejemplo `C:\Proyectos\momo-gallery`.
2. Extrae el contenido de esta carpeta del ZIP directamente allí. Comprueba que `AGENTS.md` y `MASTER_PROMPT.txt` estén en la raíz del proyecto, no dos carpetas más adentro.
3. Abre esa carpeta en Codex / tu IDE. No hace falta usar un repositorio previo. Si ya existe código, realiza un respaldo o commit antes de integrar estos archivos; no sobrescribas configuraciones propias sin revisar.
4. En una sesión de Codex, pega el siguiente mensaje (no hace falta copiar a mano todo el TXT):

> Lee AGENTS.md y MASTER_PROMPT.txt de la raíz. Lee los documentos de docs/ y las plantillas. Utiliza las referencias privadas únicamente para inferir dirección artística y movimiento; no copies ni publiques sus contenidos. Inspecciona el directorio e inicia el desarrollo según el orden y los criterios del roadmap. Implementa primero el vertical slice, ejecútalo y verifica su funcionamiento y calidad. Si todo funciona, continúa por fases. Mantén PROGRESS.md actualizado. No te limites a proponer un plan: modifica archivos, ejecuta el proyecto, genera o integra assets provisionales legítimos y realiza comprobaciones visuales. Informa con precisión lo que queda pendiente.

5. Deja que Codex compruebe Node/npm, las herramientas y permisos. Las instrucciones no fijan versiones obsoletas; Codex debe resolver y fijar dependencias compatibles.
6. Tras la primera compilación, pide que inicie el servidor local, abra la URL que reporte y revisa la experiencia. Si algo no está a la altura, comparte capturas de escenas completas o un video del scroll con ChatGPT, además de los errores si los hay.
7. Para aplicar fotos reales más adelante, consulta `docs/06_CONTENT_HANDOFF.md`.

El TXT maestro también puede funcionar como brief independiente si solo quieres pasarlo a Codex, pero recomendamos el ZIP porque contiene especificaciones, ejemplos y referencias adicionales.

## Qué contiene
- AGENTS.md: normas permanentes para el agente de desarrollo.
- MASTER_PROMPT.txt: mandato único integral, también útil si lo pasas fuera del ZIP.
- docs/01_STORYBOARD.md: guion con porcentajes de scroll y transiciones.
- docs/02_DESIGN_SYSTEM.md: dirección artística y diseño de UI.
- docs/03_TECHNICAL_SPEC.md: arquitectura, cámara, scroll, rutas, datos, rendimiento.
- docs/04_ASSETS_PLAN.md: estrategia, prompts de arte provisional y modelos.
- docs/05_ROADMAP_QA.md: entrega por fases, pruebas y criterios de aceptación.
- docs/06_CONTENT_HANDOFF.md: cómo reemplazar recursos y entregar el contenido real.
- templates/: datos de muestra, checklist de assets y estructura de progreso.
- referencias/privadas/: videos, prompt original y capturas provistos por John para uso interno.
- referencias/README.md: qué extraer de las referencias y qué no reproducir.

## Alcance
MOMO es la única marca pública. La galería presenta y cataloga, no vende en línea. La primera versión es en español, sin pagos, carrito, registro ni base de datos obligatoria. El cliente web debe funcionar sin IA o servicios de pago durante su uso. El lanzamiento requiere revisión de derechos y reemplazo del contenido provisional.

Este paquete se entrega como propuesta editable. Los nombres de salas, materiales, colores, textos de ejemplo y recorrido arquitectónico se pueden ajustar con Momo. No se han confirmado todavía precios, títulos, técnica, trayectoria ni datos de contacto; no deben inventarse como hechos públicos.

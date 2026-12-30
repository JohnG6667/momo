# Transferencia de tareas entre agentes

Leer primero [PROJECT_STATE.md](PROJECT_STATE.md) y las fuentes pertinentes. Mantener aquí contratos de trabajo, no una copia del repositorio. Los resultados verificables deben conservar el comando, salida y ruta de evidencia; la afirmación del modelo no equivale a una prueba.

## Primera tarea local propuesta: búsqueda tolerante a acentos

- **Estado:** implementada por Qwen 3.5 9B local en dos tentativas, revisada e integrada el 28 de diciembre de 2026 en el commit local `a0b994d`; sin push autorizado.
- **Objetivo:** que la consulta `jardin` encuentre `Jardín del viento`, manteniendo título original, filtro de disciplina y parámetros compartibles de URL. Ignorar espacios al principio/final de la consulta para la comparación sin alterar lo escrito en el input.
- **Evidencia:** inspección de `src/pages/Archive.tsx` y evaluación con Node sobre `src/data/content.json`; la comparación actual con `toLocaleLowerCase('es')` devuelve cero coincidencias para `jardin`, aunque el catálogo contiene `Jardín del viento`.
- **Contexto mínimo:** `AGENTS.md`, `src/pages/Archive.tsx`, datos de títulos pertinentes y las pruebas existentes del archivo en `tests/browser/gallery.spec.ts`.
- **Archivos previstos:** `src/pages/Archive.tsx` y una regresión de navegador del archivo. Extraer helper solo si mejora claridad; no añadir dependencias.
- **Restricciones:** conservar aspecto, títulos, obras, URL, filtros, avisos demo y accesibilidad. No tocar el motor 3D, assets, contactos, autenticación ni release guard. No realizar push.
- **Aceptación:** `jardin`, `JARDÍN` y una consulta con espacios exteriores encuentran la obra; una búsqueda ajena conserva el estado vacío; el filtro de disciplina continúa restringiendo resultados. Verificar input, resultado y navegación en browser, no solo la función interna.
- **Verificación:** typecheck, lint, build y regresión Playwright pertinente. Revisar captura del archivo en móvil y escritorio si cambia el layout; no hay cambio visual previsto.
- **Cambios/pruebas/resultados:** normalización Unicode NFD y retirada de acentos para la comparación, sin cambiar títulos ni input. Typecheck, lint, build, 8 unitarias y 3 pruebas de navegador (búsqueda a 1440/390 px y flujo previo del archivo) aprobados. Primera tentativa omitió quitar diacríticos; segunda corrigió ese fallo. Evidencias privadas `qa/ai/*/result.json`; rama `local/archive-search`, checkpoints `331c8fd` y `e0a5f2e`.
- **Límite:** hasta dos intentos locales. Si persiste fallo de compilación/prueba, preparar diff y error exacto; detener sin consulta remota automática.

## Formato para cualquier entrega o escalamiento

```text
ID / objetivo:
Modo y modelo real utilizado:
Base Git / rama o worktree / responsable:
Archivos permitidos:
Restricciones y criterios de aceptación:
Intentos y duración:
Cambios realizados / diff revisado:
Comandos y resultados reales:
Evidencias locales:
Problema reproducible o motivo verificable de escalamiento:
Contexto mínimo propuesto para Codex:
Autorización remota de John: pendiente / referencia explícita
Próximo paso:
```

LOCAL no escala; HÍBRIDO prepara la transferencia y espera autorización; CODEX requiere selección/autorización explícita. No copiar credenciales o material privado al paquete. No inferir ahorro de cuota a partir del número de tareas: registrar únicamente ejecuciones observadas.

## Estado al 29 de diciembre
- Inventario de rutas local integrado y verificado: 8523c84. Prerender completo: 886ccd7. Compatibilidad del navegador con sandbox y medición RTX: d65f23e. Consultar PROGRESS para cambios posteriores.
- Worktree `momo-local-routes` contiene checkpoint rechazado 249ade0 de una escultura; NO fusionarlo con main. Preservado como evidencia. Una nueva tarea necesita worktree limpio basado en el HEAD actual.
- Base web lista para importar material final según docs/06_CONTENT_HANDOFF.md. No inventar obras, biografía, exposiciones, precios ni contacto. Mantener demo hasta revisar encuadres/cartelas, permisos y metadatos reales.
- LOCAL/HYBRID no abren consultas remotas. El verificador automático integra solo contratos de utilidades puras; las escenas siguen requiriendo revisión visual. La tarea ClayArch falló dos veces localmente y fue completada en la sesión Codex que John ya tenía activa, sin crear otro agente remoto.

## Cartelas y navegación · 29 de diciembre
- Tarea local de padding completada en segundo intento: `src/styles/labelSpacing.css`, revisada e integrada desde `momo-local-labels`; lint y typecheck locales correctos. Primera tentativa sin cambios, no integrada. Evidencia: `qa/ai/2026-12-30T03-50-07-341Z-6400`.
- Codex integró la jerarquía compartida de obra/serie, la navegación suave nativa y los tramos de transición ampliados. El título de obra domina la cartela; sala al pie. Pruebas y capturas en la última entrada de PROGRESS.
- Modelo y servidor local detenidos al terminar la tarea; sin agentes remotos adicionales ni push.

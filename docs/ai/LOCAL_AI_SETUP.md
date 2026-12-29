# IA local y coordinación híbrida — MOMO

Validación: 28 de diciembre de 2026. Entorno operativo para tareas pequeñas; no se declara equivalencia de calidad con Codex remoto ni ahorro porcentual de cuota.

## Instalación y equipo verificados

- Windows 11 Pro 10.0.26300, i7-14700K, 32 GB RAM, RTX 5070 de 12227 MiB, controlador 621.47 / CUDA driver 13.5. No se actualizó el controlador.
- También comprobados: dos módulos de 16 GB configurados a 6400, ASUS TUF GAMING Z790-PLUS WIFI y WD_BLACK SN850X de 2 TB. Inventario local en `qa/ai/hardware.json`.
- Ollama **0.40.26**, portable oficial en `D:\AI\ollama`. ZIP verificado contra SHA256 de GitHub y firma Authenticode válida. SHA256: `29af00634c3e9122d0c48bc4973b96b5a1fd62ce359b0a25043c36c522bfc891`.
- Modelos: `D:\AI\models`; estado y logs del servidor: `D:\AI\state`. Separados del repositorio y reutilizables por otros proyectos.
- Codex CLI existente **0.180.0-alpha.5.1**, incluido en la extensión instalada de VS Code. No se sustituyó ni se cambiaron sus credenciales/configuración habituales. La CLI usa una configuración separada en `D:\AI\codex-local-home`.
- Cursor no estaba disponible en PATH ni en la ruta habitual comprobada. Se puede usar su terminal integrada con estos mismos comandos; no se instaló otra extensión ni se afirmó validar una integración visual con Cursor.
- Sin Docker, WSL, servicios nuevos, tareas programadas, reglas de firewall nuevas ni inicio automático. Se conserva la política PowerShell RemoteSigned existente.

## Modelo elegido con pruebas reales

| Modelo | Resultado observado | Decisión |
|---|---|---|
| Qwen 2.5 Coder 7B Q4_K_M | 15.6 tokens/s en respuesta inicial; devolvió una llamada como texto, sin herramienta estructurada ni cambio de código | Descartado y eliminado mediante la API de Ollama; no se acumula la descarga |
| Qwen 3.5 9B Q4_K_M | Herramientas de lectura/escritura y checks reales; ~96 tokens/s en respuestas finales; necesitó corregir un fallo lógico en la segunda tentativa | Predeterminado único para tareas acotadas |
| Mismo 9B con imagen | Describió vasija terracota, vitrina y pedestal, y reconoció el aviso demo; 17.7 s total, 98.3 tokens/s de generación | También cubre revisión visual auxiliar; no sustituye aprobación artística |

El 9B descargado ocupa 6550825550 bytes; digest `56671c2ab9385f9cfcb404638e32cd62d88e3501d44822208363c010179a3c90`. Con contexto 8192, `/api/ps` registró **5880089148 bytes de modelo cargado, todos en VRAM**. El tamaño total de VRAM del sistema incluye otras aplicaciones. Las velocidades son muestras concretas, con caché/calentamiento distintos, no un benchmark comparativo general.

No se descargaron Qwen 2.5 14B (~9 GB de pesos), GPT-OSS 20B (~14 GB) ni Qwen3 Coder 30B (~19 GB): consumen más margen o exceden los 12 GB antes de reservar contexto, escritorio y buffers. No se afirma haber probado su calidad. El 9B cubrió las funciones necesarias sin otro modelo.

Configuración de servidor: localhost `127.0.0.1:11434`, `OLLAMA_NO_CLOUD=1`, un modelo cargado, una petición paralela, contexto **8192**, retención **60 s**. Cada petición del agente limita salida a 1800 tokens, temperatura 0.1 y desactiva thinking. El contexto reducido exige tareas pequeñas; la guía de Ollama recomienda 64K para Codex general. 64K y sesiones largas no están validados aquí.

## Uso diario

Desde PowerShell o la terminal integrada de Cursor, en `D:\PROJECTS\momo`:

```powershell
.\scripts\ai\runtime.ps1 -Action Start
.\scripts\ai\runtime.ps1 -Action Status
.\scripts\ai\runtime.ps1 -Action Stop
```

También existen en el escritorio **Iniciar IA - Momo**, **Estado IA - Momo** y **Detener IA - Momo**. Son accesos manuales. Start no carga pesos hasta la primera petición. Repetir Start no crea otra instancia. Status muestra servidor, modelo, GPU/VRAM, procesos propios y RAM. Stop descarga modelos y detiene únicamente procesos cuya identidad registrada coincide en PID, fecha de creación y ejecutable; comprueba también sus descendientes.

Para recrear accesos manuales: `.\scripts\ai\shortcuts.ps1`. Ninguno se instala en Startup. No se modifican servicios ajenos.

## Tareas locales protegidas

```powershell
git worktree add -b local/mi-tarea D:\PROJECTS\momo-mi-tarea HEAD
.\scripts\ai\agent.ps1 -Task .\mi-tarea.json -Workspace D:\PROJECTS\momo-mi-tarea
```

El JSON de tarea tiene este formato:

```json
{
  "goal": "Descripción concreta y criterios de aceptación",
  "files": ["src/pages/Archive.tsx"],
  "constraints": "Conservar diseño, URL y filtros; sin dependencias nuevas",
  "checks": ["typecheck", "lint", "test", "build"],
  "attempt": 1
}
```

Usa un worktree limpio con rama propia. Prepara dependencias propias con el lockfile existente (`npm ci --ignore-scripts` bastó para las verificaciones de código). El agente nunca instala paquetes. Una prueba inicial compartió `node_modules` mediante junction, pero MXC bloqueó correctamente la caché de Vitest fuera del worktree; se retiró solo la junction y se instalaron dependencias propias, sin ampliar permisos. Los scripts de instalación necesarios para herramientas auxiliares como FFmpeg requieren revisión independiente.

Solo puede escribir los archivos explícitos, no configuraciones/AGENTS/package.json; rechaza rutas privadas, traversal y symlinks. No tiene herramienta de shell libre ni de red. Sus checks son nombres cerrados, y requieren **`-AllowChecks`**, después de revisar los cambios o aprobar expresamente el alcance. En Windows se ejecutan dentro de **Codex MXC con perfil `:workspace`**, mediante `npm.cmd`, sin inferencia remota. Se verificó que un comando sandboxed no puede escribir en `D:\AI\state`, fuera del worktree. No existe fallback a ejecución sin sandbox.

La primera implementación de checks usó el usuario actual; fue sustituida por MXC. La protección de archivos del host y el sandbox de comandos son capas distintas: ninguna afirmación del modelo se toma como permiso. Como siempre, revisar el diff antes de integrar código ejecutable.

El coordinador limita cada ejecución a ocho turnos de herramientas y seis llamadas por respuesta; timeout de inferencia 180 s y de checks 120 s. Un máximo de dos intentos de corrección se supervisa por contrato de tarea. Registra resultados en `qa/ai/<id>/result.json`, diff y handoff; no sube esos archivos. `attempt` identifica la tentativa y `toolTurns` las interacciones internas. Un check fallido/no autorizado, ausencia de cambios o presupuesto agotado prepara revisión. No consulta otro modelo remoto.

Después de una interrupción, revisar el worktree y sus cambios. El archivo `.momo-ai.lock` identifica el proceso: no eliminarlo mientras esté vivo. Si ya terminó, conservar el diff y retirar únicamente ese bloqueo para preparar una nueva tarea limpia. No se revierten cambios automáticamente.

## Modos y transferencia

- **LOCAL**: `-Mode LOCAL`; inferencia exclusivamente en localhost. Si falla, deja evidencia y se detiene.
- **HYBRID**: predeterminado. Intenta localmente; deja paquete de transferencia si no pasa verificaciones. El usuario decide si compartirlo con Codex remoto. La decisión inicial no consume otra consulta remota.
- **CODEX**: `-Mode CODEX` prepara únicamente el contexto local. Tras revisarlo y autorizarlo, se abre una sesión independiente de Codex autenticado habitual. No hay llamada remota automática ni uso no oficial de la suscripción.

El sistema es una coordinación mediante tareas, logs y sesiones independientes, no un router que cambie silenciosamente de proveedor. Esta sesión de instalación usa Codex remoto; los registros del coordinador solo cuentan sus propias solicitudes, no el consumo total de la cuenta.

## Codex CLI local

```powershell
.\scripts\ai\runtime.ps1 -Action Start
.\scripts\ai\codex-local.ps1 -Workspace D:\PROJECTS\momo-mi-tarea
```

Lanza la CLI oficial con `--oss --local-provider ollama -m qwen3.5:9b`, sandbox workspace-write, aprobación on-request y sin daemon compartido. Su configuración aislada desactiva búsqueda web, selecciona MXC y limita el contexto; no copia autenticación, MCP ni plugins del perfil habitual. El proceso se registra para Stop. No cambies al proveedor cloud desde esa sesión.

La primera prueba no interactiva se bloqueó por la configuración de sandbox. La sonda oficial MXC produjo `MXC_OK`; después Codex leyó `package.json` con éxito, creó un archivo de prueba `LOCAL_OK` en el worktree y ejecutó su comprobación, con salida 0. Corrigió por sí mismo un comando inicial incompatible con PowerShell. El archivo de prueba se retiró tras verificarlo. Persisten avisos de metadatos de modelo desconocido y flush de rollout en esta CLI alpha: usar los logs externos como evidencia, no depender de reanudar sesiones largas. La interfaz TUI interactiva sigue pendiente de comprobación manual del usuario.

## Mantenimiento y eliminación

Para actualizar Ollama: Stop, descargar otra versión portable desde el release oficial, comprobar hash/firma, conservar la versión anterior hasta probar la nueva. No ejecutar instaladores de procedencia ajena. Para actualizar el modelo, iniciar manualmente y ejecutar `D:\AI\ollama\ollama.exe pull qwen3.5:9b`; registrar digest y repetir la prueba antes de usar el cambio. Los tags pueden cambiar.

Para cambiar modelo hay que añadirlo deliberadamente a la lista permitida de los scripts después de medirlo; no se aceptan sufijos cloud ni modelos ausentes. No hay selección automática basada en la inseguridad verbal del modelo.

Para desinstalar: Stop, revisar que no quedan procesos propios, retirar los tres accesos directos y los directorios **exclusivos de esta instalación** `D:\AI\ollama`, `D:\AI\models`, `D:\AI\state`, `D:\AI\downloads` y `D:\AI\codex-local-home` solo si ya no se usan en otros proyectos. No borrar `D:\AI` entero ni el perfil habitual de Codex. No se han creado entradas de registro, servicios o tareas que retirar. Los worktrees y sus cambios requieren revisión independiente antes de eliminarlos.

## Evidencias y límites

### Integración automática acotada

`agent.ps1 -Task scripts/ai/tasks/public-routes.json -Workspace <worktree> -Mode LOCAL -AllowChecks -AutoIntegrate public-routes` ejecuta una tarea local y después el verificador independiente. El worktree debe partir del HEAD actual y tener sus propias dependencias; el checkout principal debe estar limpio. Los contratos aprobados viven en `scripts/ai/contracts/` y las pruebas independientes en `scripts/ai/acceptance/`, fuera del alcance de escritura del modelo.

Solo se admiten utilidades puras en archivos explícitos: diff limitado, sin borrados/renombres, comprobación de capacidades, typecheck, lint, unitarias, build y aceptación específica dentro de MXC. Se comprueba que los archivos no cambiaron durante los tests; después se crea un commit local y se integra por fast-forward. Cualquier fallo conserva el trabajo aislado y su informe en `qa/ai/integrations/`. No hay push, deploy ni consultas remotas. Esta barrera es deliberadamente limitada y no autoriza cambios automáticos de arquitectura, diseño, dependencias o scripts. El filtro de texto no demuestra por sí solo que un programa sea seguro ni correcto: depende del alcance estrecho y de pruebas independientes.

Los cambios de escenas requieren revisión visual además de las pruebas. Máximo dos intentos locales por tarea; un rechazo no permite ampliar el contrato automáticamente. El operador mantiene ese límite y prepara el contexto mínimo si queda trabajo pendiente.

El build incluye Chromium para prerender. MXC redirige LOCALAPPDATA; los verificadores pasan `PLAYWRIGHT_BROWSERS_PATH` con la instalación local existente para que el sandbox pueda encontrarla, sin descargar otro navegador ni desactivar el aislamiento. Build completo, prerender y verificación estática comprobados dentro de MXC el 29 de diciembre.

- Start, segundo Start sin duplicado, Status, Stop y detención de un proceso registrado de prueba: verificados. Un error inicial de serialización PowerShell del registro se corrigió y la prueba se repitió satisfactoriamente.
- Después de Stop: ningún listener 11434, servidor/runner/agente propio ni modelo activo; VRAM total volvió a ~1.8 GB de otras aplicaciones. Estado en `qa/ai/status-after-stop.json`.
- Rechazo real de modelo cloud: `ollama cloud is disabled`. Validaciones de ruta fuera del workspace, checkout principal y nombre de modelo no permitido: correctas.
- Proceso local 9B: lectura, escritura, instrucciones de alcance y checks verificados. Primera búsqueda necesitó dos intentos; solo se integró tras revisión y tests.
- Logs: `qa/ai/*/result.json`, `vision.json`, `codex-smoke.log`, `codex-write-smoke.log`, `security.json`. Son privados/ignorados. No hay estadísticas oficiales de ahorro o cuota.
- Sin entradas de inicio/tareas programadas de Ollama detectadas. **Reinicio real de Windows, experiencia interactiva en Cursor y estabilidad de sesiones prolongadas pendientes de verificación manual.** No se reinició el equipo ni se modificaron protecciones.

## Fuentes oficiales consultadas

- [Ollama para Windows y distribución portable](https://docs.ollama.com/windows).
- [Configuración, memoria y desactivación de nube](https://docs.ollama.com/faq).
- [Integración oficial Codex/Ollama](https://docs.ollama.com/integrations/codex).
- [Sandbox nativo de Codex en Windows](https://learn.chatgpt.com/docs/windows/windows-sandbox).
- [Qwen 3.5](https://ollama.com/library/qwen3.5:9b), [Qwen 2.5 Coder](https://ollama.com/library/qwen2.5-coder:7b), [GPT-OSS 20B](https://ollama.com/library/gpt-oss:20b), [Qwen3 Coder 30B](https://ollama.com/library/qwen3-coder:30b).

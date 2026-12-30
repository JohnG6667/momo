# Decisiones de implementación

## 2026-12-20 · Primera entrega

1. **Alcance verificable:** construir y revisar A–C antes de abrir D–J. El cierre del prototipo informa que las siguientes salas están en preparación; no finge un tour completo.
2. **Repositorio:** remoto vacío, rama `main`, primer commit `63e719f`. Se publica código por solicitud expresa de John; no se despliega el sitio. Las capturas y videos privados nunca entran en Git, `public/` o `dist/`.
3. **Entorno:** Windows, Node 24.14.1 y npm 11.11.0. Se comprobó compatibilidad en [Vite](https://vite.dev/guide/) y [R3F](https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/installation.mdx). React 19 y R3F 9; versiones exactas en package.json y package-lock.json.
4. **Una cámara, una fuente de progreso:** ScrollTrigger observa scroll nativo; un store imperativo sincroniza cámara, puertas y cartelas. R3F trabaja bajo demanda, sin animación ambiental continua ni renders React por fotograma. No Lenis ni captura de wheel. Las poses son funciones puras y las estaciones sostienen el encuadre durante lectura.
5. **Arquitectura original:** puerta de dos hojas con bisagras, arco extruido, paneles, relieve botánico, piedra, suelo, marcos, luminarias, banco y pedestal paramétricos. No se copió geometría de las referencias. El vestíbulo y la galería pertenecen a una sola planta continua; el modelo no representa un edificio real.
6. **Dirección del prototipo:** la puerta verde ya es visible al entrar para dar profundidad inmediata. El match cut exacto entre tinta plana y relieve del guion sigue pendiente de pulido; no se declara finalizado. El vestíbulo presenta la galería, sin simular un retrato o taller real.
7. **Color de obras:** texturas sRGB con material básico sin tone mapping; proporción derivada del archivo. La imagen ampliada es el derivado original, no una captura del 3D. No filtros de color ni recorte.
8. **Accesibilidad y capacidades:** modo sencillo explícito/persistente, preferencia del SO, fallback sin WebGL y por pérdida de contexto. Ventanas de hasta 500 px de alto usan lectura editorial porque las cartelas cinematográficas resultaron demasiado densas en las capturas horizontales. La preferencia usa almacenamiento local, sin analítica.
9. **Fuentes:** Cormorant Garamond y Manrope locales mediante Fontsource. Licencias OFL copiadas en `public/assets/fonts/`. Ver [Cormorant](https://fontsource.org/fonts/cormorant-garamond/about) y [Manrope](https://fontsource.org/fonts/manrope/about).
10. **Arte provisional:** cuatro imágenes generadas mediante la herramienta integrada image_gen; prompts exactos en `docs/asset-prompts.json`, másteres privados en `incoming/generated/`, doce WebP en `public/assets/artwork/`, inventario en `src/data/assets.json`. Todas son demo, sin firma ni atribución a MOMO. Revisión humana pendiente antes de release.
11. **Herramientas:** Python, Blender y FFmpeg no estaban en PATH. Se añadió `ffmpeg-static` como dependencia local de desarrollo para revisar los videos offline, sin subirlos a servicios. Las hojas de contacto están en `qa/references/`. No se analizó audio, innecesario para la dirección de movimiento.
12. **Rutas y contenido:** React Router y catálogo único. Filtros en URL, detalle navegable, visor nativo dialog, contacto que solo copia referencia. Biografía, precios, fechas, dimensiones y contactos permanecen nulos.
13. **Publicación separada:** demo noindex. `build:release` se bloquea por contenido provisional y por pipeline de prerender aún pendiente. El HTML sin JavaScript muestra un aviso útil, pero no se declara SEO completo ni catálogo navegable sin JS.

## Referencias observadas

- Video del avión: aproximación a ventana, oclusión luminosa y salida a un plano exterior. Se toma la continuidad por oclusión, no el avión ni el código externo.
- Video de construcción: objetos que conducen la lectura y cambios de escala/perspectiva. Se aplica a la puerta y las obras; no se replica su identidad.
- Capturas: diversidad de tinta, flores, pintura figurativa, murales y pequeños objetos. Ninguna miniatura, firma, teléfono, retrato o personaje se reutiliza.

## Pendientes de las siguientes fases

Mural con máscara, escalera y segunda planta, objetos/cerámica, cámara y diafragma, series fotográficas, taller, cierre arquitectónico; fotografía contextual demo; normal maps/materialidad e iluminación más rica; match cut de tinta; clasificación de recursos por sala; prerender de rutas; rendimiento en hardware móvil físico y navegadores adicionales.

## 2026-12-20 · Ampliación A–F

- Se ejecutaron mural, escalera y segunda planta del listado anterior. No se marcan completas las fases de mundo A–J ni pulido final.
- Mural sobre el muro este x=6.31; abertura al frente del ala para evitar atravesar la pared. La escalera sube desde x=7 hasta x=13.4 y conecta con suelo y=3.6. Tests comprueban margen de cámara sobre cada peldaño y continuidad de poses en escritorio/móvil.
- La máscara es geometría delante de la imagen: conserva la textura sRGB, sin recolorear. La prueba de inversión compara capturas exactas del canvas.
- Las tres piezas se modelan en `Expansion.tsx`; sus fotos de catálogo son renders generados por `ObjectStudio`, identificados como modelos. No se presume correspondencia con piezas reales.
- Sombras de renders con normal bias para eliminar acne, perfiles de vasija/cuenco suavizados mediante spline. Instancing de peldaños y soportes evita 58 draw calls respecto a la implementación inicial.
- La ruta de captura solo existe en desarrollo. Importación condicional y lazy evita incluir el estudio en producción o cargar WebGL al abrir páginas editoriales.
- Recursos con `origin=ai|model|approved` validado; falta revisión humana para publicación. No se publicaron referencias ni se desplegó el sitio.

## 2026-12-22 · Objetivo y fotografía, G–H

La preparación posterior de I incluye una ruta editorial `/taller` y dos imágenes contextuales separadas de las obras mediante `contextImages`. No se presenta como escena 3D terminada. El generador de derivados y el validador incluyen estos recursos y bloquean su publicación mientras sean provisionales.

- Cámara genérica original sobre pedestal de la segunda planta, sin marca. Ocho láminas forman una apertura poligonal: se actualizan los vértices interiores de geometrías reutilizadas; el borde exterior queda contenido en el objetivo. No se crean geometrías por frame.
- La oclusión depende de `opticalState(p)`: cerrada completamente entre p=0.70 y 0.82. El cambio de planta ocurre entre 0.749 y 0.75, oculto en ambos sentidos. Los controles DOM siguen utilizables durante el cierre. No se afirma continuidad física entre plantas en este umbral óptico.
- Tercera planta separada, suelo y=7.2 y cámara y=8.9. Sala verde/carbono con dos impresiones principales, marcos, focos y banco. Las imágenes conservan proporción y color mediante material básico sRGB sin tone mapping.
- `PhotographyRoom` se importa al alcanzar materia, objetivo o mirada. Solo se descargan las dos texturas destacadas; las otras imágenes pertenecen a las páginas de serie. Al saltar a fotografía con carga lenta se presenta una imagen HTML y los enlaces, hasta que la sala esté lista.
- Seis imágenes nuevas generadas por la herramienta integrada image_gen, no fotografías documentales reales: bosque/vegetación y luz/arquitectura. Másteres `incoming/generated/photo-a-01.png` a `photo-b-03.png`; derivados públicos, prompts y procedencia registrados. Sin personas identificables, marcas ni atribución a MOMO.
- Series en el catálogo con id, slug, descripción, coverId y estado provisional; obras enlazadas mediante seriesId. Validador comprueba referencias, portadas, unicidad y mínimo dos obras por serie. El orden editorial sigue el catálogo. Navegación por serie en `/serie/:slug`, archivo y fichas, con título de documento y restauración de historial.
- Revisión visual corrigió láminas que sobresalían del objetivo, orientación del encuadre de la cámara y borde derecho del print en escritorio. G–H permanecen en nivel de prototipo: materialidad final y conexión con taller pendientes.
- El cambio de planta desactiva grupos completos, incluidas sus luces, manteniendo un único canvas y el mismo store. La pasada de medición A–H pasó de 16.8 a 20.3 FPS rAF de escritorio en SwiftShader; no se declara alcanzada la meta de 60 FPS ni se extrapola a GPU física. Detalle en PROGRESS.md y registro privado qa/metrics.json.

## 2026-12-22 · Taller y cierre, I–J

- Se prolonga la tercera planta con taller y sala final. Pasos en x=11 y x=23 mantienen el tránsito dentro de aberturas reales; una prueba comprueba margen respecto a jambas y dinteles, además de altura de cámara. La ventana final es un fondo luminoso provisional, sin afirmar iluminación natural terminada.
- `Workshop` reúne arquitectura y utilería paramétrica; `ClosingTour` conserva contenido semántico y enlaces fuera del canvas. Ambos capítulos comparten el progreso existente, con ajustes móviles que se desvanecen en los límites para mantener continuidad.
- Las dos imágenes contextuales ya registradas se presentan completas y sin tone mapping. Se separan 12 mm del plano frontal de los marcos para evitar z-fighting. No se añade biografía ni se atribuye el taller de demostración al artista.
- Se revisaron encuadres de escritorio y móvil, recorrido inverso y accesos directos. El recorrido A–J queda completo como prototipo; el siguiente trabajo es materialidad, luz, recursos mínimos pendientes, rendimiento y prerender. Las métricas A–H siguen siendo históricas.

## 2026-12-22 · Primera pasada artística H–J

- Se reduce la iluminación ambiental solo en la tercera planta para diferenciar la sala de fotografías y dar volumen al taller/cierre. La transición de intensidad ocurre dentro de la oclusión del objetivo; al retroceder se restaura la iluminación de las plantas inferiores.
- Estuco, piedra y madera usan tres campos de altura originales de 256×256 generados localmente en `ArchitecturalMaterials.tsx` (inicialmente `WorkshopMaterials.tsx`). Son texturas procedurales de arquitectura, no fotografías ni obras del catálogo. Incluyen mipmaps y se liberan al desmontar. Una primera versión demasiado ondulada se sustituyó por ruido interpolado de amplitud baja tras revisar capturas.
- Cantos suaves en mesa, banco y alféizar; recipientes abiertos con borde, pinceles con virola y cerdas; zócalo y remate del taller. Se reutiliza RoundedBox de Drei, sin dependencias adicionales.
- Ventana con foco exterior y sombras geométricas sobre suelo/banco (1024²); lámpara de trabajo con foco y sombras (512²). Los mapas se mantienen en caché y se invalidan al cargar o cambiar la visibilidad de la planta. No se añadió animación continua ni postprocesado.
- Las luces de taller y cierre se activan antes de acceder a su sala y se desactivan al dejarla atrás; el cambio está ligado al progreso, también al retroceder. Así la sala fotográfica no paga el coste de las dos luces con sombra ajenas. Se volvió a comprobar el recorrido y los encuadres después de este ajuste.
- Las imágenes conservan material básico sRGB sin tone mapping. El pulido es parcial: no se declara fotorrealismo, aprobación final ni acabado del resto de salas.

## 2026-12-22 · Materiales y encuadres A–C

- El proveedor de materiales pasa al canvas principal y se renombra `ArchitecturalMaterials`. Entrada, primera galería y taller comparten las tres texturas; no se generan copias por sala. Se retira la textura de ruido del suelo anterior. Las obras mantienen sus materiales independientes sin recoloración.
- Marcos de madera con cantos suaves, filete estrecho de latón y paspartú marfil; imagen completa a su tamaño anterior. Puertas con paneles de madera pintada, relieves botánicos más finos y arco de piedra mate. Banco del vestíbulo suavizado y texturizado.
- Luz ambiental algo menor en A–D y foco amplio sin sombras adicionales para el muro de obras. La intensidad ambiental vuelve gradualmente a su valor anterior al salir del mural hacia la escalera; H–J mantienen su tratamiento previo. El foco se desactiva fuera de la primera planta.
- Las 34 juntas del suelo se agrupan en una malla instanciada, con límites recalculados después de asignar sus matrices y render invalidado una sola vez. No se añade ciclo de animación ni mapa de sombras. El ahorro de llamadas de dibujo no implica por sí mismo una mejora garantizada de FPS.
- Tras medir el coste de bump mapping en superficies grandes, el material compartido permite activarlo explícitamente con `relief`. La primera planta conserva mapas de color y rugosidad uniforme; taller/cierre conservan el relieve previo. Se repitieron capturas de escritorio y móvil después del cambio.
- Esta pasada no resuelve todavía el match cut tinta/relieve ni el tratamiento final de la escalera, vitrinas y objetivo.

## 2026-12-22 · Perfilado y render bajo demanda

- Se incorpora `scripts/profile-scenes.mjs`, ejecutable contra dev: inspección de las raíces de R3F únicamente desde Playwright. No se exponen globals de diagnóstico ni APIs adicionales en producción. Los informes privados registran resolución efectiva y coste por escena; el modo de aislamiento de luces no modifica la aplicación.
- Estuco y piedra mate usan iluminación difusa Lambert con sus texturas y sombras. La madera y los objetos conservan materiales físicos. Se comprobó la apariencia en escritorio y móvil. No se reduce DPR ni se cambia el color de las imágenes.
- Las luces de segunda planta se activan gradualmente entre p=0.66 y 0.86 del mural y se apagan fuera de sus capítulos; la luz de relleno de primera planta deja de participar al llegar a materia. La transición es reversible y no crea nuevos listeners por frame.
- La cámara solo invalida el canvas si cambian pose, capítulo, puerta o iluminación. El progreso DOM se sigue actualizando siempre. Mural, diafragma, luces de escalera y visibilidad de fotografía también evitan invalidaciones cuando su estado visual no cambia.
- La prueba `render-demand.spec.ts` comprueba el contador real del renderer: cero frames extra al avanzar dentro de una estación quieta, nuevos frames durante el travelling y regreso correcto al invertir scroll. Así se conserva animación real sin volver a pintar escenas inmóviles durante la lectura.
- Un intento diagnóstico de DPR 0.75 fue descartado al comprobar que el canvas conservaba 1440×900: React restauraba la configuración del canvas. Esas filas no se usan para justificar cambios de resolución; el perfilador final mide solo la resolución vigente y la registra.

## 2026-12-23 · Detalle D–G y viewport móvil

- Peldaños, vitrinas y mandos usan instancias para el detalle repetido. Se mantiene la trayectoria de cámara; las huellas añaden 24 mm a la superficie del peldaño, dentro del margen de paso comprobado. La sala superior tiene techo y su luminaria está físicamente suspendida.
- Un foco con sombras cacheadas de 512² sustituye a la luz principal de segunda planta. La intensidad mantiene la transición gradual; no se redibuja su mapa en cada paso de scroll. Cerámicas proyectan sombra, pero no reciben autosombra para evitar bandas con este presupuesto de resolución.
- El encuadre móvil ya no cambia top/height durante el recorrido. Un recorte centrado y una traslación reproducen el viewport anterior; el FOV compensa la diferencia de altura para evitar estirar o recortar indebidamente las obras. La medición usa offsetSize en R3F para ignorar ruido numérico de transformaciones. Las pruebas comprueban estabilidad del buffer y CLS durante avance/retroceso.

## 2026-12-23 · Motivo compartido y transformación de entrada

- `src/data/ornament.ts` define tallo Bézier y hojas elípticas originales. El SVG editorial y el relieve de puerta consumen la misma fuente. Líneas y volumen se registran sobre el mismo plano para transformar el motivo sin cambiar su silueta.
- El progreso nativo gobierna drawRange, opacidad, profundidad y color; los materiales se actualizan únicamente al cambiar el estado visual. Las suscripciones y recursos propios se liberan al desmontar. Los colores objetivo son constantes para evitar derivarlos de un material ya interpolado en StrictMode.
- La puerta conserva paneles y arquitectura desde el inicio; se trata de una transformación material sobre geometría estable, no de una ilustración plana completa de toda la fachada. Esta interpretación permite continuidad reversible y mantiene accesible el HTML editorial.
- La regresión visual recorre papel, relieve, apertura y vuelta a papel; exige igualdad exacta del canvas al retornar. No constituye aprobación artística final.

## 2026-12-23 · Presupuesto de render para navegación fluida

- El canvas principal limita inicialmente su presupuesto a 900000 píxeles y DPR 1.25 como máximo; la interfaz HTML conserva resolución nativa. Pantallas grandes dejan de multiplicar el coste por su superficie y densidad. Las imágenes fuente, color, proporción y geometría de obras no se modifican; la vista 3D puede verse más suave. Archivo y visor HTML conservan su nitidez.
- `RenderBudget` mide el tiempo de envío/bloqueo del render entre useFrame y addAfterEffect, no el intervalo entre eventos de scroll. Tras 18 renders con media superior a 20 ms reduce DPR un 20 %, con 1.2 s de espera y límite inferior 0.6 (o el presupuesto inicial si ya es menor). No añade bucle de animación. El presupuesto se conserva durante las pausas y se recalcula al redimensionar.
- Una primera implementación basada en intervalos entre frames se descartó porque podía confundir scroll espaciado con carga. La medición de envío por sí sola tampoco detectó suficiente presión asíncrona en SwiftShader. El mecanismo final añade ventanas de 18 renders consecutivos: media superior a 28 ms reduce resolución; cualquier hueco superior a 80 ms reinicia esa ventana. Las pausas de lectura y pasos espaciados no cuentan como carga continua. Es una heurística de cadencia, no un temporizador GPU asíncrono.
- El DPR es estado controlado del Canvas para que React no restaure una resolución anterior. La prueba de carga verifica el tamaño real del buffer, la estabilidad de su tamaño CSS y la ausencia de renders extra al terminar. El test móvil ahora comprueba el viewport CSS: el buffer interno puede adaptarse deliberadamente sin producir layout shifts.
- Mapa de sombra principal reducido de 2048² a 1024²; mantiene la caché y actualización solo al abrir/cerrar puertas. No hay dependencias nuevas, interpolación del scroll ni modificación de las trayectorias.

## 2026-12-23 · Continuidad con rueda del ratón

- John identificó el síntoma como saltos con cada giro de rueda. Se reprodujo con un paso nativo de 120 px: el progreso de ascenso pasaba de 0.5000 a 0.6905 sin posiciones intermedias. Las mediciones anteriores con scroll programático continuo no cubrían este patrón de entrada.
- `createWheelProgress` interpola solo el progreso visual de entrada por rueda, con respuesta exponencial de 50 ms y asentamiento exacto a menos de 0.25 px. Usa el ticker existente de GSAP mientras hay diferencia, y retira el callback al asentarse/desmontarse. No cancela eventos, no escribe scrollY y no añade Lenis ni otro renderer. Touch, saltos de navegación y refresh conservan posicionamiento directo.
- El evento wheel se observa en captura y con listener pasivo, antes de los observadores de ScrollTrigger. La primera prueba con listener en burbuja no interpolaba porque el progreso nativo ya había sido publicado; se corrigió el orden y se comprobó con trazas reales.
- Cámara, puertas, mural, diafragma, cortina y UI reciben el mismo progreso interpolado. No se añade otro suavizado a la cámara. Las actualizaciones de estado React se limitan a cambios efectivos de capítulo/obra/serie; el rango total se mide en refresh, no en cada frame.
- Ascenso y objetivo pasan de altura editorial 170vh a 240vh, equivalente a rango efectivo 70vh→140vh con el canvas fijo. Un paso de 120 px a 900 px de alto pasa de ~19 % a ~9.5 % del tramo. El recorrido crece 1.4 pantallas; no cambian trayectorias, estaciones proporcionales ni acceso directo por directorio.
- `scripts/profile-wheel.mjs` registra posiciones visuales durante un único paso de rueda nativo; es una prueba de continuidad de entrada, no de FPS GPU. La regresión de navegador comprueba posiciones intermedias, desplazamiento nativo íntegro y asentamiento exacto adelante/atrás.

## 2026-12-29 · Prerender y recursos de demo restantes
- Prerender de la vista semántica existente con Chromium durante build; React monta la aplicación interactiva al cargar JS. Se evita una segunda implementación del catálogo. Directorios estáticos con enlaces terminados en slash, 404 y metadatos por ruta. Sin servicios añadidos al runtime.
- Mural vectorial y cuarta pieza completan los mínimos iniciales. El mural usa composición propia programática, registrada como origen `procedural`; la pieza es un render de geometría declarativa original. No se afirma que sean obras, fotografías ni procesos reales de MOMO.
- Los nuevos recursos complementan el archivo y la alternativa HTML. No se añaden una estación de cámara ni draw calls al recorrido principal para satisfacer una cantidad de catálogo.
- La IA local no pasó la tarea 3D en dos intentos. Su resultado no se integró. La implementación final y la revisión visual pertenecen a la sesión Codex activa; la integración automática queda limitada a utilidades con contrato y aceptación independiente.

## 2026-12-29 · Obra protagonista y ritmo entre estaciones
- La jerarquía anterior de sala grande/obra pequeña se sustituye por una cartela compartida con obra o serie como h2, descripción legible y sala como dato secundario al pie. Vestíbulo y transiciones sin obra conservan su encabezado editorial, con espacio interior simétrico y límites de texto.
- Los selectores 01/02/03 usan desplazamiento suave del navegador. No se añade otro ciclo de animación a la cámara. Las trayectorias mantienen sus destinos, pero dedican más recorrido a cada desplazamiento lateral; las paradas siguen en 0.28/0.54/0.81. La interpolación de rueda se amplía a 85 ms, sin modificar el desplazamiento nativo.
- Pruebas verifican estados intermedios además del destino final. Las descripciones de demo no se convierten en información real de MOMO; la aprobación editorial sigue pendiente del material definitivo.

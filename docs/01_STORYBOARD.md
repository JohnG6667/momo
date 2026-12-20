# 01 · Storyboard y continuidad

## Gramática cinematográfica
El usuario hace avanzar una película interactiva. Las escenas deben producir una imagen convincente en cualquier punto (incluido scroll inverso o salto de navegación). No hacer animación automática de avance. Cada capítulo tiene una composición de apertura, movimiento con intención, estación de lectura y transición con continuidad. No utilizar el mismo fundido en todas las escenas. La iluminación puede reaccionar sutilmente al progreso, pero las obras mantienen color. Textos y controles fuera del lienzo WebGL. 
En escritorio, stage de 100dvh con rango de scroll = altura de capítulo menos viewport; en móvil reducir distancia y contemplar scroll natural de fichas. Alturas iniciales, no medidas obligatorias si el prototipo demuestra mejor ritmo. No obligar a atravesar ~20 pantallas para encontrar contacto; directorio y archivo directos.

| ID de ancla | Sala | Altura inicial | Estación estable p | Transición principal |
|---|---|---:|---:|---|
| entrada | A. Umbral | 240vh | 0.12 | Trazo → relieve → puertas |
| vestibulo | B. Momo | 190vh | 0.50 | Giro arquitectónico |
| trazo | C. Trazo y pigmento | 360vh | 0.28 | Desplazamiento lateral |
| murales | D. Muros vivos | 240vh | 0.77 | Revelación de mural |
| ascenso | E. Ascenso | 170vh | 0.15 | Escalera física |
| materia | F. Materia y criaturas | 340vh | 0.26 | Cambio de profundidad |
| objetivo | G. De la materia a la mirada | 170vh | 0.30 | Diafragma / oclusión |
| mirada | H. Luz y mirada | 320vh | 0.28 | Aire oscuro y foco |
| taller | I. El origen | 240vh | 0.43 | Giro a espacio íntimo |
| contacto | J. Cierre | 140vh | 0.70 | Apertura a la luz |

Las anclas son IDs del tour. La ruta /contacto es además una página HTML directa. Mantén sus comportamientos diferenciados. Las rótulos de salas son editables. La estación estable de cada sala debe mostrar su contenido principal y funcionar como destino del directorio (no un fotograma a mitad de transición).

## A — Umbral
**Sensación:** curiosidad y autenticidad, como apertura de un libro de artista.
- 0–0.20: MOMO sobre papel marfil, ornamento inicialmente incompleto y espacio libre. Un CTA primario «Explorar exposición», secundario «Ver obras». Titular H1 DOM, nada de texto generado dentro de textura.
- 0.20–0.45: trazo botánico original se revela por longitud de camino/máscara discreta; marca legible hasta que se aproxime al relieve. Dibujo y relieve comparten silueta, posición y orientación.
- 0.45–0.75: match cut, no iconos flotantes; papel se convierte en panel/puerta de color verde y los trazos en relieve metálico o tallado. La escena toma profundidad.
- 0.75–1.00: se abren las dos hojas sobre sus bisagras; cámara avanza, sin pasar por puerta sólida. La luz del vestíbulo invade el primer plano.
**Recursos:** ornamentación original, puerta paramétrica/GLB, piedra, marfil y madera. 
**Comprobación:** no pantalla de carga obligatoria, layout estable en vertical y transición sin flash de fondo.

## B — Vestíbulo
- 0–0.30: entrar en el mundo desde la posición final de A. Escala humana, cámara 1.55–1.7 m, recepción tranquila.
- 0.30–0.75: encuadre de presentación como cartela de exposición. Foto de taller en modo demo; retrato aprobado cuando llegue. Copia breve provisional: «MOMO · Arte y fotografía». Botón Historia / Sobre la artista lleva a /artista. En esa vista pueden aparecer biografía, statement, misión y visión únicamente si están confirmadas.
- 0.75–1: giro lento hacia pasillo de planta baja. No usar giro brusco de 180°.
**Comprobación:** panel legible, la imagen no compite con texto, trayectoria visible sin tener que abrir menú.

## C — Trazo y pigmento
- 0–0.18: vista amplia de pasillo con 3–5 obras y marcos variados, sombra de contacto y separación realista.
- 0.18–0.37: estación 1 (ilustración sobre papel); encuadrar con espacio editorial junto a obra.
- 0.37–0.45: desplazamiento lateral suave y giro mínimo.
- 0.45–0.64: estación 2 (pintura), apreciación del formato y textura.
- 0.64–0.72: desplazamiento.
- 0.72–0.91: estación 3 (otra técnica/ilustración).
- 0.91–1: giro a muro siguiente.
**Interacción:** en cada parada, título, técnica, año confirmado y «Ver obra» (no ficha inventada ni falso stock); los detalles se leen en panel DOM o ruta. Si la imagen se visita, viewer de alta resolución con fit contain, zoom accesible y botón cerrar. No arrastrar el scroll del tour para volver al punto original.
**Comprobación:** se ve la obra completa, relación de tamaño coherente con marcos, historia atrás regresa a la estación visitada.

## D — Muros vivos
- 0–0.25: acercamiento a pared en blanco o neutra, que permita apreciar escala.
- 0.25–0.66: revelar mural original temporal con máscara orgánica reproducible. En un mural real, si solo hay fotografía final, la animación es una revelación de esa imagen: no inventar fotos del proceso.
- 0.66–0.86: plano amplio que muestra muro completo y perspectiva; etiqueta técnica, proyecto o ubicación solo confirmada.
- 0.86–1: giro mirando acceso a segundo piso.
**Comprobación:** la textura sigue la pared, no un cartel flotante; si la foto real está en perspectiva, se conserva como documentación y se solicita versión frontal para textura inmersiva.

## E — Ascenso
- 0–0.25: vemos escalera y destino; base y pasamanos con dimensiones plausibles.
- 0.25–0.80: recorrido de spline sube ~3.6 m; ritmo constante, sin saltos ni inclinación excesiva, cambio gradual de luz.
- 0.80–1: entrada en segunda sala; madera, tierra y latón sutil. Frase configurable «De la imagen a la materia», una sola vez.
**Comprobación:** no atraviesa escalones, techos ni barandal. Prueba en cinco muestras de p y ultrawide, incluida perspectiva desde el descanso.

## F — Materia y criaturas
- 0–0.18: plano del salón con objetos dispersos, pedestales y dos vitrinas.
- 0.18–0.38: vitrina 1; figura de cerámica original provisional, foto de detalle enlazada.
- 0.38–0.58: pedestal con una criatura original provisional; posible rotación corta solo si es modelo auténtico/placeholder declarado, sin animar supuesta obra real.
- 0.58–0.79: vitrina 2 (llaveros, piezas pequeñas/colección), cartela de colección.
- 0.79–1: cámara apunta a objeto fotográfico situado sobre un pedestal.
**Comprobación:** objetos en escala, sin flotar, vidrio no tapa la ficha; la versión HTML muestra las mismas piezas. El vidrio usa reflejos/sombra discretos; si empeora FPS o legibilidad, elimina refracción antes de perder calidad.

## G — Objetivo
- 0–0.30: aproximación a cámara genérica sobre pedestal. Sin marcas, ni accesorios innecesarios.
- 0.30–0.65: el objetivo ocupa el encuadre mediante avance físico y transición suave de FOV; iris animado con blades paramétricos.
- 0.65–0.85: oclusión de diafragma permite cambio controlado a otro piso/mundo (umbral visual, no movimiento instantáneo expuesto). Usa máscara de apertura local o secuencia de frames original si el motor no alcanza fidelidad.
- 0.85–1: luz dirigida revela sala fotográfica. La pose final enlaza con H.
**Comprobación:** inversión no parpadea, imagen no estirada, ningún frame entre salas con geometría inesperada. En modo sencillo: enlace «Ir a fotografía».

## H — Luz y mirada
- 0–0.18: sala carbón y verde profundo, focos suaves sobre impresiones grandes.
- 0.18–0.40: estación serie 1: foto destacada, composición y acceso a serie.
- 0.40–0.60: desplazamiento lateral entre prints, no slider genérico.
- 0.60–0.82: estación serie 2; encuadre distinto y lectura.
- 0.82–1: portal hacia taller. 
**Comprobación:** preservar perfiles y color, no pasar todo a blanco y negro; series y fotografías se navegan también con teclado y desde /archivo.

## I — El origen
- 0–0.20: taller sugerido, mesa, materiales y bocetos de demo; no reconstrucción biográfica ficticia.
- 0.20–0.64: proceso, fotografías de manos y objetos; si hay video, acceso con controles y subtítulos cuando corresponda, nunca autoplay con sonido.
- 0.64–0.85: pared de carteles/eventos; acceso a /artista y /eventos. Si no hay información confirmada muestra «Contenido en preparación» en demo y oculta sección vacía en producción. No inventar fechas ni exposiciones.
- 0.85–1: salida a última sala con luz natural.
**Comprobación:** evita posters decorativos con texto IA ilegible; contenido real en HTML editable.

## J — Salida
- 0–0.30: sala final, ventanal arquitectónico.
- 0.30–0.75: cámara se detiene en composición, MOMO y contacto.
- 0.75–1: permanece interactivo, opciones «Ver archivo», «Volver al inicio», «Contactar». Si no hay contacto confirmado, no abrir ningún destino inventado.
**Comprobación:** scroll no atrapado; contenido y footer alcanzables, links reales disponibles tras aprobación.

## Vista de mapa arquitectónico: propuesta paramétrica
Unidades en metros, eje Y vertical, planta baja y=0, segunda y=3.6, tercera y=7.2. Pasillo primera planta de ancho 4–5 m y longitud 12–18 m, sala mural ~7x7 m; plantas superiores ~9x12 m; puertas ~2.4–3.0 m de alto y al menos ~1.8 m libres en acceso principal. Ajustar con geometría real y revisar todas las rutas; estas son dimensiones de diseño virtual, no planos constructivos.
Cámara a altura de ojo relativa al suelo; distancia de lectura que no deforme los lienzos. La ruta B–F puede existir en un mundo continuo; la oclusión de G permite reposicionar el mundo/cámara a H sin ruptura visible. No construir salas imposibles solo para un encuadre; si se separan por rendimiento, usar transición deliberada y recursos precargados.

# 03 · Especificación técnica

## Estructura objetivo
No inicializar Vite con una operación que borre el brief existente.
```
src/
  app/                 enrutamiento, providers, error boundaries
  components/          navegación, directorio, fichas, viewer, estados
  pages/               Tour, Archivo, Obra, Artista, Eventos, Contacto, NotFound
  scenes/              capítulos A–J, materiales y geometrías compartidos
  engine/              SceneDirector, camera, scroll, quality, assets, math
  data/                artist, works, series, events, scenePlacements
  styles/              tokens, tipografía, responsive, accessibility
  utils/               validación, rutas, contactos
public/
  assets/              derivados web aprobados o demo identificados
    artwork/ models/ textures/ photography/ posters/ fonts/
scripts/               assets, validateContent, release guard
tests/                 unit, browser, regression
docs/                  brief, decisiones, reports
referencias/privadas/  NUNCA importar, servir, ni empaquetar en dist
```
Usar una lista de dependencias compatible con el Node instalado y registrar bloqueo. Evitar backends o CMS hasta que usuario lo pida. El contenido editorial debe poder cambiarse desde datos y archivos, no desde JSX de las escenas.

## Motor narrativo
Una fuente central de verdad: native scroll y rangos medidos de capítulos. Sticky DOM o canvas fijo + secciones altas, preferir este último si los frames deben persistir. El canvas es decorativo para tecnología asistiva. El contenido semántico se renderiza en DOM. ScrollTrigger puede medir y normalizar; evita dos sistemas escribiendo la misma cámara. En un único loop R3F useFrame lee refs para movimiento, ScrollTrigger no crea renderizadores separados.
```ts
type SceneId = 'entrada' | 'vestibulo' | 'trazo' | 'murales' |
  'ascenso' | 'materia' | 'objetivo' | 'mirada' | 'taller' | 'contacto';
type SceneProgress = { id: SceneId; p: number; rawP: number };
type CameraKey = {
  p: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};
type SceneMeta = {
  id: SceneId; domHeightVh: number; station: number;
  cameraKeys: CameraKey[]; preload: string[];
};
```
Pseudocódigo (adaptar, no pegar como implementación completa):
```
measure() => starts/ends calculados a partir del DOM
onScroll() => targetP = clamp((scrollY-start)/(end-start),0,1)
frame(dt) => interpolate camera and evaluate scene state(p)
  p = p + (targetP-p)*(1-exp(-dt/tau))  // opcional, tau ~0.06–0.12 s
  apply position spline, target quaternion, FOV, lights, object transforms
  render current scene; transitions activate adjacent room before reveal
```
Si GSAP ya usa scrub suavizado, no volver a suavizar p. Invalida el frame cuando cambie scroll en modo frameloop demand; si se implementa ambiente con loop, detén cuando está oculto. Evitar calcular layout por frame. Medir una vez al resize, cambio de viewport/orientación, fuentes y contenido; preservar escena/estación en resize. Salto directo: scroll al start+station*rango, sincroniza target y pose inmediatamente, focus visible en contenido correspondiente. No entrar a una estación cuando sus recursos no estén disponibles: mostrar HTML/fallback y cargar.
Estados de transformación deben ser función pure de p y semilla fija (sin acumulación de rotation por tiempo). CatmullRomCurve3 o keyframes con suavizado; tangentes controladas sin overshoot cerca de muros; quaternions slerp. Target estable para evitar salto de mirada. Prueba pose final de A=B inicial, B=C, etc. Oculta cambio de mundo de G durante máscara completamente cerrada. Usa near/far ajustados, FOV moderado ~38–58° orientativo; los objetos mantienen proporción en los tres tamaños. No uses perspective extrema para simular espectáculo.
Al mostrar fichas, mantén scroll del tour y foco. Al navegar a /obra/:slug y regresar, restaura el punto del tour o lista y filtro. Historial no se llena por cada frame; solo actualiza estado de capítulo sin push constante, y push en navegación intencional. URL inválida muestra 404 útil.

## Modelización y render
- Geometrías en metros; parámetros en componentes. Reutiliza marcos/luces/props. Crea versiones GLB con LOD o simplificaciones cuando resulte necesario.
- Escala de una obra: si width/height reales, convertir cm a metros; si no, aspecto exacto y tamaño de exposición temporal configurable. No inventar dimensiones como metadata pública.
- Textura de cuadro: UV estándar, image fit contain o lienzo con dimensiones acordes, texturas SRGBColorSpace. Probar color vs imagen HTML. El detalle HTML usa original derivado no una captura del render.
- Iluminación física: una luz de ambiente suave, zonas con focos; hornear cuando haga falta, evitar shadow maps por cada luz; sombras de contacto y normal map discretos.
- Vidrio: MeshPhysicalMaterial optimizado si procede, alternativa simple transparente sin transmission; evitar orden de transparencia problemático.
- Efectos posprocesados solo si medidos (subtle AO, grano o foco). No bloom agresivo. Frustum culling y batching/instancing de repetidos; limitar draw calls, model complexity, tamaño de texturas y GPU.
- Texturas base 512–1k, foco 1k–2k; resolución superior solo al abrir detalle. GLB comprimido si compatible (Meshopt/Draco, KTX2 con loader local) y fallback comprobado.
- Rutas de assets locales resolubles en base path del host; errores de carga reemplazan asset por fallback visible, no pantalla en blanco. 
## Datos y rutas
Usar `templates/content.example.json` como ejemplo, separar por dominio. Valida uniqueness id/slug, enum, integridad de relaciones, tamaño de fotos, alt, licencia/aprobación, y rutas existentes. Campo `status` opcional, no estado falso; `price: null` si no existe. `placeholder:true` obligatorio para demo. Catálogo, tour y metadata leen mismos IDs; placements se desacoplan de títulos/slug para cambiar contenido sin mover cámara.
- /: tour + contenido HTML indexable
- /archivo?categoria=...: filtros accesibles, URL reproducible
- /obra/:slug: ficha, 404, navegación y compartir
- /artista, /eventos, /contacto: contenido directo, sin WebGL obligatorio
- Opcional /serie/:slug si implementa series; usa URL y links coherentes.
Router según compatibilidad. SPA history necesita rewrites del host; documentar fallback para estático. Antes del lanzamiento prerender rutas reales o usar mecanismo de generación estática compatible; comprobar HTML descargado sin JS para títulos/datos esenciales. Sitemap/canonical/OG requieren dominio y contenido confirmados. Evitar noindex accidental en build público o indexar demo. 
Demo: noindex y aviso visible. Release: script build:release falla si se detectan refs privadas, contenido placeholder publicado, faltan permisos o vínculos rotos; elementos no publicados se excluyen. El script no sustituye revisión humana de derechos. 
## Accesibilidad
Tour decorativo, controles HTML. Saltar al contenido, h1 único por vista, headings semánticos, aria-current para sala/route, foco visible, Escape y restauración en diálogos. No reanunciar cada p; anunciar solo cambios deliberados de sala. Respeta reducciones del SO y toggle modo sencillo. En modo sencillo/desactivado, mostrar imágenes de sala originales aprobadas o editorial HTML + mismas obras; no emular la experiencia con una navegación complicada. No obligar a usar ratón ni touch gestures; zoom de página permitido. Ningún overlay captura clicks fuera de su panel. Si usas dialog, gestiona focus trap y scroll lock solo mientras está abierto.
## Contrato de rendimiento y medición
Objetivos orientativos, validar en entorno real: desktop 60 FPS, móvil medio >=30 FPS; LCP <=2.5s, CLS <=0.1, INP <=200ms en tráfico medido si disponible. En local, usar trazas y Lighthouse como señales, no equiparar a usuarios reales. JS inicial <=650 KiB gzip incluyendo motor si hay split; primera sala <=3 MiB desktop/1.5 MiB móvil; lazy por escena y miniaturas, evitar descargas masivas. Medir en DevTools red/Cpu throttling y browser disponible. Registrar dispositivo, viewport, FPS estimado, transferencia y versión. No fijarse solo en la RTX 5070 de John. Fallback al perder contexto WebGL y cuando no soporte. Limpiar geometrías/texturas exclusivas al liberar escena; no disponer assets compartidos aún en uso; abortar cargas que ya no interesen; contexto único, sin scroll listeners duplicados.

# 06 · Integración del contenido definitivo de Momo

## Qué entregar a Codex cuando se disponga del material
John puede colocar una carpeta local privada `incoming/momo-originales/` fuera de public/ y dar un inventario. No hace falta editar código. Mantener los originales sin recortar.
- Identidad: logotipo aprobado (SVG/PNG), nombre público MOMO, texto corto, frase opcional, historia, statement, misión/visión si la artista los usa, formación y exposiciones confirmadas, retrato autorizado y redes/contactos confirmados (la captura de Instagram es solo referencia no prueba de vigencia).
- Obras 2D: fotografía frontal/color fiel, título, categoría(s), año si conocido, técnica, dimensiones reales (alto/ancho en cm), material, descripción, estado comercial, precio opcional, crédito y autorización.
- Murales: fotos generales y detalle, foto frontal corregida si existe para textura, contexto/lugar autorizado, dimensiones, proceso solo si se fotografió, materiales.
- Cerámica y artículos: 3–5 fotos (frente, laterales, detrás, detalle), foto con fondo separable y escala real, precio confirmado si se desea, disponibilidad. Si solicita vista 360 real, grabar una vuelta o secuencia uniforme de 24–36 fotos con luz y cámara fijas; para modelo 3D fiel facilitar escaneo/fotogrametría o contratar/modelar con aprobación. No reconstruir afirmando fidelidad de una foto.
- Fotografía: series, orden editorial, archivos con créditos y permisos de sujetos cuando corresponda, datos de proyecto y técnica relevantes. Metadatos EXIF sensibles no salen al público.
- Eventos: nombre, fecha, lugar, rol, imágenes autorizadas, estado (próximo/pasado). No inferir participación desde un cartel sin aprobación.
- Redes/servicios: confirmar enlace público, correo/WhatsApp, mensajes de consulta y si se desea mostrar precios. No copiar capturas para extraer datos personales sin revisión.
- Publicación: dominio HTTPS definitivo y descripción editorial aprobada para `src/data/site.json`. El prerender ya está preparado; los datos reales requieren revisar cartelas, atribuciones y textos de demo antes de aprobar el sitio. No basta con cambiar indicadores booleanos.

## Procedimiento de importación
1. Crear inventario de contenido con id/slug estable y mapping a placeholders existentes; marcar elementos no autorizados como privados/no publicados.
2. Conservar originales, crear derivados optimizados mediante script reproducible, revisar color/orientación/alfa/aspecto. No subir imágenes brutas, capturas, datos privados o referencias al repositorio público.
3. Actualizar una fuente central de datos y manifest; asignar featured y placements. Mantener composiciones y usar tamaños reales cuando estén confirmados; recalcular encuadre sin alterar obra.
4. Actualizar artist/series/events/contact con datos reales; no completar faltantes mediante alucinaciones. Confirmar URLs y consulta por obra.
5. Revisar en cada sala y archivo, responsive, detalle, imágenes ampliadas, alt y permisos. Si la foto de una pieza no es suficiente para 3D, usar versión 2D y declararlo en la implementación.
6. Revisar MOMO con la artista, eliminar u ocultar todo demo, habilitar build:release solo si guard y revisión pasan. No publicar sin autorización.
## Mensaje sugerido para futura sesión de Codex
> Lee AGENTS.md y PROGRESS.md. Integra los originales de incoming/momo-originales/ según docs/06_CONTENT_HANDOFF.md. Conserva originales y datos, genera derivados locales, valida fuentes y derechos, reemplaza los placeholders mediante sus IDs sin reescribir el motor, actualiza placements y metadata verificada. Muéstrame qué datos faltan sin inventarlos, revisa visualmente cada obra y ejecuta pruebas. No publiques.

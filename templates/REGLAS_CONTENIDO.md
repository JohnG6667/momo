# Contrato de las plantillas
Las plantillas son ejemplos y no código compilado ni assets descargados. Los paths null significan «pendiente»: Codex debe generar/obtener assets, registrar su manifest y asignar rutas locales válidas. No mostrar un archivo inexistente.
- Cada id y slug es único. `category` usa IDs del catálogo. Si una pieza cruza disciplinas, añadir categories secundaria validada sin duplicar la obra.
- `visibility`: demo | draft | public | private. En producción solo public y approval=approved y placeholder=false. Mantener originales fuera del build.
- `approval`: pending | approved | rejected. Aprobación requiere revisión humana de contenido/licencia.
- `status`: null | consultar | disponible | vendida | bajo_pedido | coleccion_privada | no_publicada. Null no presume venta.
- `price`: null o {amount: número no negativo, currency: "USD"} con importe aprobado. No inventar valores.
- `dimensions`: null o {width, height, depth?: número positivo, unit: "cm"} (dimensiones opcionales cuando realmente se conocen). Verifica orientación ancho/alto.
- `images`: assetId, alt descriptivo, role "main"|"detail"|"process"; path local validado para cada derivado. Alt debe describir imagen final, no criterios de marketing.
- `placements`: slotId único por escena, workId válido, ubicación y tamaño independientes de UI. No cambiar ID al sustituir foto. 
- `series`: workIds válidos, orden explícito, título y descripción verificados.
- `events`: id/slug, título, fecha ISO si confirmada, lugar, rol, assets, aprobación y visibilidad.
- `contacts`: approved debe ser true antes de generar enlaces reales. Validar correo y número E.164; ocultar si no aprobado. No usar información extraída de capturas.

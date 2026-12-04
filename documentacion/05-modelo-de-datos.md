# 05 — Modelo de datos PostgreSQL

## Criterios que definí

Estoy diseñando la base para comenzar con un único proveedor y permitir que más adelante existan varios proveedores y Directores de Juego. Cada servicio, pedido, reserva y contenido tendrá un responsable identificable.

- Utilizaré identificadores UUID.
- Guardaré las fechas como marcas de tiempo en UTC.
- Guardaré los importes en centavos enteros y con moneda explícita.
- Utilizaré claves foráneas, restricciones, índices y consultas parametrizadas.
- Conservaré el historial de pedidos y pagos; no borraré físicamente transacciones.
- Guardaré una copia de las condiciones y el precio aceptados al contratar.

## Entidades principales

| Tabla | Propósito y campos principales |
|---|---|
| `usuarios` | Cuentas: `id`, `nombre_visible`, `correo_normalizado`, `hash_contrasena`, `estado`, `fecha_creacion`. |
| `roles` | Perfiles de permiso: `id`, `codigo`, `nombre`. |
| `usuarios_roles` | Relación entre cuentas y perfiles: `id_usuario`, `id_rol`. |
| `sesiones_renovacion` | Sesiones protegidas: `id`, `id_usuario`, `hash_token`, `vence_en`, `revocada_en`. |
| `proveedores` | Perfil comercial: `id`, `id_usuario`, `alias`, `nombre_publico`, `estado`. |
| `verificaciones_proveedor` | Evidencia y estado de revisión de proveedores. |
| `categorias` | Categorías jerárquicas: `id`, `id_categoria_padre`, `alias`, `nombre`. |
| `servicios` | Publicaciones: `id`, `id_proveedor`, `id_categoria`, `alias`, `titulo`, `descripcion`, `estado`. |
| `paquetes_servicio` | Ofertas: `id`, `id_servicio`, `nombre`, `precio_usd_centavos`, `dias_entrega`, `revisiones_incluidas`. |
| `alcances_profesionales` | País, jurisdicción, profesional responsable y referencia de acreditación cuando el servicio lo requiera. |
| `pedidos` | Contrataciones: `id`, `id_cliente`, `id_proveedor`, `estado`, `total_usd_centavos`, `moneda`. |
| `elementos_pedido` | Servicios y paquetes contratados, con copia de los datos y condiciones aceptadas. |
| `etapas_pedido` | Hitos, fechas y estados de un encargo. |
| `intentos_pago` | Referencia externa o de simulación, importe y estado; nunca datos completos de tarjeta. |
| `resenas` | Opiniones: pedido, autor, puntuación y comentario. |
| `favoritos` | Relación entre usuario y servicio guardado. |
| `espacios_comunidad` | Foros por categoría o servicio. |
| `temas_comunidad` | Conversaciones iniciadas por usuarios. |
| `respuestas_comunidad` | Respuestas asociadas a un tema y autor. |
| `denuncias_contenido` | Reportes de moderación y su resolución. |
| `solicitudes_atencion` | Casos privados, creador, prioridad y estado. |
| `mensajes_atencion` | Mensajes de una solicitud, con autor y fecha. |
| `partidas` | Publicaciones de rol: Director, sistema, fecha, zona horaria, duración, cupo y precio por plaza. |
| `reservas_partida` | Participantes, estado y plaza reservada. |
| `registros_auditoria` | Actor, acción, entidad afectada y fecha. |

## Relaciones y cardinalidades

- Una cuenta puede tener varios perfiles; un perfil de proveedor pertenece a una cuenta.
- Un proveedor publica muchos servicios y puede organizar muchas partidas.
- Una categoría puede contener subcategorías y clasificar muchos servicios.
- Un servicio ofrece varios paquetes.
- Un cliente puede crear muchos pedidos; cada pedido tiene un proveedor responsable y uno o varios elementos.
- Un pedido puede dividirse en etapas y registrar intentos de pago.
- Una reseña debe referirse a un pedido completado y elegible.
- Un usuario puede guardar muchos servicios como favoritos.
- Un espacio de comunidad contiene temas y cada tema contiene respuestas.
- Una solicitud de atención pertenece a su creador y contiene mensajes privados.
- Una partida tiene varias reservas; un usuario puede reservar distintas partidas.

## Reglas de integridad

1. El correo normalizado será único.
2. Un proveedor solo modificará servicios que pertenezcan a su perfil.
3. El servidor volverá a consultar el precio del paquete al crear un pedido; no confiará en un importe enviado por el navegador.
4. El pedido conservará una copia de precio, nombre, alcance y condiciones vigentes al contratar.
5. Una persona solo podrá publicar una reseña por pedido elegible.
6. Las reservas confirmadas nunca podrán superar el cupo; la operación se realizará dentro de una transacción con bloqueo adecuado.
7. Las solicitudes de atención solo serán visibles para su creador y personal autorizado.
8. Los cambios de estado de pedidos y pagos seguirán transiciones permitidas y quedarán auditados.
9. El borrado de servicios, temas y cuentas será lógico cuando haya datos relacionados que deban conservarse.
10. Los datos de tarjetas no se almacenarán.

## Operaciones de creación, consulta, modificación y eliminación

| Módulo | Crear | Consultar | Modificar | Eliminar o retirar |
|---|---|---|---|---|
| Servicios | Proveedor aprobado | Público y propietario | Propietario | Archivar |
| Paquetes | Propietario del servicio | Público | Propietario | Desactivar |
| Perfiles | Registro | Propietario y datos públicos limitados | Propietario | Solicitud de cierre |
| Temas y respuestas | Usuario autenticado | Público | Autor o moderador | Retirada lógica |
| Solicitudes de atención | Usuario | Creador y personal autorizado | Mensajes y estado autorizado | Cierre, conservando historial |
| Partidas | Director aprobado | Público | Director propietario | Cancelar, conservando reservas |
| Favoritos | Usuario | Propietario | — | Quitar |
| Reseñas | Comprador elegible | Público | Según reglas | Moderación justificada |

Los pedidos y los pagos no se borrarán físicamente, porque deben conservar trazabilidad.

## Preparación para futuros proyectos

Separaré los elementos que sirven para cualquier marketplace —cuentas, proveedores, catálogo, pedidos, pagos, reputación, comunidad y atención— de los datos particulares de cada especialidad. Cada oferta podrá incorporar requisitos específicos sin cambiar el núcleo de usuarios y contratación.

El diagrama relacional está en `../diagramas/modelo-relacional.svg` y su fuente editable en `../diagramas/modelo-relacional.dot`.

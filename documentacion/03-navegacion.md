# 03 — Navegación entre pantallas

## Principio de acceso

Las pantallas públicas permiten conocer la oferta y leer la comunidad sin iniciar sesión. Las acciones que crean, modifican o consultan información personal requieren autenticación. El servidor volverá a comprobar los permisos en cada solicitud protegida.

## Rutas públicas

| Ruta | Pantalla | Observación |
|---|---|---|
| `/` | Inicio | Presentación, buscador y destacados. |
| `/servicios` | Galería de servicios | Búsqueda y filtros públicos. |
| `/servicios/:alias` | Detalle del servicio | Lectura pública; contratar requiere sesión. |
| `/categorias/:alias` | Categoría | Catálogo filtrado. |
| `/partidas` | Galería de partidas | Fechas, sistema y cupos. |
| `/partidas/:id` | Detalle de partida | Lectura pública; reservar requiere sesión. |
| `/comunidad` | Índice de foros | Lectura pública según reglas de moderación. |
| `/comunidad/temas/:id` | Tema y respuestas | Lectura pública. |
| `/registro` | Registro | Formulario público. |
| `/inicio-sesion` | Inicio de sesión | Formulario público. |
| `/recuperar-acceso` | Recuperación de acceso | Mensaje neutral para no revelar si una cuenta existe. |
| `/ayuda` | Centro de atención | Preguntas frecuentes y contacto. |
| `/privacidad` y `/condiciones` | Información legal | Documentos públicos. |

## Rutas privadas

| Ruta | Pantalla | Quién puede acceder |
|---|---|---|
| `/mi-perfil` | Perfil y preferencias | Usuario autenticado. |
| `/mis-pedidos` y `/mis-pedidos/:id` | Pedidos y espacio de trabajo | Cliente o proveedor relacionado; administrador autorizado. |
| `/favoritos` | Favoritos | Usuario autenticado. |
| `/pago/:idPedido` | Pago simulado | Comprador propietario del pedido. |
| `/comunidad/nuevo` y respuesta de temas | Crear tema y responder | Usuario autenticado. |
| `/cuenta/proveedor` | Panel de proveedor | Proveedor aprobado. |
| `/servicios/nuevo` y `/servicios/:id/editar` | Crear y editar publicación | Propietario proveedor o administrador. |
| `/partidas/nueva` y `/partidas/:id/editar` | Publicar y editar partida | Director de Juego aprobado o administrador. |
| `/mis-reservas` | Reservas de partidas | Usuario autenticado. |
| `/atencion/solicitudes` y detalle | Solicitudes privadas | Creador o personal autorizado. |
| `/administracion/*` | Administración | Administrador con permiso específico. |

## Flujo de inicio de sesión

1. El visitante explora el catálogo, los detalles, las partidas y los foros públicos.
2. Cuando intenta contratar, reservar, publicar o crear una solicitud de atención, la interfaz comprueba si existe una sesión.
3. Si no existe, lo envía a `/inicio-sesion` y conserva el destino permitido.
4. Después de autenticarse, vuelve a la pantalla solicitada.
5. El servidor valida la sesión, el estado de la cuenta, el perfil y la propiedad del recurso. Si falta autenticación válida, responde `401`; si la cuenta no tiene permiso, responde `403`.

## Control de acceso

No utilizaré los perfiles como única condición. El servidor verificará la relación con el recurso: un proveedor solo podrá modificar sus servicios; un cliente solo verá los datos privados de sus pedidos; una persona solo verá sus solicitudes de atención; y un Director de Juego solo administrará sus partidas.

Las acciones administrativas y los cambios sensibles quedarán registrados.

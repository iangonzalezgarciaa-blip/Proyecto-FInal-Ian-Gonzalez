# 03 — Navegación entre pantallas

## Principio de acceso

Las pantallas públicas permiten conocer los servicios, profesionales y recursos de la comunidad sin iniciar sesión. Las acciones que crean, modifican o consultan información personal requieren autenticación. El servidor vuelve a comprobar los permisos en cada solicitud protegida.

## Rutas públicas

| Ruta | Pantalla | Observación |
|---|---|---|
| `/` | Inicio | Presentación, buscador y servicios destacados. |
| `/servicios` | Galería de servicios | Búsqueda y filtros públicos. |
| `/servicios/:alias` | Detalle del servicio | Lectura pública; contratar requiere sesión. |
| `/categorias/:alias` | Categoría | Catálogo filtrado. |
| `/comunidad` | Índice de recursos | Lectura pública según reglas de moderación. |
| `/comunidad/temas/:id` | Tema y respuestas | Lectura pública. |
| `/registro` | Registro | Formulario público. |
| `/inicio-sesion` | Inicio de sesión | Correo, contraseña y Google cuando esté configurado. |
| `/recuperar-acceso` | Recuperación de acceso | Mensaje neutral para no revelar si una cuenta existe. |
| `/ayuda` | Centro de atención | Preguntas frecuentes y contacto. |
| `/privacidad` y `/condiciones` | Información legal | Documentos públicos. |

## Rutas privadas

| Ruta | Pantalla | Quién puede acceder |
|---|---|---|
| `/mi-perfil` | Perfil y preferencias | Usuario autenticado. |
| `/mis-pedidos` y `/mis-pedidos/:id` | Pedidos y espacio de trabajo | Cliente o profesional relacionado; administración autorizada. |
| `/favoritos` | Favoritos | Usuario autenticado. |
| `/carrito` | Carrito | Usuario autenticado para finalizar una solicitud. |
| `/pago/:idPedido` | Pago simulado | Comprador propietario del pedido. |
| `/comunidad/nuevo` y respuesta de temas | Crear tema y responder | Usuario autenticado. |
| `/cuenta/proveedor` | Panel profesional | Profesional aprobado. |
| `/servicios/nuevo` y `/servicios/:id/editar` | Crear y editar publicación | Propietario profesional o administrador. |
| `/atencion/solicitudes` y detalle | Solicitudes privadas | Creador o personal autorizado. |
| `/administracion/*` | Administración | Administrador con permiso específico. |

## Flujo de inicio de sesión

1. El visitante explora el catálogo, los detalles de servicios y los recursos públicos.
2. Cuando intenta contratar, guardar información privada, publicar o crear una solicitud de atención, la interfaz comprueba si existe una sesión.
3. Si no existe, lo envía a `/inicio-sesion` y conserva el destino permitido.
4. Después de autenticarse, vuelve a la pantalla solicitada.
5. El servidor valida la sesión, el estado de la cuenta, el perfil y la propiedad del recurso. Si falta autenticación válida, responde `401`; si la cuenta no tiene permiso, responde `403`.

## Control de acceso

No utilizaré los perfiles como única condición. El servidor verificará la relación con el recurso: un profesional solo podrá modificar sus publicaciones; un cliente solo verá los datos privados de sus pedidos; y una persona solo verá sus solicitudes de atención.

Las acciones administrativas y los cambios sensibles quedarán registrados. Ocultar una opción en la interfaz nunca sustituye una comprobación en el backend.

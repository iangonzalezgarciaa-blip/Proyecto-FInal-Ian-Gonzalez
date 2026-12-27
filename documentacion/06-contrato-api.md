# 06 — Contrato de la API REST

## Alcance

Este contrato describe las rutas implementadas en el backend productivo de THAIGAX para los hitos 3 y 4. Los flujos de contratación, pagos, paquetes, opiniones, comunidad y atención privada que no tengan rutas descritas aquí siguen fuera del alcance operativo.

La especificación OpenAPI 3.1 está en `contrato-api.yaml`. La ruta base es `/api/v1`.

## Resumen de rutas implementadas

| Método | Ruta | Acceso | Estado |
|---|---|---|---|
| GET | `/health` | Público | Comprueba conexión con PostgreSQL. |
| POST | `/auth/register` | Público + CSRF | Crea una cuenta cliente. |
| POST | `/auth/login` | Público + CSRF | Autentica correo y contraseña. |
| POST | `/auth/google` | Público + CSRF | Verifica un ID token si OAuth está configurado. |
| POST | `/auth/refresh` | Cookie de renovación + CSRF | Rota el refresh token y emite un nuevo JWT. |
| POST | `/auth/logout` | Cookie de renovación + CSRF | Revoca la familia de sesión. |
| GET | `/auth/csrf` | Público | Inicializa el token CSRF para clientes web. |
| GET | `/auth/me` | Bearer JWT | Devuelve la cuenta autenticada. |
| GET | `/auth/provider-profile` | Bearer JWT | Consulta el estado del perfil profesional propio. |
| POST | `/auth/provider-profile` | Bearer JWT | Solicita la habilitación profesional; queda pendiente. |
| GET | `/services` | Público | Lista únicamente ofertas publicadas y categorías activas. |
| GET | `/services/:slug` | Público | Consulta un servicio publicado. |
| POST | `/services` | Profesional aprobado o administrador | Crea una publicación. |
| PATCH | `/services/:id` | Propietario o administrador | Actualiza una publicación. |
| DELETE | `/services/:id` | Propietario o administrador | Archiva una publicación. |
| GET | `/favorites` | Bearer JWT | Consulta favoritos de la cuenta. |
| POST | `/favorites` | Bearer JWT | Guarda un servicio publicado como favorito. |
| DELETE | `/favorites/:serviceId` | Bearer JWT | Elimina un favorito propio. |
| GET | `/quotes` | Bearer JWT | Lista hasta 100 solicitudes de cotización de la cuenta autenticada. |
| GET | `/quotes/:id` | Bearer JWT | Consulta el detalle de una solicitud propia; los recursos de otra cuenta devuelven 404. |
| POST | `/quotes` | Bearer JWT + CSRF | Crea una solicitud, sus snapshots de ítems y el evento de auditoría en una transacción. |
| GET | `/admin/providers/pending` | Administrador | Lista solicitudes profesionales pendientes. |
| PATCH | `/admin/providers/:id/review` | Administrador | Aprueba, rechaza o suspende un perfil. |

## Autenticación y sesión

- Las contraseñas se almacenan como hash Argon2id; nunca se devuelven en las respuestas.
- El access token es un JWT HS256 con emisor, audiencia y expiración corta. El frontend lo conserva solo en memoria.
- El JWT contiene un identificador de familia de sesión. Cada endpoint protegido comprueba en PostgreSQL que esa familia siga activa.
- El refresh token es aleatorio y solo se almacena como SHA-256. Se entrega en cookie HttpOnly y se rota al renovar.
- El servidor revoca la familia cuando detecta reutilización de un refresh token sustituido. También invalida los JWT vinculados a esa familia.
- El endpoint `GET /auth/csrf` establece una cookie CSRF y devuelve el token en JSON. El frontend lo guarda solo en memoria y lo envía en `X-CSRF-Token`; esto permite desplegar frontend y API en dominios distintos sin leer cookies de otro origen. Registro, inicio de sesión, Google, renovación y cierre de sesión exigen el token, la cookie y un `Origin` permitido.
- La cookie de producción utiliza el prefijo `__Secure-`; requiere HTTPS.

## Solicitudes de cotización de servicios profesionales

La migración 008 crea `quote_requests` y `quote_request_items`. El flujo activo no cobra ni crea un pedido pagado: registra una solicitud que el equipo puede revisar posteriormente.

- `GET /quotes`: devuelve las últimas 100 solicitudes de la cuenta autenticada, ordenadas desde la más reciente.
- `GET /quotes/:id`: devuelve detalle solo si el identificador pertenece a la cuenta autenticada. Un UUID de otra cuenta se trata como no encontrado.
- `POST /quotes`: requiere Bearer JWT y CSRF. Crea la solicitud, los ítems (si existen) y el evento `quote.submitted` dentro de una transacción PostgreSQL.
- Cuerpo: `items` admite hasta 20 entradas con `title` (3–120 caracteres) y `serviceId` opcional. `message` admite hasta 4000 caracteres.
- Sin ítems, el mensaje debe tener al menos 10 caracteres. Los IDs UUID de servicios se validan contra servicios publicados y categorías activas; los elementos heredados que no sean UUID conservan su título en el snapshot sin referencia al servicio.
- Estados almacenados: `submitted`, `in_review`, `quoted`, `accepted`, `rejected` y `cancelled`.

## Perfiles profesionales

El registro público solo crea cuentas cliente. Una cuenta autenticada solicita un perfil profesional por `POST /auth/provider-profile`. El estado inicial es `pending`.

La persona puede consultar el estado por `GET /auth/provider-profile`. Mientras permanezca pendiente, no puede publicar. Solo un administrador distinto del titular puede aprobar, rechazar o suspender el perfil desde las rutas de administración. La decisión se registra en auditoría.

El primer administrador se crea fuera de la API HTTP mediante `npm run admin:bootstrap`, después de migrar la base de datos. El comando es de un solo uso, exige una contraseña de al menos 20 caracteres y se niega a elevar una cuenta existente.

## Publicaciones y precios

El endpoint `POST /services` exige categoría, slug, título, resumen y descripción. La modalidad de precio es `cotizacion`, `fijo` o `desde`. Las modalidades fija y desde requieren un importe en centavos. La API no acepta precios negativos ni campos extra.

Las publicaciones se consultan públicamente solo después de estar en estado `published`. Los ejemplos insertados por las migraciones permanecen como borradores hasta que un perfil profesional aprobado publique una oferta real.

## Formato de respuesta y errores

Las respuestas correctas siguen la estructura `{ data, meta }`. Los errores siguen `{ error: { code, message }, meta: { requestId } }`. Los identificadores de petición se devuelven en `X-Request-ID`.

| Código HTTP | Significado |
|---|---|
| 400 | Datos de entrada inválidos, cuerpo JSON incorrecto o parámetros que no cumplen el esquema. |
| 401 | Sesión ausente, vencida, manipulada o revocada. |
| 403 | Perfil, propiedad, origen o token CSRF insuficiente. |
| 404 | Ruta o recurso no encontrado. |
| 409 | Recurso duplicado o conflicto de estado. |
| 429 | Límite de solicitudes alcanzado. |
| 500 | Error interno genérico, sin stack trace ni detalles SQL. |
| 503 | Integración externa no configurada, como Google OAuth. |

## Funciones planificadas, aún no expuestas

Las siguientes funciones siguen en el alcance futuro y no deben consumirse como API real hasta implementar sus tablas, validaciones, control de acceso y pruebas:

- Aceptación de una cotización, contratación, pedidos de servicios profesionales, elementos contratados y seguimiento.
- Paquetes y entregables detallados de cada servicio.
- Integración de pagos externa. No se guardan datos de tarjeta.
- Reseñas vinculadas a pedidos completados.
- Comunidad persistente, respuestas y denuncias.
- Atención privada con mensajes y estados.
- Recuperación de contraseña, verificación de correo y MFA.



## THAIGAX Shop — rutas de API implementadas

Todas bajo `/api/v1`.

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/marketplace/status` | Público; estado OAuth, checkout y comisión. |
| GET | `/marketplace/products`, `/marketplace/products/:slug` | Público; solo productos aprobados con stock y vendedor aprobado. |
| GET | `/marketplace/seller/me` | Bearer JWT; cuenta propia. |
| POST | `/marketplace/seller` | Bearer + CSRF; aceptación del acuerdo. |
| GET/POST | `/marketplace/seller/products` | Vendedor aprobado; POST + CSRF, regla aceptada. |
| POST | `/marketplace/seller/connect/mercadopago` | Vendedor aprobado + CSRF; OAuth. |
| GET | `/marketplace/oauth/mercadopago/callback` | Callback OAuth con state de un solo uso. |
| POST | `/marketplace/products/:id/checkout` | Bearer + CSRF, aceptación de compra y datos de entrega; deshabilitado por defecto. |
| GET | `/marketplace/orders`, `/marketplace/orders/:id` | Comprador, vendedor participante o administrador. |
| POST | `/marketplace/webhooks/mercadopago` | HMAC + comprobación server-to-server. |
| GET/PATCH | `/marketplace/admin/sellers/pending`, `/marketplace/admin/sellers/:id/review` | Administrador; CSRF para PATCH; aprobación exige verificación tributaria afirmativa. |
| GET/PATCH | `/marketplace/admin/products/pending`, `/marketplace/admin/products/:id/review` | Administrador; CSRF para PATCH. |

### Estado de pagos

Órdenes y datos de despacho del Shop están persistidos. El checkout requiere `MARKETPLACE_CHECKOUT_ENABLED` y `MARKETPLACE_LEGAL_REVIEWED`; ambos son false por defecto. Mercado Pago Split 1:1 es la primera integración prevista; PayPal no está conectado. La comisión es 0,5% del precio del producto más IVA aplicable sobre la comisión, despacho excluido de la base actual.

La revisión tributaria es manual: un administrador confirma que revisó antecedentes originales y se registra su UUID y fecha. No existe integración automática SII, storage de certificados, emisión de DTE, conciliación ni reembolso automático de `refund_required`. Las solicitudes de cotización de servicios profesionales sí están implementadas en `/quotes`; la contratación y los pedidos que podrían derivarse de una cotización siguen planificados y son distintos de las órdenes del Shop.

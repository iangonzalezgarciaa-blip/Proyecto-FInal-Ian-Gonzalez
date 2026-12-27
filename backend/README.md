# THAIGAX API — Hitos 3 y 4

API REST de THAIGAX construida con Node.js, Express y PostgreSQL mediante el paquete `pg` (sin ORM).

## Requisitos

- Node.js 26 o superior.
- PostgreSQL 16 o superior.
- npm.

## Instalación y configuración

Desde esta carpeta:

```bash
npm ci
```

Copia `.env.example` a `.env`. Configura la conexión PostgreSQL, un secreto JWT aleatorio de al menos 64 caracteres y el origen exacto del frontend. No subas el archivo `.env` al repositorio.

Variables principales:

| Variable | Uso |
|---|---|
| `DATABASE_URL` | URL de conexión PostgreSQL. |
| `DATABASE_SSL` | TLS de PostgreSQL; debe ser `true` en producción. |
| `JWT_ACCESS_SECRET` | Secreto de firma JWT; mínimo 64 caracteres. |
| `CORS_ORIGINS` | Orígenes exactos autorizados, separados por coma. |
| `COOKIE_SAME_SITE` | Política SameSite de las cookies. |
| `GOOGLE_CLIENT_ID` | ID de cliente OAuth usado para validar ID tokens. |

Crea primero una base de datos vacía, luego ejecuta:

```bash
npm run db:migrate
npm run dev
```

API local: `http://localhost:4000/api/v1`.

## Rutas disponibles

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/health` | Público; comprueba PostgreSQL. |
| GET | `/auth/csrf` | Público; inicializa cookie y token CSRF. |
| POST | `/auth/register` | Público; registra una cuenta cliente. |
| POST | `/auth/login` | Público; inicia sesión. |
| POST | `/auth/google` | Público; requiere OAuth configurado. |
| POST | `/auth/refresh` | Cookie de renovación + CSRF. |
| POST | `/auth/logout` | Sesión de renovación + CSRF. |
| GET | `/auth/me` | Bearer JWT válido y sesión activa. |
| GET/POST | `/auth/provider-profile` | Cuenta autenticada; solicita y consulta su perfil profesional. |
| GET/POST | `/services` | Catálogo público / profesional aprobado. |
| GET | `/services/:slug` | Detalle público. |
| PATCH/DELETE | `/services/:id` | Profesional aprobado; solo su propia publicación. |
| GET/POST/DELETE | `/favorites` | Cuenta autenticada; favoritos propios. |
| GET | `/quotes` | Cuenta autenticada; historial de cotizaciones propias. |
| GET | `/quotes/:id` | Cuenta autenticada; detalle limitado a su propietario. |
| POST | `/quotes` | Cuenta autenticada + CSRF; crea cotización e ítems en una transacción PostgreSQL. También admite solicitud libre con mensaje de al menos 10 caracteres. |
| GET | `/admin/providers/pending` | Administrador. |
| PATCH | `/admin/providers/:id/review` | Administrador; decisión auditada. |

Todas las rutas están bajo el prefijo `/api/v1`.

## Persistencia

- Conexión a PostgreSQL con pool de `pg`.
- Consultas parametrizadas y uso de resultados SQL en las respuestas JSON.
- Migraciones versionadas en `src/db/migrations/`, con bloqueo asesorado para evitar ejecuciones simultáneas.
- Datos iniciales del catálogo en estado borrador, sin publicar ofertas ficticias.
- Favoritos con clave compuesta por usuario y servicio.

## Seguridad implementada

- Argon2id para contraseñas (memoria 19 MiB, dos iteraciones, paralelismo uno).
- Contraseñas de 12 a 128 caracteres.
- JWT HS256 de acceso breve, con emisor y audiencia.
- Refresh token aleatorio, almacenamiento SHA-256, rotación y revocación de familia ante reutilización.
- Verificación de cuenta activa y sesión no revocada al autenticar.
- Cookie HttpOnly para refresh y protección CSRF por doble presentación.
- CORS con lista explícita de orígenes, sin comodín.
- Helmet, CSP, cuerpo JSON limitado a 32 KiB y esquemas Zod estrictos.
- Rate limits para API y operaciones de autenticación.
- Autorización por perfil, propiedad de recursos y revisión administrativa independiente.
- Registro de auditoría sin credenciales, cookies ni cabeceras de autorización.

## Pruebas de integración

```bash
npm run lint
npm test
```

La suite contiene 31 pruebas con Node.js Test Runner y Supertest. Comprueba, entre otros escenarios, health check, inicialización CSRF, registro, login, JWT, CORS, autorización, renovación/reutilización de refresh tokens, cierre de sesión, revisión profesional y favoritos entre cuentas.

Las pruebas requieren una base PostgreSQL exclusiva. La suite elimina los usuarios antes de cada prueba; no uses una base con información real.

## Crear el primer administrador

Después de aplicar migraciones, define temporalmente:

- `BOOTSTRAP_ADMIN_NAME`
- `BOOTSTRAP_ADMIN_EMAIL`
- `BOOTSTRAP_ADMIN_PASSWORD` (mínimo 20 caracteres)

Ejecuta:

```bash
npm run admin:bootstrap
```

El comando usa bloqueo asesorado, no eleva usuarios existentes y se niega a ejecutarse si ya existe un administrador. Elimina las tres variables temporales después de usarlo.

## Google OAuth

El servidor verifica el ID token mediante la biblioteca oficial y exige audiencia correcta y correo verificado. Configura el mismo identificador de cliente en `GOOGLE_CLIENT_ID` del backend y `VITE_GOOGLE_CLIENT_ID` del frontend. La vinculación automática por coincidencia de correo está desactivada.

## Producción

Usa HTTPS, PostgreSQL con TLS, secretos externos, backups probados y monitorización. `COOKIE_SAME_SITE=none` solo se necesita cuando las cookies deben viajar entre sitios y ambos orígenes usan HTTPS. El rate limiter actual utiliza memoria local: para escalar a varias instancias debe sustituirse por un almacenamiento compartido.

No hay certificación ASVS ni pentest declarado. El despliegue real requiere revisar secretos, orígenes CORS, TLS, copias de seguridad, políticas de retención y monitoreo.


## THAIGAX Shop — marketplace

Rutas principales:

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/marketplace/status` | Público; flags de OAuth/checkout y comisión. |
| GET | `/marketplace/products`, `/marketplace/products/:slug` | Productos aprobados y con stock. |
| GET | `/marketplace/seller/me` | Bearer JWT. |
| POST | `/marketplace/seller` | Bearer + CSRF; acepta contrato. |
| GET/POST | `/marketplace/seller/products` | Vendedor aprobado; POST + CSRF. |
| POST | `/marketplace/seller/connect/mercadopago` | Vendedor aprobado + CSRF; OAuth. |
| GET | `/marketplace/oauth/mercadopago/callback` | Callback OAuth. |
| POST | `/marketplace/products/:id/checkout` | Bearer + CSRF, aceptación y datos de entrega; deshabilitado por defecto. |
| GET | `/marketplace/orders`, `/marketplace/orders/:id` | Comprador, vendedor de la orden o administrador. |
| POST | `/marketplace/webhooks/mercadopago` | HMAC + comprobación server-to-server. |
| GET/PATCH | `/marketplace/admin/sellers/pending`, `/marketplace/admin/sellers/:id/review` | Administrador; aprobación exige verificar antecedentes tributarios. |
| GET/PATCH | `/marketplace/admin/products/pending`, `/marketplace/admin/products/:id/review` | Administrador. |

### Comisión y pagos

Comisión de THAIGAX: 0,5% del precio del producto más IVA aplicable sobre la comisión. El despacho se informa aparte y queda fuera de la base actual. El precio del producto se publica con impuestos aplicables incluidos.

La pasarela preparada es Mercado Pago Split 1:1: OAuth por vendedor, tokens AES-256-GCM, preferencia, webhook HMAC y verificación de importe/moneda/collector/referencia. No se guardan tarjetas ni CVV. PayPal no está implementado.

Variables requeridas: `MP_CLIENT_ID`, `MP_CLIENT_SECRET`, `MP_REDIRECT_URI`, `MP_MARKETPLACE_ID`, `MP_WEBHOOK_SECRET`, `MP_TOKEN_ENCRYPTION_KEY` (32 bytes Base64), `MARKETPLACE_PUBLIC_API_URL`, `MARKETPLACE_PUBLIC_APP_URL`. Los flags `MARKETPLACE_CHECKOUT_ENABLED` y `MARKETPLACE_LEGAL_REVIEWED` deben seguir en false hasta revisión y configuración completa.

La verificación tributaria es manual; no hay integración automática al SII, carga segura de certificados, DTE, conciliación contable ni reembolsos automáticos. Los contratos son borradores a revisar por profesionales chilenos.


### Pruebas del marketplace

La suite incluye escenarios para verificar el estado público del Shop, rechazo de solicitudes sin CSRF, conexión de pagos deshabilitada sin credenciales, aceptación versionada del contrato, bloqueo a vendedores no aprobados, aprobación administrativa con confirmación de verificación tributaria, moderación de producto y aparición en el catálogo solo después de aprobar.


## Despliegue productivo — Hito 4

- API: [https://thaigax-api.vercel.app](https://thaigax-api.vercel.app)
- Health: [https://thaigax-api.vercel.app/api/v1/health](https://thaigax-api.vercel.app/api/v1/health)
- Cliente: [https://thaigax-hito3-preview.vercel.app](https://thaigax-hito3-preview.vercel.app)
- PostgreSQL: Neon, PostgreSQL 16, proyecto `thaigax-hito4`, región AWS São Paulo.
- La base tiene 8 migraciones y 20 tablas públicas. La migración `008_quote_requests.sql` crea `quote_requests` y `quote_request_items`.
- La API se ejecuta como función Vercel desde `backend/api/index.js`; los despliegues de frontend y backend se disparan desde `main`.

La ruta de cotizaciones se validó con una solicitud real enviada desde el navegador: se confirmó la fila en PostgreSQL, estado `submitted`, mensaje guardado y evento de auditoría. Los planes gratuitos no incluyen SLA; no se ha acreditado un ejercicio de restauración de backups.

## Contenedor de despliegue

El backend incluye un Dockerfile basado en Node.js 26, ejecutado como usuario no privilegiado y con una comprobación de salud que consulta PostgreSQL mediante GET /api/v1/health.

Para construir localmente:

```bash
docker build --pull -t thaigax-api:local ./backend
```

La imagen no incluye archivos .env ni secretos. Inyecta las variables desde el gestor de secretos del proveedor. En producción se exige PostgreSQL con TLS (DATABASE_SSL=true), una cadena CORS_ORIGINS formada por orígenes HTTPS exactos y JWT_ACCESS_SECRET aleatorio de al menos 64 caracteres. La guía de cierre del Hito 4 está en ../documentacion/lista-comprobacion-hito-4.md.

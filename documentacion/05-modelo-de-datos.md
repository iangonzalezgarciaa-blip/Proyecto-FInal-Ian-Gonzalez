# 05 — Modelo de datos PostgreSQL

## Estado del modelo

Este documento distingue las tablas que ya existen en las migraciones del Hito 3 de las entidades planificadas para ampliar THAIGAX. No presentaré una tabla futura como si estuviera implementada.

- **Implementado:** definido en `backend/src/db/migrations` y utilizable por la API actual. La base productiva tiene 8 migraciones y 20 tablas públicas.
- **Planificado:** forma parte del diseño futuro y aún no está disponible en la API productiva.

## Criterios generales

- PostgreSQL con UUID para las entidades principales.
- Fechas almacenadas como TIMESTAMPTZ en UTC.
- Importes guardados en centavos enteros y acompañados por código de moneda.
- Claves primarias, foráneas, restricciones únicas, CHECK e índices para mantener la integridad.
- Consultas parametrizadas mediante `pg`; el servidor nunca confía en importes enviados por el navegador.
- Contraseñas protegidas con Argon2id. En las cuentas Google el campo de hash puede ser nulo porque la identidad se valida mediante el proveedor externo.
- Pedidos, pagos, paquetes, opiniones, comunidad y atención persistente se incorporarán mediante nuevas migraciones antes de habilitar esas funciones.

## Tablas implementadas

### 1. Usuarios y perfiles de acceso

| Tabla | Atributos y restricciones |
|---|---|
| `users` | `id UUID PK`; `display_name VARCHAR(80) NOT NULL`; `email_normalized VARCHAR(254) NOT NULL UNIQUE`; `password_hash TEXT NULL`; `status VARCHAR(20) NOT NULL DEFAULT 'active'` con valores `active`, `pending`, `suspended`; `created_at TIMESTAMPTZ`; `updated_at TIMESTAMPTZ`. |
| `access_profiles` | `id UUID PK`; `code VARCHAR(32) NOT NULL UNIQUE`; `label VARCHAR(80) NOT NULL`. Perfiles sembrados: cliente, profesional y administrador. |
| `user_profiles` | `user_id UUID FK → users.id`; `profile_id UUID FK → access_profiles.id`; `assigned_at TIMESTAMPTZ`; PK compuesta `(user_id, profile_id)`. |
| `user_identities` | `id UUID PK`; `user_id UUID FK → users.id`; `provider VARCHAR(30)`; `subject VARCHAR(255)`; `email_verified BOOLEAN`; `created_at TIMESTAMPTZ`; UNIQUE `(provider, subject)`. Actualmente admite Google. |
| `refresh_sessions` | `id UUID PK`; `user_id UUID FK → users.id`; `family_id UUID NOT NULL`; `token_hash CHAR(64) UNIQUE`; `expires_at TIMESTAMPTZ`; `created_at TIMESTAMPTZ`; `rotated_at TIMESTAMPTZ`; `replaced_by_id UUID FK → refresh_sessions.id`; `revoked_at TIMESTAMPTZ`. |

### 2. Profesionales y catálogo

| Tabla | Atributos y restricciones |
|---|---|
| `providers` | `id UUID PK`; `user_id UUID FK → users.id UNIQUE`; `alias VARCHAR(60) UNIQUE`; `public_name VARCHAR(100)`; `description TEXT`; `status VARCHAR(20)` con valores `pending`, `approved`, `rejected`, `suspended`; `created_at`; `updated_at`. La migración 002 añade `reviewed_by UUID FK → users.id`, `reviewed_at TIMESTAMPTZ` y `review_note TEXT`. |
| `service_categories` | `id UUID PK`; `slug VARCHAR(80) UNIQUE`; `name VARCHAR(100)`; `description VARCHAR(240)`; `is_active BOOLEAN`. |
| `services` | `id UUID PK`; `provider_id UUID FK → providers.id NULL`; `category_id UUID FK → service_categories.id`; `slug VARCHAR(120) UNIQUE`; `title VARCHAR(120)`; `summary VARCHAR(240)`; `description TEXT`; `price_mode VARCHAR(20)` con valores `quote`, `fixed`, `from`; `price_from_cents BIGINT NULL`; `currency CHAR(3) DEFAULT 'USD'`; `status VARCHAR(20)` con valores `draft`, `published`, `archived`; `created_at`; `updated_at`. |
| `favorites` | `user_id UUID FK → users.id`; `service_id UUID FK → services.id`; `created_at TIMESTAMPTZ`; PK compuesta `(user_id, service_id)`. |
| `audit_events` | `id UUID PK`; `actor_user_id UUID FK → users.id NULL`; `action VARCHAR(80)`; `entity_type VARCHAR(60)`; `entity_id UUID NULL`; `request_id UUID NULL`; `details JSONB DEFAULT '{}'`; `created_at TIMESTAMPTZ`. |

### 3. Solicitudes de cotización de servicios profesionales (migración 008)

| Tabla | Atributos y restricciones |
|---|---|
| `quote_requests` | `id UUID PK DEFAULT gen_random_uuid()`; `customer_user_id UUID FK → users.id NOT NULL`; `status VARCHAR(24) NOT NULL DEFAULT 'submitted'` con valores `submitted`, `in_review`, `quoted`, `accepted`, `rejected`, `cancelled`; `message TEXT NOT NULL DEFAULT ''` con máximo de 4000 caracteres; `created_at TIMESTAMPTZ`; `updated_at TIMESTAMPTZ`. |
| `quote_request_items` | `id UUID PK DEFAULT gen_random_uuid()`; `quote_request_id UUID FK → quote_requests.id ON DELETE CASCADE`; `service_id UUID FK → services.id ON DELETE SET NULL`; `service_title_snapshot VARCHAR(120) NOT NULL`; `category_snapshot VARCHAR(80) NULL`; `summary_snapshot VARCHAR(240) NULL`; `created_at TIMESTAMPTZ`. |

Las solicitudes pertenecen a la cuenta que las creó. Una cotización puede ser libre y no tener ítems; en ese caso el mensaje debe describir la necesidad con al menos 10 caracteres. Cuando el carrito incluye servicios, cada ítem conserva snapshots del título, categoría y resumen para que cambios posteriores del catálogo no reescriban el historial. El servidor valida que los UUID de servicio correspondan a ofertas publicadas y categorías activas.

## Relaciones implementadas

| Relación | Cardinalidad | Restricción |
|---|---|---|
| Usuario — Perfiles de acceso | N:M | `user_profiles` con clave primaria compuesta. |
| Usuario — Identidades externas | 1:N | `user_identities.user_id`; la identidad externa es única por proveedor y sujeto. |
| Usuario — Sesiones de renovación | 1:N | Cada refresh token pertenece a una cuenta y una familia de sesión. |
| Usuario — Perfil profesional | 1:0..1 | `providers.user_id` es UNIQUE. |
| Profesional — Servicios | 1:N | `services.provider_id`; al eliminar el perfil, la referencia se conserva como nula. |
| Categoría — Servicios | 1:N | `services.category_id`. |
| Usuario — Favoritos | 1:N | `favorites.user_id`. |
| Servicio — Favoritos | 1:N | `favorites.service_id`; la combinación usuario-servicio es única. |
| Usuario — Solicitudes de cotización | 1:N | `quote_requests.customer_user_id`; cada cuenta consulta exclusivamente sus solicitudes. |
| Solicitud — Ítems de cotización | 1:N | `quote_request_items.quote_request_id`; borrar una solicitud elimina sus ítems. |
| Servicio — Ítems de cotización | 1:N | `quote_request_items.service_id`; si el servicio se elimina, el snapshot histórico permanece. |
| Usuario — Auditoría | 1:N | `audit_events.actor_user_id`; el actor puede quedar nulo al retirar una cuenta. |

## Reglas de integridad y autorización

1. El correo se normaliza a minúsculas antes de insertarlo y es único.
2. Una cuenta no puede asignarse perfiles adicionales desde el registro público.
3. La API vuelve a consultar el estado y los perfiles de la cuenta en PostgreSQL en cada solicitud protegida.
4. Los profesionales solo pueden administrar sus propias publicaciones.
5. Solo un administrador distinto del titular puede aprobar, rechazar o suspender un perfil profesional.
6. Los servicios publicados deben tener categoría activa y el perfil profesional debe estar aprobado.
7. Se archivan servicios en lugar de borrarlos físicamente cuando se necesita conservar trazabilidad.
8. Se registran el registro, los accesos, la solicitud de perfil profesional, su revisión y las operaciones de publicación.
9. El refresh token solo se almacena como hash; la rotación y revocación se vinculan por `family_id`.
10. No se guardan números completos de tarjetas, códigos de seguridad ni claves bancarias.

## Índices implementados

- `refresh_sessions(user_id, expires_at)`.
- `refresh_sessions(family_id)`.
- `services(status, category_id, created_at DESC)`.
- `services(provider_id, status)`.
- `favorites(service_id)`.
- `audit_events(created_at DESC)`.
- `quote_requests(customer_user_id, created_at DESC)`.
- `quote_requests(status, created_at DESC)`.
- `quote_request_items(quote_request_id, created_at)`.
- `quote_request_items(service_id)`.
- `providers(status, created_at)` (migración 002).

Las claves únicas también generan índices en PostgreSQL.

## Entidades planificadas

Las siguientes entidades pertenecen al modelo objetivo, pero aún no deben considerarse persistentes ni operativas:

- Verificaciones y alcances profesionales por país o jurisdicción.
- Paquetes y entregables de servicios.
- Contratación transaccional del servicio, aceptación de una cotización, pedidos, etapas y entregables.
- Intentos de pago y referencias externas de proveedores de pago.
- Reseñas vinculadas exclusivamente a pedidos completados.
- Espacios, temas, respuestas y denuncias de la comunidad.
- Solicitudes privadas de atención y mensajes internos.

Se agregarán con migraciones nuevas, control de propiedad y pruebas de acceso entre cuentas. Los pagos permanecerán simulados hasta que exista una integración externa real.

## Lectura del diagrama

El archivo `../diagramas/modelo-relacional.svg` resume las entidades principales. La fuente editable se conserva en `../diagramas/modelo-relacional.dot`. Para conocer qué existe hoy y qué queda pendiente, este diccionario es la referencia normativa.


## THAIGAX Shop — modelo implementado (migraciones 004–007)

| Tabla | Responsabilidad |
|---|---|
| `marketplace_sellers` | Identidad legal, RUT, domicilio, contactos, representante, referencias tributarias, estado y revisión. La migración 007 agrega bandera de verificación, UUID del administrador y fecha. |
| `marketplace_seller_acceptances` | Snapshot, versión, hash SHA-256 y fecha de aceptación del contrato. |
| `marketplace_products` | Oferta, origen, condición, precio CLP, impuestos incluidos, stock, despacho, plazo, garantía, devoluciones, retracto, reglas aceptadas y moderación. |
| `marketplace_payment_connections` | OAuth individual Mercado Pago por vendedor; tokens cifrados AES-256-GCM. |
| `marketplace_oauth_states` | Estado OAuth aleatorio guardado como hash, de un solo uso y breve duración. |
| `marketplace_orders` | Snapshot de producto/vendedor, comprador, importe, despacho, comisión, IVA de comisión, estado, aceptación y datos de despacho. |
| `marketplace_payment_events` | Webhooks con clave idempotente, orden y resultado procesado. |

Cada orden guarda un snapshot para que ediciones posteriores del producto no alteren la compra histórica. Los datos de destinatario/despacho solo se muestran a comprador, vendedor participante y administrador. La base de comisión es 0,5% del precio del producto; el despacho se separa y se excluye de la base actual. El IVA se calcula sobre la comisión.

El checkout está técnicamente preparado para Mercado Pago Split 1:1, pero sigue deshabilitado hasta configuración externa y revisión legal/tributaria. No existe conexión automática SII, DTE ni reembolsos automáticos.


## THAIGAX Shop — modelo implementado (migraciones 004–007)

| Tabla | Responsabilidad |
|---|---|
| `marketplace_sellers` | Identidad legal, RUT, domicilio, contacto, representante, referencias tributarias, estado, ID del verificador tributario y timestamp. |
| `marketplace_seller_acceptances` | Snapshot, versión, hash SHA-256 y fecha de aceptación del contrato del vendedor. |
| `marketplace_products` | Oferta, origen, condición, precio CLP con impuestos incluidos, stock, despacho, entrega, garantía, devoluciones, retracto, términos y moderación. |
| `marketplace_payment_connections` | Conexión OAuth individual de Mercado Pago; tokens cifrados AES-256-GCM. |
| `marketplace_oauth_states` | Estado OAuth aleatorio guardado como hash, breve caducidad y un solo uso. |
| `marketplace_orders` | Snapshot de producto/vendedor, comprador, importes, despacho, comisión, IVA de comisión, estado, aceptación y datos de entrega. |
| `marketplace_payment_events` | Webhooks únicos por proveedor/evento para idempotencia. |

Cada orden conserva un snapshot de la oferta. Su detalle con datos de entrega solo se expone al comprador, vendedor participante y administradores autorizados. La comisión es 0,5% del precio del producto; el IVA se calcula sobre esa comisión y el despacho queda fuera de la base actual.

La aprobación de vendedor exige una confirmación explícita de que se verificaron los antecedentes originales, registrando UUID del verificador y fecha. La verificación tributaria es manual; no existe conexión automática SII. El checkout está preparado para Mercado Pago Split pero permanece deshabilitado.

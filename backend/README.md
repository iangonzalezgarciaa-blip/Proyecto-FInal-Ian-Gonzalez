# THAIGAX API — Hito 3

API REST con Node.js, Express y PostgreSQL conectado directamente mediante \`pg\`.

## Requisitos e instalación

- Node.js 26 LTS o superior.
- PostgreSQL 16 o superior.
- npm.

Desde esta carpeta, copia \`.env.example\` a \`.env\`, genera un secreto aleatorio de al menos 64 caracteres para \`JWT_ACCESS_SECRET\` y configura \`DATABASE_URL\` y \`CORS_ORIGINS\`. Nunca subas \`.env\` al repositorio.

\`\`\`bash
npm install
npm run db:migrate
npm run dev
\`\`\`

API local: \`http://localhost:4000/api/v1\`.

## Rutas disponibles

| Método | Ruta | Acceso |
|---|---|---|
| GET | \`/health\` | Público; comprueba PostgreSQL. |
| POST | \`/auth/register\` | Público; registra cuenta cliente. |
| POST | \`/auth/login\` | Público; inicia sesión. |
| POST | \`/auth/google\` | Público; verifica un ID token cuando OAuth esté configurado. |
| POST | \`/auth/refresh\` | Cookie de renovación + CSRF. |
| POST | \`/auth/logout\` | Cuenta autenticada + CSRF. |
| GET | \`/auth/me\` | Bearer JWT. |
| POST | \`/auth/provider-profile\` | Cuenta autenticada; solicita perfil profesional pendiente. |
| GET | \`/services\`, \`/services/:slug\` | Catálogo público. |
| POST/PATCH/DELETE | \`/services\` | Perfil profesional aprobado; solo modifica su propia publicación. |
| GET/POST/DELETE | \`/favorites\` | Cuenta autenticada; únicamente sus propios favoritos. |

## Seguridad implementada

- Argon2id: memoria 19 MiB, dos iteraciones y paralelismo uno.
- Contraseñas de 12 a 128 caracteres; nunca se guardan en texto plano.
- JWT HS256 de 10 minutos, con secreto externo de 256 bits como mínimo, emisor, audiencia y algoritmo verificados.
- Refresh token opaco aleatorio: solo se almacena su SHA-256, se rota al renovar y se revoca la familia al detectar reutilización.
- Cookie HttpOnly para renovación y token CSRF en cookie separado + cabecera.
- CORS con orígenes explícitos, sin comodín.
- Helmet, CSP restrictiva, JSON limitado a 32 KiB, validación Zod estricta, consultas parametrizadas.
- Límites de solicitudes globales y específicos para registro/acceso.
- Comprobación de cuenta activa, perfil y propiedad en el servidor.
- Auditoría de operaciones sensibles, errores genéricos y registros sin cookies ni Authorization.

## Google

El servidor valida el ID token con la biblioteca oficial de Google y exige audiencia correcta y correo verificado. Para activarlo, registra el origen web en Google Cloud y configura el mismo ID en \`GOOGLE_CLIENT_ID\` del servidor y \`VITE_GOOGLE_CLIENT_ID\` del frontend. No se vinculan automáticamente cuentas existentes por coincidencia de correo: primero debe autenticarse la cuenta local.

## Pruebas

\`\`\`bash
npm run lint
npm run db:migrate
npm test
\`\`\`

La suite Supertest borra usuarios de la base configurada. Usa una base exclusiva de pruebas; nunca la conectes a datos reales.

## Producción

Configura HTTPS, PostgreSQL con TLS, backups restaurables, rotación de secretos y monitorización. \`COOKIE_SAME_SITE=none\` solo debe activarse cuando frontend y API requieran cookies entre sitios y ambos utilicen HTTPS. El limitador incluido usa memoria local y sirve para una sola instancia; antes de escalar horizontalmente deberá cambiarse por un almacén compartido.

## Primer administrador y revisión profesional

Después de migrar la base de datos, crea la primera cuenta administradora mediante un comando de bootstrap de un solo uso. Define temporalmente \`BOOTSTRAP_ADMIN_NAME\`, \`BOOTSTRAP_ADMIN_EMAIL\` y \`BOOTSTRAP_ADMIN_PASSWORD\` (mínimo 20 caracteres) en el entorno del servidor y ejecuta:

\`\`\`bash
npm run admin:bootstrap
\`\`\`

El comando se niega a elevar una cuenta existente y se bloquea si ya hay un administrador. Retira las tres variables después de usarlo. No existe una contraseña predeterminada ni una ruta pública para crear administradores.

El administrador puede consultar perfiles profesionales pendientes en \`GET /api/v1/admin/providers/pending\` y resolverlos con \`PATCH /api/v1/admin/providers/:id/review\`. La decisión queda auditada. Un administrador no puede revisar su propio perfil.

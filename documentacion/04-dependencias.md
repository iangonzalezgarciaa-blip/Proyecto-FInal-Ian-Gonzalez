# 04 — Dependencias y herramientas

La selección evita tecnologías duplicadas y respeta el requisito académico de utilizar directamente `pg` para comunicarse con PostgreSQL.

## Interfaz — Hito 2

| Paquete | Versión declarada | Uso |
|---|---:|---|
| `react`, `react-dom` | Según `frontend/package.json` | Interfaz. |
| `react-router-dom` | Según `frontend/package.json` | Navegación. |
| `bootstrap` | Según `frontend/package.json` | Grilla y utilidades visuales. |
| `lucide-react` | Según `frontend/package.json` | Iconos. |
| `react-hook-form`, `zod`, `@hookform/resolvers` | Según `frontend/package.json` | Formularios y validación. |
| `i18next`, `react-i18next` | Según `frontend/package.json` | Internacionalización. |
| `vite`, `@vitejs/plugin-react`, `eslint`, `@eslint/js` | Según `frontend/package.json` | Herramientas de desarrollo y revisión. |

## Servidor — Hito 3

| Paquete | Función |
|---|---|
| `express` | Servidor HTTP y API REST. |
| `pg` | Conexión directa y consultas parametrizadas PostgreSQL; requisito del hito. |
| `argon2` | Hash de contraseñas mediante Argon2id. |
| `jsonwebtoken` | Emisión y verificación JWT. |
| `google-auth-library` | Validación de ID tokens de Google. |
| `cors` | Lista explícita de orígenes permitidos. |
| `helmet` | Cabeceras y política de seguridad HTTP. |
| `express-rate-limit` | Límites de solicitudes. |
| `zod` | Validación de configuración, parámetros y cuerpos. |
| `cookie-parser` | Lectura de cookies de renovación. |
| `pino` | Registros estructurados. |
| `dotenv` | Variables locales en desarrollo. |
| `supertest` | Pruebas de integración HTTP exigidas por la pauta. |
| `eslint`, `@eslint/js` | Revisión estática. |

Las versiones declaradas están en `frontend/package.json` y `backend/package.json`. Node.js del servidor se fija en la versión LTS seleccionada en el manifiesto del backend. El archivo de bloqueo del servidor debe generarse y versionarse antes de considerar reproducible la instalación.

## Instalación del backend

Desde la raíz:

```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

Antes de iniciar el servidor configura `DATABASE_URL`, `JWT_ACCESS_SECRET` (secreto aleatorio de al menos 64 caracteres), `CORS_ORIGINS` y el resto de valores. No subas `.env` ni credenciales a GitHub.

## Herramientas de trabajo

- Visual Studio Code, Git y GitHub.
- PostgreSQL.
- Thunder Client para comprobar rutas manualmente.
- DevTools del navegador para revisar responsive y accesibilidad.
- GitHub Actions para auditoría, ESLint, migraciones y pruebas automatizadas.

## Decisiones que evito

No usaré Prisma ni Sequelize como intermediarios de la conexión a PostgreSQL. No incorporaré cobros reales durante el proyecto académico ni almacenaré números de tarjetas o códigos de seguridad.

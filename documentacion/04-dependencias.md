# 04 — Dependencias y herramientas

Esta selección evita instalar tecnologías duplicadas y respeta el requisito del tercer hito de utilizar `pg` para comunicarse con PostgreSQL. Mantengo los nombres oficiales de los paquetes para que los comandos de instalación funcionen.

## Interfaz — Hito 2

| Paquete | Versión declarada | Uso |
|---|---:|---|
| `react` | `^19.3.1` | Componentes de interfaz. |
| `react-dom` | `^19.3.1` | Renderizado en el navegador. |
| `react-router-dom` | `^7.18.3` | Navegación por rutas. |
| `bootstrap` | `^5.3.9` | Sistema de grilla y utilidades visuales. |
| `lucide-react` | `^1.89.0` | Iconos de la interfaz. |
| `react-hook-form` | `^7.93.0` | Gestión de formularios. |
| `zod` | `^4.6.7` | Validación mediante esquemas. |
| `@hookform/resolvers` | `^7.0.12` | Integración de Zod con React Hook Form. |
| `i18next` | `^27.2.11` | Gestión de traducciones. |
| `react-i18next` | `^18.0.3` | Integración de i18next con React. |
| `vite` | `^8.4.1` | Servidor de desarrollo y empaquetado. |
| `@vitejs/plugin-react` | `^6.3.1` | Integración de React con Vite. |
| `eslint` | `^10.16.0` | Revisión estática del código. |
| `@eslint/js` | `^10.0.1` | Reglas base para ESLint. |

El proyecto requiere Node.js 22.13.0 o superior. Las versiones se declaran en `frontend/package.json` y las versiones resueltas se registran en `frontend/package-lock.json`. En Node.js 22.13.0 con npm 10.9.2 utilizo `npm ci --legacy-peer-deps` por un peer opcional de AJV de `@hookform/resolvers` que comparte el árbol con ESLint. Esta resolución está verificada en CI; cuando cambie dependencias utilizaré `npm install` y versionaré ambos archivos.

Utilizo React Router para las rutas públicas y privadas. Context API administra los estados globales. Los Hooks se utilizan dentro de componentes y hooks propios; los componentes se reutilizan mediante propiedades y renderizado dinámico.

### Creación inicial y ejecución

El comando de creación reproducible con la plantilla oficial de React de Vite es:

```bash
npx create-vite@latest thaigax-interfaz --template react
```

En este repositorio mantengo la aplicación resultante dentro de `frontend/`. Para instalar las dependencias y ejecutar la aplicación existente, desde la raíz del repositorio:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Para revisar el código y crear la compilación de producción:

```bash
npm run lint
npm run build
npm run preview
```

## Servidor — Hito 3

| Paquete | Uso |
|---|---|
| `express` | Servidor HTTP y API REST. |
| `pg` | Conexión y consultas directas a PostgreSQL; requisito del hito. |
| `jsonwebtoken` | Emisión y validación de JWT. |
| `argon2` | Protección de contraseñas mediante Argon2id. |
| `cors` | Lista de orígenes permitidos. |
| `helmet` | Cabeceras HTTP de seguridad. |
| `express-rate-limit` | Límites de solicitudes, especialmente en accesos y operaciones sensibles. |
| `zod` | Validación de parámetros, cuerpos y configuración. |
| `cookie-parser` | Lectura de cookies de renovación protegidas. |
| `pino` y `pino-http` | Registros estructurados sin secretos. |
| `dotenv` | Variables locales; los secretos de producción se guardan en la configuración protegida del alojamiento. |
| `supertest` | Pruebas de integración HTTP exigidas en el tercer hito. |
| `nodemon` | Reinicio del servidor durante el desarrollo. |
| `eslint` | Revisión estática. |

Utilizaré módulos ES de Node.js y el ejecutor de pruebas integrado `node:test` junto con Supertest. Comprobaré al menos cuatro rutas con distintos resultados. No utilizaré Prisma ni Sequelize como intermediarios: las consultas PostgreSQL se realizarán directamente con `pg` y parámetros.

### Instalación prevista

```bash
mkdir thaigax-servidor
cd thaigax-servidor
npm init -y
npm install express pg jsonwebtoken argon2 cors helmet express-rate-limit zod cookie-parser pino pino-http dotenv
npm install -D supertest nodemon eslint
```

## Herramientas de trabajo

- Visual Studio Code para editar.
- Git y GitHub para conservar versiones.
- PostgreSQL como base de datos.
- Thunder Client para probar rutas, como recomienda la pauta.
- Herramientas de desarrollo del navegador para revisar adaptación y accesibilidad.
- Draw.io o Graphviz para editar y visualizar diagramas.
- Netlify y Render como alternativas para evaluar el despliegue del cuarto hito, según disponibilidad, precios y límites vigentes.

## Decisiones que evito

- No instalaré PostgreSQL, MySQL y MongoDB simultáneamente.
- No instalaré Prisma y Sequelize a la vez.
- No integraré cobros reales durante la etapa académica.
- No almacenaré números completos de tarjetas ni códigos de seguridad.
- No presentaré una sesión simulada de frontend como un mecanismo de autenticación seguro.

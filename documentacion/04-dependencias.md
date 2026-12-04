# 04 — Dependencias y herramientas previstas

Esta selección evita instalar tecnologías duplicadas y respeta el requisito del tercer hito de utilizar `pg` para comunicarse con PostgreSQL. Los nombres de los paquetes se mantienen tal como aparecen en sus registros oficiales para que los comandos de instalación funcionen.

## Interfaz — Hito 2

| Paquete | Uso |
|---|---|
| `react` | Componentes de interfaz. |
| `react-dom` | Renderizado en el navegador. |
| `react-router-dom` | Navegación por rutas. |
| `bootstrap` | Sistema de grilla, utilidades y estilos. |
| `lucide-react` | Iconos de la interfaz. |
| `react-hook-form` | Gestión de formularios. |
| `zod` | Validación mediante esquemas. |
| `@hookform/resolvers` | Integración de Zod con React Hook Form. |
| `i18next` y `react-i18next` | Preparación para español y portugués. |
| `vite` | Servidor y empaquetador del proyecto. |
| `@vitejs/plugin-react` | Integración de React con Vite. |
| `eslint` | Revisión estática del código. |

Utilizaré React Router para las rutas públicas y privadas. Context API administrará la sesión, el carrito y los estados globales. Los hooks se utilizarán dentro de componentes y hooks propios; los componentes se reutilizarán mediante propiedades y renderizado dinámico.

### Instalación prevista

```bash
npm create vite@latest thaigax-interfaz -- --template react
cd thaigax-interfaz
npm install
npm install react-router-dom bootstrap lucide-react react-hook-form zod @hookform/resolvers i18next react-i18next
npm install -D eslint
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

# THAIGAX

**Marketplace corporativo de servicios profesionales, creativos y digitales.**

THAIGAX conecta personas y empresas con profesionales mediante una experiencia clara, cercana y confiable. El proyecto está orientado al mercado de Chile y Latinoamérica y utiliza una identidad visual ejecutiva: azul marino, amarillo pastel y superficies claras.

[![Validación continua](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/workflows/validar-backend.yml/badge.svg?branch=main)](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/workflows/validar-backend.yml)

## Estado del proyecto

- **Hito 1 — planificación y diseño:** documentación de alcance, interfaz, navegación, modelo de datos, API y seguridad.
- **Hito 2 — frontend:** aplicación React/Vite adaptable, navegación, páginas corporativas, Context API y formularios.
- **Hito 3 — backend:** API REST con Express y PostgreSQL, autenticación JWT, autorización por perfiles, controles de seguridad y pruebas de integración.
- **Hito 4 — integración y despliegue:** cliente, API y PostgreSQL conectados en producción; una cotización real enviada desde la interfaz fue persistida y consultada desde la cuenta.
- **Rama activa:** `main`. El repositorio mantiene una única rama de trabajo.
- **Validación automática:** instalación reproducible, auditoría de dependencias, lint, migraciones PostgreSQL, 35 pruebas de API y compilación frontend mediante GitHub Actions.

## Despliegue de producción

- **Aplicación cliente:** [https://thaigax-hito3-preview.vercel.app](https://thaigax-hito3-preview.vercel.app)
- **API:** [https://thaigax-api.vercel.app](https://thaigax-api.vercel.app)
- **Health de la API:** [https://thaigax-api.vercel.app/api/v1/health](https://thaigax-api.vercel.app/api/v1/health)
- **Base de datos:** Neon PostgreSQL 16, región AWS São Paulo; 8 migraciones aplicadas y 20 tablas públicas.
- El frontend reescribe `/api/v1/*` hacia la API HTTPS. Las cookies, el origen permitido y CSRF se validan en el mismo flujo de producción.
- Los dos proyectos Vercel se despliegan desde `main` y su destino configurado es `production`. El nombre histórico del proyecto de frontend incluye “preview”, pero su deployment target actual es `production`.



## Funcionalidades implementadas

### Experiencia pública
- Página de inicio corporativa y catálogo de servicios.
- Navegación adaptable a escritorio y dispositivos móviles.
- Fichas de servicios y categorías.
- Contenido de presentación y páginas de información.

### Cuentas y profesionales
- Registro e inicio de sesión mediante API.
- Sesiones con JWT de acceso breve y refresh token revocable.
- Solicitud de perfil profesional con estado de revisión.
- Publicación de servicios reservada a perfiles profesionales aprobados.
- Panel administrativo para aprobar, rechazar o suspender solicitudes.
- Favoritos persistidos en PostgreSQL para cuentas autenticadas.

### API y persistencia
- Node.js y Express.
- PostgreSQL mediante el paquete oficial `pg`, sin ORM.
- Migraciones SQL versionadas.
- Consultas parametrizadas y respuestas JSON con códigos HTTP.
- Auditoría de acciones administrativas y operaciones sensibles.

## Evidencia de la rúbrica del Hito 3

La implementación cubre los niveles máximos descritos en los seis criterios de la pauta:

| Criterio | Evidencia técnica | Puntaje máximo |
|---|---|---:|
| Proyecto npm e instalación de dependencias | Proyectos npm independientes en `backend/` y `frontend/`, con manifiestos y lockfiles. | 1/1 |
| PostgreSQL con `pg` | Pool de conexiones, consultas SQL parametrizadas, lectura de `rows` y respuestas al cliente. | 3/3 |
| Autenticación y autorización JWT | El servidor firma, devuelve y verifica JWT; comprueba sesión activa, perfiles y permisos. | 2/2 |
| CORS | Middleware `cors` con lista explícita de orígenes permitidos y credenciales. | 1/1 |
| Middlewares de credenciales y cabeceras | Autenticación Bearer, autorización por perfil y protección CSRF para operaciones con cookies. | 2/2 |
| Pruebas de API REST | 35 pruebas de integración con Supertest sobre PostgreSQL, verificando rutas y distintos códigos HTTP. | 1/1 |
| **Total de la pauta** | **Cobertura técnica dirigida al nivel máximo de cada criterio.** | **10/10** |

La tabla describe la evidencia implementada; la calificación final corresponde a la evaluación académica. El resultado de CI debe revisarse en el enlace de GitHub Actions, no inferirse solo desde este README.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Interfaz | React 19, Vite, React Router, Context API, React Hook Form, Zod, Bootstrap y Lucide |
| Servidor | Node.js 26+, Express 5, JWT, Argon2id, Zod y Supertest |
| Base de datos | PostgreSQL 16+ y `pg` |
| Calidad | ESLint, npm audit, GitHub Actions y pruebas de integración |
| Despliegue | Vercel (cliente y API en producción) y Neon PostgreSQL 16 |

## Requisitos

- Node.js 26 o superior para el backend.
- Node.js 22.13 o superior para el frontend.
- npm.
- PostgreSQL 16 o superior.

## Ejecución local

### 1. Configurar PostgreSQL

Crea una base de datos exclusiva para el proyecto, por ejemplo `thaigax`. Asegúrate de que el usuario tenga permisos para crear tablas e índices.

### 2. Instalar y configurar el backend

Desde la raíz del repositorio:

```bash
cd backend
npm ci
```

Copia `.env.example` a `.env` y configura al menos:
- `DATABASE_URL`: conexión PostgreSQL.
- `JWT_ACCESS_SECRET`: valor aleatorio de al menos 64 caracteres.
- `CORS_ORIGINS`: origen exacto del frontend (por defecto local, `http://localhost:5173`).

Después ejecuta:

```bash
npm run db:migrate
npm run dev
```

La API queda disponible en `http://localhost:4000/api/v1`. La ruta `GET /api/v1/health` comprueba también la conexión con PostgreSQL.

### 3. Instalar y ejecutar el frontend

En otra terminal, desde la raíz:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Vite inicia el frontend en `http://localhost:5173` y reenvía las solicitudes de API al backend local. Para cambiar el destino del proxy usa `VITE_API_PROXY_TARGET`.

### 4. Comprobar calidad y pruebas

En `backend/`:

```bash
npm run lint
npm test
```

En `frontend/`:

```bash
npm run lint
npm run build
```

La suite del backend utiliza una base de pruebas configurada mediante `DATABASE_URL` y elimina usuarios antes de cada caso. **Nunca conectes las pruebas a una base de datos con información real.**

## Primer administrador

La primera cuenta administrativa se crea desde un comando de bootstrap de un solo uso. Configura temporalmente `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL` y `BOOTSTRAP_ADMIN_PASSWORD` (mínimo 20 caracteres) en el entorno del backend y ejecuta:

```bash
cd backend
npm run admin:bootstrap
```

El comando no eleva cuentas existentes y se bloquea cuando ya hay un administrador. Elimina las variables temporales después de usarlo. No hay contraseñas predeterminadas ni registro público de administradores.

## Seguridad

- Contraseñas protegidas con Argon2id.
- JWT de corta duración y refresh tokens opacos, rotativos y almacenados como hash.
- Sesiones revocables y comprobadas por el servidor.
- Cookies HttpOnly, protección CSRF y validación exacta de Origin.
- CORS sin comodines, Helmet y Content Security Policy.
- Validación estricta de entradas, límite de tamaño JSON y rate limiting.
- Consultas PostgreSQL parametrizadas y autorización de propiedad.
- Auditoría de acciones sensibles y registros que omiten credenciales.

La implementación no equivale a una certificación ni a una auditoría externa. Antes de producción se deben configurar HTTPS, secretos reales, PostgreSQL con TLS, backups restaurables, monitorización y un limitador compartido si se ejecutan varias instancias.

## Funciones todavía no habilitadas

La creación y consulta de solicitudes de cotización ya está habilitada y persiste en PostgreSQL para la cuenta autenticada. El carrito funciona como borrador local hasta que el usuario envía la solicitud; después, la solicitud queda asociada a su cuenta y aparece en «Mis pedidos y cotizaciones».

Siguen pendientes los pagos reales, contratación transaccional, mensajería, recuperación de contraseña, verificación de correo y MFA. Google OAuth requiere configurar un cliente propio en Google Cloud. THAIGAX Shop permanece separado: sus rutas de marketplace existen, pero el checkout y Mercado Pago continúan deshabilitados hasta completar las revisiones legales, tributarias y técnicas. No se deben publicar datos demostrativos como ofertas reales ni almacenar datos de tarjetas.



## Documentación

- [Alcance y requisitos](documentacion/01-alcance-y-requisitos.md)
- [Diseño de interfaz](documentacion/02-diseno-de-interfaz.md)
- [Navegación](documentacion/03-navegacion.md)
- [Dependencias](documentacion/04-dependencias.md)
- [Modelo de datos](documentacion/05-modelo-de-datos.md)
- [Contrato API REST](documentacion/06-contrato-api.md)
- [Seguridad y privacidad](documentacion/07-seguridad-y-privacidad.md)
- [Continuidad de hitos](documentacion/08-continuidad-de-hitos.md)
- [Acuerdo preliminar para vendedores](documentacion/09-acuerdo-vendedores-thaigax-shop.md)
- [Condiciones preliminares para compradores](documentacion/10-condiciones-compradores-thaigax-shop.md)
- [Revisión legal y tributaria del marketplace](documentacion/11-cumplimiento-legal-marketplace-chile.md)
- [Matriz de cierre técnico y habilitación legal](documentacion/12-matriz-cierre-produccion-y-legal.md)
- [Rúbrica oficial del Hito 4](documentacion/rubrica-oficial-hito-4.md)
- [Checklist del Hito 4](documentacion/lista-comprobacion-hito-4.md)
- [Contrato OpenAPI 3.1](documentacion/contrato-api.yaml)
- [README del backend](backend/README.md)
- [README del frontend](frontend/README.md)

## Hito 4 — integración y despliegue

El Hito 4 está implementado y verificado en producción:

| Criterio de las instrucciones | Evidencia |
|---|---|
| Deploy de la aplicación cliente | Frontend público HTTPS en Vercel; deployment `READY`, target `production`. |
| Deploy de la aplicación backend | API pública HTTPS en Vercel; deployment `READY`, target `production`; health check conectado a PostgreSQL. |
| Deploy de la base de datos | Neon PostgreSQL 16 en línea, 8 migraciones aplicadas y 20 tablas públicas. |
| Integración cliente-backend | Proxy productivo `/api/v1`, autenticación, CSRF y rutas protegidas; una cotización real llegó desde la interfaz y quedó persistida. |

### Prueba real de persistencia

El 27 de diciembre de 2026 se envió una solicitud personalizada desde el carrito de THAIGAX. La pantalla «Mis pedidos y cotizaciones» mostró la solicitud y su estado «Recibida». La consulta independiente a Neon confirmó el registro `D968B22D`, el mensaje «quiero una web», estado interno `submitted`, cero ítems de servicio (solicitud libre) y un evento de auditoría `quote.submitted`. No se creó una fila ficticia para la demostración.

### Pruebas automatizadas y despliegue

El workflow de backend ejecuta instalación limpia, auditoría, lint, migraciones sobre PostgreSQL, pruebas de integración, build del frontend, validación de YAML y construcción Docker. El smoke test de producción comprueba la API directa, el proxy del frontend, cookies/CSRF, cierre de sesión, protección de la ruta de cotizaciones y catálogo público. Los estados y enlaces están en [GitHub Actions](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions).

### Entrega

- [Abrir aplicación cliente](https://thaigax-hito3-preview.vercel.app)
- [Abrir API y health check](https://thaigax-api.vercel.app/api/v1/health)
- [Consultar checklist y evidencia del Hito 4](documentacion/lista-comprobacion-hito-4.md)
- [Consultar transcripción de la rúbrica](documentacion/rubrica-oficial-hito-4.md)

**Nota sobre el puntaje:** las instrucciones suman 10 puntos (2 + 2 + 2 + 4), pero la tabla de evaluación muestra un máximo de 3 puntos para integración y, por tanto, suma 9. Se implementó el nivel máximo que la tabla describe en todos sus criterios. La institución debe aclarar el punto de diferencia; no sería honesto prometer una nota numérica que la propia pauta no distribuye de manera consistente.

## Repositorio y validaciones

- [Repositorio THAIGAX — rama main](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/tree/main)
- [Commits de main](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/commits/main)
- [Workflow de backend](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/workflows/validar-backend.yml)
- [Workflow de frontend](https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/workflows/validar-frontend.yml)



## THAIGAX Shop — marketplace de productos

La tienda es un canal separado del catálogo de servicios. Ofrece un portal público de compra y una ruta protegida de vendedor con alta comercial y publicación en dos pasos.

- Borradores de condiciones de vendedor, comprador y publicación versionados; los registros técnicos de aceptación y snapshots pertenecen a la prueba y no convierten esos textos en contratos definitivos.
- Moderación administrativa de vendedores y publicaciones.
- Para aprobar a un vendedor, el administrador debe confirmar que verificó los antecedentes originales en la fuente SII; se guarda quién y cuándo hizo la revisión.
- Ficha pública con identidad legal del vendedor, RUT, domicilio, contacto, estado, stock, precio con impuestos aplicables incluidos, despacho, plazo, garantía y devoluciones.
- Pantalla de revisión de condiciones preliminares y copia descargable; el retorno del proveedor no se considera prueba de pago.
- Órdenes con snapshot del producto, datos de destinatario/entrega, comisión e IVA.
- Comisión: **0,5% del precio del producto por venta efectiva**, más IVA aplicable sobre la comisión; despacho separado y excluido de la base de comisión actual.
- Integración técnica prevista: Mercado Pago Split 1:1 mediante OAuth, tokens cifrados y webhook HMAC. PayPal no está conectado.

**Límite actual:** la API y PostgreSQL de THAIGAX sí están desplegados en producción. El módulo Shop usa esa infraestructura, pero las credenciales de Mercado Pago no están configuradas y el checkout permanece deshabilitado. La revisión tributaria es manual; no existe conexión automática al SII, emisión de DTE ni reembolso automático.

Documentación: [Borrador de vendedores](documentacion/09-acuerdo-vendedores-thaigax-shop.md), [Borrador de compradores](documentacion/10-condiciones-compradores-thaigax-shop.md), [Checklist legal/tributario](documentacion/11-cumplimiento-legal-marketplace-chile.md), [matriz de habilitación](documentacion/12-matriz-cierre-produccion-y-legal.md).

## Antes de activar ventas reales

Hace falta cerrar todos los hitos, desplegar y probar la API con PostgreSQL, completar pruebas de extremo a extremo, obtener revisión jurídica y tributaria chilena, analizar el rol del operador bajo el DL 825 art. 3 bis, definir los documentos tributarios para venta y comisión, establecer un proceso verificable ante el SII, obtener aprobación de Mercado Pago Marketplace y probar conciliación, devoluciones y contracargos. Las flags de checkout y revisión legal permanecen apagadas por defecto. La matriz de cierre documenta la secuencia y las evidencias necesarias.

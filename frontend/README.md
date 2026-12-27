# Interfaz de THAIGAX

Aplicación corporativa de THAIGAX desarrollada con React y Vite para conectar clientes con profesionales de servicios creativos y digitales.

## Requisitos

- Node.js 22.13 o superior.
- npm.

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Vite inicia la interfaz en `http://localhost:5173` y reenvía las solicitudes `/api` a `http://localhost:4000`. Cambia el destino con `VITE_API_PROXY_TARGET`. En un despliegue independiente, configura `VITE_API_URL` con el origen de la API y el prefijo `/api/v1`.

## Comprobaciones

```bash
npm run lint
npm run build
npm run preview
```

## Estructura

- `src/componentes`: marco, tarjetas y protección de rutas.
- `src/contexto`: Context API, autenticación y comunicación con la API.
- `src/datos`: categorías y datos de demostración usados cuando corresponde.
- `src/hooks`: hooks reutilizables.
- `src/paginas`: páginas públicas, cuenta, administración y ayuda.
- `src/idiomas.js`: configuración inicial de i18next.
- `src/estilos.css`: identidad visual y estilos responsive.
- `public/identidad`: logotipo.

## Autenticación y CSRF

Registro e inicio de sesión utilizan `POST /api/v1/auth/register` y `POST /api/v1/auth/login`. El token de acceso se mantiene en memoria; el refresh token se gestiona mediante una cookie HttpOnly y no se guarda en localStorage.

Al iniciar, la aplicación llama a `GET /api/v1/auth/csrf`. Mantiene el token CSRF en memoria y lo envía en `X-CSRF-Token` junto con las cookies en las operaciones que corresponden. Esto permite separar el origen del frontend y el backend sin intentar leer desde JavaScript una cookie del dominio de la API.

Google Identity Services requiere `VITE_GOOGLE_CLIENT_ID` en el frontend y el mismo cliente configurado como `GOOGLE_CLIENT_ID` en el backend. Sin esa configuración no se simula un acceso exitoso.

## Integración actual

- La interfaz consulta el catálogo público mediante `GET /api/v1/services`. Si la API no está disponible, el contenido alternativo se identifica como demostración; no se presenta como una publicación real.
- Registro, acceso, renovación, cierre de sesión y consulta de identidad se conectan a la API.
- Los perfiles profesionales se solicitan y consultan en el backend.
- La creación y administración de servicios requieren una cuenta profesional aprobada.
- Los favoritos se guardan en PostgreSQL para cuentas autenticadas; la demostración anónima puede conservar estado local.
- El carrito se conserva localmente como borrador hasta que se envía. Al enviar, `POST /api/v1/quotes` guarda la solicitud y sus servicios asociados en PostgreSQL.
- La pantalla «Mis pedidos y cotizaciones» consulta `GET /api/v1/quotes` y muestra solo las solicitudes de la cuenta autenticada.
- `GET /api/v1/quotes/:id` limita el detalle al propietario; `POST /api/v1/quotes` requiere autenticación y CSRF. Una solicitud personalizada sin servicios requiere un mensaje de al menos 10 caracteres.

## Producción

La aplicación cliente está publicada en [https://thaigax-hito3-preview.vercel.app](https://thaigax-hito3-preview.vercel.app). El archivo `vercel.json` reescribe `/api/v1/*` hacia `https://thaigax-api.vercel.app/api/v1/*`, manteniendo una integración de mismo origen para la interfaz. Aunque el nombre histórico del proyecto conserva la palabra «preview», el deployment actual de Vercel tiene destino `production`.

## Alcance pendiente

La cotización desde la interfaz y el historial persistido ya están habilitados. No se realiza ningún cobro al enviar una solicitud. Siguen pendientes pagos reales, contratación transaccional, mensajería, recuperación de contraseña, verificación de correo y MFA.

No introduzcas credenciales ni secretos en el código. Usa variables de entorno protegidas en el alojamiento.



## THAIGAX Shop

La tienda se separa del catálogo de servicios:
- `/marketplace`: portal público de ventas.
- `/marketplace/productos/:slug`: ficha y datos legales del vendedor.
- `/marketplace/publicar`: alta y publicación en dos pasos; requiere sesión.
- `/marketplace/ordenes`: órdenes propias.
- `/marketplace/condiciones`: contratos y términos.
- `/administracion/marketplace`: revisión de vendedores y productos.

El vendedor acepta un contrato versionado y las publicaciones quedan pendientes hasta moderación. La aprobación exige que el administrador confirme que verificó los antecedentes originales tributarios. Antes de comprar se muestran vendedor legal, precio con impuestos aplicables, despacho separado, plazo, garantía y devoluciones. El comprador acepta condiciones y proporciona datos de entrega.

La comisión es 0,5% del precio del producto más IVA aplicable sobre la comisión, solo por venta efectiva. Mercado Pago Split 1:1 está preparado pero no habilitado; PayPal no está conectado. El frontend, la API y PostgreSQL están desplegados en producción. El checkout permanece deshabilitado hasta completar la revisión legal, tributaria y técnica y configurar las credenciales del proveedor de pagos.

Los bloques legales permiten descargar copia de los términos. Los documentos son borradores sujetos a revisión profesional chilena antes de activar pagos.

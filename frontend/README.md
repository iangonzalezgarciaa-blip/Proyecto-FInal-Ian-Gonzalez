# Interfaz de THAIGAX

Aplicación React y Vite para una plataforma corporativa de servicios profesionales, creativos y digitales.

## Requisitos

- Node.js 22.13.0 o superior para la interfaz.
- npm.

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

Vite reenvía las solicitudes `/api` a `http://localhost:4000` durante el desarrollo. Puedes cambiar el destino con `VITE_API_PROXY_TARGET`. Para apuntar a otro origen en un entorno publicado, define `VITE_API_URL`.

## Comprobaciones

```bash
npm run lint
npm run build
npm run preview
```

## Estructura

- `src/componentes`: marco general, tarjetas y protección de rutas.
- `src/contexto`: Context API y llamadas a la API.
- `src/datos`: categorías y contenido local que aún sirve como ejemplo.
- `src/hooks`: hooks reutilizables.
- `src/paginas`: pantallas agrupadas por área funcional.
- `src/idiomas.js`: configuración inicial de i18next.
- `src/estilos.css`: identidad azul marino y amarillo pastel, responsive.
- `public/identidad`: logotipo.

## Autenticación

Registro e inicio de sesión llaman a `POST /api/v1/auth/register` y `POST /api/v1/auth/login`. El token de acceso se mantiene en memoria de React; el refresh token no se almacena en localStorage y se entrega mediante cookie HttpOnly. Las solicitudes que cambian estado incluyen el token CSRF y las cookies.

El botón de Google usa Google Identity Services cuando se define `VITE_GOOGLE_CLIENT_ID`. El servidor valida el ID token con `GOOGLE_CLIENT_ID`. Sin ambos valores la interfaz no habilita un inicio de sesión falso y muestra que falta configuración.

## Alcance actual

El frontend ya consume el backend para registro, acceso, renovación, cierre de sesión e identidad de cuenta. El catálogo aún utiliza datos de ejemplo en el navegador y no todas las acciones del área privada tienen persistencia en PostgreSQL. Carrito, favoritos y publicación todavía son locales o de demostración. Los pedidos, pagos reales, recuperación de contraseña y correo de verificación no están habilitados.

No introduzcas credenciales ni secretos en el código o en el repositorio. Usa variables de entorno protegidas en el alojamiento.

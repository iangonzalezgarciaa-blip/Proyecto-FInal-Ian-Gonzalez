# Interfaz de THAIGAX

Esta carpeta contiene la aplicación frontend de THAIGAX, creada con React y Vite. Conserva el prototipo estático del Hito 1 en la carpeta `../prototipo`; esta aplicación es su evolución para el Hito 2.

## Requisitos

- Node.js 22.13.0 o superior.
- npm incluido con Node.js.

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
cd frontend
npm install
npm run dev
```

Vite mostrará la dirección local. Para revisar la aplicación antes de construir la versión de producción:

```bash
npm run lint
npm run build
npm run preview
```

## Estructura

- `src/componentes`: marco general, tarjetas y protección de rutas.
- `src/contexto`: estado global mediante Context API.
- `src/datos`: categorías y publicaciones de ejemplo.
- `src/hooks`: hooks reutilizables.
- `src/paginas`: pantallas agrupadas por área funcional.
- `src/idiomas.js`: configuración inicial de i18next.
- `src/estilos.css`: identidad visual y adaptación responsive.
- `public/identidad`: logotipo de THAIGAX.

## Alcance de esta etapa

La aplicación demuestra la navegación pública y privada, componentes reutilizables, propiedades, Hooks y Context API. El estado de sesión, favoritos y carrito se conserva localmente para facilitar las pruebas de interfaz.

**Importante:** el acceso, los roles y las operaciones de esta versión son demostrativos. Una validación realizada en React no protege recursos reales. El botón «Continuar con Google» está incorporado visualmente en el inicio de sesión y el registro, pero el flujo OAuth todavía no está activado. Para habilitarlo será necesario configurar un cliente OAuth de Google y validar la identidad desde el servidor en el Hito 3. El servidor deberá autenticar cada solicitud y verificar los roles y la propiedad de cada recurso. No se almacenan contraseñas ni tokens reales en el navegador, y no se efectúan pagos.

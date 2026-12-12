# Interfaz de THAIGAX

Esta carpeta contiene la aplicación frontend de THAIGAX, creada con React y Vite. Conserva el prototipo estático del Hito 1 en la carpeta `../prototipo`; esta aplicación es su evolución para el Hito 2.

## Requisitos

- Node.js 22.13.0 o superior.
- npm incluido con Node.js.

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
cd frontend
npm ci --legacy-peer-deps
npm run dev
```

El archivo `package-lock.json` está versionado. En Node.js 22.13.0 con npm 10.9.2 ejecuto `npm ci --legacy-peer-deps` para resolver un peer opcional de AJV compartido por `@hookform/resolvers` y ESLint. Esta combinación está comprobada en GitHub Actions. Cuando agregue o actualice paquetes, utilizaré `npm install` y guardaré los cambios de `package.json` y `package-lock.json`.

Para revisar el código y crear la compilación de producción:

```bash
npm run lint
npm run build
npm run preview
```

El workflow de GitHub Actions ejecuta `npm ci --legacy-peer-deps`, auditoría de dependencias, ESLint y compilación en cada cambio relevante del frontend.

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

La aplicación demuestra navegación pública y privada, componentes reutilizables, propiedades, Hooks y Context API. La sesión de demostración se mantiene en memoria; el carrito, los favoritos y las publicaciones de ejemplo se conservan en `localStorage`. Los datos personales escritos en los formularios no se persisten.

La interfaz utiliza una identidad ejecutiva en azul marino y amarillo pastel. El diseño se probó en escritorio y móvil, incluidos los estados de navegación y los formularios.

**Importante:** el acceso, los roles y las operaciones de esta versión son demostrativos. La validación realizada en React no protege recursos reales. El botón «Continuar con Google» está incorporado visualmente en el inicio de sesión y el registro, pero el flujo OAuth todavía no está activado. Para habilitarlo será necesario configurar un cliente OAuth de Google y validar la identidad desde el servidor en el Hito 3. El servidor deberá autenticar cada solicitud y verificar los roles y la propiedad de cada recurso. No se almacenan contraseñas ni tokens reales en el navegador, y no se efectúan pagos.

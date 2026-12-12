# Lista de comprobación — Hito 2

## Resultado

El frontend del Hito 2 está implementado y validado respecto de los cinco criterios técnicos de la pauta. El repositorio conserva el prototipo del Hito 1 y contiene la aplicación React/Vite en `frontend/`.

| Requisito de la pauta | Puntaje máximo | Evidencia | Estado |
|---|---:|---|---|
| Crear el proyecto con npx e instalar dependencias | 1 | `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.js` y `04-dependencias.md` | Completo: comprobé el generador oficial `create-vite` con plantilla React en un entorno limpio, instalé sus dependencias y verifiqué la instalación reproducible de la aplicación integrada mediante `npm ci --legacy-peer-deps`. |
| Implementar React Router | 3 | `frontend/src/App.jsx` y `frontend/src/componentes/RutaProtegida.jsx` | Completo: rutas públicas, privadas y con perfil requerido; probé la redirección al acceso cuando la ruta está protegida. |
| Componentes reutilizables con props y renderizado dinámico | 1 | `frontend/src/componentes/TarjetaServicio.jsx`, `Marco.jsx` y páginas de catálogo | Completo: las tarjetas reciben datos mediante props y se generan desde arreglos de servicios y categorías. |
| Utilizar Hooks | 2 | `frontend/src/contexto/AppContext.jsx`, `frontend/src/hooks/useTitulo.js` y páginas | Completo: uso de `useState`, `useEffect`, `useContext`, `useMemo`, `useCallback` y un hook propio. |
| Administrar estado global con Context API | 3 | `frontend/src/contexto/AppContext.jsx` | Completo: sesión demostrativa, carrito, favoritos y publicaciones locales; probé los recorridos principales. |

## Verificación técnica

En un entorno limpio con la misma combinación del workflow de GitHub Actions (Node.js 22.13.0 y npm 10.9.2), ejecuté satisfactoriamente:

- [x] `npm ci --legacy-peer-deps` desde el lockfile versionado. La bandera resuelve un peer opcional de AJV entre `@hookform/resolvers` y ESLint en npm 10.
- [x] `npm audit --audit-level=high`: cero vulnerabilidades reportadas.
- [x] `npm run lint`: finalizó sin errores.
- [x] `npm run build`: Vite generó correctamente `dist/`.
- [x] `npx create-vite@latest ... --template react` e instalación de la plantilla en un directorio limpio como comprobación del procedimiento de creación.
- [x] Workflow de GitHub Actions para instalación reproducible, auditoría, ESLint y build, sin permisos de escritura ni pushes automáticos del bot.

## Pruebas funcionales de navegador

Ejecuté pruebas automatizadas headless con Chromium/Playwright sobre la vista previa del código de `main`:

- [x] Portada y catálogo: seis tarjetas de servicio y acceso a sus detalles.
- [x] Solicitar propuesta sin sesión: redirección a inicio de sesión.
- [x] Acceso de demostración como cliente.
- [x] Botón «Continuar con Google»: muestra correctamente que OAuth requiere configuración del servidor; no simula una autenticación real.
- [x] Registro de demostración y llegada al perfil.
- [x] Acceso de demostración como proveedor.
- [x] Creación de publicación de ejemplo desde el panel de proveedor.
- [x] Ruta privada: redirección al inicio de sesión cuando no existe sesión.
- [x] Favoritos: agregar un servicio, ver el contador en el perfil y mostrarlo en la página de favoritos.
- [x] Carrito: agregar un servicio autenticado y mostrarlo en el resumen.
- [x] Escritorio (1365 × 900): portada, servicios, inicio de sesión, registro y comunidad cargan con HTTP 200 y sin desbordamiento horizontal.
- [x] Móvil (390 × 844): portada, servicios, inicio de sesión, registro, comunidad y ayuda cargan con HTTP 200, sin desbordamiento horizontal; el menú móvil se abre y permite navegar.
- [x] La revisión móvil no detectó excepciones JavaScript en las páginas recorridas.

## Decisiones de alcance

- Mantengo el prototipo original del Hito 1 en `prototipo/`.
- Mantengo React Router, Bootstrap, Lucide, React Hook Form, Zod, i18next y Context API.
- La sesión se mantiene en memoria; el carrito, favoritos y publicaciones de ejemplo se guardan en `localStorage`. No persisto los datos personales de los formularios.
- La interfaz ahora usa azul marino y amarillo pastel, conforme al ajuste visual solicitado.
- El botón de Google es una integración visual preparada: OAuth real, validación de identidad y sesión segura quedan para el Hito 3.
- No existen aún backend, PostgreSQL, pagos reales ni persistencia de pedidos.

## Observaciones para el siguiente hito

El Hito 1 recibió una evaluación favorable. La recomendación sobre detalle de endpoints y estados de respuesta queda cubierta en `documentacion/06-contrato-api.md` y `documentacion/contrato-api.yaml`, que detallan rutas, métodos, parámetros, request, response y códigos HTTP. En el Hito 3 validaré esos estados en el servidor y mediante pruebas HTTP.

La revisión responsive se realizó con Chromium headless en resoluciones de escritorio y móvil. Como mejora complementaria, antes de una entrega pública conviene repetir la inspección en dispositivos físicos y con tecnologías de asistencia.

**Cierre técnico:** los cinco criterios de desarrollo frontend están implementados y las pruebas descritas pasaron. La ejecución final de GitHub Actions está disponible en https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/runs/49019049975. La nota definitiva y la aceptación académica corresponden al docente.

# Lista de comprobación — Hito 2

## Alcance

Estoy trasladando el prototipo del primer hito a una aplicación frontend con React y Vite. Mantengo el prototipo estático en `prototipo/` y desarrollo la nueva aplicación en `frontend/`, dentro del mismo repositorio.

| Requisito de la pauta | Puntaje máximo | Evidencia | Estado |
|---|---:|---|---|
| Crear el proyecto con npx e instalar dependencias | 1 | `frontend/package.json`, `frontend/vite.config.js`, `frontend/README.md` y `frontend/package-lock.json` | Implementado y validado en CI: la aplicación React/Vite está incorporada, el archivo de bloqueo está versionado y la instalación inicial de dependencias terminó correctamente. No hace falta regenerar una plantilla vacía sobre `frontend/`. |
| Implementar React Router | 3 | `frontend/src/App.jsx` y `frontend/src/componentes/RutaProtegida.jsx` | Implementado: rutas públicas, privadas y rutas con perfil requerido. |
| Componentes reutilizables con props y renderizado dinámico | 1 | `frontend/src/componentes/TarjetaServicio.jsx`, `Marco.jsx` y páginas de catálogo | Implementado: tarjetas reciben datos por propiedades y se generan desde arreglos de servicios y categorías. |
| Utilizar Hooks | 2 | `frontend/src/contexto/AppContext.jsx`, `frontend/src/hooks/useTitulo.js` y páginas | Implementado: useState, useEffect, useContext, useMemo, useCallback y un hook propio. |
| Administrar estado global con Context API | 3 | `frontend/src/contexto/AppContext.jsx` | Implementado: sesión demostrativa, carrito, favoritos y publicaciones locales. |

## Decisiones que conservo

- Mantengo los colores, el logotipo y la jerarquía visual definidos en el Hito 1.
- Mantengo las rutas públicas y privadas del documento de navegación.
- Mantengo React Router, Bootstrap, Lucide, React Hook Form, Zod e i18next.
- No incorporo todavía backend, PostgreSQL, pagos reales ni autenticación real.
- La protección de rutas del frontend mejora la navegación, pero el servidor deberá repetir todas las validaciones en el Hito 3.
- La sesión de demostración permanece en memoria; el almacenamiento local no conserva los datos personales introducidos en los formularios.

## Verificación automatizada y manual pendiente

La ejecución GitHub Actions **Validar frontend Hito 2 #5** terminó correctamente el 10 de diciembre de 2026. Ejecutó una instalación limpia desde el lockfile con `npm ci --legacy-peer-deps`, seguida de ESLint y compilación de producción de Vite; todos los pasos finalizaron en éxito y se subió el artefacto `thaigax-frontend-dist`. Se usa `--legacy-peer-deps` porque `@hookform/resolvers` declara AJV 8 como peer opcional mientras ESLint utiliza AJV 6; la instalación reproducible quedó verificada con esa resolución.

- [x] Incorporar y versionar `frontend/package-lock.json`.
- [x] Ejecutar instalación inicial de dependencias en CI.
- [x] Ejecutar `npm run lint` en CI.
- [x] Ejecutar `npm run build` en CI.
- [x] Repetir `npm ci --legacy-peer-deps`, `npm run lint` y `npm run build` desde el estado actual del lockfile.
- [ ] Abrir la aplicación en un navegador y revisar las rutas en móvil y escritorio.
- [ ] Probar registro y acceso de demostración, favoritos, carrito y creación de publicación.
- [ ] Probar los accesos de cliente y proveedor, incluida la redirección cuando un perfil no tiene permisos.
- [ ] Revisar que no aparezcan publicaciones, reservas, valoraciones ni pagos simulados como datos reales.

La revisión automatizada no sustituye la prueba manual del recorrido. Siguen pendientes el acceso, registro, favoritos, carrito, creación de publicaciones, rutas protegidas y revisión responsive en un navegador real. La calificación final corresponde al docente.

Evidencia CI inicial: https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/runs/48505137286

Evidencia CI de instalación limpia: https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/runs/48636892490

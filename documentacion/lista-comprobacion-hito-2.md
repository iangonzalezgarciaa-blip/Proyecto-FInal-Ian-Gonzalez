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

La ejecución GitHub Actions **Validar frontend Hito 2 #3** terminó correctamente el 10 de diciembre de 2026. La instalación inicial de dependencias, ESLint y la compilación de producción de Vite finalizaron en éxito; el flujo guardó `frontend/package-lock.json` en `main`. La etapa `npm ci` desde el lockfile todavía no se ejecutó en esa misma corrida (quedó omitida porque el lockfile aún no estaba disponible al comenzar), por lo que no se afirma esa prueba limpia.

- [x] Incorporar y versionar `frontend/package-lock.json`.
- [x] Ejecutar instalación inicial de dependencias en CI.
- [x] Ejecutar `npm run lint` en CI.
- [x] Ejecutar `npm run build` en CI.
- [ ] Repetir `npm ci`, `npm run lint` y `npm run build` desde el estado actual del lockfile.
- [ ] Abrir la aplicación en un navegador y revisar las rutas en móvil y escritorio.
- [ ] Probar registro y acceso de demostración, favoritos, carrito y creación de publicación.
- [ ] Probar los accesos de cliente y proveedor, incluida la redirección cuando un perfil no tiene permisos.
- [ ] Revisar que no aparezcan publicaciones, reservas, valoraciones ni pagos simulados como datos reales.

La revisión automatizada no sustituye la prueba manual del recorrido. Siguen pendientes el acceso, registro, favoritos, carrito, creación de publicaciones, rutas protegidas y revisión responsive en un navegador real. La calificación final corresponde al docente.

Evidencia CI: https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions/runs/48505137286

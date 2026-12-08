# Lista de comprobación — Hito 2

## Alcance

Estoy trasladando el prototipo del primer hito a una aplicación frontend con React y Vite. Mantengo el prototipo estático en `prototipo/` y desarrollo la nueva aplicación en `frontend/`, dentro del mismo repositorio.

| Requisito de la pauta | Puntaje máximo | Evidencia | Estado |
|---|---:|---|---|
| Crear el proyecto con npx e instalar dependencias | 1 | `frontend/package.json`, `frontend/vite.config.js`, `frontend/README.md` y `04-dependencias.md` | Parcial: la estructura React/Vite está incorporada y el comando de creación está documentado. Falta ejecutar la creación reproducible y `npm install` en un entorno local con acceso al registro npm, generar `package-lock.json` y comprobar la instalación. |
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

## Verificación pendiente en el equipo local

- [ ] Ejecutar `npx create-vite@latest thaigax-interfaz -- --template react` como referencia reproducible del comando de creación de la plantilla. El repositorio ya contiene la aplicación adaptada en `frontend/`; no se debe sobrescribir esa carpeta con una plantilla vacía.
- [ ] Ejecutar `npm install` dentro de `frontend/` y conservar el `package-lock.json` generado.
- [ ] Ejecutar `npm run lint` y resolver los avisos relevantes.
- [ ] Ejecutar `npm run build` y comprobar que Vite genera la carpeta `dist/`.
- [ ] Abrir la aplicación en un navegador y revisar las rutas en móvil y escritorio.
- [ ] Probar registro y acceso de demostración, favoritos, carrito y creación de publicación.
- [ ] Probar los accesos de cliente y proveedor, incluida la redirección cuando un perfil no tiene permisos.
- [ ] Revisar que no aparezcan publicaciones, reservas, valoraciones ni pagos simulados como datos reales.

La lista separa lo que ya está desarrollado en el repositorio de las verificaciones que requieren instalar las dependencias y ejecutar la aplicación en un equipo con acceso al registro npm. La calificación final corresponde al docente.

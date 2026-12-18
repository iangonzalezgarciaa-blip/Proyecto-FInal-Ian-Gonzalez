# 08 — Continuidad de los cinco hitos

Mantendré un mismo proyecto y ampliaré su estructura de forma ordenada. THAIGAX se enfoca en servicios profesionales, creativos y digitales; la interfaz, los documentos y el modelo de datos deben mantener esta misma identidad corporativa.

| Hito | Trabajo | Qué debo demostrar |
|---|---|---|
| 1. Diseño y prototipo | Bocetos, rutas públicas/privadas, dependencias, modelo PostgreSQL y contrato REST. | Entregables documentados y listos para orientar el desarrollo. |
| 2. Desarrollo frontend | Aplicación React con Vite; React Router; componentes reutilizables; Hooks; Context API y diseño adaptable. | Navegación, componentes, Hooks y estado global funcionando. |
| 3. Desarrollo backend | Proyecto npm, Express, PostgreSQL con `pg`, autenticación JWT, Argon2id, permisos, CORS, middleware y Supertest. | API ejecutable, conectada a PostgreSQL, con controles de seguridad y pruebas verificadas. |
| 4. Integración y despliegue | Publicar interfaz, servidor y base de datos; configurar variables, orígenes y persistencia. | Enlace público y pruebas de integración con datos persistentes. |
| 5. Presentación | Exposición sincrónica de hasta 10 minutos y grabación individual de 3 a 5 minutos. | Demostración estable y respuesta a las preguntas de evaluación. |

## Primer hito

Preparé las vistas solicitadas y documenté la navegación pública y privada, las dependencias, el modelo relacional de PostgreSQL, el contrato REST, la seguridad y la privacidad. Conservo el prototipo original en `prototipo/`.

## Segundo hito — frontend completado

La aplicación React/Vite está en `frontend/`. Incluye React Router, componentes reutilizables con propiedades, Hooks, Context API, formularios con React Hook Form y Zod, Bootstrap, Lucide y diseño adaptable. La validación y evidencia están en `lista-comprobacion-hito-2.md`.

El frontend inicial utilizaba sesiones de demostración. En esta rama estoy reemplazando ese flujo por autenticación contra la API. Los datos que aún no cuentan con endpoint persistente se mantienen identificados como locales o demostrativos.

## Tercer hito — implementación en curso

Abrí la rama `hito-3-backend` desde `main`, sin modificar la rama principal. En ella estoy incorporando:

- API Node.js y Express, con PostgreSQL conectado directamente mediante `pg`.
- Migraciones SQL versionadas y catálogo inicial de servicios.
- Registro, inicio/cierre de sesión, renovación rotativa y verificación de identidad Google cuando existan credenciales OAuth.
- Contraseñas con Argon2id; JWT de corta duración; cookies HttpOnly; protección CSRF.
- Perfiles de acceso, propiedad de recursos y aprobación previa de profesionales.
- CORS de orígenes permitidos, Helmet, validación Zod, límites de solicitudes, consultas parametrizadas y auditoría.
- Pruebas de integración con Supertest y validación automática en GitHub Actions.

La implementación todavía debe superar el workflow de instalación, migración, auditoría, ESLint y pruebas antes de considerar cerrado el Hito 3.

## Cuarto hito

Desplegaré la interfaz, el servidor y la base de datos; conectaré los componentes en producción y verificaré que la información persista correctamente. Guardaré los secretos en el panel de variables del alojamiento, nunca en GitHub.

## Quinto hito

Prepararé la demostración de las funciones de la aplicación y cumpliré las dos modalidades indicadas: presentación sincrónica y grabación individual. La grabación responderá los puntos de la pauta sobre necesidad detectada, solución, conocimientos aplicados, dificultades, aspectos disfrutados y metodología de aprendizaje.

# Lista de comprobación — Hito 4: integración y despliegue

**Alcance oficial:** desplegar cliente, backend y base de datos; integrar el cliente con el backend en producción; probar las funciones y demostrar persistencia real en la base de datos en línea.

**Pauta académica:** las instrucciones declaran 2 + 2 + 2 + 4 = 10 puntos. La tabla de evaluación muestra un máximo de 3 puntos para integración, por lo que sus máximos suman 9. Se conserva la discrepancia literal de la pauta; no se inventa el punto faltante.

## Estado de entrega — 27 de diciembre de 2026

| Criterio | Evidencia comprobada | Estado |
|---|---|---|
| Cliente desplegado | Vercel, HTTPS, recursos estáticos y SPA; URL pública estable. | [x] |
| Backend desplegado | Express en Vercel, HTTPS y rutas /api/v1. | [x] |
| Base de datos desplegada | Neon PostgreSQL 16, región São Paulo; 8 migraciones y 20 tablas. | [x] |
| Integración cliente → backend | Proxy same-origin /api/v1 desde el cliente a la API; health y catálogo responden desde el dominio del frontend. | [x] |
| CORS, cookies y CSRF | Origen productivo explícito; smoke test verificó cookie CSRF y logout por el proxy. | [x] |
| Persistencia de cuenta | Cuenta real activa; perfil cliente y tres sesiones activas comprobadas en Neon. | [x] |
| Persistencia de perfil profesional | Solicitud del usuario guardada en Neon, estado pending. | [x] |
| Persistencia de favoritos | Rutas autenticadas y tabla favorites cubiertas por pruebas de integración. | [x] |
| Persistencia de cotizaciones | API autenticada, migración 008, ítems con snapshots, historial por propietario y pruebas PostgreSQL en CI. | [x] |
| Envío manual de una cotización desde la sesión existente | Requiere que el usuario pulse «Enviar solicitud de cotización» con su carrito actual para acreditar la persistencia de esa cotización concreta. | [ ] |

## Direcciones de entrega

- Frontend: https://thaigax-hito3-preview.vercel.app
- Backend: https://thaigax-api.vercel.app
- Health API: https://thaigax-api.vercel.app/api/v1/health
- Health a través del proxy del frontend: https://thaigax-hito3-preview.vercel.app/api/v1/health
- Repositorio: iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez, rama main.
- Último commit de main al actualizar esta lista: 3b9458adca15dbc85bf0163fbb59d112fe3b715e.
- Base: Neon PostgreSQL 16, proyecto quiet-sun-93273569, rama br-autumn-cake-b6flyzji, DB thaigax.

## Evidencias automatizadas

- Backend CI: ejecución 52091077146, commit 8bea4632e44c0a87563dd34a7b25c64b8bb9e034 — success. Incluye instalación, audit, lint, migraciones PostgreSQL, 31 tests API, build frontend, validación YAML y build Docker.
- Smoke de producción: ejecución 52091081571, commit 3b9458adca15dbc85bf0163fbb59d112fe3b715e — success. Comprueba API directa, proxy, CSRF/cookie/logout, ruta protegida de cotizaciones y catálogo.
- Frontend CI: ejecución 52090928684, commit 0321f3a1ce81aaeb622d17187e40dc2b42da865e — success.
- Verificación online: GET /api/v1/health directo y a través del proxy respondieron HTTP 200 con estado disponible.
- Verificación de seguridad de la nueva ruta: GET /api/v1/quotes sin sesión respondió HTTP 401 NO_AUTENTICADO.
- Neon: 8 migraciones; tablas quote_requests y quote_request_items creadas. La cuenta existente continúa activa, con tres sesiones activas y el perfil profesional pending.
- Al momento de esta verificación, quote_requests y quote_request_items tienen cero filas. No se inventó una solicitud en nombre del usuario.

## Funcionalidades de persistencia

- Registro, autenticación, refresh token y cierre de sesión.
- Perfil profesional y revisión administrativa.
- Catálogo desde PostgreSQL y publicación profesional mediante API.
- Favoritos de usuarios autenticados.
- Solicitudes de cotización: creación transaccional, mensaje, ítems, snapshots históricos, estado, auditoría e historial limitado al usuario propietario.
- Los ítems que llegan del carrito local antiguo conservan su título como snapshot, aunque su ID de servicio no exista como UUID publicado. Los UUID se validan contra el catálogo publicado.
- Las solicitudes no generan cobros ni habilitan pagos reales.

## Límites y exclusiones

- Frontend, API y DB operan en planes gratuitos; no hay SLA comercial ni garantía de disponibilidad.
- No se ha acreditado una restauración de backup. Revisar límites y opciones vigentes del plan Neon antes de cualquier operación comercial.
- Los servicios de ejemplo permanecen en borrador para no presentarlos como ofertas reales. El catálogo público estará vacío hasta que un perfil profesional aprobado publique servicios reales.
- Google OAuth no está configurado; el acceso habilitado es correo y contraseña.
- El marketplace, Mercado Pago y el checkout siguen desactivados hasta revisión legal, tributaria y técnica independiente.
- La recuperación de acceso por correo todavía no está implementada.

## Criterio de cierre

La infraestructura, el despliegue y la integración cliente → backend → PostgreSQL están operativos y aprobados por CI y smoke test. Para completar la evidencia de punta a punta de la cotización que conserva el navegador, falta enviar esa solicitud desde la sesión del usuario y verificar su nueva fila en Neon. No marcar esa última prueba manual como completada antes de ver la fila persistida.

# Lista de comprobación — Hito 4: integración y despliegue

**Alcance oficial:** desplegar cliente, backend y base de datos; integrar el cliente con el backend en producción; probar las funciones y demostrar persistencia real en la base de datos en línea.

**Pauta académica:** las instrucciones declaran 2 + 2 + 2 + 4 = 10 puntos. La tabla de evaluación muestra un máximo de 3 puntos para integración, por lo que sus máximos suman 9. Se conserva la discrepancia literal de la pauta; no se inventa el punto faltante.

## Estado comprobado

| Criterio | Evidencia | Estado |
|---|---|---|
| Cliente desplegado | Vercel, HTTPS, recursos estáticos y SPA; URL pública estable. | [x] |
| Backend desplegado | Express en Vercel, URL HTTPS pública y rutas /api/v1. | [x] |
| Base de datos desplegada | Neon PostgreSQL 16, región São Paulo. | [x] |
| Integración cliente → backend | Proxy same-origin /api/v1 del cliente hacia la API; health y catálogo responden desde el dominio del frontend. | [x] |
| CORS, cookies y CSRF | Origen productivo explícito; smoke test por proxy para cookie CSRF y logout. | [x] |
| Persistencia de cuenta | Cuenta real activa, perfil cliente y sesiones guardadas en Neon. | [x] |
| Persistencia de perfil profesional | Solicitud de perfil registrada en Neon y pendiente de revisión. | [x] |
| Persistencia de favoritos | Rutas autenticadas y almacenamiento en tabla favorites; cobertura de integración. | [x] |
| Persistencia de cotizaciones | Nueva API autenticada, migración 008, ítems con snapshot, historial por propietario y pruebas PostgreSQL en CI. | [x] |
| Prueba real desde el navegador de una nueva cotización | El usuario debe enviar el carrito conservado en su navegador después de actualizarse el despliegue; la sesión y el carrito anterior no se borran. | [ ] |

## Infraestructura y direcciones

- Frontend: https://thaigax-hito3-preview.vercel.app
- Backend: https://thaigax-api.vercel.app
- Health de API: https://thaigax-api.vercel.app/api/v1/health
- API a través del proxy del cliente: https://thaigax-hito3-preview.vercel.app/api/v1/health
- Repositorio de entrega: iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez, rama main.
- Base: Neon PostgreSQL 16, proyecto quiet-sun-93273569, rama br-autumn-cake-b6flyzji, DB thaigax.
- Checkout real de THAIGAX Shop: desactivado deliberadamente (MARKETPLACE_CHECKOUT_ENABLED=false).

## Funcionalidades de persistencia verificadas o cubiertas por pruebas

- Registro, autenticación, refresh token y cierre de sesión.
- Perfil profesional y revisión administrativa.
- Catálogo desde PostgreSQL y publicación profesional mediante API.
- Favoritos de usuarios autenticados.
- Solicitudes de cotización con sus ítems, mensaje, estado e historial. Los ítems que proceden del antiguo carrito local se guardan como snapshot si no tienen un ID de servicio publicado; no se descartan.
- La solicitud no genera cobros ni habilita pagos reales.

## Pruebas automatizadas para el cierre

El workflow Validar aplicación THAIGAX debe ejecutar PostgreSQL 16, las migraciones, tests de API, auditorías, lint, build frontend y build Docker. El workflow Smoke Test Producción THAIGAX verifica health de la API directa y a través del proxy, CSRF/cookies y las rutas protegidas del entorno público.

## Condiciones que no deben confundirse con el cierre académico

- La base de datos y el hosting están en planes gratuitos; no hay SLA comercial ni garantía de disponibilidad.
- No se ha acreditado un ejercicio de restauración de backup. Revisar las opciones y límites vigentes del plan Neon antes de una operación comercial.
- Los servicios de ejemplo permanecen en borrador para no presentarlos como ofertas reales. El catálogo público estará vacío hasta que un perfil profesional aprobado publique servicios reales.
- Google OAuth no está configurado; el acceso por correo y contraseña es el flujo habilitado.
- El marketplace, Mercado Pago y el checkout se mantienen desactivados hasta revisión legal, tributaria y técnica independiente.
- La recuperación por correo no está implementada.

## Registro de cierre

Actualizar este archivo después del commit final con el SHA exacto, las ejecuciones CI/smoke y los recuentos de tablas. No marcar la prueba manual de cotización como completada hasta confirmar que la solicitud generada desde el navegador aparece en Neon.

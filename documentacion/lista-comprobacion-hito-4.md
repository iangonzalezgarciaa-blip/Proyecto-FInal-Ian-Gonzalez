# Lista de comprobación — Hito 4: integración y despliegue

**Alcance oficial:** integrar y desplegar en internet la aplicación cliente, el backend y la base de datos; probar las funcionalidades desde el cliente y comprobar la persistencia en la base de datos online.

**Fuentes académicas entregadas:** [instrucciones oficiales](08-continuidad-de-hitos.md) y [transcripción de la rúbrica oficial](rubrica-oficial-hito-4.md).

**Puntaje:** las instrucciones declaran 2 + 2 + 2 + 4 = 10 puntos. La tabla de la rúbrica muestra 0,5 / 1 / 3 puntos para integración (máximo 3); por tanto, la tabla suma 9 puntos. Se conserva la discrepancia sin inventar un punto adicional.

## 1. Arquitectura que se debe desplegar

| Componente | Preparación disponible | Destino previsto |
|---|---|---|
| Frontend React/Vite | Build reproducible y proyecto de preview en Vercel. | Vercel, raíz frontend/. |
| API Express | Node.js 26, migraciones PostgreSQL, JWT, CSRF, CORS y pruebas de integración. | Servicio de contenedor Docker con URL HTTPS estable. |
| PostgreSQL | Siete migraciones SQL versionadas; pruebas con PostgreSQL 16 en CI. | PostgreSQL administrado, versión 16 o compatible, TLS y backups. |
| Integración | Frontend usa VITE_API_URL y espera el prefijo /api/v1. | API pública conectada y origen exacto permitido por CORS. |

La vista previa actual de Vercel solo acredita que el frontend se puede publicar. No acredita que la API o PostgreSQL estén desplegados.

## 2. Preparación incorporada al repositorio

- [x] Imagen Docker del backend basada en Node.js 26.
- [x] Usuario no privilegiado dentro del contenedor.
- [x] Healthcheck que valida también el acceso a PostgreSQL.
- [x] Exclusión de archivos .env, dependencias locales y artefactos de pruebas de la imagen.
- [x] Workflow de backend ejecutado desde main, con PostgreSQL de prueba, migraciones y tests.
- [x] Construcción de la imagen Docker en CI.
- [ ] Workflow ejecutado con éxito en el commit vigente después del cambio.

## 3. Provisionamiento y secretos — pendiente de infraestructura real

- [x] Conectar Neon y crear PostgreSQL 16 gratuito en São Paulo (AWS South America East 1). Proyecto: `thaigax-hito4` (`quiet-sun-93273569`), rama `main`, base `thaigax`.
- [ ] Conectar Render y crear el servicio Docker gratuito; no contratar ni activar planes pagados sin autorización.
- [ ] Registrar URL pública estable de la API.
- [ ] Registrar una base PostgreSQL vacía y exclusiva para THAIGAX; no reutilizar la base de pruebas.
- [ ] Configurar secretos en el gestor del proveedor; no guardarlos en GitHub ni en archivos versionados.
- [ ] Definir y guardar DATABASE_URL.
- [ ] Configurar DATABASE_SSL=true y validar el certificado TLS del proveedor.
- [ ] Generar JWT_ACCESS_SECRET aleatorio de al menos 64 caracteres.
- [ ] Configurar NODE_ENV=production, PORT, CORS_ORIGINS, TRUST_PROXY y COOKIE_SAME_SITE.
- [ ] Configurar VITE_API_URL en el entorno de build del frontend.
- [ ] Configurar VITE_GOOGLE_CLIENT_ID y GOOGLE_CLIENT_ID solo si se realizará la prueba real de Google OAuth.
- [ ] Mantener MARKETPLACE_CHECKOUT_ENABLED=false y MARKETPLACE_LEGAL_REVIEWED=false; el Hito 4 no autoriza ventas reales.

### Variables del backend

| Variable | Requisito |
|---|---|
| NODE_ENV | production |
| PORT | El puerto asignado por el proveedor. |
| DATABASE_URL | URL PostgreSQL privada/protegida. |
| DATABASE_SSL | true; no desactivar validación del certificado. |
| JWT_ACCESS_SECRET | Secreto aleatorio, mínimo 64 caracteres. |
| CORS_ORIGINS | Lista separada por comas de orígenes HTTPS exactos; nunca *. |
| TRUST_PROXY | true si la API está detrás de proxy HTTPS confiable del proveedor. |
| COOKIE_SAME_SITE | Definir según el diseño de dominio y cookies; probar en navegador real. |
| MARKETPLACE_CHECKOUT_ENABLED | false. |
| MARKETPLACE_LEGAL_REVIEWED | false. |

### Variables del frontend

| Variable | Requisito |
|---|---|
| VITE_API_URL | Origen/prefijo alcanzable desde el navegador, terminando en /api/v1; usar /api/v1 si existe proxy del mismo origen. |
| VITE_GOOGLE_CLIENT_ID | Opcional; solo al configurar OAuth real. |

## 4. Sesión y dominios

La aplicación renueva sesión mediante cookie HttpOnly y protección CSRF. No basta con que el frontend y la API tengan HTTPS: el diseño debe evitar que la cookie se convierta en una cookie de terceros bloqueada por el navegador.

- Preferido: frontend y API bajo el mismo sitio registrable, por ejemplo app.<dominio-propio> y api.<dominio-propio>, con CORS limitado al origen del frontend.
- Alternativa: proxy de /api/v1 desde el dominio del frontend hacia la API, preservando cookies y encabezados.
- No cerrar el Hito 4 con una combinación de dominios cruzados sin comprobar registro, renovación, logout y CSRF en Chromium, Firefox y Safari.

La propiedad y configuración DNS del dominio, certificados y control del proveedor deben verificarse antes de fijar los valores definitivos.

## 5. Secuencia de despliegue

- [x] Crear PostgreSQL online en Neon (plan Free, proyecto `quiet-sun-93273569`, región `aws-sa-east-1`). No es una base comercial con SLA.
- [x] Ejecutar y verificar las siete migraciones SQL versionadas en la rama `main` de Neon; registro `schema_migrations` confirma 7/7 y catálogo confirma 18 tablas.
- [ ] Configurar restricciones de red y credenciales de aplicación para el servicio backend.
- [ ] Guardar secretos en el proveedor de API.
- [x] Ejecutar las siete migraciones en PostgreSQL online; verificadas en `schema_migrations`.
- [ ] Automatizar `npm run db:migrate` durante el despliegue o desde el procedimiento controlado del backend.
- [ ] Desplegar la API desde backend/Dockerfile.
- [ ] Verificar GET /api/v1/health y la conexión TLS a PostgreSQL.
- [ ] Crear/configurar el administrador mediante npm run admin:bootstrap usando variables temporales; retirarlas inmediatamente después.
- [ ] Configurar CORS con el origen público real del frontend.
- [ ] Configurar el dominio/proxy para las rutas API y probar cookies.
- [ ] Configurar VITE_API_URL y reconstruir/publicar el frontend en Vercel.
- [ ] Comprobar que catálogo, registro, login, renovación, logout, favoritos, perfiles profesionales y administración usan la API real.
- [ ] Reiniciar/reemplazar el contenedor y demostrar que los datos siguen en PostgreSQL.
- [ ] Ejecutar pruebas E2E sobre el entorno desplegado sin datos personales reales.

## 6. Backups, restauración y monitoreo

- [ ] Programar backups automáticos de PostgreSQL según la retención acordada.
- [ ] Cifrar y restringir el acceso a los backups.
- [ ] Restaurar un backup en una base aislada y comprobar integridad/recuento de datos.
- [ ] Verificar alertas por errores 5xx, fallos de conexión a DB, disco/conexiones, expiración de certificados y fallos de healthcheck.
- [ ] Revisar logs con ID de solicitud; no registrar contraseñas, JWT, cookies ni datos sensibles.
- [ ] Documentar procedimiento de incidente, reversión de despliegue y restauración.

## 7. Evidencias de cierre

- [ ] URL pública del frontend.
- [ ] URL HTTPS de la API.
- [ ] Evidencia de GET /api/v1/health con base conectada.
- [ ] CI verde en el commit de entrega.
- [ ] Evidencia de migraciones aplicadas.
- [ ] Evidencia E2E de autenticación y persistencia real.
- [ ] Prueba documentada de reinicio con datos preservados.
- [ ] Backup y restauración verificados.
- [ ] Captura o reporte de monitoreo/healthchecks.
- [ ] Rúbrica oficial cotejada criterio por criterio.

## 8. Bloqueos actuales para declarar el Hito 4 terminado

**Actualización verificada el 27 de diciembre de 2026:**
- Neon: organización gratuita conectada; proyecto PostgreSQL 16 `thaigax-hito4`, ID `quiet-sun-93273569`, región São Paulo. Las siete migraciones están aplicadas y se verificaron 18 tablas.
- GitHub Actions: ejecución `52082735935` aprobada para el commit de validación `7d64e674031454901c2333904369403bc97d64a7`. Incluye instalación, auditorías, lint, migraciones/pruebas PostgreSQL, build frontend, validación YAML y build Docker.
- Render: la conexión de la aplicación sigue sin estar activa (`installed=false`); no hay servicio API creado.
- Vercel: el proyecto `thaigax-hito3-preview` conserva una publicación READY de tipo `staging`; el proyecto no está `live`, carece de integración Git enlazada y no tiene variables de entorno configuradas.
- No hay todavía URL HTTPS pública de API ni proxy de `/api/v1` desde el cliente al backend.
- No se han ejecutado pruebas de extremo a extremo desde el navegador contra el backend y PostgreSQL online.
- Las funciones de backup/restore y monitorización de producción no están demostradas.

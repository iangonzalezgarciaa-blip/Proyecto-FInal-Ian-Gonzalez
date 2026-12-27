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

- [ ] Conectar Render y Neon; usar plan gratuito solo para demostración académica. No contratar ni activar planes pagados sin autorización.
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

- [ ] Crear PostgreSQL de producción y restringir su acceso de red.
- [ ] Guardar secretos en el proveedor de API.
- [ ] Ejecutar npm run db:migrate una sola vez contra la base de destino; revisar el resultado de las siete migraciones.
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

- La rúbrica ya está incorporada en `documentacion/rubrica-oficial-hito-4.md`; se mantiene pendiente aclarar con la institución la diferencia de un punto entre instrucciones y tabla.
- Vercel tiene un deploy del frontend en estado READY, pero con destino `staging`; el proyecto no está marcado como `live` y no tiene integración Git conectada.
- El proyecto Vercel no tiene variables de entorno configuradas; tampoco tiene integraciones de base de datos instaladas.
- No hay API pública ni PostgreSQL online provisionados para THAIGAX.
- Se incorporó `render.yaml` para crear el backend Docker en Render; faltan la conexión de cuenta, la provisión del proyecto PostgreSQL en Neon y los valores privados de conexión.
- El cliente usa `/api/v1` como ruta por defecto, pero el `frontend/vercel.json` actual todavía no contiene un proxy de API. Debe añadirse la ruta de proxy cuando exista el hostname público de Render, antes del fallback SPA.
- El pipeline de GitHub Actions valida API, migraciones, pruebas, build del cliente, Docker y sintaxis YAML; debe comprobarse el resultado de la ejecución disparada por el cambio actual.
- Los planes gratuitos sirven para una demostración limitada: Render Free suspende servicios inactivos y Render Postgres Free caduca a los 30 días; se eligió Neon Free como base de datos externa para evitar esa caducidad. No se presenta esta arquitectura gratuita como plataforma comercial con SLA.

**Regla de cierre:** no marcar el Hito 4 como completo hasta que las pruebas se ejecuten contra servicios desplegados y la evidencia pública se pueda reproducir. Mantener deshabilitado el checkout del marketplace.

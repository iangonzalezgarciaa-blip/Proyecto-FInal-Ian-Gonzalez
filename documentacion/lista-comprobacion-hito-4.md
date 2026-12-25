# Lista de comprobación — Hito 4: integración y despliegue

**Alcance de trabajo del proyecto:** publicar y conectar frontend, API y PostgreSQL; demostrar persistencia real, configuración segura, recuperación y funcionamiento extremo a extremo.

> Este documento traduce el alcance del Hito 4 registrado en 08-continuidad-de-hitos.md y 12-matriz-cierre-produccion-y-legal.md. No reemplaza la rúbrica oficial del curso. La rúbrica académica específica del Hito 4 no está incorporada en el repositorio y debe cotejarse antes de declarar la entrega académicamente completa.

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

- [ ] Elegir/provisionar proveedor para API y PostgreSQL; confirmar plan y costo antes de crear recursos.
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

- La rúbrica académica oficial del Hito 4 no está en los archivos del proyecto revisados ni en los archivos adjuntos de esta conversación.
- El proyecto Vercel actual solo tiene frontend; no hay variables de entorno ni integraciones de base de datos instaladas.
- No hay API pública ni PostgreSQL de producción conectados.
- El repositorio no tiene actualmente credenciales de despliegue en GitHub; el vínculo Git del proyecto Vercel tampoco aparece configurado.
- No se ha confirmado dominio propio ni presupuesto/proveedor para alojar API y base de datos.

**Regla de cierre:** no marcar el Hito 4 como completo hasta que las pruebas se ejecuten contra servicios desplegados y la evidencia pública se pueda reproducir. Mantener deshabilitado el checkout del marketplace.

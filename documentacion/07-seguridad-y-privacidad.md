# 07 — Seguridad y privacidad

## Principio

No existe una aplicación que pueda garantizar invulnerabilidad. Mi objetivo es reducir la superficie de ataque, aplicar defensa en profundidad, verificar los controles y corregir los problemas encontrados. OWASP ASVS nivel 2 es una referencia de diseño y comprobación, no una certificación que declare obtenida.

## Controles ya incorporados en la rama Hito 3

| Área | Control |
|---|---|
| Contraseñas | Argon2id, con memoria 19 MiB, dos iteraciones y paralelismo uno; no se guardan contraseñas en texto plano. |
| Autenticación | JWT breve, algoritmo HS256 explícito, emisor y audiencia verificados, secreto externo al repositorio. |
| Renovación de sesión | Token opaco aleatorio, solo se almacena su SHA-256, rotación y revocación de familia ante reutilización detectada. |
| Cookies | Refresh token HttpOnly; Secure en producción; SameSite configurable y path limitado al área de autenticación. |
| CSRF | Cookie no HttpOnly para el token CSRF, cabecera obligatoria y comparación en tiempo constante; además se comprueba el Origin contra la lista permitida. |
| Google | El backend comprueba firma, audiencia y correo verificado del ID token. Se bloquea la vinculación automática de cuentas existentes por coincidencia de correo. |
| Autorización | El servidor consulta perfiles actuales de la cuenta y verifica estado, perfil y propiedad antes de permitir operaciones. |
| Datos recibidos | Zod con esquemas estrictos; JSON limitado a 32 KiB; UUID y entradas se validan antes de consultar. |
| Base de datos | PostgreSQL directo mediante `pg`; consultas parametrizadas y restricciones de integridad en la base. |
| HTTP | Helmet, CSP restrictiva, ocultación de `X-Powered-By` y CORS con orígenes expresos. |
| Abuso | Límite general y límites más estrictos para registro, acceso y acceso Google. |
| Auditoría | Eventos de registro, acceso, solicitud profesional y mantenimiento de publicaciones. |
| Errores y logs | Respuestas genéricas sin trazas SQL; logs con identificador, ruta, estado y duración, sin registrar cookies ni cabeceras de autorización. |

## Límites importantes pendientes

- Google OAuth requiere crear el cliente en Google Cloud y configurar `GOOGLE_CLIENT_ID` en el servidor y `VITE_GOOGLE_CLIENT_ID` en el frontend.
- No se ha implementado verificación de correo, recuperación de contraseña ni autenticación multifactor.
- No existe todavía un panel administrativo de aprobación; la habilitación inicial de perfiles profesionales requiere una operación controlada de administración.
- El limitador de solicitudes utiliza memoria local. Antes de ejecutar varias instancias debe utilizarse un almacén compartido.
- Favoritos, carrito, pedidos y atención aún no están completamente integrados con sus endpoints persistentes.
- La suite de seguridad requiere ejecución en CI y, antes de producción, pruebas adicionales de autorización horizontal/vertical, CSRF, abuso, restauración y configuración.
- No existe aún entorno de producción con HTTPS, secretos, TLS de PostgreSQL, backups y monitorización configurados.

## Operación segura

- HTTPS obligatorio en producción.
- PostgreSQL con TLS y credenciales de mínimo privilegio.
- Secretos generados aleatoriamente y guardados en las variables protegidas del alojamiento.
- CORS limitado al origen del frontend, sin comodines.
- Rotación de secretos, alertas y revisión de dependencias.
- Copias de seguridad cifradas con restauración comprobada.
- Logs sin contraseñas, tokens, contenido privado ni datos bancarios.
- Pagos académicos simulados; nunca guardar números completos de tarjetas ni CVV.

## Privacidad

Los pedidos, solicitudes de atención y datos de cuenta deben ser privados por defecto. Solo mostraré datos necesarios para cada operación. Los registros técnicos no deben copiar contenido confidencial. Antes de prestar servicios regulados se comprobarán la jurisdicción y la habilitación de la persona profesional responsable.

## Pruebas antes de cada entrega

- Un cliente no accede a recursos de otro cliente.
- Un profesional no modifica publicaciones ajenas.
- Un token ausente, alterado, vencido o revocado no autoriza operaciones.
- Una solicitud cross-origin no autorizada o sin token CSRF es rechazada.
- Los cuerpos inválidos o excesivos se rechazan.
- Las consultas usan parámetros.
- Los errores no revelan stack traces, consultas SQL ni secretos.
- No hay credenciales en el repositorio.
- Los backups se pueden restaurar.

# 07 — Seguridad y privacidad

## Objetivo

Aplico defensa en profundidad y verifico los controles con pruebas. Ninguna aplicación puede declararse invulnerable. OWASP ASVS nivel 2 es una referencia de diseño y comprobación; no afirmaré certificación ni cumplimiento completo sin una evaluación formal.

## Controles implementados en Hito 3

| Área | Control |
|---|---|
| Contraseñas | Argon2id, memoria de 19 MiB, dos iteraciones y paralelismo uno. Las contraseñas no se guardan en texto plano. |
| Registro | Contraseña de 12 a 128 caracteres; esquemas Zod estrictos; el cliente público no puede asignarse perfiles. |
| JWT | HS256 explícito, emisor y audiencia, vigencia de 10 minutos y vinculación a un identificador de familia de sesión. |
| Validación de sesión | Cada endpoint protegido comprueba en PostgreSQL que la familia continúe activa; el cierre de sesión y los eventos de replay invalidan también los JWT de esa familia. |
| Refresh token | Token opaco aleatorio de alta entropía; solo se almacena SHA-256; rotación en transacción y revocación de la familia si se reutiliza un token antiguo. |
| Cookies | Refresh token HttpOnly, cookie Secure en producción, SameSite configurable y ruta limitada al área de autenticación. |
| CSRF | Cookie CSRF independiente, prefijo `__Host-` en producción, cabecera obligatoria, reutilización del token válido entre pestañas, comparación en tiempo constante y validación del origen exacto. |
| Google | Verificación del ID token en el servidor, audiencia coincidente y correo verificado. Se bloquea la vinculación automática de una cuenta existente por coincidencia de correo. |
| Autorización | El servidor consulta perfiles y estado actuales, y verifica propiedad antes de modificar publicaciones o recursos. |
| Aprobación profesional | El perfil nace pendiente; solo un administrador distinto del titular puede aprobarlo, rechazarlo o suspenderlo. |
| Base de datos | PostgreSQL directo con `pg`, consultas parametrizadas y restricciones de integridad. |
| HTTP | Helmet, CSP restrictiva, referrer policy, CORS sin comodines y lista de orígenes URL exactos. |
| Producción | Configuración obliga HTTPS para los orígenes y TLS para PostgreSQL cuando `NODE_ENV=production`. |
| Abuso | Limitador general y límites más estrictos para registro e inicio de sesión. |
| Auditoría | Registro, acceso, solicitud y revisión de perfil profesional y mantenimiento de publicaciones. |
| Logs | Identificador de petición, ruta, método, estado y duración; no se registran contraseñas, cookies, JWT ni cabeceras Authorization. |
| Bootstrap administrativo | Comando de un solo uso, sin contraseña predeterminada; no eleva cuentas existentes y se bloquea si ya hay un administrador. |

## Límites pendientes

- Configurar Google OAuth en Google Cloud y definir `GOOGLE_CLIENT_ID` en servidor y `VITE_GOOGLE_CLIENT_ID` en frontend.
- Implementar verificación de correo, recuperación de contraseña y MFA.
- Completar pedidos, cotizaciones, pagos, opiniones y atención privada en PostgreSQL.
- El limitador usa memoria local; antes de escalar a varias instancias debe sustituirse por almacén compartido.
- La suite requiere superar CI en su versión final y luego ampliar pruebas de autorización horizontal/vertical, concurrencia de sesiones y abuso.
- Antes de producción faltan HTTPS del alojamiento, secretos gestionados, TLS de PostgreSQL, copias restaurables, monitorización y procedimiento de respuesta a incidentes.
- No he realizado una auditoría externa de penetración ni un análisis de dependencias de toda la cadena de despliegue.

## Operación segura

- HTTPS obligatorio.
- PostgreSQL con TLS y cuenta de base de datos de mínimo privilegio.
- Secretos aleatorios guardados en el gestor de variables del alojamiento, nunca en Git.
- CORS limitado a los dominios exactos de frontend.
- Rotación de secretos, alertas y revisión periódica de dependencias.
- Copias de seguridad cifradas y restauración comprobada.
- Logs sin contraseñas, tokens, datos privados innecesarios ni información bancaria.
- No se procesan pagos reales ni se almacenan números de tarjeta o CVV.

## Privacidad

Los perfiles, servicios públicos y reseñas deben mostrar únicamente información destinada a publicación. Las solicitudes privadas, mensajes y pedidos futuros tendrán controles de propiedad en cada lectura y escritura. Los datos de verificación profesional se tratarán como privados y con acceso restringido.

## Comprobaciones previas a la entrega

- Cliente A no puede consultar ni modificar datos privados de Cliente B.
- Profesional A no puede modificar publicaciones de Profesional B.
- Un profesional pendiente no puede publicar.
- Un administrador no puede autoaprobar su propio perfil.
- Un token ausente, manipulado, vencido, revocado o desvinculado de una familia activa se rechaza.
- El replay de un refresh token antiguo revoca toda la familia.
- Solicitudes cross-origin no autorizadas y peticiones sin CSRF se rechazan.
- Cuerpos inválidos o excesivos se rechazan.
- Los errores no revelan SQL, stack traces ni secretos.
- No hay credenciales dentro del repositorio.
- Los backups se pueden restaurar.


## Controles añadidos para THAIGAX Shop

- Aceptación contractual de vendedor con snapshot, versión, hash SHA-256 y timestamp.
- La aprobación de vendedor exige confirmación administrativa de verificación de antecedentes tributarios originales. Se persiste UUID del verificador y fecha.
- CSRF en alta, publicación, conexión OAuth, checkout y decisiones administrativas.
- Autorización por propiedad de orden y ocultación de datos de entrega al catálogo público.
- Tokens OAuth cifrados con AES-256-GCM usando una clave externa de 32 bytes.
- Estados OAuth aleatorios guardados como hash y expiración de 10 minutos.
- Webhook HMAC SHA-256, frescura limitada, consulta server-to-server del pago y validación de referencia, monto, moneda y collector.
- Idempotencia de eventos de pago y decremento atómico de stock.
- Checkout bloqueado por variables de entorno mientras no se complete configuración y revisión legal.

### Límites operativos

La comprobación SII es manual; no hay API automática ni carga/retención segura de certificados. No se han integrado DTE, conciliación contable ni reembolsos automáticos. PayPal no está integrado. El checkout no debe habilitarse hasta que un abogado y asesor tributario revisen, entre otros puntos, el DL 825 art. 3 bis y el rol real de la plataforma al procesar pagos.

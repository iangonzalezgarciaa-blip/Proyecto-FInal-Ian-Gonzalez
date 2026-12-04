# 07 — Seguridad y privacidad

## Mi principio de seguridad

No existe una aplicación que pueda garantizar invulnerabilidad. Mi objetivo es reducir la superficie de ataque, aplicar defensa en profundidad, probar los controles y corregir los problemas encontrados.

Tomaré OWASP ASVS nivel 2 como referencia de diseño y verificación para una aplicación que manejará cuentas, pedidos y datos privados. No declararé una certificación ni un cumplimiento completo antes de realizar las evaluaciones correspondientes.

## Controles por capa

| Capa | Medida | Cómo comprobaré su funcionamiento |
|---|---|---|
| Contraseñas | Argon2id con parámetros vigentes y contraseñas nunca reversibles. | Probar registro, acceso correcto e incorrecto y almacenamiento del hash. |
| Sesiones | JWT de acceso breve; renovación rotativa mediante cookie HttpOnly, Secure y SameSite; revocación. | Rechazar tokens vencidos, alterados o revocados y comprobar rotación. |
| Autorización | Comprobar perfiles y propiedad de cada recurso en el servidor. | Probar que una cuenta no accede a pedidos, servicios o solicitudes ajenas. |
| Datos recibidos | Validar cuerpos, parámetros y consultas con esquemas y límites. | Rechazar campos inesperados, formatos inválidos y contenido excesivo. |
| Base de datos | Consultas parametrizadas con `pg`; nunca concatenar entradas del usuario en SQL. | Revisar consultas y probar entradas maliciosas. |
| Navegador | Helmet, política CSP ajustada, protección frente a XSS y cookies seguras. | Revisar cabeceras y mostrar contenido no confiable de forma segura. |
| Origen y CSRF | CORS con lista de orígenes permitidos y validación de origen/CSRF en flujos con cookies. | Rechazar orígenes ajenos y solicitudes cruzadas no autorizadas. |
| Abuso | Límites globales y más estrictos para acceso, recuperación, reservas y publicaciones. | Comprobar respuestas 429 y límites por dirección y cuenta. |
| Archivos | Tipos y tamaños permitidos, nombres aleatorios, almacenamiento aislado y análisis antes de publicar. | Probar formatos falsificados y archivos excesivos. |
| Secretos | Archivos de variables locales fuera del repositorio; secretos de producción en el alojamiento. | Revisar repositorio, historial y registros técnicos. |
| Dependencias | Archivo de bloqueo, auditoría, actualizaciones y eliminación de paquetes innecesarios. | Revisar alertas y registrar decisiones de actualización. |
| Datos personales | Minimización, permisos, plazos de conservación y atención de derechos aplicables. | Probar acceso, rectificación, exportación y supresión cuando corresponda. |
| Operación | HTTPS, copias de seguridad, restauración y registros de acciones sensibles. | Ejecutar y documentar una restauración de respaldo. |

## Seguridad de pagos

Durante los hitos académicos el pago será simulado. No almacenaré números de tarjetas, códigos CVV, claves bancarias ni datos completos de medios de pago.

Cuando exista una operación real, integraré una pasarela externa que permita que la información de pago se procese fuera de THAIGAX. El servidor verificará las notificaciones firmadas y no aceptará los estados de pago enviados por el navegador como fuente de verdad.

## Información privada

Los pedidos, las solicitudes de atención y las consultas profesionales serán privados por defecto. No copiaré información confidencial a los foros ni a los registros técnicos. Las muestras de portafolio necesitarán autorización y anonimización cuando corresponda.

## Servicios jurídicos

Antes de publicar una oferta jurídica verificaré la jurisdicción, la identidad y la habilitación del profesional responsable. Distinguiré el apoyo documental y administrativo de la asesoría y representación reservadas a profesionales habilitados. Para operar en otro país comprobaré los requisitos de ese país.

## Pruebas antes de cada entrega

- Una cuenta no puede leer ni modificar pedidos, solicitudes o favoritos de otra.
- Un proveedor no puede editar publicaciones de otro proveedor.
- Un Director de Juego no puede administrar partidas ajenas.
- Un token ausente, alterado, vencido o revocado no autoriza operaciones.
- Los errores no revelan consultas, rutas internas ni trazas.
- Las consultas a PostgreSQL utilizan parámetros.
- CORS no acepta cualquier origen en producción.
- No hay secretos ni archivos de configuración privada en el repositorio.
- Una reserva no supera el cupo disponible.
- Las operaciones administrativas quedan registradas.
- Las copias de seguridad se pueden restaurar.

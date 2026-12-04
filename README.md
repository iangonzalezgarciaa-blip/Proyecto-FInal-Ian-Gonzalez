# THAIGAX — Servicios, soluciones y comunidad

**Etapa actual: Hito 1 — Diseño y prototipo**

Estoy desarrollando THAIGAX como un espacio digital para contratar servicios, compartir conocimientos y participar en experiencias. Mi objetivo es acercar soluciones profesionales y creativas a personas de Chile y del resto de Latinoamérica, con información clara, precios visibles y atención directa.

## Mi propuesta

Quiero reunir en una sola plataforma tres formas de contratación:

1. **Contratación directa:** servicios con precio, alcance, plazo y entregables definidos.
2. **Solicitud personalizada:** encargos que requieren conversar, evaluar necesidades y preparar una cotización.
3. **Reserva de cupos:** experiencias programadas, como partidas de rol con plazas limitadas.

Además del catálogo, estoy incorporando perfiles, opiniones vinculadas a contrataciones reales, espacios de conversación por especialidad y una mesa de atención mediante solicitudes privadas.

Comenzaré ofreciendo mis propios servicios. La estructura estará preparada para que más adelante pueda incorporar a otros proveedores, profesionales y Directores de Juego.

## Entrega del primer hito

En esta etapa preparé las siete vistas solicitadas por la pauta y amplié el diseño con otras pantallas necesarias para el producto. También definí la navegación pública y privada, las dependencias previstas, el modelo relacional de PostgreSQL, el contrato de la API REST y los criterios iniciales de seguridad.

- [Diseño, alcance y decisiones del proyecto](documentacion/01-alcance-y-requisitos.md)
- [Diseño de interfaz](documentacion/02-diseno-de-interfaz.md)
- [Navegación entre pantallas](documentacion/03-navegacion.md)
- [Dependencias previstas](documentacion/04-dependencias.md)
- [Modelo de datos](documentacion/05-modelo-de-datos.md)
- [Contrato de la API REST](documentacion/06-contrato-api.md)
- [Seguridad y privacidad](documentacion/07-seguridad-y-privacidad.md)
- [Continuidad de los cinco hitos](documentacion/08-continuidad-de-hitos.md)
- [Lista de comprobación del Hito 1](documentacion/lista-comprobacion-hito-1.md)
- [Prototipo navegable](prototipo/index.html)

## Tecnologías que seleccioné

- **Interfaz:** React, Vite, React Router, Context API y Bootstrap.
- **Servidor:** Node.js y Express.
- **Base de datos:** PostgreSQL, utilizando directamente el paquete `pg`.
- **Validación:** Zod.
- **Autenticación:** JWT y contraseñas protegidas con Argon2id.
- **Pruebas:** Supertest y el ejecutor de pruebas integrado de Node.js.

Elegí esta combinación para responder a los requisitos de los hitos siguientes. En particular, utilizaré `pg` directamente para comunicar el servidor con PostgreSQL, tal como exige la pauta del tercer hito.

## Seguridad y pagos

La seguridad será un requisito transversal. Diseñé controles de autenticación, autorización por roles y propiedad de recursos, validación de datos, consultas parametrizadas, protección de cabeceras, límites de solicitudes, gestión de sesiones y auditoría.

No existe una aplicación que pueda garantizar invulnerabilidad. Por eso tomaré OWASP ASVS nivel 2 como referencia de diseño y verificación, y documentaré las pruebas antes de considerar terminada cada funcionalidad.

Durante el proyecto académico los pagos serán simulados. No almacenaré números de tarjetas, códigos de seguridad ni credenciales bancarias. Una futura operación real necesitará una pasarela externa.

## Alcance de esta entrega

El primer hito contiene el diseño, la documentación técnica y un prototipo estático navegable. La autenticación real, la persistencia en la base de datos, las operaciones CRUD y la integración de pagos se desarrollarán y probarán en los hitos correspondientes.

## Mi visión a futuro

Quiero que THAIGAX sea una base reutilizable para futuros proyectos. Por eso estoy separando las funciones comunes —usuarios, proveedores, catálogo, pedidos, pagos, reputación, comunidad y atención— de las especialidades. Esta estructura me permitirá crear más adelante versiones enfocadas en servicios concretos sin tener que reconstruir todo desde cero.

Mi prioridad es ofrecer una experiencia cercana, adaptable a teléfonos y computadores, con condiciones transparentes y responsables identificables.

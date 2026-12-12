# THAIGAX — Servicios, soluciones y comunidad

**Etapa actual: Hito 2 — Frontend implementado y validado**

Estoy desarrollando THAIGAX como un espacio digital para contratar servicios, compartir conocimientos y participar en experiencias. Mi objetivo es acercar soluciones profesionales y creativas a personas de Chile y del resto de Latinoamérica, con información clara, precios visibles y atención directa.

## Mi propuesta

Quiero reunir en una sola plataforma tres formas de contratación:

1. **Contratación directa:** servicios con precio, alcance, plazo y entregables definidos.
2. **Solicitud personalizada:** encargos que requieren conversar, evaluar necesidades y preparar una cotización.
3. **Reserva de cupos:** experiencias programadas, como partidas de rol con plazas limitadas.

Además del catálogo, estoy incorporando perfiles, opiniones vinculadas a contrataciones reales, espacios de conversación por especialidad y una mesa de atención mediante solicitudes privadas.

Comenzaré ofreciendo mis propios servicios. La estructura estará preparada para que más adelante pueda incorporar a otros proveedores, profesionales y Directores de Juego.

## Entrega del primer hito

En la primera etapa preparé las siete vistas solicitadas por la pauta y amplié el diseño con otras pantallas necesarias para el producto. También definí la navegación pública y privada, las dependencias previstas, el modelo relacional de PostgreSQL, el contrato de la API REST y los criterios iniciales de seguridad.

- [Diseño, alcance y decisiones del proyecto](documentacion/01-alcance-y-requisitos.md)
- [Diseño de interfaz](documentacion/02-diseno-de-interfaz.md)
- [Navegación entre pantallas](documentacion/03-navegacion.md)
- [Dependencias previstas](documentacion/04-dependencias.md)
- [Modelo de datos](documentacion/05-modelo-de-datos.md)
- [Contrato de la API REST](documentacion/06-contrato-api.md)
- [Seguridad y privacidad](documentacion/07-seguridad-y-privacidad.md)
- [Continuidad de los cinco hitos](documentacion/08-continuidad-de-hitos.md)
- [Lista de comprobación del Hito 1](documentacion/lista-comprobacion-hito-1.md)
- [Prototipo navegable del Hito 1](prototipo/index.html)

## Desarrollo del segundo hito

Terminé de trasladar el diseño a una aplicación React con Vite, sin eliminar el prototipo estático ni reemplazar las decisiones del primer hito. La aplicación validada se encuentra en `frontend/`.

- [Instrucciones para ejecutar la interfaz](frontend/README.md)
- [Lista de comprobación del Hito 2](documentacion/lista-comprobacion-hito-2.md)

La interfaz incorpora React Router para la navegación, componentes reutilizables que reciben datos mediante propiedades, Hooks y Context API para compartir el estado de sesión demostrativa, carrito, favoritos y publicaciones locales.

## Tecnologías que seleccioné

- **Interfaz:** React, Vite, React Router, Context API, Bootstrap y Lucide.
- **Formularios y validación:** React Hook Form y Zod.
- **Idiomas:** i18next y react-i18next, con español como idioma inicial y preparación para portugués.
- **Servidor — tercer hito:** Node.js y Express.
- **Base de datos:** PostgreSQL, utilizando directamente el paquete `pg`.
- **Autenticación futura:** JWT y contraseñas protegidas con Argon2id.
- **Pruebas futuras:** Supertest y el ejecutor de pruebas integrado de Node.js.

Elegí esta combinación para responder a los requisitos de los hitos. En particular, utilizaré `pg` directamente para comunicar el servidor con PostgreSQL, tal como exige la pauta del tercer hito.

## Seguridad y pagos

La seguridad será un requisito transversal. Diseñé controles de autenticación, autorización por roles y propiedad de recursos, validación de datos, consultas parametrizadas, protección de cabeceras, límites de solicitudes, gestión de sesiones y auditoría.

No existe una aplicación que pueda garantizar invulnerabilidad. Por eso tomaré OWASP ASVS nivel 2 como referencia de diseño y verificación, y documentaré las pruebas antes de considerar terminada cada funcionalidad.

En el Hito 2 el acceso y los roles solo sirven para demostrar la navegación del frontend. No constituyen autenticación ni autorización real. El servidor deberá validar cada operación protegida durante el Hito 3.

Durante el proyecto académico los pagos serán simulados. No almacenaré números de tarjetas, códigos de seguridad ni credenciales bancarias. Una futura operación real necesitará una pasarela externa.

## Alcance del segundo hito

El frontend conserva el diseño visual de THAIGAX y permite recorrer sus principales áreas. Las sesiones, favoritos, carrito y publicaciones de demostración se administran desde Context API. El navegador conserva únicamente el carrito, favoritos y publicaciones de ejemplo; no persiste los datos personales introducidos en los formularios de acceso.

Validé el frontend con una instalación limpia mediante `npm ci --legacy-peer-deps` en Node.js 22.13.0/npm 10.9.2, auditoría de dependencias, ESLint y compilación de Vite. También recorrí los flujos principales con Chromium headless en escritorio y móvil. La evidencia y el alcance de esas pruebas están registrados en la lista de comprobación del Hito 2.

## Mi visión a futuro

Quiero que THAIGAX sea una base reutilizable para futuros proyectos. Por eso estoy separando las funciones comunes —usuarios, proveedores, catálogo, pedidos, pagos, reputación, comunidad y atención— de las especialidades. Esta estructura me permitirá crear más adelante versiones enfocadas en servicios concretos sin tener que reconstruir todo desde cero.

Mi prioridad es ofrecer una experiencia cercana, adaptable a teléfonos y computadores, con condiciones transparentes y responsables identificables.

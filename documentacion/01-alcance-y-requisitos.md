# 01 — Alcance y requisitos de THAIGAX

## Mi objetivo

Estoy diseñando THAIGAX como un espacio digital dirigido a personas de Chile y de Latinoamérica que necesitan contratar servicios, encontrar colaboradores, compartir conocimientos o participar en experiencias. Quiero que la plataforma se distinga por explicar con claridad qué se ofrece, cuánto cuesta, quién responde por el trabajo y qué recibirá el cliente.

Mi propuesta no consiste en competir inicialmente por la cantidad de vendedores. Comenzaré con mis propios servicios y dejaré preparada la estructura para sumar a otros proveedores cuando corresponda.

## Personas y permisos

| Perfil | Qué podrá hacer |
|---|---|
| Visitante | Explorar servicios, perfiles, partidas y conversaciones públicas; crear una cuenta e iniciar sesión. |
| Cliente | Mantener su perfil, contratar, pedir cotizaciones, reservar partidas, pagar en entorno simulado, guardar favoritos, participar en foros y abrir solicitudes privadas de atención. |
| Proveedor | Administrar su perfil, publicar servicios y paquetes, responder cotizaciones y gestionar encargos propios. |
| Director de Juego | Publicar partidas, definir horarios y cupos, gestionar reservas e informar a los jugadores. |
| Moderador | Revisar denuncias y aplicar medidas de moderación de acuerdo con sus permisos. |
| Administrador | Aprobar proveedores y Directores de Juego, administrar categorías, moderar la comunidad y atender solicitudes. |

Una misma cuenta podrá tener más de un perfil autorizado. El servidor comprobará los permisos y la propiedad de cada recurso; no confiaré únicamente en los controles visuales de la interfaz.

## Categorías iniciales

1. Redacción, textos comerciales y posicionamiento en buscadores.
2. Documentos de oficina, informes, planillas y cubicaciones.
3. Diseño gráfico, logotipos e imágenes de productos.
4. Edición de vídeo y contenido audiovisual.
5. Desarrollo de sitios web y corrección de código.
6. Chatbots y automatizaciones básicas.
7. Traducción, revisión y corrección de textos.
8. Apoyo documental, investigación y gestión administrativa.
9. Servicios jurídicos prestados por profesionales habilitados en la jurisdicción correspondiente.
10. Partidas y experiencias de rol.

No publicaré credenciales, opiniones, casos, muestras ni garantías ficticias. En la categoría jurídica distinguiré mi trabajo de apoyo y gestión del ejercicio profesional que corresponda al abogado responsable. Cada oferta jurídica deberá identificar el país, la jurisdicción y al profesional habilitado.

## Formas de contratación

### 1. Contratación directa
Para servicios estandarizados. El cliente selecciona un paquete y revisa precio, alcance, entregables, plazo, revisiones y exclusiones antes de confirmar el pedido.

### 2. Solicitud personalizada
Para encargos que requieren conocer los antecedentes, evaluar la necesidad y preparar una cotización. El trabajo podrá dividirse en etapas con fechas y entregables.

### 3. Reserva de cupo
Para actividades programadas, como partidas de rol. La publicación indicará Director de Juego, sistema, sinopsis, fecha, zona horaria, duración, plazas, precio por persona, requisitos y reglas de cancelación.

## Requisitos funcionales

| Código | Requisito | Prioridad |
|---|---|---|
| RF-01 | Registro, inicio y cierre de sesión. | Alta |
| RF-02 | Perfil de usuario editable. | Alta |
| RF-03 | Catálogo por categorías, buscador y filtros. | Alta |
| RF-04 | Detalle del servicio con alcance, paquetes, precio, plazo, revisiones y condiciones. | Alta |
| RF-05 | Crear, consultar, modificar y retirar servicios y paquetes. | Alta |
| RF-06 | Guardar y retirar favoritos. | Media |
| RF-07 | Crear pedidos y solicitudes de cotización; consultar su avance. | Alta |
| RF-08 | Simular el pago sin almacenar datos de tarjetas. | Alta |
| RF-09 | Espacio privado de trabajo con mensajes, entregas, etapas y estado del pedido. | Media |
| RF-10 | Publicar opiniones únicamente sobre contrataciones elegibles y completadas. | Alta |
| RF-11 | Foros por categoría o servicio, con temas, respuestas, edición y denuncias. | Alta |
| RF-12 | Solicitudes privadas de atención con mensajes y estados. | Alta |
| RF-13 | Publicar partidas, gestionar cupos y reservar plazas. | Alta |
| RF-14 | Panel administrativo para cuentas, proveedores, servicios, pedidos, comunidad y atención. | Alta |
| RF-15 | Permitir varios proveedores y Directores de Juego en el futuro. | Alta |
| RF-16 | Mostrar precios base en dólares estadounidenses y, cuando proceda, referencia local. | Media |
| RF-17 | Preparar la plataforma para español y portugués y distintas zonas horarias. | Media |
| RF-18 | Registrar acciones administrativas y operaciones sensibles. | Alta |

## Requisitos de calidad

- Diseño adaptable a teléfonos, tabletas y computadores.
- Interfaz inicial en español y estructura preparada para portugués.
- Precios base en dólares estadounidenses, guardados como centavos enteros.
- Navegación pública para descubrir contenido y privada para acciones personales.
- Validación en el navegador para facilitar el uso y validación obligatoria en el servidor.
- Permisos por perfil y por propiedad de cada recurso.
- Protección de datos personales y confidencialidad de pedidos y solicitudes.
- Consultas parametrizadas a PostgreSQL mediante `pg`.
- Copias de seguridad y recuperación verificable antes de producción.
- Registros técnicos sin contraseñas, claves ni información privada innecesaria.

## Alcance de este primer hito

En esta etapa entrego el diseño de las pantallas, la navegación, el inventario de dependencias, el modelo de datos y el contrato de la API REST. La interfaz es un prototipo estático: todavía no registra cuentas, no guarda pedidos y no ejecuta operaciones CRUD reales.


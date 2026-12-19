# 01 — Alcance y requisitos de THAIGAX

## Mi objetivo

THAIGAX será una plataforma corporativa de servicios profesionales, creativos y digitales para personas y empresas de Chile y Latinoamérica. Busco que sea un punto de contacto confiable entre quienes necesitan resolver un desafío y profesionales capaces de entregar una solución concreta.

La identidad de la marca será ejecutiva y cercana: azul marino como base, amarillo pastel para destacar acciones y mensajes, superficies claras y contenido visual que ayude a comprender rápidamente cada servicio.

Comenzaré con una oferta acotada y una estructura preparada para incorporar nuevos profesionales. La prioridad es explicar qué incluye cada servicio, quién lo realiza, qué información necesita el cliente y cuáles son los siguientes pasos.

## Personas y perfiles de acceso

| Perfil | Qué podrá hacer |
|---|---|
| Visitante | Explorar servicios, perfiles profesionales y recursos públicos; crear una cuenta e iniciar sesión. |
| Cliente | Mantener su perfil, solicitar propuestas, contratar servicios, guardar favoritos y consultar sus pedidos. |
| Profesional | Administrar su perfil, solicitar la habilitación profesional, publicar servicios aprobados y gestionar encargos propios. |
| Moderador | Revisar denuncias y aplicar medidas de moderación de acuerdo con sus permisos. |
| Administrador | Aprobar perfiles profesionales, administrar categorías, moderar contenidos y atender solicitudes. |

Una misma cuenta podrá tener más de un perfil autorizado. El servidor comprobará la autenticación, el perfil y la propiedad de cada recurso; nunca confiaré únicamente en los controles visuales de la interfaz.

## Categorías iniciales

1. Desarrollo web y soluciones digitales.
2. Diseño gráfico e identidad visual.
3. Redacción, contenidos y posicionamiento en buscadores.
4. Documentos, informes y planillas.
5. Edición de vídeo y contenido audiovisual.
6. Automatización y asistentes digitales.
7. Traducción, revisión y corrección de textos.
8. Apoyo documental, investigación y gestión administrativa.
9. Servicios especializados prestados por profesionales habilitados en la jurisdicción correspondiente.

No publicaré credenciales, opiniones, casos, muestras ni garantías ficticias. En las categorías reguladas distinguiré el apoyo administrativo del ejercicio profesional reservado a personas habilitadas. Cada oferta deberá identificar el país, la jurisdicción y al responsable profesional cuando corresponda.

## Modalidades de contratación

### 1. Contratación directa
Para servicios estandarizados. El cliente revisa el alcance, entregables, precio, plazo, revisiones y exclusiones antes de confirmar el pedido.

### 2. Solicitud personalizada
Para encargos que requieren conocer antecedentes, evaluar necesidades y preparar una propuesta. El trabajo podrá dividirse en etapas con fechas, responsables y entregables definidos.

### 3. Consulta inicial
Para clientes que necesitan orientación antes de definir el servicio adecuado. La consulta permitirá precisar objetivos, prioridades, presupuesto y próximos pasos.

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
| RF-11 | Publicar recursos, temas y respuestas; denunciar contenido inadecuado. | Media |
| RF-12 | Solicitudes privadas de atención con mensajes y estados. | Alta |
| RF-13 | Solicitar una consulta inicial y registrar sus acuerdos. | Media |
| RF-14 | Panel administrativo para cuentas, profesionales, servicios, pedidos, comunidad y atención. | Alta |
| RF-15 | Permitir incorporar múltiples profesionales y especialidades. | Alta |
| RF-16 | Mostrar precios base en dólares estadounidenses y, cuando proceda, referencia local. | Media |
| RF-17 | Preparar la plataforma para español y portugués. | Media |
| RF-18 | Registrar acciones administrativas y operaciones sensibles. | Alta |

## Requisitos de calidad

- Diseño adaptable a teléfonos, tabletas y computadores.
- Interfaz inicial en español y estructura preparada para portugués.
- Precios base en dólares estadounidenses, guardados como centavos enteros.
- Navegación pública para descubrir servicios y privada para acciones personales.
- Validación en el navegador para facilitar el uso y validación obligatoria en el servidor.
- Perfiles de acceso y control de propiedad de cada recurso.
- Protección de datos personales y confidencialidad de pedidos y solicitudes.
- Consultas parametrizadas a PostgreSQL mediante `pg`.
- Copias de seguridad y recuperación verificable antes de producción.
- Registros técnicos sin contraseñas, tokens ni información privada innecesaria.
- Accesibilidad mediante contraste, etiquetas, navegación por teclado y mensajes comprensibles.

## Alcance de la primera etapa

En el Hito 1 entregué el diseño de las pantallas, la navegación, el inventario de dependencias, el modelo relacional de PostgreSQL y el contrato de la API REST. La aplicación React se incorporó en el Hito 2. El backend y la persistencia real se desarrollan en el Hito 3.

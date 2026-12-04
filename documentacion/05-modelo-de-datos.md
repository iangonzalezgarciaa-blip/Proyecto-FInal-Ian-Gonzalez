# 05 — Modelo de datos PostgreSQL

## Observación personal al revisar la rúbrica

Al volver a leer el criterio de diseño de la base de datos, me di cuenta de que había explicado el propósito de algunas tablas sin enumerar todos sus atributos. También había dejado varias relaciones descritas en texto, pero no había distinguido siempre sus claves primarias y foráneas. Para que mi diseño pueda evaluarse de forma directa, completo el diccionario de datos, las claves y las cardinalidades en esta versión.

## Criterios generales que definí

- Utilizaré PostgreSQL con identificadores UUID para las entidades principales.
- Guardaré fechas y horas como TIMESTAMPTZ en UTC. Las partidas conservarán, además, una zona horaria IANA para mostrar correctamente la hora local.
- Guardaré importes como enteros en centavos (BIGINT) y mantendré el código de moneda explícito, inicialmente USD.
- Declararé claves primarias, claves foráneas, restricciones UNIQUE, comprobaciones e índices según corresponda.
- No confiaré en los precios enviados por el navegador: el servidor volverá a consultar el precio vigente al crear un pedido.
- Conservaré una copia de los datos comerciales aceptados en cada pedido para no alterar el historial si después cambia una publicación.
- Aplicaré borrado lógico o archivado cuando existan pedidos, pagos, reservas o conversaciones que deban conservarse.
- No almacenaré números completos de tarjetas, códigos de seguridad ni claves bancarias.

## Diccionario de datos

En las siguientes tablas indico los atributos, sus tipos orientativos de PostgreSQL y las restricciones relevantes. PK identifica la clave primaria, FK una clave foránea y UK una restricción de unicidad. NOT NULL, DEFAULT y CHECK indican reglas de integridad previstas.

### 1. Identidad, permisos y sesiones

| Tabla | Atributos y restricciones |
|---|---|
| **usuarios** | **id UUID PK**; nombre_visible VARCHAR(80) NOT NULL; correo_normalizado VARCHAR(254) NOT NULL UK; hash_contrasena TEXT NOT NULL; pais_codigo CHAR(2); zona_horaria VARCHAR(60); preferencias JSONB NOT NULL DEFAULT '{}'; estado VARCHAR(20) NOT NULL DEFAULT 'activo'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **roles** | **id UUID PK**; codigo VARCHAR(40) NOT NULL UK; nombre VARCHAR(80) NOT NULL; descripcion TEXT. |
| **usuarios_roles** | **id_usuario UUID FK → usuarios.id NOT NULL**; **id_rol UUID FK → roles.id NOT NULL**; asignado_en TIMESTAMPTZ NOT NULL DEFAULT now(); PK compuesta (id_usuario, id_rol). |
| **sesiones_renovacion** | **id UUID PK**; id_usuario UUID FK → usuarios.id NOT NULL; hash_token TEXT NOT NULL UK; familia_token UUID NOT NULL; creado_en TIMESTAMPTZ NOT NULL DEFAULT now(); vence_en TIMESTAMPTZ NOT NULL; revocada_en TIMESTAMPTZ; rotada_en TIMESTAMPTZ. |

### 2. Proveedores, verificaciones y catálogo

| Tabla | Atributos y restricciones |
|---|---|
| **proveedores** | **id UUID PK**; id_usuario UUID FK → usuarios.id NOT NULL UK; alias VARCHAR(60) NOT NULL UK; nombre_publico VARCHAR(100) NOT NULL; descripcion TEXT; estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **verificaciones_proveedor** | **id UUID PK**; id_proveedor UUID FK → proveedores.id NOT NULL; tipo VARCHAR(40) NOT NULL; pais_codigo CHAR(2); referencia_credencial VARCHAR(160); referencia_evidencia_privada TEXT; estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'; id_revisor UUID FK → usuarios.id; observacion TEXT; solicitada_en TIMESTAMPTZ NOT NULL DEFAULT now(); revisada_en TIMESTAMPTZ. |
| **categorias** | **id UUID PK**; id_categoria_padre UUID FK → categorias.id (permite jerarquía); alias VARCHAR(80) NOT NULL UK; nombre VARCHAR(100) NOT NULL; descripcion TEXT; orden SMALLINT NOT NULL DEFAULT 0; activa BOOLEAN NOT NULL DEFAULT TRUE. |
| **servicios** | **id UUID PK**; id_proveedor UUID FK → proveedores.id NOT NULL; id_categoria UUID FK → categorias.id NOT NULL; alias VARCHAR(120) NOT NULL UK; titulo VARCHAR(120) NOT NULL; resumen VARCHAR(240) NOT NULL; descripcion TEXT NOT NULL; modalidad VARCHAR(20) NOT NULL; estado VARCHAR(20) NOT NULL DEFAULT 'borrador'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **paquetes_servicio** | **id UUID PK**; id_servicio UUID FK → servicios.id NOT NULL; nombre VARCHAR(40) NOT NULL; descripcion TEXT; precio_centavos BIGINT NOT NULL CHECK (precio_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; dias_entrega INTEGER NOT NULL CHECK (dias_entrega > 0); revisiones_incluidas SMALLINT NOT NULL DEFAULT 0 CHECK (revisiones_incluidas >= 0); entregables JSONB NOT NULL DEFAULT '[]'; condiciones TEXT; activo BOOLEAN NOT NULL DEFAULT TRUE; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **alcances_profesionales** | **id UUID PK**; id_servicio UUID FK → servicios.id NOT NULL; pais_codigo CHAR(2) NOT NULL; jurisdiccion VARCHAR(120) NOT NULL; tipo_servicio VARCHAR(80) NOT NULL; responsable_nombre VARCHAR(120); responsable_profesion VARCHAR(100); referencia_habilitacion VARCHAR(160); habilitacion_verificada BOOLEAN NOT NULL DEFAULT FALSE; observaciones TEXT. |

### 3. Pedidos, etapas, pagos y reputación

| Tabla | Atributos y restricciones |
|---|---|
| **pedidos** | **id UUID PK**; id_cliente UUID FK → usuarios.id NOT NULL; id_proveedor UUID FK → proveedores.id NOT NULL; requisitos_cliente TEXT NOT NULL; version_condiciones_aceptadas VARCHAR(40) NOT NULL; estado VARCHAR(24) NOT NULL; total_centavos BIGINT NOT NULL CHECK (total_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **elementos_pedido** | **id UUID PK**; id_pedido UUID FK → pedidos.id NOT NULL; id_paquete UUID FK → paquetes_servicio.id (referencia histórica, puede quedar nula si se retira el paquete); titulo_snapshot VARCHAR(120) NOT NULL; descripcion_snapshot TEXT NOT NULL; condiciones_snapshot JSONB NOT NULL; cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad > 0); precio_unitario_centavos BIGINT NOT NULL CHECK (precio_unitario_centavos >= 0); total_centavos BIGINT NOT NULL CHECK (total_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; dias_entrega INTEGER NOT NULL; revisiones_incluidas SMALLINT NOT NULL. |
| **etapas_pedido** | **id UUID PK**; id_pedido UUID FK → pedidos.id NOT NULL; numero SMALLINT NOT NULL; nombre VARCHAR(100) NOT NULL; descripcion TEXT; estado VARCHAR(24) NOT NULL; importe_centavos BIGINT CHECK (importe_centavos >= 0); fecha_inicio TIMESTAMPTZ; fecha_limite TIMESTAMPTZ; fecha_entrega TIMESTAMPTZ; fecha_aprobacion TIMESTAMPTZ; UK (id_pedido, numero). |
| **intentos_pago** | **id UUID PK**; id_pedido UUID FK → pedidos.id NOT NULL; proveedor_pago VARCHAR(40) NOT NULL; referencia_externa VARCHAR(160); importe_centavos BIGINT NOT NULL CHECK (importe_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; estado VARCHAR(24) NOT NULL; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **resenas** | **id UUID PK**; id_pedido UUID FK → pedidos.id NOT NULL; id_autor UUID FK → usuarios.id NOT NULL; puntuacion SMALLINT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5); comentario TEXT; estado VARCHAR(20) NOT NULL DEFAULT 'publicada'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); UK (id_pedido) para permitir una sola reseña por pedido elegible. |
| **favoritos** | **id_usuario UUID FK → usuarios.id NOT NULL**; **id_servicio UUID FK → servicios.id NOT NULL**; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); PK compuesta (id_usuario, id_servicio). |

### 4. Comunidad, atención y partidas

| Tabla | Atributos y restricciones |
|---|---|
| **espacios_comunidad** | **id UUID PK**; id_categoria UUID FK → categorias.id; slug VARCHAR(100) NOT NULL UK; nombre VARCHAR(120) NOT NULL; descripcion TEXT; estado VARCHAR(20) NOT NULL DEFAULT 'activo'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **temas_comunidad** | **id UUID PK**; id_espacio UUID FK → espacios_comunidad.id NOT NULL; id_autor UUID FK → usuarios.id NOT NULL; titulo VARCHAR(180) NOT NULL; contenido TEXT NOT NULL; estado VARCHAR(20) NOT NULL DEFAULT 'publicado'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **respuestas_comunidad** | **id UUID PK**; id_tema UUID FK → temas_comunidad.id NOT NULL; id_autor UUID FK → usuarios.id NOT NULL; id_respuesta_padre UUID FK → respuestas_comunidad.id (respuesta opcional a otra respuesta); contenido TEXT NOT NULL; estado VARCHAR(20) NOT NULL DEFAULT 'publicada'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **denuncias_contenido** | **id UUID PK**; id_reportante UUID FK → usuarios.id NOT NULL; tipo_contenido VARCHAR(30) NOT NULL; id_contenido UUID NOT NULL; motivo VARCHAR(80) NOT NULL; detalle TEXT; estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'; id_moderador UUID FK → usuarios.id; resolucion TEXT; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_resolucion TIMESTAMPTZ. id_contenido se valida según tipo_contenido en la lógica del servidor, porque puede apuntar a distintas tablas. |
| **solicitudes_atencion** | **id UUID PK**; id_creador UUID FK → usuarios.id NOT NULL; id_asignado UUID FK → usuarios.id; asunto VARCHAR(160) NOT NULL; categoria VARCHAR(60) NOT NULL; prioridad VARCHAR(16) NOT NULL DEFAULT 'normal'; estado VARCHAR(20) NOT NULL DEFAULT 'abierta'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_cierre TIMESTAMPTZ. |
| **mensajes_atencion** | **id UUID PK**; id_solicitud UUID FK → solicitudes_atencion.id NOT NULL; id_autor UUID FK → usuarios.id NOT NULL; contenido TEXT NOT NULL; tipo VARCHAR(20) NOT NULL DEFAULT 'mensaje' (mensaje visible o nota interna autorizada); fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **partidas** | **id UUID PK**; id_proveedor UUID FK → proveedores.id NOT NULL; titulo VARCHAR(140) NOT NULL; sistema VARCHAR(100) NOT NULL; descripcion TEXT NOT NULL; fecha_inicio TIMESTAMPTZ NOT NULL; zona_horaria VARCHAR(60) NOT NULL; duracion_minutos INTEGER NOT NULL CHECK (duracion_minutos > 0); cupo_maximo SMALLINT NOT NULL CHECK (cupo_maximo > 0); precio_centavos BIGINT NOT NULL CHECK (precio_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; requisitos JSONB NOT NULL DEFAULT '[]'; estado VARCHAR(20) NOT NULL DEFAULT 'borrador'; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(). |
| **reservas_partida** | **id UUID PK**; id_partida UUID FK → partidas.id NOT NULL; id_usuario UUID FK → usuarios.id NOT NULL; estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'; precio_snapshot_centavos BIGINT NOT NULL CHECK (precio_snapshot_centavos >= 0); moneda CHAR(3) NOT NULL DEFAULT 'USD'; fecha_reserva TIMESTAMPTZ NOT NULL DEFAULT now(); fecha_cancelacion TIMESTAMPTZ; UK (id_partida, id_usuario) para impedir reservas duplicadas de la misma cuenta en una partida. |
| **registros_auditoria** | **id UUID PK**; id_actor UUID FK → usuarios.id; accion VARCHAR(100) NOT NULL; tipo_entidad VARCHAR(60) NOT NULL; id_entidad UUID; detalle JSONB NOT NULL DEFAULT '{}'; id_solicitud UUID; fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(). |

## Relaciones y cardinalidades

Defino las relaciones principales de la siguiente manera:

| Relación | Cardinalidad | Implementación |
|---|---|---|
| Usuario — Proveedor | 1:0..1 | proveedores.id_usuario es FK y UNIQUE. Una cuenta puede solicitar un único perfil de proveedor. |
| Usuario — Roles | N:M | usuarios_roles une ambas tablas mediante una clave primaria compuesta. |
| Usuario — Sesiones de renovación | 1:N | Cada sesión pertenece a una cuenta. |
| Proveedor — Verificaciones | 1:N | Una solicitud de proveedor puede tener varias verificaciones o revisiones. |
| Categoría — Subcategorías | 1:N | categorias.id_categoria_padre referencia a la misma tabla. |
| Proveedor — Servicios | 1:N | Cada publicación pertenece a un proveedor. |
| Categoría — Servicios | 1:N | Cada servicio se clasifica en una categoría. |
| Servicio — Paquetes | 1:N | Cada paquete pertenece a un servicio. |
| Servicio — Alcances profesionales | 1:N | Un servicio puede declarar alcances distintos por país o jurisdicción. |
| Usuario — Pedidos como cliente | 1:N | pedidos.id_cliente identifica al comprador. |
| Proveedor — Pedidos | 1:N | pedidos.id_proveedor identifica al responsable de la prestación. |
| Pedido — Elementos | 1:N | Un pedido contiene uno o más elementos contratados. |
| Pedido — Etapas | 1:N | Un pedido puede dividirse en etapas ordenadas. |
| Pedido — Intentos de pago | 1:N | Se conserva el historial de intentos de pago o simulación. |
| Pedido — Reseñas | 1:0..1 | Un pedido puede tener cero o una reseña; la clave única sobre id_pedido evita reseñas duplicadas. |
| Usuario — Servicios favoritos | N:M | favoritos resuelve la relación entre usuarios y servicios. |
| Categoría — Espacios de comunidad | 1:N | Un espacio puede asociarse a una categoría; la asociación puede ser nula. |
| Espacio — Temas | 1:N | Cada tema pertenece a un espacio. |
| Tema — Respuestas | 1:N | Cada respuesta pertenece a un tema. |
| Respuesta — Respuesta padre | 1:N | Permite respuestas anidadas mediante una FK a la misma tabla. |
| Usuario — Temas y respuestas | 1:N | Cada publicación identifica a su autor. |
| Usuario — Denuncias | 1:N | Se registra quién reportó y quién revisó el contenido. |
| Usuario — Solicitudes de atención | 1:N | Cada solicitud tiene un creador y puede tener una persona asignada. |
| Solicitud — Mensajes | 1:N | Cada mensaje pertenece a una solicitud privada. |
| Proveedor — Partidas | 1:N | El proveedor o Director de Juego aprobado administra sus partidas. |
| Partida — Reservas | 1:N | Cada reserva pertenece a una partida. |
| Usuario — Reservas | 1:N | Cada reserva identifica a su participante. |
| Usuario — Registros de auditoría | 1:N | El actor puede quedar asociado a sus acciones registradas. |

## Reglas de integridad y seguridad de los datos

1. El correo normalizado, el alias del proveedor y los alias públicos definidos como únicos no podrán repetirse.
2. Las relaciones entre usuarios y roles no admitirán asignaciones duplicadas.
3. Un proveedor solo podrá modificar servicios y paquetes de su propiedad; la autorización se comprobará en el servidor.
4. El servidor recalculará el precio del pedido a partir del paquete vigente y guardará una copia de los datos y condiciones aceptados.
5. Las reseñas se admitirán únicamente para pedidos completados y elegibles. La aplicación verificará que el autor sea el comprador.
6. Las reservas confirmadas no podrán superar el cupo. La creación o confirmación se ejecutará en una transacción con bloqueo adecuado.
7. Las solicitudes y mensajes de atención serán visibles solo para su creador, la persona asignada y el personal expresamente autorizado.
8. Las notas internas de atención no se expondrán al cliente.
9. Los cambios sensibles de cuenta, permisos, publicaciones, pedidos, pagos, reservas y moderación se registrarán en auditoría.
10. Los pedidos, pagos y reservas conservarán trazabilidad; se preferirá el archivado o cambio de estado frente al borrado físico.
11. Los datos de tarjetas y códigos de seguridad no formarán parte de este modelo.
12. Las evidencias de verificación y documentación profesional se tratarán como referencias privadas, con acceso restringido y política de conservación.

## Índices previstos

Además de las claves primarias y restricciones únicas, crearé índices para las consultas frecuentes:

- servicios(id_categoria, estado) y servicios(id_proveedor, estado).
- pedidos(id_cliente, fecha_creacion) y pedidos(id_proveedor, fecha_creacion).
- etapas_pedido(id_pedido, numero).
- reservas_partida(id_partida, estado).
- temas_comunidad(id_espacio, fecha_creacion).
- mensajes_atencion(id_solicitud, fecha_creacion).
- sesiones_renovacion(id_usuario, vence_en).

Las claves únicas indicadas en el diccionario también crearán sus índices correspondientes en PostgreSQL.

## Lectura del diagrama

El archivo ../diagramas/modelo-relacional.svg muestra una vista general de las entidades y sus vínculos principales. La fuente editable está en ../diagramas/modelo-relacional.dot. Para la revisión de atributos completos, claves y cardinalidades, este diccionario es la referencia detallada.

## Preparación para futuras versiones

Separé el núcleo reutilizable —cuentas, roles, proveedores, catálogo, pedidos, pagos, reputación, comunidad y atención— de las características de cada especialidad. Así puedo incorporar nuevas categorías de servicios y más Directores de Juego sin tener que rediseñar la estructura básica del marketplace.

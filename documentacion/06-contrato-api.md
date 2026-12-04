# 06 — Contrato de datos de la API REST

## Observación personal al revisar la rúbrica

Al volver a comparar mi entrega con la rúbrica, detecté que había documentado las rutas, los métodos HTTP y varios ejemplos, pero no había especificado de manera uniforme el cuerpo de entrada y la respuesta de cada operación. Para cerrar esa diferencia, completo este contrato con los campos, tipos, reglas y estructuras request/response. También mantengo el archivo OpenAPI para que la especificación pueda revisarse con una herramienta compatible.

## Convenciones generales

- Dirección base: /api/v1.
- Formato de intercambio: JSON con codificación UTF-8, salvo respuestas 204 que no incluyen cuerpo.
- Identificadores: UUID.
- Fechas: ISO 8601; el servidor las guarda en UTC.
- Paginación: parámetros pagina y limite, con valores predeterminados 1 y 20, y límite máximo 100.
- Autenticación: token JWT de acceso en Authorization: Bearer. La renovación se realiza mediante una cookie HttpOnly, Secure y SameSite configurada por el servidor.
- Moneda: importe expresado en centavos enteros y código de moneda de tres letras, inicialmente USD.
- Todas las entradas se validan en el servidor. Los campos no declarados se rechazan en los cuerpos donde se aplique validación estricta.
- Las rutas privadas comprueban autenticación, estado de cuenta, rol, propiedad del recurso y permisos específicos. La interfaz no sustituye la autorización del servidor.

## Envoltura común de las respuestas

### Respuesta correcta de un recurso

```json
{
  "datos": {
    "id": "uuid",
    "estado": "activo"
  },
  "meta": {
    "idSolicitud": "uuid"
  }
}
```

### Respuesta correcta de un listado

```json
{
  "datos": [],
  "paginacion": {
    "pagina": 1,
    "limite": 20,
    "total": 0
  },
  "meta": {
    "idSolicitud": "uuid"
  }
}
```

### Respuesta de error

```json
{
  "error": {
    "codigo": "DATOS_INVALIDOS",
    "mensaje": "Revisa los campos enviados.",
    "detalles": [
      {
        "campo": "correo",
        "problema": "El formato del correo no es válido."
      }
    ]
  },
  "meta": {
    "idSolicitud": "uuid"
  }
}
```

Las respuestas 204 no contienen JSON. Cuando una solicitud no está autenticada se responde 401; cuando la cuenta no tiene permiso, 403; cuando el recurso no existe o no puede revelarse a esa cuenta, 404; cuando hay conflicto de estado, duplicidad o falta de cupo, 409; y cuando se excede el límite de solicitudes, 429.

## Contrato de entrada por operación

En las tablas siguientes, “sin cuerpo” significa que la operación no envía JSON. Los parámetros de ruta y consulta se indican por separado.

### 1. Cuentas y sesiones

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| POST /usuarios/registro | Público | RegistroUsuario: nombreVisible, correo, contrasena. | 201 UsuarioSesion: usuario creado y token de acceso. |
| POST /usuarios/inicio-sesion | Público | AccesoUsuario: correo, contrasena. | 200 Sesion: usuario autenticado y token de acceso; cookie de renovación en cabecera Set-Cookie. |
| POST /usuarios/renovar-sesion | Cookie de renovación | Sin cuerpo; cookie refreshToken obligatoria. | 200 Sesion: nuevo token de acceso y nueva cookie rotada. |
| POST /usuarios/cerrar-sesion | Autenticado | Sin cuerpo; token de acceso y cookie de renovación cuando exista. | 204 Sin cuerpo; sesión revocada. |
| GET /usuarios/mi-perfil | Autenticado | Sin cuerpo. | 200 PerfilUsuario. |
| PATCH /usuarios/mi-perfil | Autenticado | ActualizarPerfilUsuario: nombreVisible y preferencias permitidas. | 200 PerfilUsuario actualizado. |

### 2. Categorías y proveedores

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /categorias | Público | Consulta opcional: pagina, limite. | 200 ListaCategorias. |
| POST /categorias | Administrador | NuevaCategoria: nombre, alias, descripcion opcional, idCategoriaPadre opcional, orden opcional. | 201 Categoria. |
| PATCH /categorias/{idCategoria} | Administrador | idCategoria en ruta; ActualizarCategoria: nombre, alias, descripcion, idCategoriaPadre, orden o activa, todos opcionales. | 200 Categoria actualizada. |
| DELETE /categorias/{idCategoria} | Administrador | idCategoria en ruta. | 204 Sin cuerpo; categoría desactivada si no rompe referencias. |
| GET /proveedores/{alias} | Público | alias en ruta. | 200 ProveedorPublico. |
| POST /proveedores | Autenticado | NuevoProveedor: alias, nombrePublico, descripcion. | 201 Proveedor con estado pendiente de revisión. |
| PATCH /proveedores/mi-perfil | Proveedor propietario | ActualizarProveedor: nombrePublico y descripcion. | 200 Proveedor actualizado. |

### 3. Servicios y paquetes

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /servicios | Público | Consulta: texto, categoria, modalidad, pagina, limite y orden. | 200 ListaServicios. |
| GET /servicios/{idServicio} | Público | idServicio UUID en ruta. | 200 ServicioDetalle. |
| POST /servicios | Proveedor aprobado | NuevoServicio: idCategoria, titulo, resumen, descripcion, modalidad y paquetes. | 201 ServicioDetalle creado. |
| PATCH /servicios/{idServicio} | Propietario o administrador | idServicio en ruta; ActualizarServicio: titulo, resumen, descripcion, idCategoria, modalidad o estado permitido. | 200 ServicioDetalle actualizado. |
| DELETE /servicios/{idServicio} | Propietario o administrador | idServicio en ruta. | 204 Sin cuerpo; publicación archivada. |
| POST /servicios/{idServicio}/paquetes | Propietario o administrador | idServicio en ruta; NuevoPaquete: nombre, descripcion, precioUsdCentavos, diasEntrega, revisionesIncluidas, entregables y condiciones. | 201 Paquete. |
| PATCH /paquetes/{idPaquete} | Propietario o administrador | idPaquete en ruta; ActualizarPaquete: campos de NuevoPaquete, todos opcionales. | 200 Paquete actualizado. |
| DELETE /paquetes/{idPaquete} | Propietario o administrador | idPaquete en ruta. | 204 Sin cuerpo; paquete desactivado. |

### 4. Pedidos, pagos y etapas

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| POST /pedidos | Cliente autenticado | NuevoPedido: idPaquete, requisitos y versionCondicionesAceptadas. | 201 PedidoDetalle creado con copia de precio y condiciones. |
| GET /pedidos | Usuario relacionado | Consulta opcional: estado, pagina y limite. | 200 ListaPedidos del comprador o proveedor relacionado. |
| GET /pedidos/{idPedido} | Usuario relacionado | idPedido UUID en ruta. | 200 PedidoDetalle autorizado. |
| POST /pedidos/{idPedido}/intentos-de-pago | Comprador del pedido | idPedido en ruta; NuevoIntentoPago: resultadoSimulado solicitado (aprobado o rechazado) para la prueba académica. | 201 IntentoPago con estado y referencia de simulación. |
| PATCH /pedidos/{idPedido}/etapas/{idEtapa} | Proveedor relacionado | idPedido e idEtapa en ruta; ActualizarEtapaPedido: estado y, cuando corresponda, descripcionEntrega. | 200 EtapaPedido actualizada. |

El cliente nunca define el total definitivo. El servidor vuelve a consultar el paquete, valida su estado y calcula el importe. La simulación no acepta números de tarjeta ni códigos de seguridad.

### 5. Favoritos y opiniones

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /favoritos | Autenticado | Consulta opcional: pagina y limite. | 200 ListaFavoritos propios. |
| POST /favoritos | Autenticado | NuevoFavorito: idServicio UUID. | 201 Favorito creado. |
| DELETE /favoritos/{idServicio} | Propietario | idServicio UUID en ruta. | 204 Sin cuerpo; favorito eliminado. |
| GET /servicios/{idServicio}/resenas | Público | idServicio UUID en ruta; consulta pagina y limite. | 200 ListaResenas válidas. |
| POST /pedidos/{idPedido}/resena | Comprador elegible | idPedido en ruta; NuevaResena: puntuacion entre 1 y 5 y comentario opcional. | 201 Resena creada. |

### 6. Comunidad

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /foros | Público | Consulta opcional: pagina y limite. | 200 ListaForos. |
| GET /foros/{idForo}/temas | Público | idForo en ruta; consulta pagina y limite. | 200 ListaTemas. |
| POST /foros/{idForo}/temas | Autenticado | idForo en ruta; NuevoTema: titulo y contenido. | 201 Tema creado. |
| GET /temas/{idTema}/respuestas | Público | idTema en ruta; consulta pagina y limite. | 200 ListaRespuestas. |
| POST /temas/{idTema}/respuestas | Autenticado | idTema en ruta; NuevaRespuesta: contenido e idRespuestaPadre opcional. | 201 Respuesta creada. |
| PATCH /respuestas/{idRespuesta} | Autor o moderador | idRespuesta en ruta; ActualizarRespuesta: contenido. | 200 Respuesta actualizada. |
| DELETE /respuestas/{idRespuesta} | Autor o moderador | idRespuesta en ruta. | 204 Sin cuerpo; respuesta retirada lógicamente. |

### 7. Partidas y reservas

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /partidas | Público | Consulta: sistema, fechaDesde, fechaHasta, pagina y limite. | 200 ListaPartidas. |
| GET /partidas/{idPartida} | Público | idPartida UUID en ruta. | 200 PartidaDetalle. |
| POST /partidas | Director de Juego aprobado | NuevaPartida: titulo, sistema, descripcion, fechaInicio, zonaHoraria, duracionMinutos, cupoMaximo, precioUsdCentavos y requisitos. | 201 Partida creada. |
| PATCH /partidas/{idPartida} | Propietario o administrador | idPartida en ruta; ActualizarPartida: campos de NuevaPartida, todos opcionales. | 200 Partida actualizada. |
| DELETE /partidas/{idPartida} | Propietario o administrador | idPartida en ruta. | 204 Sin cuerpo; partida cancelada conservando reservas. |
| POST /partidas/{idPartida}/reservas | Autenticado | idPartida en ruta; sin cuerpo. | 201 Reserva creada con precio guardado; 409 si no hay cupos. |
| GET /mis-reservas | Autenticado | Consulta opcional: estado, pagina y limite. | 200 ListaReservas propias. |

### 8. Atención personalizada

El campo descripcion recibido al crear una solicitud se guarda como el primer registro de mensajes_atencion. El servidor crea la solicitud y su primer mensaje dentro de una misma transacción, para no dejar casos abiertos sin su descripción inicial.

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /solicitudes-atencion | Creador o personal autorizado | Consulta opcional: estado, pagina y limite. | 200 ListaSolicitudes visibles para la cuenta. |
| POST /solicitudes-atencion | Autenticado | NuevaSolicitudAtencion: asunto, categoria, descripcion y prioridad opcional. | 201 SolicitudAtencion creada. |
| GET /solicitudes-atencion/{idSolicitud} | Creador o personal autorizado | idSolicitud UUID en ruta. | 200 DetalleSolicitudAtencion con mensajes autorizados. |
| POST /solicitudes-atencion/{idSolicitud}/mensajes | Participante autorizado | idSolicitud en ruta; NuevoMensajeAtencion: contenido. | 201 MensajeAtencion creado. |
| PATCH /solicitudes-atencion/{idSolicitud} | Personal autorizado | idSolicitud en ruta; ActualizarSolicitudAtencion: estado, prioridad o idAsignado. | 200 SolicitudAtencion actualizada. |

### 9. Salud del servidor

| Método y ruta | Acceso | Request | Response |
|---|---|---|---|
| GET /salud | Público | Sin cuerpo ni parámetros obligatorios. | 200 EstadoServidor con estado y fecha. |

## Definición de los principales cuerpos request

Los esquemas completos y sus restricciones también están definidos en documentacion/contrato-api.yaml. Resumo aquí los campos que acepta cada grupo para facilitar la revisión:

| Esquema | Campos y tipos |
|---|---|
| RegistroUsuario | nombreVisible: string (2–80); correo: string email; contrasena: string (12–128). |
| AccesoUsuario | correo: string email; contrasena: string. |
| ActualizarPerfilUsuario | nombreVisible: string (2–80); pais: string de dos letras; zonaHoraria: string. Al menos un campo. |
| NuevaCategoria | nombre: string; alias: string; descripcion: string opcional; idCategoriaPadre: UUID opcional; orden: integer opcional. |
| ActualizarCategoria | nombre, alias, descripcion, idCategoriaPadre, orden y activa; todos opcionales, al menos uno. |
| NuevoProveedor | alias: string; nombrePublico: string; descripcion: string. |
| ActualizarProveedor | nombrePublico: string y descripcion: string; al menos uno. |
| NuevoServicio | idCategoria: UUID; titulo: string (5–120); resumen: string (máximo 240); descripcion: string (20–12000); modalidad: remota, hibrida o programada; paquetes: 1 a 3 paquetes. |
| NuevoPaquete | nombre: string; descripcion: string opcional; precioUsdCentavos: integer no negativo; diasEntrega: integer mayor que cero; revisionesIncluidas: integer no negativo; entregables: arreglo de strings; condiciones: string opcional. |
| ActualizarServicio / ActualizarPaquete | Campos permitidos de su esquema de creación; todos opcionales y al menos uno. |
| NuevoPedido | idPaquete: UUID; requisitos: string; versionCondicionesAceptadas: string. |
| NuevoIntentoPago | resultadoSimulado: aprobado o rechazado. Solo para el entorno académico. |
| ActualizarEtapaPedido | estado: pendiente, en_progreso, entregada o aprobada; descripcionEntrega: string opcional. |
| NuevoFavorito | idServicio: UUID. |
| NuevaResena | puntuacion: integer de 1 a 5; comentario: string opcional. |
| NuevoTema | titulo: string (5–180); contenido: string. |
| NuevaRespuesta | contenido: string; idRespuestaPadre: UUID opcional. |
| ActualizarRespuesta | contenido: string. |
| NuevaPartida | titulo, sistema, descripcion, fechaInicio ISO 8601, zonaHoraria IANA, duracionMinutos, cupoMaximo, precioUsdCentavos y requisitos. |
| NuevaSolicitudAtencion | asunto: string; categoria: string; descripcion: string; prioridad opcional. |
| NuevoMensajeAtencion | contenido: string. |
| ActualizarSolicitudAtencion | estado, prioridad o idAsignado; al menos un campo. |

## Definición de las principales respuestas response

Todas las respuestas con cuerpo utilizan la envoltura común datos y meta, o datos, paginacion y meta cuando corresponda. El contenido de datos sigue estos esquemas:

| Esquema de respuesta | Campos principales |
|---|---|
| UsuarioSesion | usuario (id, nombreVisible, correo) y tokenAcceso. El token de renovación se envía mediante cookie protegida, no en el JSON. |
| PerfilUsuario | id, nombreVisible, correo, pais, zonaHoraria, fechaCreacion y preferencias. |
| Categoria | id, idCategoriaPadre, nombre, alias, descripcion, orden y activa. |
| ProveedorPublico | id, alias, nombrePublico, descripcion y estadoPublicacion; no incluye evidencias privadas. |
| ServicioResumen | id, titulo, resumen, categoria, proveedor, precioDesdeCentavos, moneda, modalidad y estado. |
| ServicioDetalle | campos de ServicioResumen, descripcion, paquetes, alcances y condiciones de publicación. |
| Paquete | id, idServicio, nombre, descripcion, precioUsdCentavos, diasEntrega, revisionesIncluidas, entregables y condiciones. |
| PedidoResumen | id, estado, totalCentavos, moneda, fechaCreacion y rolDeLaCuenta. |
| PedidoDetalle | campos de PedidoResumen, comprador y proveedor autorizados, elementos con snapshot, etapas e historial de pago visible para la cuenta. |
| IntentoPago | id, estado, importeCentavos, moneda, referencia de simulación y fechaCreacion. |
| EtapaPedido | id, numero, nombre, descripcion, estado, fechaLimite y fechaEntrega. |
| Favorito | idServicio, titulo, precioDesdeCentavos, moneda y fechaCreacion. |
| Resena | id, idPedido, autorPublico, puntuacion, comentario y fechaCreacion. |
| Foro | id, nombre, slug, descripcion y cantidadTemas. |
| Tema | id, idForo, titulo, contenido, autorPublico, cantidadRespuestas y fechaCreacion. |
| Respuesta | id, idTema, idRespuestaPadre, contenido, autorPublico y fechaCreacion. |
| PartidaDetalle | id, titulo, sistema, descripcion, director, fechaInicio, zonaHoraria, duracionMinutos, cupoMaximo, cuposDisponibles, precioCentavos, moneda, requisitos y estado. |
| Reserva | id, idPartida, estado, precioSnapshotCentavos, moneda y fechaReserva. |
| SolicitudAtencion | id, asunto, categoria, prioridad, estado, fechaCreacion, fechaActualizacion y mensajes autorizados. |
| MensajeAtencion | id, idSolicitud, autor, contenido, fechaCreacion; nunca incluye notas internas para usuarios no autorizados. |
| EstadoServidor | estado y fecha. |

## Códigos HTTP previstos

| Código | Significado |
|---|---|
| 200 | Solicitud correcta con respuesta. |
| 201 | Recurso creado. |
| 204 | Operación correcta sin cuerpo de respuesta. |
| 400 | Solicitud mal formada o parámetros inválidos. |
| 401 | Falta autenticación válida. |
| 403 | La cuenta no tiene permiso. |
| 404 | Recurso inexistente o no visible para esa cuenta. |
| 409 | Conflicto de estado, duplicidad o falta de cupos. |
| 422 | Datos comprendidos, pero no aceptables según las reglas de negocio. |
| 429 | Demasiadas solicitudes. |
| 500 | Error interno sin detalles técnicos expuestos. |

## Reglas de autorización y validación

1. Un visitante solo puede consultar contenido publicado y datos públicos.
2. Una cuenta autenticada opera únicamente sobre sus propios recursos, salvo permisos expresos.
3. Un proveedor solo administra publicaciones asociadas a su perfil aprobado.
4. Un Director de Juego aprobado solo administra sus propias partidas.
5. Un cliente solo consulta pedidos en los que participa y no puede alterar el precio calculado por el servidor.
6. Una reserva se confirma dentro de una transacción que bloquea o comprueba el cupo para impedir sobreventa.
7. Las solicitudes de atención y sus mensajes se filtran por creador, persona asignada y personal autorizado.
8. Las evidencias de proveedor y los datos privados nunca forman parte de respuestas públicas.
9. Los errores no revelan contraseñas, tokens, consultas SQL ni trazas internas.
10. Los límites de solicitudes se aplican especialmente al inicio de sesión, recuperación, reservas y mensajes.

## Especificación OpenAPI

El archivo documentacion/contrato-api.yaml contiene la misma API en OpenAPI 3.1.0: rutas, métodos, parámetros, cuerpos de solicitud, esquemas de respuesta, autenticación y errores. Mantendré ambos archivos sincronizados cuando cambie una ruta o un campo durante los siguientes hitos.

## Ejemplos representativos

### Crear un servicio

Request:

```json
{
  "idCategoria": "9d6b06a0-8a21-4d3b-8e9a-462c1f92ed01",
  "titulo": "Corrección y edición de textos",
  "resumen": "Revisión ortográfica, gramatical y de estilo.",
  "descripcion": "Alcance detallado del servicio y sus exclusiones.",
  "modalidad": "remota",
  "paquetes": [
    {
      "nombre": "Esencial",
      "precioUsdCentavos": 1500,
      "diasEntrega": 3,
      "revisionesIncluidas": 1,
      "entregables": ["Documento corregido y editable"]
    }
  ]
}
```

Response 201:

```json
{
  "datos": {
    "id": "a3e39c2d-3b81-4d6b-9a2b-42c7c5e29d11",
    "titulo": "Corrección y edición de textos",
    "estado": "borrador",
    "paquetes": [
      {
        "id": "d119f9cf-e4b2-4b0c-9dbb-96083fd568da",
        "nombre": "Esencial",
        "precioUsdCentavos": 1500,
        "moneda": "USD",
        "diasEntrega": 3,
        "revisionesIncluidas": 1
      }
    ]
  },
  "meta": {
    "idSolicitud": "0d0a3b12-4c3f-4a9b-9c52-3e0e090c4a01"
  }
}
```

### Crear un pedido

Request:

```json
{
  "idPaquete": "d119f9cf-e4b2-4b0c-9dbb-96083fd568da",
  "requisitos": "Necesito revisar un documento de hasta diez páginas.",
  "versionCondicionesAceptadas": "2026-12-04"
}
```

Response 201:

```json
{
  "datos": {
    "id": "b4456af0-b7a3-48da-9b8f-92037a1ad70c",
    "estado": "pendiente",
    "totalCentavos": 1500,
    "moneda": "USD",
    "elementos": [
      {
        "titulo": "Corrección y edición de textos",
        "precioUnitarioCentavos": 1500,
        "condicionesSnapshot": {
          "diasEntrega": 3,
          "revisionesIncluidas": 1
        }
      }
    ]
  },
  "meta": {
    "idSolicitud": "1b6c90a2-5f58-4f39-9d71-4f6b7a2e0c01"
  }
}
```

### Crear una partida

Request:

```json
{
  "titulo": "Aventura de rol: sesión introductoria",
  "sistema": "Sistema indicado por el Director de Juego",
  "descripcion": "Sinopsis, tono, contenido y expectativas.",
  "fechaInicio": "2027-01-20T22:00:00Z",
  "zonaHoraria": "America/Santiago",
  "duracionMinutos": 180,
  "cupoMaximo": 4,
  "precioUsdCentavos": 200,
  "requisitos": ["Conexión estable", "Leer las reglas de mesa"]
}
```

Response 201:

```json
{
  "datos": {
    "id": "ea2c6a10-62d0-493a-9b1c-d2fbad6a5e31",
    "titulo": "Aventura de rol: sesión introductoria",
    "estado": "borrador",
    "fechaInicio": "2027-01-20T22:00:00Z",
    "zonaHoraria": "America/Santiago",
    "duracionMinutos": 180,
    "cupoMaximo": 4,
    "precioCentavos": 200,
    "moneda": "USD"
  },
  "meta": {
    "idSolicitud": "8c1b7c17-8a3b-43a2-8b3a-7aa2f1ddc002"
  }
}
```

Los UUID de estos ejemplos son valores ilustrativos. La fecha de la partida también es ilustrativa; el servidor comprobará que no se publique una sesión en el pasado.

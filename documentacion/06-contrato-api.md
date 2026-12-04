# 06 — Contrato de datos de la API REST

## Convenciones

- Dirección base: `/api/v1`.
- Formato: JSON con codificación UTF-8.
- Identificadores: UUID.
- Fechas: ISO 8601; se guardan en UTC.
- Paginación: parámetros `pagina` y `limite`.
- Autenticación: token JWT en la cabecera `Authorization: Bearer`.
- Moneda: importe en centavos y código de moneda.
- Las rutas privadas validan autenticación, perfil, estado y propiedad del recurso.

## Formato de respuesta

Respuesta correcta:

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

Respuesta de listado:

```json
{
  "datos": [],
  "paginacion": {
    "pagina": 1,
    "limite": 20,
    "total": 0
  }
}
```

Respuesta de error:

```json
{
  "error": {
    "codigo": "DATOS_INVALIDOS",
    "mensaje": "Revisa los campos enviados.",
    "detalles": []
  },
  "meta": {
    "idSolicitud": "uuid"
  }
}
```

## Códigos HTTP

| Código | Significado |
|---|---|
| 200 | Solicitud correcta. |
| 201 | Recurso creado. |
| 204 | Operación correcta sin contenido de respuesta. |
| 400 | Solicitud mal formada. |
| 401 | Falta autenticación válida. |
| 403 | La cuenta no tiene permiso. |
| 404 | Recurso inexistente o no visible para esa cuenta. |
| 409 | Conflicto de estado, duplicidad o falta de cupos. |
| 422 | Datos comprendidos, pero no aceptables según las reglas. |
| 429 | Demasiadas solicitudes. |
| 500 | Error interno sin detalles técnicos expuestos. |

## Rutas

### Cuentas y sesiones

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| POST | `/usuarios/registro` | Público | Crear cuenta. |
| POST | `/usuarios/inicio-sesion` | Público | Comprobar credenciales y emitir sesión. |
| POST | `/usuarios/renovar-sesion` | Cookie de renovación | Renovar y rotar sesión. |
| POST | `/usuarios/cerrar-sesion` | Autenticado | Revocar sesión. |
| GET | `/usuarios/mi-perfil` | Autenticado | Consultar perfil propio. |
| PATCH | `/usuarios/mi-perfil` | Autenticado | Modificar perfil propio. |

### Categorías y proveedores

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/categorias` | Público | Listar categorías activas. |
| POST | `/categorias` | Administrador | Crear categoría. |
| PATCH | `/categorias/:id` | Administrador | Modificar categoría. |
| DELETE | `/categorias/:id` | Administrador | Desactivar categoría. |
| GET | `/proveedores/:alias` | Público | Consultar perfil público. |
| POST | `/proveedores` | Autenticado | Solicitar perfil de proveedor. |
| PATCH | `/proveedores/mi-perfil` | Proveedor | Modificar perfil propio. |

### Servicios y paquetes — operaciones principales

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/servicios` | Público | Buscar y paginar servicios. |
| GET | `/servicios/:id` | Público | Ver detalle. |
| POST | `/servicios` | Proveedor aprobado | Crear publicación. |
| PATCH | `/servicios/:id` | Propietario o administrador | Modificar publicación. |
| DELETE | `/servicios/:id` | Propietario o administrador | Archivar publicación. |
| POST | `/servicios/:id/paquetes` | Propietario o administrador | Crear paquete. |
| PATCH | `/paquetes/:id` | Propietario o administrador | Modificar paquete. |
| DELETE | `/paquetes/:id` | Propietario o administrador | Desactivar paquete. |

### Pedidos y pagos simulados

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| POST | `/pedidos` | Cliente autenticado | Crear pedido y guardar copia de condiciones. |
| GET | `/pedidos` | Usuario relacionado | Listar pedidos propios o relacionados. |
| GET | `/pedidos/:id` | Usuario relacionado | Ver detalle autorizado. |
| POST | `/pedidos/:id/intentos-de-pago` | Comprador del pedido | Simular intento de pago. |
| PATCH | `/pedidos/:id/etapas/:idEtapa` | Proveedor relacionado | Actualizar etapa autorizada. |

El servidor vuelve a consultar el precio del paquete, verifica su disponibilidad y calcula el total. Nunca confiará en el precio enviado por el navegador.

### Favoritos y opiniones

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/favoritos` | Usuario autenticado | Listar favoritos propios. |
| POST | `/favoritos` | Usuario autenticado | Guardar servicio. |
| DELETE | `/favoritos/:idServicio` | Propietario | Quitar favorito. |
| GET | `/servicios/:id/resenas` | Público | Consultar opiniones válidas. |
| POST | `/pedidos/:id/resena` | Comprador elegible | Publicar opinión. |

### Comunidad

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/foros` | Público | Listar espacios. |
| GET | `/foros/:idForo/temas` | Público | Listar temas. |
| POST | `/foros/:idForo/temas` | Autenticado | Crear tema. |
| GET | `/temas/:idTema/respuestas` | Público | Leer respuestas. |
| POST | `/temas/:idTema/respuestas` | Autenticado | Responder. |
| PATCH | `/respuestas/:id` | Autor o moderador | Editar respuesta. |
| DELETE | `/respuestas/:id` | Autor o moderador | Retirar respuesta. |

### Partidas y reservas

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/partidas` | Público | Buscar partidas. |
| GET | `/partidas/:id` | Público | Ver detalle. |
| POST | `/partidas` | Director aprobado | Publicar partida. |
| PATCH | `/partidas/:id` | Propietario o administrador | Modificar partida. |
| DELETE | `/partidas/:id` | Propietario o administrador | Cancelar partida. |
| POST | `/partidas/:id/reservas` | Usuario autenticado | Reservar cupo. |
| GET | `/mis-reservas` | Usuario autenticado | Consultar reservas propias. |

La reserva comprobará el cupo dentro de una transacción para evitar que dos solicitudes ocupen la última plaza al mismo tiempo.

### Atención personalizada

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/solicitudes-atencion` | Creador o personal autorizado | Listar solicitudes visibles. |
| POST | `/solicitudes-atencion` | Autenticado | Crear solicitud privada. |
| GET | `/solicitudes-atencion/:id` | Creador o personal autorizado | Ver detalle. |
| POST | `/solicitudes-atencion/:id/mensajes` | Participante autorizado | Enviar mensaje privado. |
| PATCH | `/solicitudes-atencion/:id` | Personal autorizado | Cambiar estado o prioridad. |

### Salud del servidor

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| GET | `/salud` | Público | Comprobar disponibilidad general. |

## Ejemplos de datos

### Crear publicación

```json
{
  "idCategoria": "uuid",
  "titulo": "Corrección y edición de textos",
  "resumen": "Revisión ortográfica, gramatical y de estilo.",
  "descripcion": "Alcance detallado del servicio.",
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

### Crear pedido

```json
{
  "idPaquete": "uuid",
  "requisitos": "Necesito revisar un documento de hasta diez páginas.",
  "versionCondicionesAceptadas": "2026-12-04"
}
```

### Crear partida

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

La fecha es ilustrativa; el servidor verificará que una partida no se publique en el pasado.

## Permisos y pruebas

Un visitante solo puede consultar contenido publicado. Una cuenta autenticada puede operar sobre sus propios recursos. Un proveedor solo administra sus publicaciones. Un Director de Juego solo administra sus partidas. El personal de moderación tiene permisos acotados y las acciones administrativas se registran.

En el tercer hito probaré como mínimo: lectura pública con respuesta 200; creación sin sesión con respuesta 401; cliente sin perfil de proveedor con respuesta 403; creación por proveedor aprobado con respuesta 201; intento de modificar una publicación ajena rechazado; y reserva de una partida completa con respuesta 409.

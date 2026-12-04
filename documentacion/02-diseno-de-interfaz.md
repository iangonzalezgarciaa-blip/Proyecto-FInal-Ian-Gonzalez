# 02 — Diseño de interfaz y prototipo

## Dirección visual

Quiero que THAIGAX se vea amable, actual y profesional, sin parecer una tienda de lujo ni una plataforma fría. Evité el blanco puro, los fondos negros dominantes, los tonos arena y los colores demasiado brillantes.

| Uso | Color | Código |
|---|---|---|
| Fondo principal | Gris verdoso pálido | `#E1E5DF` |
| Superficies | Niebla suave | `#F0F2ED` |
| Piedra secundaria | Piedra suave | `#BBC3B9` |
| Acción principal | Salvia | `#718679` |
| Acción secundaria | Azul gris | `#718588` |
| Acento | Terracota apagada | `#A8796C` |
| Texto principal | Carbón verdoso | `#26332E` |
| Texto secundario | Gris pizarra | `#64716B` |
| Bordes | Gris musgo | `#CBD2C9` |

La piedra será secundaria y no dominará los fondos. Utilizaré superficies suaves y contraste suficiente para facilitar la lectura. La tipografía propuesta es Manrope, con una alternativa de sistema para no depender de una descarga externa.

## Logotipo

Preparé un logotipo tipográfico con el nombre THAIGAX y un símbolo geométrico original formado por dos trazos enlazados. El símbolo representa conexión y colaboración. No utiliza personajes, marcas ni logotipos de terceros.

El archivo está en `../recursos/logotipo-thaigax.svg`.

## Las siete pantallas obligatorias

| N.º | Pantalla | Elementos principales | Acceso |
|---|---|---|---|
| 1 | Página de inicio | Buscador, categorías, servicios destacados, partidas, comunidad y ayuda. | Pública |
| 2 | Registro de usuarios | Nombre, correo, contraseña y aceptación de condiciones. | Pública |
| 3 | Inicio de sesión | Correo, contraseña y recuperación de acceso. | Pública |
| 4 | Mi perfil | Datos personales, preferencias, pedidos, favoritos y seguridad. | Privada |
| 5 | Crear una publicación | Título, categoría, descripción, modalidad, paquetes, precio, plazo y entregables. | Privada; proveedor autorizado |
| 6 | Galería de publicaciones | Catálogo, búsqueda, filtros, orden y tarjetas de servicios. | Pública |
| 7 | Detalle de una publicación | Descripción, proveedor, paquetes, entregables, opiniones válidas y contratación. | Lectura pública; contratar requiere sesión |

## Pantallas adicionales

- Solicitud y cotización personalizada.
- Carrito y resumen del pedido.
- Confirmación de pago académico simulado.
- Historial y espacio de trabajo del pedido.
- Comunidad: lista de temas y detalle de conversaciones.
- Partidas: catálogo, detalle, calendario y reserva de cupo.
- Centro de ayuda y creación de solicitud de atención.
- Vista privada de solicitudes.
- Panel de proveedor.
- Panel administrativo y de moderación.

## Reglas para las tarjetas

Todas las tarjetas de servicio utilizarán la misma jerarquía visual. Mostrarán categoría, título, descripción breve, responsable, precio inicial en USD, modalidad, plazo orientativo y estado de verificación cuando exista evidencia.

No mostraré opiniones inventadas. La puntuación aparecerá únicamente cuando existan valoraciones válidas asociadas a contrataciones completadas.

Las partidas tendrán tarjetas propias, orientadas a eventos: fecha, zona horaria, duración, Director de Juego, sistema, plazas disponibles y precio por persona.

## Adaptación a dispositivos

- **Teléfono:** navegación compacta, tarjetas en una columna, botones cómodos y filtros desplegables.
- **Tableta:** dos columnas cuando el ancho lo permita.
- **Computador:** tres o cuatro columnas, navegación completa y paneles laterales.
- **Formularios:** etiquetas visibles, instrucciones, mensajes de error comprensibles y navegación con teclado.

## Cómo revisar el prototipo

Abre `../prototipo/index.html` en un navegador moderno. El menú permite recorrer las pantallas principales. Los botones ilustran la navegación y muestran avisos de demostración; todavía no hay autenticación, base de datos ni compras reales.

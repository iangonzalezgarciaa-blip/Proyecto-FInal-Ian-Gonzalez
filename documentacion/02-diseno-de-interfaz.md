# 02 — Diseño de interfaz y prototipo

## Dirección visual

Quiero que THAIGAX se perciba como una empresa moderna, profesional y accesible: una imagen ejecutiva que transmita orden y confianza, pero que también tenga energía y personalidad.

| Uso | Color | Código |
|---|---|---|
| Azul marino principal | Navegación y estructura | `#1F3B5B` |
| Azul profundo | Fondos de alto contraste | `#122C49` |
| Azul secundario | Enlaces y elementos informativos | `#6F8BA8` |
| Amarillo pastel | Acciones destacadas y detalles | `#E8D48D` |
| Amarillo suave | Fondos de acento | `#F7EBC0` |
| Gris muy claro | Fondo y superficies | `#F4F6FA` |
| Blanco | Tarjetas y formularios | `#FFFFFF` |
| Texto principal | Lectura | `#263648` |
| Texto secundario | Metadatos | `#647487` |
| Bordes | Separadores | `#D4DEEA` |

El azul marino mantiene la jerarquía visual y el amarillo pastel dirige la atención hacia llamadas a la acción, indicadores y pequeños detalles. Incorporaré bloques de color y recursos geométricos para dar vida a la portada, sin recargarla ni convertirla en una estética de lujo.

La tipografía principal es Manrope, con una alternativa de sistema para no depender de una descarga externa.

## Logotipo

Preparé un logotipo tipográfico con el nombre THAIGAX y un símbolo geométrico original formado por dos trazos enlazados. El símbolo representa conexión y colaboración. No utiliza personajes, marcas ni logotipos de terceros.

El archivo está en `../recursos/logotipo-thaigax.svg`.

## Las siete pantallas obligatorias

| N.º | Pantalla | Elementos principales | Acceso |
|---|---|---|---|
| 1 | Página de inicio | Mensaje principal, buscador, categorías, servicios destacados, propuesta de valor y llamada a la acción. | Pública |
| 2 | Registro de usuarios | Nombre, correo, contraseña y aceptación de condiciones. | Pública |
| 3 | Inicio de sesión | Correo, contraseña, acceso con Google y recuperación de acceso. | Pública |
| 4 | Mi perfil | Datos personales, preferencias, pedidos, favoritos y seguridad. | Privada |
| 5 | Crear una publicación | Título, categoría, descripción, modalidad, paquetes, precio, plazo y entregables. | Privada; profesional autorizado |
| 6 | Galería de publicaciones | Catálogo, búsqueda, filtros, orden y tarjetas de servicios. | Pública |
| 7 | Detalle de una publicación | Descripción, profesional, paquetes, entregables, opiniones válidas y contratación. | Lectura pública; contratar requiere sesión |

## Pantallas adicionales

- Solicitud y cotización personalizada.
- Carrito y resumen del pedido.
- Confirmación de pago académico simulado.
- Historial y espacio de trabajo del pedido.
- Comunidad: recursos, temas y conversaciones.
- Centro de ayuda y creación de solicitud de atención.
- Vista privada de solicitudes.
- Panel profesional.
- Panel administrativo y de moderación.

## Reglas para las tarjetas

Todas las tarjetas utilizarán la misma jerarquía visual. Mostrarán categoría, título, descripción breve, profesional responsable, precio inicial en USD, modalidad, plazo orientativo y estado de verificación cuando exista evidencia.

No mostraré opiniones inventadas. La puntuación aparecerá únicamente cuando existan valoraciones válidas asociadas a contrataciones completadas.

## Adaptación a dispositivos

- **Teléfono:** navegación compacta, tarjetas en una columna, botones cómodos y filtros desplegables.
- **Tableta:** dos columnas cuando el ancho lo permita.
- **Computador:** tres o cuatro columnas, navegación completa y paneles laterales.
- **Formularios:** etiquetas visibles, instrucciones, mensajes de error comprensibles y navegación con teclado.

## Cómo revisar el prototipo

Abre `../prototipo/index.html` en un navegador moderno. El menú permite recorrer las pantallas principales. Los botones ilustran la navegación y muestran avisos de demostración; las operaciones reales se conectan progresivamente con el backend.

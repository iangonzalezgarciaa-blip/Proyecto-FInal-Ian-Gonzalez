# 08 — Continuidad de los cinco hitos

Mantendré un mismo proyecto y ampliaré su estructura de forma ordenada. Cada etapa conservará las decisiones anteriores y añadirá las funciones solicitadas por la pauta correspondiente.

| Hito | Trabajo | Qué debo demostrar |
|---|---|---|
| 1. Diseño y prototipo | Bocetos, rutas públicas/privadas, dependencias, modelo PostgreSQL y contrato REST. | Los cinco entregables documentados y listos para orientar el desarrollo. |
| 2. Desarrollo frontend | Aplicación React con Vite; React Router; componentes reutilizables con propiedades; Hooks; Context API; preparación para consumir la API. | Navegación entre rutas, componentes reutilizables, Hooks y estado global funcionando. |
| 3. Desarrollo backend | Proyecto npm, dependencias, Express, PostgreSQL con `pg`, JWT, CORS, middleware y Supertest para al menos cuatro rutas. | API ejecutable, conectada a PostgreSQL, autenticación, autorización y pruebas verificadas. |
| 4. Integración y despliegue | Publicar interfaz, servidor y base de datos; configurar variables y orígenes; probar persistencia. | Enlace público de producción y pruebas de integración con datos persistentes. |
| 5. Presentación | Exposición sincrónica de hasta 10 minutos y grabación individual de 3 a 5 minutos, de acuerdo con la pauta. | Demostración estable y respuesta a las preguntas de evaluación. |

## Primer hito

Preparé las siete vistas mínimas y amplié el prototipo con otras pantallas necesarias. Documenté la navegación pública y privada, dependencias, modelo relacional de PostgreSQL, contrato REST, seguridad y privacidad. Conservo los archivos originales en `prototipo/`.

## Segundo hito — frontend completado

Terminé la aplicación dentro de `frontend/`, sin reemplazar el prototipo del primer hito. La implementación incluye:

- React y Vite como base de la interfaz.
- React Router para las rutas públicas, privadas y las pantallas destinadas al perfil de proveedor.
- Componentes reutilizables que reciben servicios y categorías mediante propiedades y se representan desde arreglos de datos.
- Hooks de React y un hook propio para actualizar el título de cada pantalla.
- Context API para administrar la sesión de demostración, el carrito, los favoritos y las publicaciones locales.
- Formularios con React Hook Form y validación Zod.
- Diseño responsive, Bootstrap y el sistema visual definido en el primer hito.

El navegador conserva solo datos de demostración necesarios para probar carrito, favoritos y publicaciones. Los datos personales escritos durante el acceso o el registro no se persisten. No hay autenticación real, API, base de datos ni cobros en esta etapa.

Verifiqué una instalación limpia con `npm ci --legacy-peer-deps` usando Node.js 22.13.0/npm 10.9.2, una auditoría con cero vulnerabilidades, ESLint y la compilación de producción. También recorrí con Chromium headless las rutas públicas y privadas, los accesos de demostración, el formulario de registro, favoritos, carrito y publicación de proveedor. Comprobé el responsive en 1365 × 900 y 390 × 844. La evidencia detallada está en `lista-comprobacion-hito-2.md`.

La autenticación real, OAuth con Google, la API, PostgreSQL y los pagos reales no forman parte del Hito 2; se desarrollarán o mantendrán simulados según corresponda en los hitos posteriores.

## Tercer hito

Crearé el proyecto npm, instalaré las dependencias, organizaré las rutas REST, conectaré PostgreSQL mediante `pg`, implementaré JWT, CORS y middleware, y probaré al menos cuatro rutas con Supertest. También utilizaré Thunder Client para las pruebas manuales.

## Cuarto hito

Desplegaré la interfaz, el servidor y la base de datos; conectaré los componentes en producción y verificaré que la información persista correctamente.

## Quinto hito

Prepararé la demostración de las funciones de la aplicación y cumpliré las dos modalidades indicadas: presentación sincrónica y grabación individual. La grabación individual deberá responder los puntos de la pauta sobre necesidad detectada, solución, conocimientos aplicados, dificultades, aspectos disfrutados y metodología de aprendizaje.

# THAIGAX — Soluciones profesionales y digitales

**Etapa actual: Hito 3 — Backend en implementación y validación**

THAIGAX es una plataforma corporativa para conectar personas y empresas con servicios profesionales, creativos y digitales. Mi objetivo es facilitar el acceso a soluciones claras, con alcances transparentes, responsables identificables y una experiencia cercana en Chile y Latinoamérica.

La identidad visual combina azul marino, amarillo pastel y superficies claras. Busco una imagen ejecutiva, moderna y con energía, sin perder legibilidad ni sencillez.

## Mi propuesta

La plataforma reúne tres modalidades principales:

1. **Contratación directa:** servicios con precio, alcance, plazo y entregables definidos.
2. **Solicitud personalizada:** encargos que requieren evaluar necesidades y preparar una propuesta.
3. **Consulta inicial:** orientación para definir el servicio adecuado, prioridades y próximos pasos.

Además del catálogo, THAIGAX incorpora perfiles de cliente y profesional, opiniones vinculadas a contrataciones válidas, recursos comunitarios y atención mediante solicitudes privadas.

## Entrega del primer hito

Documenté el alcance, las pantallas, la navegación pública y privada, dependencias, modelo relacional PostgreSQL, contrato REST y criterios de seguridad.

- [Alcance y requisitos](documentacion/01-alcance-y-requisitos.md)
- [Diseño de interfaz](documentacion/02-diseno-de-interfaz.md)
- [Navegación](documentacion/03-navegacion.md)
- [Dependencias](documentacion/04-dependencias.md)
- [Modelo de datos](documentacion/05-modelo-de-datos.md)
- [Contrato API REST](documentacion/06-contrato-api.md)
- [Seguridad y privacidad](documentacion/07-seguridad-y-privacidad.md)
- [Continuidad de hitos](documentacion/08-continuidad-de-hitos.md)
- [Prototipo navegable](prototipo/index.html)

## Segundo hito — frontend

La aplicación React/Vite se encuentra en `frontend/`. Incluye React Router, componentes reutilizables con propiedades, Hooks, Context API, formularios con React Hook Form y Zod, Bootstrap, Lucide e interfaz adaptable.

El frontend se está conectando progresivamente al backend. En esta rama el registro e inicio de sesión se reemplazan por llamadas a la API; el token de acceso se mantiene en memoria y la renovación utiliza una cookie HttpOnly. Los favoritos, el carrito y algunas publicaciones siguen siendo locales hasta implementar los endpoints correspondientes.

- [Instrucciones frontend](frontend/README.md)
- [Lista de comprobación Hito 2](documentacion/lista-comprobacion-hito-2.md)

## Tercer hito — backend en desarrollo

La rama `hito-3-backend` incorpora una API basada en Node.js, Express y PostgreSQL mediante el paquete `pg`, sin ORM.

El backend incluye migraciones SQL versionadas, registro, acceso, renovación y cierre de sesión, validación de identidad de Google cuando se configure OAuth, perfiles de acceso, revisión administrativa de profesionales, catálogo y favoritos. Los servicios de ejemplo permanecen como borradores internos hasta que exista un profesional aprobado que los publique. La integración está sujeta a validación automática y pruebas Supertest sobre PostgreSQL.

## Seguridad

Aplico defensa en profundidad: Argon2id para proteger contraseñas, JWT de corta duración, refresh tokens rotativos y almacenados como hash, cookies HttpOnly, protección CSRF, CORS de origen explícito, Helmet, validación estricta, consultas parametrizadas, límites de solicitudes y auditoría.

No existe una aplicación invulnerable. No declararé certificación ni cumplimiento completo de OWASP ASVS antes de verificar los controles. La seguridad de producción también dependerá de HTTPS, configuración externa de secretos, TLS de base de datos, copias restaurables, monitorización y pruebas de operación.

## Alcance académico

Los pagos permanecen simulados. No almacenaré números de tarjetas ni códigos de seguridad. Google OAuth requiere configurar un cliente en Google Cloud y guardar sus identificadores como variables de entorno del frontend y del servidor; las credenciales privadas nunca se suben al repositorio.

## Próximos hitos

- **Hito 3:** completar API, persistencia, autorización, pruebas y conexión funcional del frontend.
- **Hito 4:** desplegar la interfaz, backend y base de datos, configurar secretos y verificar persistencia en un entorno público.
- **Hito 5:** preparar la demostración y presentación según la pauta académica.

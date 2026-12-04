# Lista de comprobación — Hito 1

## Observación personal

Al volver a leer la rúbrica completa, advertí que podía dejar más explícitos dos entregables: los atributos y claves de todas mis tablas, y los datos de entrada y salida de cada operación de la API. Ya incorporé esas precisiones en el diccionario de datos y en el contrato REST/OpenAPI. Esta lista refleja la revisión documental que hice para cerrar esas brechas.

| Requisito de la pauta | Puntaje máximo | Evidencia en mi proyecto | Estado de mi entrega |
|---|---:|---|---|
| Boceto de inicio, registro, inicio de sesión, perfil, creación, galería y detalle | 3 | ../prototipo/index.html y 02-diseno-de-interfaz.md | Completo: siete vistas mínimas con distribución y componentes; agregué vistas adicionales. |
| Navegación pública y privada | 2 | 03-navegacion.md y ../diagramas/navegacion.svg | Completo: rutas, grupos de acceso, permisos y flujo de autenticación. |
| Listado de dependencias | 1 | 04-dependencias.md | Completo: dependencias separadas por interfaz y servidor, con función y comandos de instalación. |
| Tablas y relaciones | 2 | 05-modelo-de-datos.md y ../diagramas/modelo-relacional.svg | Completo: diccionario de las 25 tablas con atributos, tipos, PK, FK, restricciones y cardinalidades. |
| Contrato de datos de la API REST | 2 | 06-contrato-api.md y contrato-api.yaml | Completo: rutas y métodos, parámetros, request, response, esquemas, autenticación y errores. |
| **Total** | **10** | | **Los cinco criterios están documentados.** |

La columna de estado describe lo que incorporé al repositorio. La calificación definitiva corresponde al docente y a la revisión de la entrega en la plataforma del curso.

## Revisión práctica antes de entregar

- [ ] Abrir el prototipo en un navegador y recorrer las siete vistas obligatorias.
- [ ] Revisar los diagramas de navegación y modelo relacional.
- [ ] Abrir contrato-api.yaml en Swagger Editor u otra herramienta compatible con OpenAPI 3.1 y comprobar que se visualice sin errores.
- [ ] Confirmar con el docente cómo resolveré el requisito de equipo, ya que la pauta general indica un mínimo de dos y un máximo de tres estudiantes, mientras estoy desarrollando el proyecto individualmente.
- [ ] Adjuntar en la plataforma del curso el archivo comprimido con los recursos del primer hito, según las instrucciones de entrega.

## Alcance de esta revisión

Esta actualización completa la documentación del Hito 1. No inicia el desarrollo del frontend ni modifica el alcance previsto para el Hito 2.

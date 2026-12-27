# Rúbrica oficial — Hito 4: Integración y despliegue

**Fuente:** documentos de Desafío Latam entregados por el estudiante:
- `01_d_Hito_4_-_Integración_y_despliegue.pdf`
- `Rúbrica - Hito 4 - Integración y despliegue.pdf`

Esta transcripción conserva los criterios y niveles indicados en los documentos originales. No reemplaza la pauta entregada por la institución.

## Instrucciones del Hito 4

El cuarto hito consiste en integrar y desplegar el proyecto en internet, usando plataformas de servicios en la nube como Netlify o Render. Se deben probar todas las funcionalidades desde la aplicación cliente, comprobar la persistencia de los datos y confirmar que el servicio de base de datos en línea gestiona efectivamente esos datos.

**Entrega solicitada:** enlace en producción de la aplicación cliente.

| Requerimiento | Puntaje de las instrucciones |
|---|---:|
| Deploy de la aplicación cliente | 2 puntos |
| Deploy de la aplicación backend | 2 puntos |
| Deploy de la base de datos | 2 puntos |
| Integrar la aplicación cliente con la aplicación backend en producción | 4 puntos |
| **Total declarado en las instrucciones** | **10 puntos** |

## Rúbrica de evaluación

| Criterio | Nivel inicial | Nivel máximo indicado |
|---|---|---|
| Deploy de la aplicación cliente | **1 punto:** realiza el deploy de la aplicación cliente, pero tiene problemas de carga de recursos. | **2 puntos:** realiza el deploy de la aplicación cliente. |
| Deploy de la aplicación backend | **1 punto:** realiza el deploy del servidor, pero tiene problemas de carga de recursos. | **2 puntos:** realiza el deploy de la aplicación backend. |
| Deploy de la base de datos | **1 punto:** realiza el deploy de la base de datos, pero no crea las tablas correctamente. | **2 puntos:** realiza el deploy de la base de datos. |
| Integrar la aplicación cliente con la aplicación backend en producción | **0,5 puntos:** envía consultas desde la aplicación cliente al servidor, pero todas devuelven errores. **1 punto:** logra comunicar la aplicación cliente con el servidor, pero no consigue persistencia en la base de datos. | **3 puntos:** integra la aplicación cliente con la aplicación backend en producción. |

## Discrepancia literal entre los documentos

Las instrucciones asignan **4 puntos** al requerimiento de integración cliente-backend. La tabla de la rúbrica, en cambio, muestra **3 puntos** como nivel máximo de ese criterio. Los otros tres criterios suman 6 puntos, por lo que los máximos que aparecen en la tabla de la rúbrica suman 9, mientras que las instrucciones declaran un total de 10.

No se modifica ni se corrige silenciosamente esta diferencia. Para la implementación se debe cumplir el nivel máximo descrito: cliente y backend integrados en producción con persistencia real. Si se necesita certeza sobre el puntaje numérico, se debe consultar a Desafío Latam.

## Evidencias de cierre para THAIGAX

1. URL pública de la aplicación cliente en producción; carga correcta de sus recursos.
2. URL HTTPS pública del backend y evidencia de que sus rutas responden correctamente.
3. Base de datos PostgreSQL alojada en línea, con migraciones y tablas creadas correctamente.
4. Aplicación cliente configurada para consultar el backend productivo.
5. Pruebas realizadas desde la interfaz del cliente para las funcionalidades existentes.
6. Verificación en PostgreSQL de que las operaciones probadas persisten y que los datos siguen disponibles después de reiniciar o redeplegar el backend.

El hito no se considera cerrado por el solo hecho de que el frontend compile o tenga una vista previa pública. Debe comprobarse la integración real cliente → backend → base de datos.

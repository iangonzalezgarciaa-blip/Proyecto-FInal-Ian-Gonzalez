# Lista de comprobación — Hito 4: integración y despliegue

**Fecha de cierre técnico:** 27 de diciembre de 2026  
**Repositorio:** `iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez`  
**Rama activa:** `main` (única rama existente al verificar).

## Criterios oficiales

Las instrucciones asignan 2 puntos al cliente, 2 al backend, 2 a la base de datos y 4 a la integración: 10 puntos declarados. La tabla de evaluación muestra, respectivamente, máximos de 2, 2, 2 y 3 puntos. La diferencia se conserva y se explica en `rubrica-oficial-hito-4.md`; no se inventa el punto que no está distribuido en la tabla.

| Criterio | Evidencia objetiva | Estado |
|---|---|---|
| Deploy de la aplicación cliente (2) | Frontend HTTPS público en Vercel, deployment `READY`, destino `production`, servido desde `main`. | [x] Nivel máximo |
| Deploy de la aplicación backend (2) | API HTTPS pública en Vercel, deployment `READY`, destino `production`; health check consulta PostgreSQL. | [x] Nivel máximo |
| Deploy de la base de datos (2) | Neon PostgreSQL 16 online; 8 migraciones aplicadas y 20 tablas públicas. | [x] Nivel máximo |
| Integración cliente-backend (máximo 3 en la tabla; 4 en instrucciones) | Proxy del cliente a API productiva; autenticación, cookies/CSRF, rutas protegidas; solicitud real persistida en Neon y recuperada en el historial. | [x] Nivel máximo descrito |

## URLs de entrega

- **Aplicación cliente:** https://thaigax-hito3-preview.vercel.app
- **Backend:** https://thaigax-api.vercel.app
- **Health API directa:** https://thaigax-api.vercel.app/api/v1/health
- **Health API a través del cliente:** https://thaigax-hito3-preview.vercel.app/api/v1/health
- **Repositorio:** https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/tree/main

El proyecto Vercel del frontend conserva el nombre histórico `thaigax-hito3-preview`, pero el deployment verificado tiene destino `production`; no debe confundirse el nombre del proyecto con el ambiente efectivo.

## Despliegues comprobados

Los dos proyectos tienen deployment `READY` desde el commit de código `5770fa0e1ea99cf06bd2da229e598e9e83900d8e`:

- Frontend: `dpl_J6GERSZvwfn6x6efLmMJdkuDbtVj`, producción.
- API: `dpl_3GEUvqKfzbdiePvgmfves1ygxzy8`, producción.
- Los dos checks de Vercel del commit aparecen como `success`.

## Prueba real cliente → API → PostgreSQL

El usuario envió la solicitud desde el carrito y luego abrió «Mis pedidos y cotizaciones». La pantalla mostró «Recibida», el mensaje «quiero una web» y la fecha 27-12-2026 a las 7:21:50 a. m. (hora de Chile).

La consulta de solo lectura ejecutada directamente en Neon confirmó:

| Campo | Resultado |
|---|---|
| ID mostrado en interfaz | `D968B22D` |
| UUID en PostgreSQL | `d968b22d-09c6-4777-bfb7-56cd69396397` |
| Estado interno | `submitted` |
| Mensaje | `quiero una web` |
| Creación | `2026-12-27 10:21:50.564 UTC` |
| Ítems de servicio | 0 (solicitud personalizada sin servicios seleccionados) |
| Evento de auditoría `quote.submitted` | 1 |
| Migraciones aplicadas | 8 |
| Tablas públicas | 20 |

Esta comprobación no utiliza una fila de demostración ni datos introducidos manualmente: corresponde a la solicitud real enviada por el usuario a través de la interfaz en producción.

## Persistencia y seguridad implementadas

- Creación de cotizaciones autenticadas; lista y detalle limitados al propietario.
- Creación transaccional de solicitud, ítems y evento de auditoría.
- Validación de UUID de servicios publicados; snapshot histórico del nombre y detalles del servicio.
- Solicitud libre sin ítems admitida con mensaje de al menos 10 caracteres.
- Protección CSRF para operaciones de escritura y sesión autenticada.
- Pruebas automatizadas de cotización: requiere autenticación, rechaza CSRF inválido, persiste mensaje e ítems, aísla cuentas y evita acceso cruzado a detalles.
- Catálogo público responde desde la API conectada a PostgreSQL.

## CI y smoke tests

- Backend CI: ejecución **52092659586**, commit `5770fa0e1ea99cf06bd2da229e598e9e83900d8e`, resultado `success`. La suite del backend tiene 35 pruebas; el workflow incluye instalación limpia, audit, lint, migraciones PostgreSQL, API tests, build frontend, validación YAML y Docker build.
- Frontend CI: ejecución **52092654566**, resultado `success` para el código de frontend anterior al último ajuste de validación del mensaje; el deployment de frontend del commit `5770fa0` terminó `READY`.
- Smoke test producción: ejecución **52092642439**, resultado `success`. Verifica API directa y por proxy, CORS, cookie y flujo CSRF/logout, ruta de cotizaciones protegida y catálogo. Se ejecutó antes del último cambio de texto de validación del formulario; la posterior prueba real desde la interfaz y consulta Neon confirmó el flujo de cotización nuevo.
- Acciones: https://github.com/iangonzalezgarciaa-blip/Proyecto-FInal-Ian-Gonzalez/actions

## Límites conocidos, documentados y fuera de los criterios de despliegue

- Vercel y Neon están en planes gratuitos; no se declara SLA comercial.
- No se ha realizado un ejercicio documentado de restauración de backup.
- No hay monitoreo externo ni pentest/certificación de seguridad declarados.
- Google OAuth y recuperación de contraseña por correo requieren configuración/desarrollo adicional.
- Mercado Pago, checkout y operaciones del marketplace permanecen deshabilitados hasta revisión legal, tributaria y técnica independiente.
- Servicios de demostración permanecen en borrador para no publicar ofertas ficticias.

## Dictamen técnico

Los cuatro criterios oficiales alcanzan el nivel máximo descrito por la pauta: frontend desplegado, backend desplegado, base de datos online e integración productiva con persistencia demostrada. La calificación final depende de la persona evaluadora. Como la tabla oficial solo distribuye 9 puntos aunque las instrucciones declaran 10, se recomienda pedir a Desafío Latam que confirme cómo asignará el punto de diferencia.
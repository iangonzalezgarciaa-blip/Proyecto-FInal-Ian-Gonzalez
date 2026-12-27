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

Los dos proyectos tienen deployment `READY` desde el commit de documentación `29cd24821afccbad11111e1bcab9c8019f3d1968`:

- Frontend: `dpl_D5HAZc4iyEtL678pzJYq5GJ1mrKe`, producción.
- API: `dpl_2H1QVQB8LTc7Wbe1eXEt8VSx9otJ`, producción.
- Los dos checks de Vercel de ese commit aparecen como `success`.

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

- CI integral Hito 4: ejecución **52098692661** (run #92), commit `29cd24821afccbad11111e1bcab9c8019f3d1968`, resultado `success`. Se completaron instalación limpia, auditoría de dependencias backend y frontend, lint, migraciones PostgreSQL, **35 pruebas automatizadas de backend**, compilación frontend, validación OpenAPI 3.1 con claves únicas y construcción de la imagen Docker de la API.
- Smoke test producción: ejecución **52097276730** (run #9), commit `63f4c9096f71cbf17b47cfdfd421ea4345a0578d`, resultado `success`. Verificó API directa y mediante proxy, CORS, cookie CSRF, cierre de sesión sin sesión, protección de `/quotes` y catálogo público conectado a PostgreSQL. La solicitud real posterior demuestra además creación, consulta del historial y persistencia de datos desde una cuenta autenticada.
- Los checks de Vercel de ambos proyectos sobre el commit actual de `main` también finalizaron en `success`, con los dos deployments `READY` en producción.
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
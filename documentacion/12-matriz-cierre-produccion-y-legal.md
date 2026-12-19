# 12 — Matriz de cierre técnico, producción y habilitación legal

**Fecha de trabajo:** 19 de diciembre de 2026.  
**Estado:** documento interno de preparación. No es un contrato, una opinión jurídica ni una autorización para vender.

## 1. Regla principal

THAIGAX y THAIGAX Shop continúan siendo un proyecto en desarrollo y una prueba controlada. Esta matriz define qué debe demostrarse antes de considerar el proyecto sólido y qué aprobaciones deben existir antes de aceptar operaciones comerciales reales.

Los documentos 09, 10 y 11 son borradores de trabajo. No se deben publicar como contratos definitivos ni presentar como revisados por un profesional. Las casillas y huellas digitales que se generan durante pruebas son registros técnicos; no certifican por sí solas la validez de un consentimiento contractual.

Mientras falte una sola condición de salida:

- Mantener `MARKETPLACE_LEGAL_REVIEWED=false`.
- Mantener `MARKETPLACE_CHECKOUT_ENABLED=false`.
- No configurar credenciales productivas de cobro ni aceptar dinero real.
- No anunciar que THAIGAX ofrece pagos, custodia, garantía o reembolso automatizados.
- Mantener los datos de ejemplo identificados como datos de prueba.

La bandera de configuración es un bloqueo técnico, no una sustitución de la revisión profesional.

## 2. Hitos académicos y técnicos

| Etapa | Estado de trabajo | Evidencia necesaria para cerrarla |
|---|---|---|
| Hito 1 — planificación y diseño | Documentado | Alcance, interfaz, navegación, dependencias, modelo de datos, API, seguridad y checklist revisados contra la pauta. |
| Hito 2 — frontend | Implementado en la rama de trabajo | Rutas públicas y privadas, formularios, componentes, estado global, accesibilidad básica, pruebas responsive en escritorio y móvil y compilación limpia. |
| Hito 3 — backend | Implementado; cierre condicionado | CI verde en el commit vigente; npm ci desde lockfiles versionados; auditoría, lint, migraciones PostgreSQL y pruebas de API; revisión de autorización, CSRF, sesiones, propiedad de datos y auditoría. |
| Hito 4 — integración y despliegue | Pendiente | Frontend, API y PostgreSQL desplegados; HTTPS, CORS exacto, variables seguras, migraciones, persistencia, backups y restauración comprobados; pruebas de extremo a extremo y monitoreo. |
| Hito 5 — presentación | Pendiente | Demostración estable, explicación de decisiones, evidencia de los hitos y material de presentación solicitado por la evaluación. |

El preview actual de Vercel es una vista del frontend. No equivale a una API pública ni a una base de datos de producción. No se debe cerrar el Hito 4 basándose solo en que cargue la página.

## 3. Cierre técnico específico de THAIGAX Shop

Antes de conectar cobros reales deben completarse y documentarse, como mínimo, estas verificaciones:

- Probar alta y suspensión de vendedores; revisión por administrador distinto del vendedor; publicación, rechazo y retiro de productos.
- Comprobar que el catálogo público nunca muestre productos no aprobados, sin stock o de vendedores suspendidos.
- Revisar exposición de RUT, domicilio, correo, teléfono y direcciones de entrega; aplicar minimización, permisos y retención compatibles con la política que se apruebe.
- Probar compra concurrente del último artículo, stock agotado, doble notificación, notificaciones fuera de orden, reintentos, pagos pendientes, rechazados, aprobados, reembolsados y contracargos.
- Implementar y probar un procedimiento de reembolso y conciliación que cubra también el estado `refund_required`. Actualmente ese estado requiere resolución operativa y no debe tratarse como un reembolso completado.
- Acreditar el comportamiento real de Mercado Pago Split en sandbox y obtener aprobación para el producto/cuenta marketplace. Confirmar OAuth, renovación, revocación, webhook HMAC, conciliación de liquidaciones, comisiones y tiempos de abono.
- Incorporar monitoreo, trazas por ID de orden, alertas ante fallos de webhook, políticas de respaldo y restauración, gestión de incidentes y un procedimiento de soporte.
- Confirmar la política de retención y eliminación de snapshots, registros de aceptación, órdenes y datos de despacho.
- Validar carga, límites, seguridad de dependencias, gestión de secretos y controles de acceso en el entorno desplegado.

La integración actual es una preparación técnica, no una certificación de la pasarela ni una garantía de que los fondos se distribuyen correctamente en producción.

## 4. Decisiones comerciales que deben quedar cerradas

La implementación actual calcula la comisión así:

- Base: precio del producto, excluyendo el despacho.
- Comisión THAIGAX: 0,5% de esa base.
- IVA de referencia: 19% sobre la comisión, sujeto a validación tributaria profesional.
- Redondeo actual: pesos chilenos enteros mediante redondeo al peso más cercano.
- Devengo actual: pago aprobado y confirmado por el proveedor.
- Tarifas del procesador: separadas de la comisión de THAIGAX.

Antes de redactar la versión final se debe confirmar por escrito si la base de comisión excluye o incluye despacho, qué ocurre con descuentos, promociones, impuestos, ventas parciales, anulaciones, reembolsos y contracargos, cómo se factura la comisión y cuándo se considera una venta efectiva. No modificar estos términos solo desde el texto de interfaz: deben coincidir contrato, cálculo del backend, liquidación del proveedor y documentos tributarios.

## 5. Revisión jurídica y tributaria para Chile

### Puntos que deben revisarse con el modelo comercial real

El artículo 3 bis del DL 825, incorporado por la Ley 21.713, contempla que el operador de una plataforma digital de intermediación pueda ser contribuyente de IVA como si fuera vendedor habitual para operaciones gravadas concluidas a través de la plataforma, con excepciones que dependen, entre otros factores, de si el bien o servicio es vendido/prestado por o a un contribuyente de IVA. Si varias plataformas participan, la norma considera la que autoriza o procesa el pago. La calificación de THAIGAX depende de cómo se contrate y opere efectivamente; no se debe asumir que la comisión del 0,5% sea la única obligación tributaria.

El Decreto 6 de 2021 (Reglamento de Comercio Electrónico) alcanza a vendedores y operadores de plataformas con terceros. Entre otros asuntos, exige revisar la información previa al consumidor, el costo total, el rol y obligaciones del operador, stock, entrega, condiciones y acceso a los términos antes del consentimiento. Este es un checklist de implementación, no una conclusión sobre cumplimiento.

Para protección de datos, revisar la Ley 19.628 actualmente aplicable y preparar el proyecto para la Ley 21.719. Su entrada en vigencia fue modificada por la Ley 21.855 y, a la fecha de este borrador, está fijada para el **15 de octubre de 2027**. La fecha y cualquier reglamento o cambio posterior deben volver a comprobarse antes del lanzamiento.

### Modelo de recepción y liquidación de fondos pendiente de decisión

El código actual prepara una integración Mercado Pago Split 1:1: el pago se distribuye entre la cuenta del vendedor y el marketplace. Según la documentación oficial del proveedor, ambos importes se distribuyen automáticamente y la comisión de procesamiento de Mercado Pago se descuenta primero de los fondos del vendedor; después se descuenta la comisión del marketplace. Esto **no equivale** a que THAIGAX reciba primero el 100% del precio y luego pague al vendedor en una liquidación separada.

Antes de avanzar, confirmar expresamente el modelo deseado:
- **Split 1:1:** el proveedor distribuye los fondos entre vendedor y marketplace.
- **Recaudación y liquidación por THAIGAX:** THAIGAX recibe el total y luego remite el saldo al vendedor; requiere un diseño, contrato, contabilidad, conciliación, gestión de fondos y revisión regulatoria/tributaria propios.

No comunicar ni implementar el segundo modelo usando el código Split actual. La decisión debe estar cerrada con el proveedor de pagos, abogado y asesor tributario.


Una vez cerrados los hitos técnicos, solicitar revisión formal e independiente de un abogado chileno y un asesor tributario. Como mínimo, revisar:

1. **Rol de THAIGAX:** operador, intermediario, proveedor, mandatario u otra calificación que corresponda según la operación real; obligaciones propias que no pueden excluirse por contrato.
2. **Consumo y comercio electrónico:** información previa, identidad del vendedor, precio total, despacho, stock, entrega, garantía legal y convencional, retracto, excepciones y canales de reclamo.
3. **Acuerdo con vendedores:** identidad, facultades, origen y legalidad de productos, stock, entrega, documentos tributarios, comisiones, liquidaciones, devoluciones, suspensión, reclamos y terminación.
4. **Condiciones para compradores:** información del producto, vendedor, pago, entrega, garantías, retracto, devoluciones, soporte, reclamaciones y responsabilidades del operador.
5. **Privacidad y datos personales:** finalidades, bases de tratamiento, información al titular, transferencias a procesadores, seguridad, conservación, eliminación y respuesta a incidentes.
6. **Tributación y SII:** inicio de actividades, verificación de antecedentes, obligaciones de operadores de plataformas, DL 825, Ley 21.713, resolución SII vigente, IVA y documentos tributarios de vendedor, venta y comisión.
7. **Pagos:** aprobación de Mercado Pago Marketplace, división de fondos, tarifas, retenciones, contracargos, reservas, reembolsos y conciliación.

El checklist de la carpeta 11 es una guía inicial de temas. Cada referencia normativa debe verificarse en su texto vigente a la fecha en que se solicite la revisión. Ninguna mención en este repositorio equivale a un dictamen o a una certificación de cumplimiento.

## 6. Paquete que se debe entregar al profesional jurídico

Preparar y versionar, sin sobrescribir los borradores:

- Texto completo de condiciones para vendedor, comprador y publicación.
- Política de privacidad, cookies si correspondieran, retención y tratamiento de direcciones/datos tributarios.
- Diagrama real del flujo de venta, fondos, comisión, despacho, devolución y soporte.
- Tabla de responsabilidades entre THAIGAX, vendedor, comprador y proveedor de pagos.
- Detalle de datos recogidos, motivo, acceso, almacenamiento, transferencia y tiempo de conservación.
- Ejemplos de órdenes, estados, eventos, liquidaciones y documentos tributarios en ambiente de pruebas.
- Evidencia técnica de CI, migraciones, pruebas, seguridad, backups y restauración.
- Definición comercial confirmada de la comisión del 0,5% y su base.

El profesional debe indicar qué cláusulas aprobar, modificar o eliminar, las condiciones y fecha de vigencia, y si requiere anexos para categorías especiales de productos o vendedores.

## 7. Procedimiento para incorporar la versión legal definitiva

Solo después de recibir aprobación escrita:

1. Crear una versión nueva e inmutable de cada documento, por ejemplo `v1.0`; no reemplazar ni borrar los borradores `2026-12-19-v1`.
2. Registrar quién revisó, alcance, fecha, vigencia y documentos/versiones aprobados, sin publicar datos personales innecesarios del profesional.
3. Actualizar los textos visibles en frontend y backend desde una única fuente versionada para evitar discrepancias.
4. Actualizar los hashes y snapshots que se conservan con las nuevas aceptaciones.
5. Ejecutar pruebas de regresión de aceptación, consentimiento, descarga, cambios de versión, checkout, comisiones, devoluciones y auditoría.
6. Revisar que el texto presentado antes de aceptar coincida exactamente con el snapshot que se registra.
7. Obtener aprobación tributaria y comercial de los flujos de DTE, comisión, liquidación, reembolso y conciliación.
8. Habilitar primero el entorno sandbox; completar pruebas de extremo a extremo y obtener la aprobación comercial del proveedor.
9. Solo con todos los hitos y aprobaciones cerrados, cambiar las banderas del entorno productivo mediante un procedimiento controlado y registrar quién autorizó el cambio.

## 8. Lista de cierre previa a una venta real

- [ ] Hitos 1 a 5 completos y evidenciados.
- [ ] Frontend, backend y PostgreSQL desplegados con TLS.
- [ ] CI verde en la revisión final y pruebas de extremo a extremo aprobadas.
- [ ] Auditoría de seguridad y privacidad realizada.
- [ ] Backups y restauración comprobados.
- [ ] Proceso de soporte, reclamos y resolución de disputas operativo.
- [ ] Reembolso, contracargo y conciliación probados de punta a punta.
- [ ] Integración Marketplace aprobada por el proveedor de pagos.
- [ ] Verificación SII y documentos tributarios definidos y operativos según corresponda.
- [ ] Abogado chileno aprueba los textos y el rol real de THAIGAX.
- [ ] Asesor tributario aprueba el tratamiento de ventas, comisión, IVA y DTE.
- [ ] Versión legal definitiva publicada, versionada y vinculada a los registros de aceptación.
- [ ] Aprobación interna de salida a producción documentada.
- [ ] `MARKETPLACE_LEGAL_REVIEWED=true` y `MARKETPLACE_CHECKOUT_ENABLED=true` habilitadas únicamente al final.

**Estado actual de salida a producción: bloqueado.** Esta matriz permite preparar el trabajo legal de forma ordenada cuando los hitos terminen; no anticipa ni sustituye la revisión profesional.


## 9. Fuentes oficiales iniciales para la revisión profesional

- [DL 825, artículo 3 bis, texto actualizado en LeyChile](https://www.bcn.cl/leychile/navegar?idNorma=6369&idParte=10521593&idVersion=2025-10-25).
- [Ley 21.713, modificación del DL 825 e incorporación del artículo 3 bis](https://www.bcn.cl/leychile/navegar?idNorma=1207746&idVersion=2026-02-05).
- [Decreto 6 de 2021, Reglamento de Comercio Electrónico](https://www.bcn.cl/leychile/navegar?idNorma=1165504).
- [Ley 21.719, versión vigente diferida al 15 de octubre de 2027 tras la Ley 21.855](https://www.bcn.cl/leychile/navegar?idNorma=1209272).
- [Ley 21.855, modificación de la vigencia de la Ley 21.719](https://www.bcn.cl/leychile/Navegar?idNorma=1230520&idVersion=2026-11-23).
- [Mercado Pago Developers, integración Split 1:1 para marketplaces](https://www.mercadopago.cl/developers/es/docs/split-payments/split-1-1/integration-configuration/integrate-marketplace).

Estas referencias deben cotejarse otra vez al contratar al profesional y antes del lanzamiento; no sustituyen su análisis ni constituyen una lista exhaustiva.

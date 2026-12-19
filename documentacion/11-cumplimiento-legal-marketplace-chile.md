# 11 — Revisión legal y tributaria del marketplace en Chile

**Fecha:** 19 de diciembre de 2026. **Estado:** checklist operativo; no constituye asesoría ni certificación legal.

## Normativa aplicable

### Reglamento de comercio electrónico

El D.S. N.º 6 de 2021 exige información clara y oportuna de oferta/proveedor, identidad del vendedor, rol del operador, precio total y despacho separado, stock y entrega. El consentimiento debe ser expreso e inequívoco; las condiciones deben ser guardables/imprimibles y el silencio no equivale a aceptar.

Fuente: [D.S. N.º 6/2021, Reglamento de Comercio Electrónico (BCN)](https://www.bcn.cl/leychile/navegar?idNorma=1165504).

### Protección al consumidor

La Ley 19.496 regula información, garantías, retracto y deberes de proveedores. El retracto en compras a distancia está sujeto a plazo y excepciones legales específicas. Ningún contrato puede eliminar derechos irrenunciables.

Fuentes: [Ley 19.496 (BCN)](https://nuevo.leychile.cl/navegar?idNorma=61438) y [SERNAC — Derecho a retracto](https://www.sernac.cl/portal/609/w3-propertyvalue-58897.html).

### Inicio de actividades y verificación SII

La Resolución Exenta SII N.º 164/2026 establece obligaciones para operadores de plataformas digitales relacionadas con requerir inicio de actividades, verificar cumplimiento tributario y reportar ciertos casos. Una simple declaración del vendedor no sustituye una verificación efectiva.

Fuente: [SII, Resolución Exenta N.º 164/2026 (PDF)](https://www.sii.cl/normativa_legislacion/resoluciones/2026/reso164.pdf).

Implementación actual: el vendedor entrega referencias y el administrador debe comprobar antecedentes originales en la fuente pertinente. El backend guarda UUID del verificador y fecha. **No hay integración automática con SII ni almacenamiento seguro de certificados.**

### IVA y operador de plataforma

El artículo 3 bis del DL 825, incorporado por la Ley 21.713, contiene reglas para operadores de plataformas de intermediación digital; la calificación depende de la operación y de quién autoriza/procesa el pago. La cláusula que identifica al vendedor como oferente no exime automáticamente a THAIGAX de obligaciones tributarias.

Fuentes: [DL 825 (BCN)](https://www.bcn.cl/leychile/navegar?idNorma=6369&idVersion=2025-10-25), [Ley 21.713 (BCN)](https://www.bcn.cl/leychile/Navegar?idNorma=1207746&idVersion=2026-02-05) y [SII — comisiones de plataformas](https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_3140.htm).

## Comisión y pagos

- 0,5% del precio de producto por venta efectiva.
- IVA aplicable sobre la comisión de THAIGAX.
- Despacho separado y excluido de la base actual.
- Precio anunciado con impuestos aplicables incluidos.
- Tarifas del proveedor de pagos independientes.
- Venta efectiva: pago aprobado y verificado server-to-server.

La base jurídica de cobro, sujeto obligado, emisión DTE del total de la venta y de la comisión, y distribución del split requieren opinión profesional.

## Pasarela

Primera alternativa técnica: [Mercado Pago Split 1:1](https://www.mercadopago.cl/developers/es/docs/split-payments/split-1-1/integration-configuration/integrate-marketplace), con OAuth individual. Webhooks según [documentación Mercado Pago](https://www.mercadopago.cl/developers/es/docs/your-integrations/notifications/webhooks). PayPal no está integrado.

Checkout permanece deshabilitado. Antes de activarlo: aprobación del producto marketplace, pruebas de pagos/refunds/chargebacks, conciliación, documentos tributarios y soporte.

## Checklist previo a producción

- [ ] Abogado chileno revisa contratos, rol del marketplace, consumo, retracto, garantías, privacidad y moderación.
- [ ] Asesor tributario revisa DL 825 art. 3 bis y obligaciones del operador.
- [ ] Definir DTE de vendedores y comisión THAIGAX.
- [ ] Procedimiento SII verificable y retención de evidencia.
- [ ] Aprobación Mercado Pago Marketplace/Split 1:1.
- [ ] Configurar OAuth, webhook, clave AES, secretos, HTTPS y CORS.
- [ ] Probar pagos, cancelaciones, reembolsos, contracargos, eventos duplicados, stock agotado y conciliación.
- [ ] Definir operación de órdenes `refund_required`.
- [ ] Validar seguridad/retención de datos de despacho.
- [ ] Política de privacidad, soporte y reclamos publicada.
- [ ] Activar `MARKETPLACE_LEGAL_REVIEWED=true` y `MARKETPLACE_CHECKOUT_ENABLED=true` solo tras aprobación completa.

## Estado técnico

Implementado: alta vendedor, aceptación versionada, revisión manual con verificador/fecha, catálogo moderado, ficha legal, órdenes/datos despacho, comisión/IVA calculados, OAuth cifrado preparado y webhook HMAC.

Pendiente: SII automático, certificados en storage, DTE, conciliación, reembolso automático, aprobación real de Mercado Pago, API/DB pública y checkout activo.

Este checklist no sustituye asesoría legal o tributaria.

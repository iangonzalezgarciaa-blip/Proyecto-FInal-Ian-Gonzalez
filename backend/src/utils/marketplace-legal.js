import { createHash } from "node:crypto";

export const SELLER_TERMS_VERSION = "2026-12-19-v1";
export const SELLER_TERMS_TEXT = [
  "CONTRATO DE ACCESO Y USO DEL MARKETPLACE THAIGAX — CONDICIONES PARA VENDEDORES",
  "Versión 2026-12-19-v1. Borrador operativo sujeto a revisión por abogado chileno antes de habilitar pagos reales.",
  "",
  "1. Partes y naturaleza del servicio. El vendedor identificado en su ficha acepta utilizar THAIGAX como plataforma tecnológica de intermediación y exhibición de productos de terceros. Salvo que una operación indique expresamente algo distinto, el vendedor es quien ofrece, vende, factura cuando corresponda, despacha y responde frente al comprador por el producto. THAIGAX facilita la publicación, la conexión comercial y, cuando esté habilitado, el acceso a un proveedor de pagos que ejecuta la división de fondos. La calificación legal efectiva de cada parte dependerá de su conducta y de la ley, no solamente de esta cláusula.",
  "2. Veracidad e identidad. El vendedor declara que sus datos legales, RUT, domicilio, medios de contacto, representante, situación de inicio de actividades y antecedentes tributarios son completos y exactos. Se obliga a mantenerlos actualizados y entregar los certificados o referencias verificables que THAIGAX solicite para acreditar el inicio de actividades y el cumplimiento tributario.",
  "3. Legalidad de los productos. El vendedor declara que tiene derecho a ofrecer cada producto, que su origen es lícito, que no infringe marcas, derechos de autor, patentes ni derechos de terceros y que no ofrecerá artículos prohibidos, falsificados, peligrosos, robados, restringidos o sujetos a permisos que no posea. Debe describir fielmente estado, origen, marca, modelo, cantidad, garantía, stock, precio, entrega, despacho y restricciones relevantes.",
  "4. Obligaciones de venta y consumo. El vendedor es responsable de respetar la oferta publicada, disponibilidad, despacho, entrega, calidad, seguridad, garantía legal y convencional, atención, cambios, devoluciones, retracto cuando corresponda, emisión de documentos tributarios y reembolso de importes de la venta. No podrá excluir derechos irrenunciables del consumidor. Debe entregar a THAIGAX información suficiente para mostrarla antes de la compra y actualizarla sin demora.",
  "5. Situación tributaria. El vendedor se obliga a contar con inicio de actividades cuando la ley lo exija y a acreditar el cumplimiento de sus obligaciones tributarias en la forma y plazo requeridos por el SII. Debe emitir boletas, facturas u otros documentos tributarios que correspondan. THAIGAX podrá suspender la publicación mientras no verifique los antecedentes.",
  "6. Comisión de THAIGAX. Por cada venta efectiva procesada a través del checkout integrado, el vendedor autoriza el descuento de una comisión de intermediación equivalente al 0,5% del precio del producto, más el IVA aplicable sobre esa comisión. En esta versión la base de cálculo excluye el costo de despacho que se traslada al comprador. El precio de producto publicado debe incluir los impuestos aplicables; el despacho se informa y cobra por separado. El precio de producto publicado debe incluir los impuestos aplicables; el despacho se informa y cobra por separado. Los importes se redondean a pesos chilenos. La comisión y su IVA se informan al vendedor antes de publicar y antes de cada checkout. Las tarifas propias del proveedor de pagos son independientes y pueden descontarse primero según las reglas de dicho proveedor.",
  "7. Venta efectiva y devoluciones. Para el cálculo de la comisión, venta efectiva significa pago aprobado y confirmado por el proveedor de pagos. Si el pago se rechaza o cancela no se devenga comisión. Las devoluciones, contracargos, reversas o pagos disputados se resolverán conforme al proveedor de pagos y la ley; la comisión se ajustará o devolverá cuando corresponda y no se cobrará dos veces por una misma operación.",
  "8. Pago al vendedor. Cuando se habilite Mercado Pago Split, el vendedor autoriza por OAuth a la aplicación THAIGAX para crear operaciones de checkout en su cuenta y efectuar la división automática de fondos. El dinero se distribuye mediante el proveedor de pagos a las cuentas participantes; THAIGAX no solicita ni almacena contraseñas bancarias, números de tarjeta ni CVV. La disponibilidad, retención, liquidación y reembolso están sujetos a las reglas y verificaciones del proveedor de pagos. No se promete una fecha de abono distinta de la informada por dicho proveedor.",
  "9. Costos y transparencia. THAIGAX muestra el precio del producto, el despacho y el costo total que paga el comprador. La comisión del vendedor no se agrega de forma oculta al comprador. El vendedor asume las comisiones propias de su proveedor de pago y los tributos que correspondan, y debe revisar la liquidación que éste emita.",
  "10. Moderación y suspensión. THAIGAX puede solicitar antecedentes, rechazar, ocultar o suspender publicaciones por información incompleta, riesgo de fraude, infracción legal, reclamos reiterados, falta de stock, falta de inicio de actividades o incumplimiento tributario. La moderación no sustituye la responsabilidad del vendedor ni garantiza la autenticidad de un producto.",
  "11. Datos personales y seguridad. El vendedor autoriza el tratamiento de los datos estrictamente necesarios para crear su cuenta comercial, verificar requisitos, publicar productos, gestionar pagos, soporte, seguridad, auditoría y cumplimiento legal, de acuerdo con la política de privacidad. Las credenciales OAuth se utilizarán solo para las operaciones autorizadas y se almacenarán cifradas.",
  "12. Registros electrónicos. El vendedor acepta que el registro de aceptación, la versión del contrato, su huella digital, la fecha y los identificadores de operación constituyan evidencia electrónica de su consentimiento. Podrá solicitar una copia de las condiciones vigentes.",
  "13. No renuncia a derechos. Nada de este acuerdo limita derechos irrenunciables de consumidores, obligaciones legales propias de THAIGAX ni competencias de autoridades. La plataforma no puede exonerarse por contrato de responsabilidades que la ley le asigne.",
  "14. Ley aplicable. Estas condiciones se interpretan conforme a las leyes de Chile. Los cambios sustanciales deberán informarse y requerir una nueva aceptación antes de continuar utilizando funciones afectadas.",
  "",
  "Al marcar la casilla y enviar la solicitud, el vendedor declara haber leído y aceptado estas condiciones."
].join("\\n");

export const LISTING_TERMS_VERSION = "2026-12-19-v1";
export const LISTING_TERMS_TEXT = [
  "DECLARACIÓN DE PUBLICACIÓN DE PRODUCTOS THAIGAX",
  "Declaro que tengo derecho a vender el producto y que su descripción, precio final con impuestos aplicables, origen, estado, marca, modelo, stock, garantía, despacho y políticas de devolución son verdaderos y están actualizados.",
  "Me comprometo a mantener el stock, entregar el producto en el plazo publicado, atender consultas y reclamos, emitir el documento tributario que corresponda, respetar la garantía y el retracto legal, y no publicar artículos falsificados, ilícitos, robados, peligrosos o sujetos a autorización que no posea.",
  "Confirmo que he revisado la comisión de THAIGAX del 0,5% más IVA sobre el precio del producto por venta efectiva y que el costo de despacho se informa por separado.",
  "Si declaro que no aplica el retracto, debo indicar una excepción legal concreta y THAIGAX podrá rechazar la publicación si no resulta acreditada. No puedo eliminar derechos irrenunciables del consumidor.",
  "Acepto que la publicación quede pendiente de revisión antes de aparecer en el portal."
].join("\\n");

export const BUYER_TERMS_VERSION = "2026-12-19-v1";
export const BUYER_TERMS_TEXT = [
  "CONDICIONES DE COMPRA EN EL MARKETPLACE THAIGAX",
  "El vendedor identificado en la ficha es el proveedor del producto y la contraparte de la compraventa. THAIGAX facilita el contacto y el checkout, pero no se convierte por ello en fabricante ni vendedor del producto. Esto no limita las obligaciones que la ley pueda imponer a THAIGAX como operador de la plataforma.",
  "Antes de pagar, el comprador debe revisar vendedor, características, estado, origen, cantidad, precio, despacho, plazo de entrega, garantía, devoluciones y retracto. El costo total mostrado comprende producto y despacho conocidos. No se autorizarán cargos no informados.",
  "El pago se procesa por el proveedor de pagos indicado en checkout. Los datos de tarjeta o credenciales bancarias se introducen exclusivamente en el entorno de ese proveedor, no en THAIGAX.",
  "El vendedor responde por la oferta, calidad, entrega, documento tributario, garantía y atención. El comprador conserva los derechos que reconoce la legislación chilena, incluido el retracto cuando sea aplicable, la garantía legal y la posibilidad de presentar reclamos.",
  "La aceptación se registra con la versión de estas condiciones y la información del producto vigente al momento de iniciar el pago."
].join("\\n");

export const hashLegalText = (value) => createHash("sha256").update(value, "utf8").digest("hex");

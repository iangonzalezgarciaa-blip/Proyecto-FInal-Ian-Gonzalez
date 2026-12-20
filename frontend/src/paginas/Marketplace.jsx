import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Box, CheckCircle2, ChevronRight, CircleAlert,
  CreditCard, FileText, Package, RefreshCw, Search, ShieldCheck, ShoppingBag, Store, Truck, Wallet
} from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { useApp } from "../contexto/AppContext";
import {
  BUYER_TERMS_TEXT, LISTING_TERMS_TEXT, SELLER_TERMS_TEXT
} from "../datos/marketplace-legal";

const API_BASE = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");
const MARKETPLACE_CATEGORIES = ["Accesorios", "Artesanía", "Automotriz", "Belleza", "Deportes", "Hogar", "Jardín", "Infantil", "Moda", "Tecnología", "Otros"];

async function pedirMarketplace(ruta, { token = "", csrf = "", method = "GET", body } = {}) {
  const headers = new Headers();
  if (token) headers.set("Authorization", "Bearer " + token);
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (csrf && ["POST", "PATCH", "DELETE"].includes(method)) headers.set("X-CSRF-Token", csrf);
  const response = await fetch(API_BASE + "/marketplace" + ruta, {
    method, headers, credentials: "include",
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.error?.message || "No se pudo completar la operación.");
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }
  return payload.data;
}

const pesos = (value) => new Intl.NumberFormat("es-CL", {
  style: "currency", currency: "CLP", maximumFractionDigits: 0,
}).format(Number(value || 0));

const estados = {
  pending: "En revisión",
  approved: "Aprobado",
  rejected: "Rechazado",
  suspended: "Suspendido",
  pending_review: "Pendiente de revisión",
  published: "Publicado",
  archived: "Archivado",
  draft: "Borrador",
  pending_payment: "Pago pendiente",
  paid: "Pagado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
  refund_required: "Reembolso requerido",
};

function Estado({ value }) {
  return <span className={"marketplace-status status-" + (value || "pending")}>{estados[value] || value || "Pendiente"}</span>;
}

function TituloPagina({ ceja, titulo, bajada, children }) {
  return (
    <header className="marketplace-page-heading">
      <div>
        <p className="ceja">{ceja}</p>
        <h1>{titulo}</h1>
        {bajada && <p>{bajada}</p>}
      </div>
      {children}
    </header>
  );
}

function descargarCondiciones(titulo, contenido) {
  const texto = titulo + "\n\n" + contenido + "\n\nDocumento descargado desde THAIGAX Shop.";
  const archivo = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".txt";
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

function BloqueLegal({ titulo, contenido }) {
  return (
    <details className="marketplace-legal-block">
      <summary><FileText size={18} /> <span>{titulo}</span><ChevronRight size={17} /></summary>
      <div className="marketplace-legal-copy">{contenido.split("\n").map((line, index) => line
        ? <p key={index}>{line}</p>
        : <div className="marketplace-legal-space" key={index} />)}</div>
    </details>
  );
}

function TarjetaProducto({ producto }) {
  return (
    <article className="marketplace-product-card">
      <Link to={"/marketplace/productos/" + producto.slug} className="marketplace-product-image">
        {producto.imagenUrl
          ? <img src={producto.imagenUrl} alt={producto.titulo} loading="lazy" />
          : <div className="marketplace-product-placeholder"><Package size={42} /><span>THAIGAX SHOP</span></div>}
      </Link>
      <div className="marketplace-product-content">
        <div className="marketplace-product-tags">
          <span>{producto.categoria}</span>
          <span>{producto.condicion}</span>
        </div>
        <h2><Link to={"/marketplace/productos/" + producto.slug}>{producto.titulo}</Link></h2>
        <p>{producto.resumen}</p>
        <div className="marketplace-product-footer">
          <div><strong>{pesos(producto.precioClp)}</strong><small>+ despacho {pesos(producto.costoEnvioClp)}</small></div>
          <Link className="boton boton-suave marketplace-card-link" to={"/marketplace/productos/" + producto.slug} aria-label={"Ver " + producto.titulo}>
            Ver producto <ChevronRight size={16} />
          </Link>
        </div>
        <small className="marketplace-seller-line"><Store size={13} /> Vende {producto.vendedor}</small>
      </div>
    </article>
  );
}

export function PortalMarketplace() {
  useTitulo("THAIGAX Shop");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({ checkoutEnabled: false });
  const [recargar, setRecargar] = useState(0);

  useEffect(() => {
    let active = true;
    setCargando(true);
    setError("");
    const query = new URLSearchParams();
    if (busqueda.trim()) query.set("busqueda", busqueda.trim());
    if (categoria) query.set("categoria", categoria);
    Promise.all([
      pedirMarketplace("/products" + (query.size ? "?" + query.toString() : "")),
      pedirMarketplace("/status"),
    ]).then(([items, settings]) => {
      if (!active) return;
      setProductos(Array.isArray(items) ? items : []);
      setStatus(settings || { checkoutEnabled: false });
    }).catch((cause) => {
      if (active) setError(cause?.status
        ? cause.message
        : "La vitrina visual está lista, pero el catálogo real requiere conectar la API pública de THAIGAX. Mientras tanto no se muestran productos ficticios.");
    }).finally(() => {
      if (active) setCargando(false);
    });
    return () => { active = false; };
  }, [busqueda, categoria, recargar]);

  const categorias = MARKETPLACE_CATEGORIES;

  return (
    <div className="marketplace-page">
      <section className="marketplace-hero">
        <div className="contenedor marketplace-hero-grid">
          <div>
            <span className="marketplace-kicker"><Store size={16} /> THAIGAX SHOP</span>
            <h1>Productos de emprendedores. <em>Más oportunidades para todos.</em></h1>
            <p>Descubre productos ofrecidos por vendedores independientes. Compra con condiciones claras, identidad del vendedor visible y pago mediante proveedores autorizados.</p>
            <div className="marketplace-hero-actions">
              <a href="#productos-marketplace" className="boton boton-principal">Explorar productos <ArrowRight size={17} /></a>
              <Link to="/marketplace/publicar" className="boton marketplace-button-outline">Tengo un producto <Store size={17} /></Link>
            </div>
            <div className="marketplace-trust-row">
              <span><ShieldCheck size={16} /> Vendedores revisados</span>
              <span><CreditCard size={16} /> Pago externo seguro</span>
              <span><Truck size={16} /> Despacho informado</span>
            </div>
          </div>
          <div className="marketplace-hero-art">
            <img
              src="/ilustraciones/emprendimiento-shop.svg"
              alt="Una persona emprendedora prepara un pedido para su tienda."
              width="760"
              height="600"
              fetchPriority="high"
              decoding="async"
            />
            <div className="marketplace-hero-art-note">
              <span>Tu emprendimiento importa</span>
              <strong>Un lugar para mostrar lo que haces.</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="seccion contenedor" id="productos-marketplace">
        <TituloPagina ceja="Portal de ventas" titulo="Compra productos publicados" bajada="La tienda es independiente del catálogo de servicios profesionales. Aquí encontrarás productos físicos ofrecidos por terceros." />
        <div className="marketplace-filters">
          <label className="marketplace-search"><Search size={18} /><input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar productos, marcas o categorías" /></label>
          <select value={categoria} onChange={(event) => setCategoria(event.target.value)} aria-label="Filtrar por categoría">
            <option value="">Todas las categorías</option>
            {categorias.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button className="boton boton-suave" type="button" onClick={() => setRecargar((n) => n + 1)}><RefreshCw size={16} /> Actualizar</button>
        </div>
        {error && <div className="marketplace-notice notice-error" role="alert"><CircleAlert size={18} /> {error}</div>}
        {cargando && <p className="marketplace-loading" role="status">Cargando publicaciones aprobadas…</p>}
        {!cargando && !error && productos.length === 0 && (
          <div className="marketplace-empty">
            <div className="marketplace-empty-art">
              <img src="/ilustraciones/biblioteca-visual.svg" className="ilustracion-sprite ilustracion-tienda" alt="Una vitrina digital preparada para recibir las primeras publicaciones." width="380" height="285" loading="lazy" decoding="async" />
            </div>
            <h2>La tienda está preparando sus primeras publicaciones</h2>
            <p>Los productos aparecerán cuando un vendedor complete su registro y THAIGAX apruebe su publicación. No mostraremos ofertas inventadas.</p>
            <Link className="boton boton-principal" to="/marketplace/publicar">Publicar mi producto <ArrowRight size={16} /></Link>
          </div>
        )}
        {productos.length > 0 && <div className="marketplace-product-grid">{productos.map((item) => <TarjetaProducto key={item.id} producto={item} />)}</div>}
        <div className="marketplace-fee-footnote">
          <ShieldCheck size={17} />
          <span>THAIGAX cobra al vendedor una comisión de 0,5% del precio del producto más el IVA aplicable sobre esa comisión, solo por una venta efectiva. El costo de despacho se informa por separado y no integra esa base.</span>
          <Link to="/marketplace/condiciones">Revisar condiciones</Link>
        </div>
        {!status.checkoutEnabled && <p className="marketplace-smallprint">La vitrina está abierta para revisar productos, pero el pago en línea se habilitará cuando THAIGAX complete la conexión de cobro y la revisión legal.</p>}
        <div className="marketplace-payment-note">
          <Wallet size={20} /><div><strong>Medios de pago</strong><p>La primera integración prevista es Mercado Pago Split. El pago se habilitará cuando la aplicación de marketplace y su revisión legal estén configuradas. PayPal y otros proveedores no están activos todavía.</p></div>
        </div>
      </section>
    </div>
  );
}

export function MarketplaceProduct() {
  useTitulo("Producto");
  const { slug } = useParams();
  const navigate = useNavigate();
  const { usuario, estaAutenticado, tokenAcceso, csrfToken } = useApp();
  const [delivery, setDelivery] = useState({
    destinatarioNombre: usuario?.nombre || "",
    destinatarioCorreo: usuario?.correo || "",
    destinatarioTelefono: "",
    direccionEntrega: "",
    comunaEntrega: "",
    regionEntrega: "",
    instruccionesEntrega: "",
  });
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState({ checkoutEnabled: false });
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([pedirMarketplace("/products/" + encodeURIComponent(slug)), pedirMarketplace("/status")])
      .then(([item, configuration]) => {
        if (active) { setProduct(item); setStatus(configuration || { checkoutEnabled: false }); }
      }).catch((cause) => { if (active) setError(cause.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    setDelivery((current) => ({
      ...current,
      destinatarioNombre: current.destinatarioNombre || usuario?.nombre || "",
      destinatarioCorreo: current.destinatarioCorreo || usuario?.correo || "",
    }));
  }, [usuario?.nombre, usuario?.correo]);

  const total = Number(product?.precioClp || 0) + Number(product?.costoEnvioClp || 0);

  async function comprar() {
    if (!estaAutenticado) {
      navigate("/inicio-sesion", { state: { desde: { pathname: "/marketplace/productos/" + slug } } });
      return;
    }
    if (!accepted) { setError("Debes aceptar las condiciones de compra antes de continuar."); return; }
    if (Object.values(delivery).slice(0, 6).some((value) => !String(value || "").trim())) {
      setError("Completa los datos de contacto y despacho para continuar.");
      return;
    }
    setWorking(true);
    setError("");
    try {
      const result = await pedirMarketplace("/products/" + encodeURIComponent(product.id) + "/checkout", {
        method: "POST", token: tokenAcceso, csrf: csrfToken, body: { aceptarCondiciones: true, ...delivery },
      });
      window.location.assign(result.checkoutUrl);
    } catch (cause) {
      setError(cause.message || "No fue posible iniciar el pago.");
      setWorking(false);
    }
  }

  if (loading) return <section className="seccion-pagina contenedor"><p role="status">Cargando producto…</p></section>;
  if (!product) return <section className="seccion-pagina contenedor marketplace-empty"><h1>No encontramos este producto</h1><p>{error || "Puede que haya sido retirado o vendido."}</p><Link className="boton boton-suave" to="/marketplace">Volver a la tienda</Link></section>;

  return (
    <section className="seccion-pagina contenedor marketplace-product-detail">
      <Link className="enlace-regreso" to="/marketplace"><ArrowLeft size={16} /> Volver a THAIGAX Shop</Link>
      <div className="marketplace-detail-grid">
        <div className="marketplace-detail-image">
          {product.imagenUrl ? <img src={product.imagenUrl} alt={product.titulo} /> : <div className="marketplace-product-placeholder"><Package size={56} /><span>THAIGAX SHOP</span></div>}
        </div>
        <div className="marketplace-detail-main">
          <div className="marketplace-product-tags"><span>{product.categoria}</span><span>{product.condicion}</span></div>
          <h1>{product.titulo}</h1>
          <p className="marketplace-detail-summary">{product.resumen}</p>
          <p>{product.descripcion}</p>
          <div className="marketplace-product-facts">
            <div><span>Marca / modelo</span><strong>{[product.marca, product.modelo].filter(Boolean).join(" · ") || "No especificado"}</strong></div>
            <div><span>Origen</span><strong>{product.origen}</strong></div>
            <div><span>Disponibilidad</span><strong>{product.stock > 0 ? product.stock + " unidades" : "Sin stock"}</strong></div>
            <div><span>Entrega estimada</span><strong>{product.entregaMinDias}–{product.entregaMaxDias} días</strong></div>
            <div><span>Despacho</span><strong>{product.metodoEnvio}</strong></div>
            <div><span>Garantía informada</span><strong>{product.garantia || "No especificada por el vendedor"}</strong></div>
            <div><span>Devoluciones</span><strong>{product.politicaDevoluciones}</strong></div>
            <div><span>Retracto</span><strong>{product.retractoAplica ? "Se informa como aplicable" : "Exclusión declarada pendiente de revisión legal"}</strong></div>
          </div>
          <section className="marketplace-seller-identity">
            <div><Store size={19} /><strong>Identificación del vendedor</strong></div>
            <p>{product.vendedorNombreLegal || product.vendedor}</p>
            <p>RUT: {product.vendedorRut || "No informado"}</p>
            <p>Domicilio: {product.vendedorDomicilio || "No informado"}</p>
            <p>Contacto: {product.vendedorContacto || "No informado"} · {product.vendedorTelefono || ""}</p>
          </section>
        </div>
        <aside className="marketplace-checkout-card">
          <span>Precio del producto</span><strong className="marketplace-price">{pesos(product.precioClp)}</strong>
          <p className="marketplace-muted">El precio publicado incluye los impuestos aplicables. El despacho se cobra y muestra por separado.</p>
          <div className="marketplace-price-row"><span>Despacho</span><strong>{pesos(product.costoEnvioClp)}</strong></div>
          <div className="marketplace-price-row marketplace-total"><span>Total a pagar</span><strong>{pesos(total)}</strong></div>
          <p className="marketplace-muted">El monto final será confirmado por el proveedor de pagos antes de autorizarlo.</p>
          <div className="marketplace-shipping-form">
            <h3><Truck size={17} /> Datos para la entrega</h3>
            <label>Nombre de quien recibe<input required maxLength="120" value={delivery.destinatarioNombre} onChange={(event) => setDelivery((current) => ({ ...current, destinatarioNombre: event.target.value }))} /></label>
            <label>Correo de contacto<input type="email" required maxLength="254" value={delivery.destinatarioCorreo} onChange={(event) => setDelivery((current) => ({ ...current, destinatarioCorreo: event.target.value }))} /></label>
            <label>Teléfono de contacto<input required maxLength="40" value={delivery.destinatarioTelefono} onChange={(event) => setDelivery((current) => ({ ...current, destinatarioTelefono: event.target.value }))} /></label>
            <label>Dirección de entrega<input required maxLength="240" value={delivery.direccionEntrega} onChange={(event) => setDelivery((current) => ({ ...current, direccionEntrega: event.target.value }))} /></label>
            <label>Comuna<input required maxLength="100" value={delivery.comunaEntrega} onChange={(event) => setDelivery((current) => ({ ...current, comunaEntrega: event.target.value }))} /></label>
            <label>Región<input required maxLength="100" value={delivery.regionEntrega} onChange={(event) => setDelivery((current) => ({ ...current, regionEntrega: event.target.value }))} /></label>
            <label>Instrucciones (opcional)<textarea maxLength="500" rows="2" value={delivery.instruccionesEntrega} onChange={(event) => setDelivery((current) => ({ ...current, instruccionesEntrega: event.target.value }))} /></label>
          </div>
          <label className="marketplace-check"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span>He revisado el borrador de condiciones de compra y entiendo que esta versión de prueba no habilita pagos reales.</span></label>
          <BloqueLegal titulo="Leer borrador de condiciones de compra" contenido={BUYER_TERMS_TEXT} />
          {!status.checkoutEnabled && <p className="marketplace-notice notice-warning"><CircleAlert size={16} /> El pago online todavía no está habilitado para esta tienda.</p>}
          {error && <p className="marketplace-error" role="alert">{error}</p>}
          <button className="boton boton-principal marketplace-full-button" type="button" disabled={working || !accepted || !status.checkoutEnabled} onClick={comprar}>
            {working ? "Conectando con el medio de pago…" : estaAutenticado ? "Continuar al pago" : "Inicia sesión para comprar"}
            <ArrowRight size={17} />
          </button>
          <small>El pago se procesa fuera de THAIGAX en el proveedor indicado. Nunca ingreses los datos de tarjeta en esta página.</small>
        </aside>
      </div>
    </section>
  );
}

const sellerInitial = {
  tipoPersona: "persona_natural", razonSocial: "", nombrePublico: "", rut: "", domicilioLegal: "", comuna: "",
  correoContacto: "", telefonoContacto: "", representanteNombre: "", representanteRut: "",
  referenciaInicioActividades: "", referenciaCumplimientoTributario: "",
};

export function MarketplaceSeller() {
  useTitulo("Vender en THAIGAX");
  const { tokenAcceso, csrfToken, estaAutenticado } = useApp();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(sellerInitial);
  const [acceptContract, setAcceptContract] = useState(false);
  const [acceptSii, setAcceptSii] = useState(false);
  const [acceptTax, setAcceptTax] = useState(false);
  const [acceptListing, setAcceptListing] = useState(false);
  const [status, setStatus] = useState({ oauthMarketplaceReady: false, checkoutEnabled: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [productForm, setProductForm] = useState({
    titulo: "", resumen: "", descripcion: "", categoria: "", marca: "", modelo: "",
    condicion: "nuevo", origen: "Chile", imagenUrl: "", precioClp: "", stock: "1",
    metodoEnvio: "Envío a domicilio", costoEnvioClp: "0", entregaMinDias: "2", entregaMaxDias: "5",
    garantia: "", politicaDevoluciones: "Contacta al vendedor para coordinar una devolución conforme a los derechos legales aplicables.",
    retractoAplica: true, fundamentoExclusionRetracto: "", precioIncluyeImpuestos: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [profile, ownProducts, statusData] = await Promise.all([
        pedirMarketplace("/seller/me", { token: tokenAcceso }),
        pedirMarketplace("/seller/products", { token: tokenAcceso }),
        pedirMarketplace("/status"),
      ]);
      setSeller(profile);
      setProducts(Array.isArray(ownProducts) ? ownProducts : []);
      setStatus(statusData || { oauthMarketplaceReady: false, checkoutEnabled: false });
    } catch (cause) {
      setError(cause.message || "No fue posible consultar tu cuenta comercial.");
    } finally {
      setLoading(false);
    }
  }, [tokenAcceso]);

  useEffect(() => { load(); }, [load]);

  function updateSeller(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updateProduct(event) {
    const { name, value, type, checked } = event.target;
    setProductForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function submitSeller(event) {
    event.preventDefault();
    if (!acceptContract || !acceptSii || !acceptTax) {
      setError("Debes aceptar el contrato y confirmar tus antecedentes tributarios.");
      return;
    }
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await pedirMarketplace("/seller", {
        method: "POST", token: tokenAcceso, csrf: csrfToken,
        body: {
          ...form,
          inicioActividades: true,
          cumplimientoTributario: true,
          aceptarContrato: true,
        },
      });
      setSeller(result);
      setMessage("Solicitud recibida. Tu cuenta comercial quedó pendiente de revisión documental.");
      await load();
    } catch (cause) {
      setError(cause.message || "No fue posible enviar la solicitud.");
    } finally { setSaving(false); }
  }

  async function submitProduct(event) {
    event.preventDefault();
    if (!acceptListing) { setError("Debes aceptar las reglas de publicación para enviar el producto."); return; }
    setSaving(true); setError(""); setMessage("");
    try {
      await pedirMarketplace("/seller/products", {
        method: "POST", token: tokenAcceso, csrf: csrfToken,
        body: {
          ...productForm,
          precioClp: Number(productForm.precioClp),
          stock: Number(productForm.stock),
          costoEnvioClp: Number(productForm.costoEnvioClp),
          entregaMinDias: Number(productForm.entregaMinDias),
          entregaMaxDias: Number(productForm.entregaMaxDias),
          aceptarReglasPublicacion: true,
          precioIncluyeImpuestos: true,
        },
      });
      setMessage("Producto enviado a revisión. No será visible hasta que THAIGAX apruebe la publicación.");
      setProductForm((current) => ({ ...current, titulo: "", resumen: "", descripcion: "", precioClp: "", stock: "1" }));
      setAcceptListing(false);
      await load();
    } catch (cause) {
      setError(cause.message || "No fue posible enviar el producto.");
    } finally { setSaving(false); }
  }

  async function connectMercadoPago() {
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await pedirMarketplace("/seller/connect/mercadopago", {
        method: "POST", token: tokenAcceso, csrf: csrfToken, body: {},
      });
      window.location.assign(result.authorizationUrl);
    } catch (cause) {
      setError(cause.message || "No fue posible iniciar la conexión con Mercado Pago.");
    } finally { setSaving(false); }
  }

  const commissionBase = Math.round(Math.max(0, Number(productForm.precioClp) || 0) * 0.005);
  const commissionVat = Math.round(commissionBase * 0.19);
  const feeTotal = commissionBase + commissionVat;
  const feePercent = productForm.precioClp ? ((feeTotal / Number(productForm.precioClp)) * 100).toFixed(3) : "0.595";

  if (!estaAutenticado) return <section className="seccion-pagina contenedor marketplace-empty"><h1>Inicia sesión para vender</h1><p>La publicación se vincula a tu cuenta y requiere antecedentes comerciales.</p><Link to="/inicio-sesion" className="boton boton-principal">Ingresar</Link></section>;
  if (loading) return <section className="seccion-pagina contenedor"><p role="status">Revisando tu cuenta comercial…</p></section>;

  return (
    <section className="seccion-pagina contenedor marketplace-seller-page">
      <Link to="/marketplace" className="enlace-regreso"><ArrowLeft size={16} /> Volver a la tienda</Link>
      <TituloPagina ceja="Vende con THAIGAX" titulo="Tu tienda, en dos pasos" bajada="Primero verificamos quién vende y sus antecedentes. Después publicas el producto con precio, stock, despacho y condiciones transparentes." />
      <div className="marketplace-steps">
        <div className={"marketplace-step " + (!seller ? "step-active" : "step-done")}><span>1</span><div><strong>Registra tu negocio</strong><small>Identidad y antecedentes</small></div></div>
        <div className={"marketplace-step " + (seller?.estado === "approved" ? "step-active" : "")}><span>2</span><div><strong>Publica tu producto</strong><small>Precio y condiciones</small></div></div>
      </div>
      {error && <div className="marketplace-notice notice-error" role="alert"><CircleAlert size={17} /> {error}</div>}
      {message && <div className="marketplace-notice notice-success" role="status"><CheckCircle2 size={17} /> {message}</div>}

      {!seller && (
        <form className="marketplace-form-card" onSubmit={submitSeller}>
          <div className="marketplace-form-heading"><div><span>PASO 1</span><h2>Identificación del vendedor</h2><p>Los datos legales se usan para revisión comercial y para informar al comprador quién vende el producto.</p></div><Store size={28} /></div>
          <div className="marketplace-form-grid">
            <label>Tipo de vendedor<select name="tipoPersona" value={form.tipoPersona} onChange={updateSeller}><option value="persona_natural">Persona natural</option><option value="persona_juridica">Persona jurídica</option></select></label>
            <label>RUT del vendedor<input required name="rut" value={form.rut} onChange={updateSeller} placeholder="12.345.678-5" /></label>
            <label>Razón social / nombre legal<input required name="razonSocial" value={form.razonSocial} onChange={updateSeller} /></label>
            <label>Nombre visible de la tienda<input required name="nombrePublico" value={form.nombrePublico} onChange={updateSeller} /></label>
            <label className="marketplace-field-wide">Domicilio legal<input required name="domicilioLegal" value={form.domicilioLegal} onChange={updateSeller} /></label>
            <label>Comuna<input required name="comuna" value={form.comuna} onChange={updateSeller} /></label>
            <label>Correo de contacto<input type="email" required name="correoContacto" value={form.correoContacto} onChange={updateSeller} /></label>
            <label>Teléfono de contacto<input required name="telefonoContacto" value={form.telefonoContacto} onChange={updateSeller} /></label>
            {form.tipoPersona === "persona_juridica" && <>
              <label>Representante legal<input required name="representanteNombre" value={form.representanteNombre} onChange={updateSeller} /></label>
              <label>RUT del representante<input required name="representanteRut" value={form.representanteRut} onChange={updateSeller} /></label>
            </>}
          </div>
          <div className="marketplace-tax-checks">
            <label className="marketplace-check"><input type="checkbox" checked={acceptSii} onChange={(event) => setAcceptSii(event.target.checked)} /><span>Declaro que tengo inicio de actividades ante el SII cuando corresponde y autorizo la verificación de estos antecedentes.</span></label>
            <label>Referencia del inicio de actividades (folio o certificado)<input required value={form.referenciaInicioActividades} name="referenciaInicioActividades" onChange={updateSeller} /></label>
            <label className="marketplace-check"><input type="checkbox" checked={acceptTax} onChange={(event) => setAcceptTax(event.target.checked)} /><span>Declaro que mantengo cumplimiento tributario y me comprometo a facilitar la acreditación requerida por el SII.</span></label>
            <label>Referencia para acreditar cumplimiento tributario<input required value={form.referenciaCumplimientoTributario} name="referenciaCumplimientoTributario" onChange={updateSeller} /></label>
            <p className="marketplace-smallprint">La revisión inicial es manual por THAIGAX. Ingresar una referencia no equivale a una verificación automática del SII ni garantiza aprobación.</p>
          </div>
          <BloqueLegal titulo="Leer borrador de condiciones para vendedores" contenido={SELLER_TERMS_TEXT} />
          <label className="marketplace-check marketplace-legal-accept"><input type="checkbox" checked={acceptContract} onChange={(event) => setAcceptContract(event.target.checked)} /><span>He revisado el borrador operativo de condiciones para esta prueba. No constituye un contrato definitivo ni habilita cobros reales.</span></label>
          <button className="boton boton-principal" type="submit" disabled={saving || !acceptContract || !acceptSii || !acceptTax}>{saving ? "Enviando solicitud…" : "Enviar datos del negocio"} <ArrowRight size={17} /></button>
        </form>
      )}

      {seller && seller.estado !== "approved" && (
        <div className="marketplace-review-card">
          <div><ShieldCheck size={28} /><div><h2>Tu cuenta comercial está {estados[seller.estado]?.toLowerCase() || "en revisión"}</h2><p>Antes de publicar productos, THAIGAX revisará tu identidad, inicio de actividades y antecedentes de cumplimiento tributario. No hay publicaciones visibles hasta la aprobación.</p>{seller.observacionRevision && <p><strong>Observación:</strong> {seller.observacionRevision}</p>}</div></div>
          <Estado value={seller.estado} />
        </div>
      )}

      {seller?.estado === "approved" && (
        <div className="marketplace-seller-workspace">
          <div className="marketplace-review-card seller-approved">
            <div><BadgeCheck size={28} /><div><h2>Cuenta comercial aprobada</h2><p>{seller.nombrePublico} ya puede enviar productos a revisión.</p></div></div>
            <Estado value={seller.estado} />
          </div>
          <div className="marketplace-payment-connect">
            <div className="marketplace-provider-logo"><Wallet size={24} /></div>
            <div><h3>Cuenta de cobro</h3><p>{seller.mercadopagoConectado ? "Mercado Pago conectado. Los fondos se procesarán mediante la integración de marketplace cuando el checkout sea habilitado." : "Conecta tu cuenta de Mercado Pago para recibir pagos cuando la pasarela de THAIGAX esté habilitada."}</p></div>
            {seller.mercadopagoConectado
              ? <Estado value="approved" />
              : <button className="boton boton-suave" type="button" disabled={!status.oauthMarketplaceReady || saving} onClick={connectMercadoPago}>Conectar Mercado Pago</button>}
          </div>
          {!status.oauthMarketplaceReady && <p className="marketplace-smallprint">THAIGAX aún debe configurar y habilitar su aplicación Marketplace en Mercado Pago. No compartas tus contraseñas ni datos bancarios con terceros.</p>}
          <div className="marketplace-notice notice-info"><CreditCard size={18} /><span>PayPal y otras pasarelas están previstas para una etapa posterior; no se ofrecen como métodos activos ni se simula una conexión.</span></div>
          <form className="marketplace-form-card" onSubmit={submitProduct}>
            <div className="marketplace-form-heading"><div><span>PASO 2</span><h2>Publica tu producto</h2><p>El producto quedará en revisión antes de aparecer en la tienda.</p></div><Package size={28} /></div>
            <div className="marketplace-form-grid">
              <label>Nombre del producto<input required minLength="5" maxLength="140" name="titulo" value={productForm.titulo} onChange={updateProduct} /></label>
              <label>Categoría<select required name="categoria" value={productForm.categoria} onChange={updateProduct}><option value="">Selecciona una categoría</option>{MARKETPLACE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className="marketplace-field-wide">Resumen<input required minLength="12" maxLength="280" name="resumen" value={productForm.resumen} onChange={updateProduct} /></label>
              <label className="marketplace-field-wide">Descripción<textarea required minLength="30" maxLength="12000" rows="5" name="descripcion" value={productForm.descripcion} onChange={updateProduct} /></label>
              <label>Marca<input name="marca" value={productForm.marca} onChange={updateProduct} /></label>
              <label>Modelo<input name="modelo" value={productForm.modelo} onChange={updateProduct} /></label>
              <label>Estado<select name="condicion" value={productForm.condicion} onChange={updateProduct}><option value="nuevo">Nuevo</option><option value="usado">Usado</option><option value="reacondicionado">Reacondicionado</option></select></label>
              <label>País de origen<input required name="origen" value={productForm.origen} onChange={updateProduct} /></label>
              <label className="marketplace-field-wide">URL de imagen segura (HTTPS)<input type="url" name="imagenUrl" value={productForm.imagenUrl} onChange={updateProduct} placeholder="https://..." /></label>
              <label>Precio del producto (CLP)<input required type="number" min="200" step="1" name="precioClp" value={productForm.precioClp} onChange={updateProduct} /></label>
            <div className="marketplace-price-tax-note"><CheckCircle2 size={16} /> El precio anunciado debe incluir los impuestos que correspondan. El despacho se muestra por separado.</div>
              <label>Unidades disponibles<input required type="number" min="1" step="1" name="stock" value={productForm.stock} onChange={updateProduct} /></label>
              <label>Método de despacho<input required name="metodoEnvio" value={productForm.metodoEnvio} onChange={updateProduct} /></label>
              <label>Costo de despacho (CLP)<input required type="number" min="0" name="costoEnvioClp" value={productForm.costoEnvioClp} onChange={updateProduct} /></label>
              <label>Entrega desde (días)<input required type="number" min="0" max="365" name="entregaMinDias" value={productForm.entregaMinDias} onChange={updateProduct} /></label>
              <label>Entrega hasta (días)<input required type="number" min="0" max="365" name="entregaMaxDias" value={productForm.entregaMaxDias} onChange={updateProduct} /></label>
              <label className="marketplace-field-wide">Garantía informada<input name="garantia" value={productForm.garantia} onChange={updateProduct} placeholder="No reemplaza la garantía legal" /></label>
              <label className="marketplace-field-wide">Política de devoluciones<textarea required minLength="20" maxLength="3000" rows="3" name="politicaDevoluciones" value={productForm.politicaDevoluciones} onChange={updateProduct} /></label>
            </div>
            <div className="marketplace-fee-calculator">
              <div><span>Comisión base THAIGAX (0,5%)</span><strong>{pesos(commissionBase)}</strong></div>
              <div><span>IVA sobre la comisión (referencia 19%)</span><strong>{pesos(commissionVat)}</strong></div>
              <div><span>Comisión total estimada</span><strong>{pesos(feeTotal)} · {feePercent}% del precio</strong></div>
              <small>Se calcula solo sobre el precio del producto, no sobre el despacho. El proveedor de pago puede aplicar sus propias tarifas, separadas de la comisión THAIGAX.</small>
            </div>
            <label className="marketplace-check"><input type="checkbox" name="retractoAplica" checked={productForm.retractoAplica} onChange={updateProduct} /><span>Confirmo que se informa el derecho de retracto cuando corresponda.</span></label>
            <BloqueLegal titulo="Leer borrador de reglas de publicación" contenido={LISTING_TERMS_TEXT} />
            <label className="marketplace-check marketplace-legal-accept"><input type="checkbox" checked={acceptListing} onChange={(event) => setAcceptListing(event.target.checked)} /><span>Confirmo que los datos del producto son veraces y que he revisado las reglas preliminares de publicación de esta prueba.</span></label>
            <button className="boton boton-principal" type="submit" disabled={saving || !acceptListing}>{saving ? "Enviando publicación…" : "Enviar producto a revisión"} <ArrowRight size={17} /></button>
          </form>
          <section className="marketplace-own-products">
            <div className="marketplace-section-heading"><div><p className="ceja">Mi inventario</p><h2>Mis productos</h2></div><Link to="/marketplace/ordenes" className="enlace-flecha">Ver mis órdenes <ArrowRight size={15} /></Link></div>
            {products.length === 0 ? <p className="marketplace-smallprint">Todavía no has enviado productos.</p> : products.map((item) => (
              <div className="marketplace-own-product" key={item.id}><div><strong>{item.titulo}</strong><small>{pesos(item.precioClp)} · {item.stock} unidades</small></div><Estado value={item.estado} /></div>
            ))}
          </section>
        </div>
      )}
    </section>
  );
}

export function MarketplaceOrders() {
  useTitulo("Órdenes de tienda");
  const { tokenAcceso } = useApp();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    pedirMarketplace("/orders", { token: tokenAcceso }).then((data) => {
      if (active) setOrders(Array.isArray(data) ? data : []);
    }).catch((cause) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [tokenAcceso]);
  return (
    <section className="seccion-pagina contenedor">
      <TituloPagina ceja="Mi actividad" titulo="Órdenes del marketplace" bajada="Aquí puedes consultar compras propias y ventas asociadas a tu cuenta comercial." />
      {error && <p className="marketplace-error" role="alert">{error}</p>}
      {orders.length === 0 ? <div className="marketplace-empty"><Package size={34} /><h2>No hay órdenes todavía</h2><p>Cuando realices o recibas una compra, aparecerá aquí.</p><Link to="/marketplace" className="boton boton-principal">Ir a la tienda</Link></div>
        : orders.map((order) => <article className="marketplace-order-row" key={order.id}><div><strong>{order.producto}</strong><small>{new Date(order.creadoEn).toLocaleString("es-CL")} · {order.vendedor}</small></div><strong>{pesos(order.totalClp)}</strong><Estado value={order.estado} /><Link to={"/marketplace/ordenes/" + order.id}>Ver orden <ChevronRight size={15} /></Link></article>)}
    </section>
  );
}

export function MarketplaceOrderDetail() {
  useTitulo("Detalle de orden");
  const { id } = useParams();
  const { tokenAcceso } = useApp();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    pedirMarketplace("/orders/" + encodeURIComponent(id), { token: tokenAcceso }).then((data) => { if (active) setOrder(data); })
      .catch((cause) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [id, tokenAcceso]);
  if (error) return <section className="seccion-pagina contenedor marketplace-empty"><h1>No se pudo consultar la orden</h1><p>{error}</p><Link to="/marketplace/ordenes">Volver</Link></section>;
  if (!order) return <section className="seccion-pagina contenedor"><p role="status">Cargando orden…</p></section>;
  return <section className="seccion-pagina contenedor"><Link to="/marketplace/ordenes" className="enlace-regreso"><ArrowLeft size={16} /> Mis órdenes</Link><div className="marketplace-order-detail"><p className="ceja">Orden {order.id}</p><h1>{order.producto?.titulo || order.producto?.nombre || "Compra THAIGAX"}</h1><Estado value={order.estado} /><h2>Resumen</h2><p>Producto: {pesos(order.precioProductoClp)}</p><p>Despacho: {pesos(order.envioClp)}</p><h2>Datos de entrega</h2><p>{order.entrega?.destinatario}</p><p>{order.entrega?.direccion}, {order.entrega?.comuna}, {order.entrega?.region}</p><p>{order.entrega?.telefono}</p><p>Total: <strong>{pesos(order.totalClp)}</strong></p><h2>Vendedor</h2><p>{order.vendedor?.nombreLegal}</p><p>RUT {order.vendedor?.rut}</p><p>{order.vendedor?.domicilio}</p><p>{order.vendedor?.correo} · {order.vendedor?.telefono}</p><p className="marketplace-smallprint">Guarda este resumen junto con la confirmación del proveedor de pagos. Los derechos legales de garantía, retracto y reclamos siguen vigentes cuando corresponden.</p></div></section>;
}

export function MarketplaceResult() {
  useTitulo("Verificación de pago");
  const [params] = useSearchParams();
  const orderId = params.get("orden");
  const { tokenAcceso, estaAutenticado } = useApp();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId && tokenAcceso));
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!orderId || !tokenAcceso) {
      setOrder(null);
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    setError("");
    pedirMarketplace("/orders/" + encodeURIComponent(orderId), { token: tokenAcceso })
      .then((data) => { if (active) setOrder(data); })
      .catch((cause) => { if (active) setError(cause.message || "No se pudo verificar la orden."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderId, tokenAcceso]);

  const statusMessages = {
    pending_payment: "El pago está pendiente de confirmación.",
    paid: "El servidor confirmó el pago.",
    cancelled: "El proveedor rechazó o canceló el pago.",
    refunded: "El pago figura como reembolsado o revertido.",
    refund_required: "El pago fue recibido, pero la orden requiere gestión de reembolso.",
  };
  const title = order
    ? (statusMessages[order.estado] || "Estado de la orden actualizado")
    : "No pudimos confirmar el pago desde el navegador";

  return <section className="seccion-pagina contenedor marketplace-result">
    <div>
      <ShieldCheck size={36} />
      <p className="ceja">THAIGAX Shop</p>
      <h1>{title}</h1>
      {order && <Estado value={order.estado} />}
      <p>La redirección del proveedor de pagos no confirma por sí sola una compra. El estado mostrado aquí procede de la orden registrada por THAIGAX y de la notificación verificada del proveedor.</p>
      {orderId && <p>Referencia: {orderId}</p>}
      {loading && <p role="status">Consultando el estado registrado…</p>}
      {!estaAutenticado && <p>Inicia sesión para consultar el estado real de esta orden.</p>}
      {error && <p className="marketplace-error" role="alert">{error}</p>}
      {order?.estado === "refund_required" && <p className="marketplace-notice notice-warning">La orden necesita revisión manual antes de darla por cerrada.</p>}
      <Link className="boton boton-principal" to={estaAutenticado ? "/marketplace/ordenes" : "/inicio-sesion"}>{estaAutenticado ? "Ver mis órdenes" : "Iniciar sesión"}</Link>
      <Link className="marketplace-result-link" to="/marketplace">Volver a la tienda</Link>
    </div>
  </section>;
}

export function MarketplaceTerms() {
  useTitulo("Condiciones marketplace");
  return <section className="seccion-pagina contenedor marketplace-terms-page">
    <TituloPagina ceja="Transparencia" titulo="Condiciones de THAIGAX Shop" bajada="El vendedor y el comprador tienen deberes distintos. Revisa las condiciones antes de publicar o comprar." />
    <div className="marketplace-terms-columns"><article><h2>Para vendedores</h2><p>La persona que publica es responsable de sus productos, precio, disponibilidad, despacho, garantías, devoluciones, cumplimiento tributario y documentación de la venta.</p><BloqueLegal titulo="Borrador de condiciones para vendedores" contenido={SELLER_TERMS_TEXT} /><BloqueLegal titulo="Borrador de reglas de publicación" contenido={LISTING_TERMS_TEXT} /><Link to="/marketplace/publicar" className="boton boton-principal">Quiero vender</Link></article>
    <article><h2>Para compradores</h2><p>Antes de pagar, revisa identidad legal del vendedor, información del producto, precio total, despacho, plazo, garantía y retracto.</p><BloqueLegal titulo="Borrador de condiciones para compradores" contenido={BUYER_TERMS_TEXT} /><Link to="/marketplace" className="boton boton-suave">Ir al portal de ventas</Link></article></div>
    <p className="marketplace-smallprint">Estas condiciones son un borrador operativo para la plataforma. Requieren revisión y aprobación de un abogado chileno antes de habilitar pagos reales. No reemplazan los derechos ni las obligaciones irrenunciables de consumidores y proveedores.</p>
  </section>;
}

export function MarketplaceAdmin() {
  useTitulo("Administración marketplace");
  const { tokenAcceso, csrfToken } = useApp();
  const [sellers, setSellers] = useState([]);
  const [products, setProducts] = useState([]);
  const [attentionOrders, setAttentionOrders] = useState([]);
  const [comment, setComment] = useState({});
  const [taxVerified, setTaxVerified] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [sellerItems, productItems, attentionItems] = await Promise.all([
      pedirMarketplace("/admin/sellers/pending", { token: tokenAcceso }),
      pedirMarketplace("/admin/products/pending", { token: tokenAcceso }),
      pedirMarketplace("/admin/orders/attention", { token: tokenAcceso }),
    ]);
    setSellers(Array.isArray(sellerItems) ? sellerItems : []);
    setProducts(Array.isArray(productItems) ? productItems : []);
    setAttentionOrders(Array.isArray(attentionItems) ? attentionItems : []);
  }, [tokenAcceso]);

  useEffect(() => { load().catch((cause) => setError(cause.message)); }, [load]);

  async function review(type, id, state) {
    setBusy(true); setError(""); setMessage("");
    try {
      const payload = { estado: state };
      if (comment[id]) payload.comentario = comment[id];
      if (type === "sellers" && state === "approved") {
        if (!taxVerified[id]) throw new Error("Debes confirmar que verificaste los antecedentes tributarios originales antes de aprobar.");
        payload.antecedentesTributariosVerificados = true;
      }
      await pedirMarketplace("/admin/" + type + "/" + encodeURIComponent(id) + "/review", {
        method: "PATCH", token: tokenAcceso, csrf: csrfToken, body: payload,
      });
      setMessage("La revisión se guardó y quedó registrada en la auditoría.");
      await load();
    } catch (cause) { setError(cause.message); }
    finally { setBusy(false); }
  }

  return <section className="seccion-pagina contenedor marketplace-admin-page">
    <TituloPagina ceja="Administración" titulo="Revisiones de la tienda" bajada="Verifica identidad del vendedor, referencias tributarias, legitimidad y condiciones de las publicaciones antes de autorizarlas." />
    {error && <p className="marketplace-error" role="alert">{error}</p>}
    {message && <p className="marketplace-success" role="status">{message}</p>}
    <h2>Órdenes con incidencia de pago ({attentionOrders.length})</h2>
    {attentionOrders.map((order) => <article className="marketplace-admin-card" key={order.id}>
      <div className="marketplace-admin-card-heading"><div><strong>{order.producto}</strong><small>{order.vendedor} · {pesos(order.totalClp)} · Actualizada {new Date(order.actualizadoEn).toLocaleString("es-CL")}</small></div><Estado value={order.estado} /></div>
      <p>El proveedor confirmó el pago, pero THAIGAX no pudo reservar stock. Esta orden requiere revisión y gestión manual del reembolso; la plataforma no debe marcarla como resuelta hasta confirmar la operación con el proveedor.</p>
      <Link to={"/marketplace/ordenes/" + order.id}>Revisar orden <ChevronRight size={15} /></Link>
    </article>)}
    {attentionOrders.length === 0 && <p className="marketplace-smallprint">No hay órdenes que requieran esta revisión.</p>}
    <h2>Vendedores pendientes ({sellers.length})</h2>
    {sellers.map((seller) => <article className="marketplace-admin-card" key={seller.id}>
      <div className="marketplace-admin-card-heading"><div><strong>{seller.nombrePublico} · {seller.razonSocial}</strong><small>{seller.tipoPersona} · {seller.rut}</small></div><Estado value={seller.estado} /></div>
      <p>{seller.domicilioLegal} · {seller.comuna}</p><p>{seller.correoContacto} · {seller.telefonoContacto}</p>
      <p>Inicio de actividades: {seller.referenciaInicioActividades}</p><p>Cumplimiento tributario: {seller.referenciaCumplimientoTributario}</p>
      <p className="marketplace-smallprint">La aprobación requiere comprobar la identidad, inicio de actividades y certificado de cumplimiento tributario en la fuente oficial del SII. Las referencias escritas por el vendedor no bastan por sí solas.</p>
      <label className="marketplace-check"><input type="checkbox" checked={Boolean(taxVerified[seller.id])} onChange={(event) => setTaxVerified((current) => ({ ...current, [seller.id]: event.target.checked }))} /><span>Confirmo que revisé los antecedentes originales y verifiqué identidad, inicio de actividades y cumplimiento tributario contra la fuente correspondiente.</span></label>
      <label>Observación de revisión<textarea rows="2" value={comment[seller.id] || ""} onChange={(event) => setComment((current) => ({ ...current, [seller.id]: event.target.value }))} /></label>
      <div className="marketplace-admin-actions"><button type="button" className="boton boton-principal" disabled={busy || !taxVerified[seller.id]} onClick={() => review("sellers", seller.id, "approved")}>Aprobar vendedor verificado</button><button type="button" className="boton boton-suave" disabled={busy || !(comment[seller.id] || "").trim()} onClick={() => review("sellers", seller.id, "rejected")}>Rechazar</button><button type="button" className="boton boton-suave" disabled={busy || !(comment[seller.id] || "").trim()} onClick={() => review("sellers", seller.id, "suspended")}>Suspender</button></div>
    </article>)}
    <h2>Productos pendientes ({products.length})</h2>
    {products.map((product) => <article className="marketplace-admin-card" key={product.id}>
      <div className="marketplace-admin-card-heading"><div><strong>{product.titulo}</strong><small>{pesos(product.precioClp)} · {product.categoria} · {product.origen}</small></div><Estado value={product.estado} /></div>
      <p>{product.descripcion}</p><p>Devoluciones: {product.politicaDevoluciones}</p>
      <label>Observación de revisión<textarea rows="2" value={comment[product.id] || ""} onChange={(event) => setComment((current) => ({ ...current, [product.id]: event.target.value }))} /></label>
      <div className="marketplace-admin-actions"><button type="button" className="boton boton-principal" disabled={busy} onClick={() => review("products", product.id, "approved")}>Aprobar y publicar</button><button type="button" className="boton boton-suave" disabled={busy || !(comment[product.id] || "").trim()} onClick={() => review("products", product.id, "rejected")}>Rechazar</button></div>
    </article>)}
    {sellers.length === 0 && products.length === 0 && attentionOrders.length === 0 && <p className="marketplace-smallprint">No hay revisiones pendientes.</p>}
  </section>;
}

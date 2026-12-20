import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, ShoppingBag, ShieldCheck } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { useApp } from "../contexto/AppContext";
import { categorias, obtenerNombreCategoria, obtenerServicios } from "../datos/catalogo";
import TarjetaServicio from "../componentes/TarjetaServicio";

export function Catalogo() {
  useTitulo("Catálogo de servicios");
  const [parametros] = useSearchParams();
  const { alias } = useParams();
  const { serviciosPublicados, serviciosApi, cargandoCatalogo, catalogoConectado, errorCatalogo } = useApp();
  const [busqueda, setBusqueda] = useState(parametros.get("busqueda") ?? "");
  const [categoria, setCategoria] = useState(alias ?? "todas");

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    return obtenerServicios(serviciosPublicados, serviciosApi).filter((servicio) => {
      const coincideTexto = !termino || [servicio.nombre, servicio.descripcion, servicio.categoria]
        .some((valor) => valor.toLocaleLowerCase("es").includes(termino));
      return coincideTexto && (categoria === "todas" || servicio.categoria === categoria);
    });
  }, [busqueda, categoria, serviciosPublicados, serviciosApi]);

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Catálogo</p><h1>Servicios para cada proyecto</h1>
        <p>Explora las áreas disponibles y revisa el alcance antes de solicitar una propuesta.</p>
      </div>
      <div className="barra-filtros">
        <label className="solo-lector" htmlFor="busqueda-servicios">Buscar servicios</label>
        <input id="busqueda-servicios" value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Buscar por nombre o descripción" />
        <label className="solo-lector" htmlFor="filtro-categoria">Filtrar por categoría</label>
        <select id="filtro-categoria" value={categoria} onChange={(evento) => setCategoria(evento.target.value)}>
          <option value="todas">Todas las categorías</option>
          {categorias.map((item) => <option value={item.id} key={item.id}>{item.nombre}</option>)}
        </select>
      </div>
      {cargandoCatalogo && <p className="nota-demostracion" role="status">Consultando servicios disponibles…</p>}
      {!catalogoConectado && errorCatalogo && <p className="nota-demostracion" role="status">Mostrando ejemplos de demostración porque el catálogo del servidor no está conectado.</p>}
      <p className="resultado-filtro">{resultados.length} {resultados.length === 1 ? "servicio encontrado" : "servicios encontrados"}</p>
      {resultados.length > 0 ? (
        <div className="rejilla-servicios">
          {resultados.map((servicio) => <TarjetaServicio key={servicio.id} servicio={servicio} />)}
        </div>
      ) : (
        <div className="estado-vacio">
          <h2>{catalogoConectado ? "Todavía no hay servicios publicados" : "No encontré servicios con esos filtros"}</h2>
          <p>{catalogoConectado
            ? "Los servicios aparecerán aquí cuando un perfil profesional aprobado publique una oferta."
            : "Prueba otra palabra o selecciona una categoría diferente."}</p>
          {!catalogoConectado && <button className="boton boton-suave" type="button" onClick={() => { setBusqueda(""); setCategoria("todas"); }}>Limpiar filtros</button>}
        </div>
      )}
      {!catalogoConectado && <p className="nota-demostracion">Las tarjetas de muestra permiten probar la navegación. No representan contratos, precios ni valoraciones vigentes.</p>}
    </section>
  );
}

export function DetalleServicio() {
  const { alias } = useParams();
  const navegar = useNavigate();
  const { usuario, estaAutenticado, serviciosPublicados, serviciosApi, agregarAlCarrito } = useApp();
  const servicio = obtenerServicios(serviciosPublicados, serviciosApi).find((item) => item.alias === alias);
  useTitulo(servicio?.nombre ?? "Servicio");

  if (!servicio) {
    return <section className="seccion-pagina contenedor estado-vacio">
      <h1>No encontré esta publicación</h1><Link to="/servicios" className="enlace-flecha"><ArrowLeft size={16} /> Volver al catálogo</Link>
    </section>;
  }

  function solicitarPropuesta() {
    if (!estaAutenticado) {
      navegar("/inicio-sesion", { state: { desde: { pathname: "/servicios/" + alias } } });
      return;
    }
    agregarAlCarrito(servicio);
    navegar("/carrito");
  }

  return (
    <section className="seccion-pagina contenedor">
      <Link to="/servicios" className="enlace-regreso"><ArrowLeft size={16} /> Volver a servicios</Link>
      <div className="detalle-servicio">
        <article className="detalle-principal">
          <img className="detalle-servicio-imagen" src={categorias.find((item) => item.id === servicio.categoria)?.imagen ?? categorias[0].imagen} alt={"Fotografía relacionada con " + obtenerNombreCategoria(servicio.categoria)} width="1200" height="800" loading="lazy" decoding="async" />
          <span className="etiqueta-categoria">{obtenerNombreCategoria(servicio.categoria)}</span>
          <p className="texto-proveedor mt-3">{servicio.proveedor}</p>
          <h1>{servicio.nombre}</h1>
          <p className="detalle-descripcion">{servicio.descripcion}</p>
          <div className="nota-seguridad"><ShieldCheck size={18} /> El alcance definitivo se confirmará antes de aceptar cualquier contratación.</div>
          <h2>Alcance</h2><p>{servicio.alcance}</p>
          <h2>Entregables previstos</h2>
          <ul className="lista-entregables">{servicio.entregables.map((item) => <li key={item}><Check size={17} /> {item}</li>)}</ul>
          <h2>Condiciones</h2>
          <p>El plazo, las revisiones, los formatos y el precio se detallarán en una propuesta previa. No se inicia ningún trabajo sin aceptación expresa de esas condiciones.</p>
          <p className="nota-demostracion">Esta publicación es un ejemplo funcional de la interfaz y no constituye una oferta contractual.</p>
        </article>
        <aside className="panel-contratacion">
          <span className="texto-secundario">Precio</span>
          <strong className="precio-por-cotizar">{servicio.precio}</strong>
          <span className="texto-secundario">Plazo: {servicio.plazo}</span>
          <button type="button" className="boton boton-principal w-100 mt-3" onClick={solicitarPropuesta}>
            <ShoppingBag size={17} /> Solicitar propuesta
          </button>
          <p className="texto-secundario texto-pequeno mt-3">
            {usuario ? "Al continuar, el servicio se añadirá a tu lista de solicitudes demostrativa." : "Necesitas iniciar sesión para continuar."}
          </p>
        </aside>
      </div>
    </section>
  );
}
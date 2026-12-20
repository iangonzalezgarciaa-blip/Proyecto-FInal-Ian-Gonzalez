import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ShieldCheck, UsersRound, Zap, Target, BriefcaseBusiness, Store, ShoppingBag } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { useApp } from "../contexto/AppContext";
import { categorias, obtenerServicios } from "../datos/catalogo";
import TarjetaServicio from "../componentes/TarjetaServicio";

export default function Inicio() {
  useTitulo("Inicio");
  const [busqueda, setBusqueda] = useState("");
  const navegar = useNavigate();
  const { serviciosPublicados, serviciosApi, cargandoCatalogo, catalogoConectado, errorCatalogo } = useApp();
  const destacados = useMemo(
    () => obtenerServicios(serviciosPublicados, serviciosApi).slice(0, 3),
    [serviciosPublicados, serviciosApi],
  );

  function buscar(evento) {
    evento.preventDefault();
    navegar("/servicios?busqueda=" + encodeURIComponent(busqueda.trim()));
  }

  return (
    <>
      <section className="portada portada-corporativa">
        <div className="contenedor portada-grid">
          <div className="portada-contenido">
            <p className="ceja">Soluciones profesionales para avanzar</p>
            <h1>Ideas claras. <em>Soluciones que mueven tu negocio.</em></h1>
            <p className="portada-bajada">
              THAIGAX conecta tus desafíos con servicios digitales, creativos y profesionales.
              Encuentra el apoyo adecuado, define el alcance y avanza con confianza.
            </p>
            <form className="buscador-portada" onSubmit={buscar}>
              <label className="solo-lector" htmlFor="busqueda-inicio">¿Qué necesitas resolver?</label>
              <input id="busqueda-inicio" value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Ej.: desarrollo web, diseño, documentos…" />
              <button className="boton boton-principal" type="submit">Explorar <ArrowRight size={17} /></button>
            </form>
            <div className="confianza-portada">
              <span><ShieldCheck size={16} /> Alcances transparentes</span>
              <span><UsersRound size={16} /> Atención directa</span>
              <span><Zap size={16} /> Soluciones prácticas</span>
            </div>
          </div>
          <div className="portada-visual portada-visual-ilustrada">
            <img
              className="portada-ilustracion"
              src="/ilustraciones/colaboracion-profesional.svg"
              alt="Dos personas colaboran frente a un computador para desarrollar una idea."
              width="840"
              height="620"
              fetchPriority="high"
              decoding="async"
            />
            <div className="nota-visual nota-visual-superior">Ideas que encuentran apoyo</div>
            <div className="nota-visual nota-visual-inferior">Chile y Latinoamérica</div>
          </div>
        </div>
      </section>

      <section className="seccion contenedor">
        <div className="encabezado-seccion">
          <div><p className="ceja">Áreas de trabajo</p><h2>Un punto de partida para cada desafío</h2></div>
          <Link className="enlace-flecha" to="/servicios">Ver todas las soluciones <ArrowUpRight size={16} /></Link>
        </div>
        <div className="rejilla-categorias">
          {categorias.map((categoria) => (
            <Link className="tarjeta-categoria" to={"/categorias/" + categoria.id} key={categoria.id}>
              <span className={"imagen-area imagen-area-" + categoria.imagenClase} role="img" aria-label={"Ilustración de " + categoria.nombre} />
              <span className="simbolo-categoria" aria-hidden="true">{categoria.simbolo}</span>
              <strong>{categoria.nombre}</strong><small>{categoria.descripcion}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="seccion seccion-destacados">
        <div className="contenedor">
          <div className="encabezado-seccion">
            <div><p className="ceja">Catálogo THAIGAX</p><h2>Servicios para impulsar tus proyectos</h2></div>
            <Link className="enlace-flecha" to="/servicios">Explorar catálogo <ArrowUpRight size={16} /></Link>
          </div>
          <div className="rejilla-servicios">
            {destacados.map((servicio) => <TarjetaServicio key={servicio.id} servicio={servicio} />)}
          </div>
          {cargandoCatalogo && <p className="nota-demostracion" role="status">Actualizando el catálogo…</p>}
          {!catalogoConectado && errorCatalogo && <p className="nota-demostracion" role="status">Vista de demostración: el catálogo del servidor no está conectado en este entorno.</p>}
          {!catalogoConectado && <p className="nota-demostracion">Las tarjetas de muestra no son ofertas contractuales ni publicaciones de profesionales aprobados.</p>}
        </div>
      </section>

      <section className="seccion contenedor">
        <div className="marketplace-home-banner">
          <div className="marketplace-home-icon"><Store size={28} /></div>
          <div className="marketplace-home-copy">
            <p className="ceja">THAIGAX SHOP · NUEVO CANAL DE VENTAS</p>
            <h2>¿Tienes un producto? Podemos ayudarte a venderlo.</h2>
            <p>Inicia sesión y publícalo en 2 simples pasos: registra tu negocio, presenta tu producto y deja que THAIGAX gestione la vitrina y el acceso al checkout cuando esté habilitado.</p>
          </div>
          <img className="marketplace-home-art" src="/ilustraciones/emprendimiento-shop.svg" alt="Una persona emprendedora prepara un pedido para su tienda." width="360" height="285" loading="lazy" decoding="async" />
          <div className="marketplace-home-actions">
            <Link className="boton boton-principal" to="/marketplace/publicar">Publicar mi producto <ArrowRight size={16} /></Link>
            <Link className="marketplace-text-link" to="/marketplace">Quiero comprar <ShoppingBag size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="seccion contenedor">
        <div className="franja-corporativa">
          <div className="corporativa-icono"><BriefcaseBusiness size={29} /></div>
          <div>
            <p className="ceja">Una forma simple de avanzar</p>
            <h2>Tu proyecto merece un plan, no más complicaciones.</h2>
            <p>Cuéntanos qué necesitas. Revisamos el alcance, proponemos próximos pasos y dejamos claras las condiciones desde el comienzo.</p>
          </div>
          <Link className="boton boton-secundario" to="/ayuda">Conocer el proceso <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="seccion contenedor bloque-comunidad">
        <div><p className="ceja">Trabajo colaborativo</p><h2>Personas y soluciones conectadas con tus objetivos.</h2><p>Explora recursos, comparte conocimientos y encuentra respuestas para tus proyectos.</p><Link className="boton boton-principal mt-3" to="/comunidad">Explorar comunidad <ArrowRight size={17} /></Link></div>
        <img className="bloque-comunidad-imagen" src="/ilustraciones/comunidad-conversacion.svg" alt="Personas comparten ideas y experiencias." width="420" height="300" loading="lazy" decoding="async" />
      </section>

      <section className="seccion contenedor">
        <div className="beneficios-corporativos">
          <article><Target size={23} /><strong>Enfoque en resultados</strong><span>Servicios definidos según tu necesidad.</span></article>
          <article><ShieldCheck size={23} /><strong>Condiciones claras</strong><span>Alcance y entregables antes de avanzar.</span></article>
          <article><UsersRound size={23} /><strong>Trato directo</strong><span>Comunicación cercana durante el proceso.</span></article>
        </div>
      </section>
    </>
  );
}
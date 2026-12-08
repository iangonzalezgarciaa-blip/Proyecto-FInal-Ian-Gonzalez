import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ShieldCheck, UsersRound, Gamepad2 } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { useApp } from "../contexto/AppContext";
import { categorias, obtenerServicios } from "../datos/catalogo";
import TarjetaServicio from "../componentes/TarjetaServicio";

export default function Inicio() {
  useTitulo("Inicio");
  const [busqueda, setBusqueda] = useState("");
  const navegar = useNavigate();
  const { serviciosPublicados } = useApp();
  const destacados = useMemo(() => obtenerServicios(serviciosPublicados).slice(0, 3), [serviciosPublicados]);

  function buscar(evento) {
    evento.preventDefault();
    navegar("/servicios?busqueda=" + encodeURIComponent(busqueda.trim()));
  }

  return (
    <>
      <section className="portada">
        <div className="contenedor portada-grid">
          <div className="portada-contenido">
            <p className="ceja">Servicios, soluciones y comunidad</p>
            <h1>Encuentra apoyo para llevar tus <em>ideas más lejos.</em></h1>
            <p className="portada-bajada">
              Conecto personas con soluciones digitales, profesionales y creativas.
              Explora servicios, solicita una propuesta o descubre nuevas experiencias.
            </p>
            <form className="buscador-portada" onSubmit={buscar}>
              <label className="solo-lector" htmlFor="busqueda-inicio">¿Qué necesitas resolver?</label>
              <input id="busqueda-inicio" value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)} placeholder="¿Qué necesitas resolver?" />
              <button className="boton boton-principal" type="submit">Buscar <ArrowRight size={17} /></button>
            </form>
            <div className="confianza-portada">
              <span><ShieldCheck size={16} /> Condiciones claras</span>
              <span><UsersRound size={16} /> Atención directa</span>
            </div>
          </div>
          <div className="portada-visual" aria-hidden="true">
            <div className="orbita orbita-una" /><div className="orbita orbita-dos" />
            <div className="panel-visual">
              <img src="/identidad/logotipo-thaigax.svg" alt="" />
              <strong>Una idea puede convertirse en un proyecto.</strong>
              <span>Servicios · Soluciones · Comunidad</span>
            </div>
            <div className="nota-visual nota-visual-superior">Trabajo claro desde el inicio</div>
            <div className="nota-visual nota-visual-inferior">Chile y Latinoamérica</div>
          </div>
        </div>
      </section>

      <section className="seccion contenedor">
        <div className="encabezado-seccion">
          <div><p className="ceja">Encuentra lo que necesitas</p><h2>Categorías para distintas ideas</h2></div>
          <Link className="enlace-flecha" to="/servicios">Ver todos los servicios <ArrowUpRight size={16} /></Link>
        </div>
        <div className="rejilla-categorias">
          {categorias.map((categoria) => (
            <Link className="tarjeta-categoria" to={"/categorias/" + categoria.id} key={categoria.id}>
              <span className="simbolo-categoria" aria-hidden="true">{categoria.simbolo}</span>
              <strong>{categoria.nombre}</strong><small>{categoria.descripcion}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="seccion seccion-destacados">
        <div className="contenedor">
          <div className="encabezado-seccion">
            <div><p className="ceja">Catálogo THAIGAX</p><h2>Servicios para comenzar</h2></div>
            <Link className="enlace-flecha" to="/servicios">Explorar catálogo <ArrowUpRight size={16} /></Link>
          </div>
          <div className="rejilla-servicios">
            {destacados.map((servicio) => <TarjetaServicio key={servicio.id} servicio={servicio} />)}
          </div>
          <p className="nota-demostracion">
            El catálogo contiene ejemplos de interfaz. Las publicaciones, precios, plazos y valoraciones definitivos se incorporarán cuando existan ofertas reales verificadas.
          </p>
        </div>
      </section>

      <section className="seccion contenedor">
        <div className="franja-experiencias">
          <div className="icono-franja"><Gamepad2 size={30} /></div>
          <div>
            <p className="ceja">Comparte una aventura</p>
            <h2>También habrá espacio para partidas de rol.</h2>
            <p>Consulta las partidas publicadas, conoce a cada Director de Juego y revisa las condiciones antes de reservar un cupo.</p>
          </div>
          <Link className="boton boton-secundario" to="/partidas">Ver partidas <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="seccion contenedor bloque-comunidad">
        <div><p className="ceja">Aprender y conversar</p><h2>Una comunidad conectada con los servicios.</h2><p>Un espacio para compartir dudas, experiencias e ideas por especialidad.</p></div>
        <Link className="boton boton-principal" to="/comunidad">Visitar comunidad <ArrowRight size={17} /></Link>
      </section>
    </>
  );
}
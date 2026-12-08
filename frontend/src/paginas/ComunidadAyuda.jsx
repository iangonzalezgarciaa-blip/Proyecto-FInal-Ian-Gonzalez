import { Link, useParams } from "react-router-dom";
import { ArrowRight, CalendarDays, Gamepad2, LifeBuoy, MessageCircle } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";

export function Partidas() {
  useTitulo("Partidas de rol");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Experiencias programadas</p><h1>Partidas de rol</h1>
        <p>Explora sesiones, conoce al Director de Juego y revisa sus condiciones antes de reservar.</p>
      </div>
      <div className="panel-vacio-ilustrado">
        <span className="icono-panel"><Gamepad2 size={30} /></span>
        <h2>Aún no hay partidas publicadas</h2>
        <p>Cuando se creen sesiones reales, aquí se mostrarán la fecha, zona horaria, sistema, duración, plazas y precio por persona.</p>
        <p className="nota-demostracion">No hay reservas ni cupos disponibles en esta demostración.</p>
      </div>
    </section>
  );
}

export function DetallePartida() {
  const { id } = useParams();
  useTitulo("Detalle de partida");
  return (
    <section className="seccion-pagina contenedor estado-vacio">
      <p className="ceja">Partidas</p><h1>Esta partida todavía no está disponible</h1>
      <p>El identificador consultado es {id}. El catálogo no contiene eventos reales publicados.</p>
      <Link to="/partidas" className="boton boton-principal">Volver a partidas</Link>
    </section>
  );
}

export function Comunidad() {
  useTitulo("Comunidad");
  const temas = [
    { id: "experiencias", categoria: "Servicios digitales", titulo: "Cómo definir el alcance de un encargo", resumen: "Ideas para describir necesidades, entregables y plazos antes de solicitar una propuesta." },
    { id: "primer-proyecto", categoria: "Desarrollo", titulo: "Preparar un proyecto web desde cero", resumen: "Un espacio de conversación para compartir dudas y recursos de planificación." },
    { id: "juegos-de-rol", categoria: "Juegos de rol", titulo: "Consejos para organizar una primera partida", resumen: "Temas que conviene conversar antes de reservar una sesión." },
  ];

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Intercambio de conocimientos</p><h1>Comunidad THAIGAX</h1><p>Conversaciones organizadas por áreas, intereses y experiencias.</p></div>
      <div className="lista-temas">
        {temas.map((tema) => (
          <article className="tema-foro" key={tema.id}>
            <div className="tema-foro-icono"><MessageCircle size={20} /></div>
            <div className="tema-foro-cuerpo">
              <span className="etiqueta-categoria">{tema.categoria}</span>
              <h2>{tema.titulo}</h2><p>{tema.resumen}</p>
              <Link className="enlace-flecha" to={"/comunidad/temas/" + tema.id}>Ver tema <ArrowRight size={16} /></Link>
            </div>
          </article>
        ))}
      </div>
      <p className="nota-demostracion">Los temas son ejemplos de contenido; todavía no hay publicaciones ni respuestas de usuarios.</p>
    </section>
  );
}

export function TemaComunidad() {
  const { id } = useParams();
  useTitulo("Tema de comunidad");
  return (
    <section className="seccion-pagina contenedor">
      <Link to="/comunidad" className="enlace-regreso">Volver a la comunidad</Link>
      <div className="panel-simple mt-3">
        <p className="ceja">Tema de conversación</p><h1>{id.replaceAll("-", " ")}</h1>
        <p>Este espacio está preparado para incorporar el contenido y las respuestas de la comunidad.</p>
        <div className="aviso-demostracion">No se han cargado mensajes reales ni actividad de usuarios.</div>
      </div>
    </section>
  );
}

export function Ayuda() {
  useTitulo("Centro de ayuda");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Estamos para ayudarte</p><h1>Centro de atención</h1><p>Encuentra información general sobre servicios, solicitudes y funcionamiento de THAIGAX.</p></div>
      <div className="rejilla-informacion">
        <article className="panel-simple"><LifeBuoy size={25} /><h2>Solicitudes de atención</h2><p>En los siguientes hitos habilitaré el sistema privado de tickets y el seguimiento de cada caso.</p><Link className="enlace-flecha" to="/inicio-sesion">Ingresar <ArrowRight size={16} /></Link></article>
        <article className="panel-simple"><CalendarDays size={25} /><h2>Partidas y reservas</h2><p>Las condiciones, horarios, cupos y reglas se mostrarán en cada publicación real.</p><Link className="enlace-flecha" to="/partidas">Ver partidas <ArrowRight size={16} /></Link></article>
      </div>
    </section>
  );
}

export function Informacion({ tipo }) {
  const privacidad = tipo === "privacidad";
  useTitulo(privacidad ? "Privacidad" : "Condiciones de uso");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Información</p><h1>{privacidad ? "Privacidad y datos" : "Condiciones de uso"}</h1></div>
      <div className="panel-simple">
        <p>{privacidad
          ? "La versión académica almacena únicamente datos de demostración en el navegador. No envía contraseñas, datos personales ni información bancaria a un servidor."
          : "La aplicación es un prototipo académico. Los datos, publicaciones y operaciones que aparecen en el frontend son demostrativos y no generan obligaciones comerciales."}</p>
        <p>Antes de habilitar servicios reales, redactaré y publicaré los documentos definitivos según las jurisdicciones y obligaciones aplicables.</p>
      </div>
    </section>
  );
}

export function NoEncontrada() {
  useTitulo("Página no encontrada");
  return (
    <section className="seccion-pagina contenedor estado-vacio">
      <p className="ceja">Error 404</p><h1>No encontré esta página</h1>
      <p>La dirección puede haber cambiado o todavía no estar disponible.</p>
      <Link className="boton boton-principal" to="/">Volver al inicio</Link>
    </section>
  );
}
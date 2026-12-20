import { Link, useParams } from "react-router-dom";
import { ArrowRight, LifeBuoy, MessageCircle, FileText } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";

export function Comunidad() {
  useTitulo("Comunidad");
  const temas = [
    { id: "alcance", categoria: "Gestión de proyectos", titulo: "Cómo definir el alcance de un encargo", resumen: "Ideas para describir necesidades, entregables y plazos antes de solicitar una propuesta.", imagenClase: "documentos" },
    { id: "proyecto-web", categoria: "Desarrollo", titulo: "Preparar un proyecto web desde cero", resumen: "Un espacio para compartir dudas y recursos de planificación.", imagenClase: "desarrollo" },
    { id: "presencia-digital", categoria: "Marketing y comunicación", titulo: "Mejorar la presencia digital de un negocio", resumen: "Buenas prácticas para comunicar servicios y conectar con nuevos clientes.", imagenClase: "diseno" },
  ];
  return (
    <section className="seccion-pagina contenedor">
      <div className="cabecera-con-imagen">
        <div className="encabezado-pagina">
          <p className="ceja">Intercambio de conocimientos</p>
          <h1>Comunidad THAIGAX</h1>
          <p>No tienes que resolver cada desafío en solitario. Comparte ideas, aprende de otras experiencias y encuentra nuevas formas de avanzar.</p>
        </div>
        <div className="encabezado-imagen-wrap">
          <img src="/ilustraciones/comunidad-conversacion.svg" alt="Dos personas conversan y comparten ideas." width="640" height="460" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="lista-temas">
        {temas.map((tema) => (
          <article className="tema-foro" key={tema.id}>
            <div className={"tema-foro-imagen imagen-area imagen-area-" + tema.imagenClase} role="img" aria-label={"Ilustración del tema " + tema.titulo} />
            <div className="tema-foro-icono"><MessageCircle size={20} /></div>
            <div className="tema-foro-cuerpo">
              <span className="etiqueta-categoria">{tema.categoria}</span>
              <h2>{tema.titulo}</h2><p>{tema.resumen}</p>
              <Link className="enlace-flecha" to={"/comunidad/temas/" + tema.id}>Ver tema <ArrowRight size={16} /></Link>
            </div>
          </article>
        ))}
      </div>
      <p className="nota-demostracion">Los temas son ejemplos de contenido; las publicaciones y respuestas reales se habilitarán desde el servidor.</p>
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
        <div className="aviso-demostracion">Todavía no se han cargado publicaciones reales.</div>
      </div>
    </section>
  );
}

export function Ayuda() {
  useTitulo("Centro de ayuda");
  return (
    <section className="seccion-pagina contenedor">
      <div className="cabecera-con-imagen">
        <div className="encabezado-pagina">
          <p className="ceja">Atención cercana</p>
          <h1>¿En qué podemos ayudarte?</h1>
          <p>Estamos para orientarte. Cuéntanos qué necesitas y te ayudaremos a encontrar el siguiente paso, sin complicaciones.</p>
        </div>
        <div className="encabezado-imagen-wrap">
          <img src="/ilustraciones/biblioteca-visual.svg" className="ilustracion-sprite ilustracion-apoyo" alt="Una persona del equipo de atención escucha y orienta a otra." width="640" height="460" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="rejilla-informacion">
        <article className="panel-simple"><LifeBuoy size={25} /><h2>Atención personalizada</h2><p>Podrás enviar una consulta privada y revisar las respuestas y el estado de tu solicitud.</p><Link className="enlace-flecha" to="/inicio-sesion">Acceder a mi cuenta <ArrowRight size={16} /></Link></article>
        <article className="panel-simple"><FileText size={25} /><h2>Cotizaciones y servicios</h2><p>Explora las áreas de trabajo y conoce el alcance de cada solución antes de solicitar una propuesta.</p><Link className="enlace-flecha" to="/servicios">Ver servicios <ArrowRight size={16} /></Link></article>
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
          ? "THAIGAX utiliza una API para administrar cuentas y sesiones. Las contraseñas se protegen mediante hashing; los tokens de renovación se guardan en cookies HttpOnly y los datos privados se procesan con controles de acceso."
          : "Las publicaciones, precios, entregables y plazos deben ser revisados y aceptados antes de iniciar cualquier contratación. Las operaciones que todavía se identifiquen como demostrativas no generan obligaciones comerciales."}</p>
        <p>Los documentos definitivos de privacidad y condiciones se completarán según las jurisdicciones y obligaciones aplicables antes de operar comercialmente.</p>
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
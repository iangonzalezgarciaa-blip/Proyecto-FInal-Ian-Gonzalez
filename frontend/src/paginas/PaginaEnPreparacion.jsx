import { Link } from "react-router-dom";
import { ArrowLeft, Construction } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";

export default function PaginaEnPreparacion({
  titulo,
  descripcion,
  rutaRegreso = "/mi-perfil",
  textoRegreso = "Volver a mi perfil",
}) {
  useTitulo(titulo);

  return (
    <section className="seccion-pagina contenedor">
      <div className="panel-vacio-ilustrado">
        <span className="icono-panel"><Construction size={28} /></span>
        <p className="ceja">Área prevista en el diseño</p>
        <h1>{titulo}</h1>
        <p>{descripcion}</p>
        <p className="nota-demostracion">
          La ruta y el control de acceso están preparados. La funcionalidad completa se incorporará en el hito correspondiente.
        </p>
        <Link to={rutaRegreso} className="boton boton-suave mt-4">
          <ArrowLeft size={16} /> {textoRegreso}
        </Link>
      </div>
    </section>
  );
}

import { ArrowUpRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../contexto/AppContext";
import { categorias, obtenerNombreCategoria } from "../datos/catalogo";

export default function TarjetaServicio({ servicio }) {
  const { favoritos, alternarFavorito, cargandoFavoritos } = useApp();
  const guardado = favoritos.includes(servicio.id);
  const categoria = categorias.find((item) => item.id === servicio.categoria);

  return (
    <article className="tarjeta-servicio h-100">
      <img className="tarjeta-servicio-imagen" src={categoria?.imagen ?? categorias[0].imagen} alt="" width="1200" height="800" loading="lazy" decoding="async" />
      <div className="tarjeta-servicio-cabecera">
        <span className="etiqueta-categoria">{obtenerNombreCategoria(servicio.categoria)}</span>
        <button
          className={"boton-favorito" + (guardado ? " activo" : "")}
          type="button"
          disabled={cargandoFavoritos}
          onClick={() => { void alternarFavorito(servicio.id); }}
          aria-label={guardado ? "Quitar de favoritos" : "Guardar en favoritos"}
          aria-pressed={guardado}
        >
          <Heart size={18} fill={guardado ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="tarjeta-servicio-cuerpo">
        <p className="texto-proveedor">{servicio.proveedor}</p>
        <h3>{servicio.nombre}</h3>
        <p className="texto-descripcion">{servicio.descripcion}</p>
        <div className="tarjeta-servicio-pie">
          <div>
            <span className="texto-secundario d-block">Precio</span>
            <strong>{servicio.precio}</strong>
          </div>
          <Link className="enlace-flecha" to={"/servicios/" + servicio.alias}>
            Ver detalle <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
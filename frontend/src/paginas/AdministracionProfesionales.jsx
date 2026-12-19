import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { useApp } from "../contexto/AppContext";

export default function AdministracionProfesionales() {
  useTitulo("Revisión de profesionales");
  const { listarProfesionalesPendientes, revisarProfesional } = useApp();
  const [pendientes, setPendientes] = useState([]);
  const [comentarios, setComentarios] = useState({});
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const data = await listarProfesionalesPendientes();
      setPendientes(data);
    } catch (problema) {
      setError(problema.message || "No se pudieron cargar las solicitudes.");
    } finally {
      setCargando(false);
    }
  }, [listarProfesionalesPendientes]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function resolver(perfil, estado) {
    const comentario = comentarios[perfil.id] || "";
    if (estado === "rejected" && comentario.trim().length < 10) {
      setError("Para rechazar una solicitud, explica el motivo con al menos 10 caracteres.");
      return;
    }
    setOcupado(perfil.id);
    setError("");
    setMensaje("");
    try {
      await revisarProfesional(perfil.id, estado, comentario);
      setPendientes((actuales) => actuales.filter((item) => item.id !== perfil.id));
      setMensaje(estado === "approved"
        ? "Perfil profesional aprobado. Ya puede publicar servicios."
        : estado === "rejected"
          ? "Solicitud rechazada y decisión registrada."
          : "Perfil profesional suspendido.");
    } catch (problema) {
      setError(problema.message || "No se pudo guardar la revisión.");
    } finally {
      setOcupado("");
    }
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Administración</p>
        <h1>Revisión de perfiles profesionales</h1>
        <p>Comprueba cada solicitud antes de habilitar la publicación de servicios.</p>
      </div>
      <div className="barra-acciones-panel">
        <span>{pendientes.length} solicitudes pendientes</span>
        <button className="boton boton-suave" type="button" onClick={cargar} disabled={cargando}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>
      {mensaje && <p className="aviso-demostracion" role="status">{mensaje}</p>}
      {error && <p className="aviso-google" role="alert">{error}</p>}
      {cargando && <p role="status">Consultando solicitudes…</p>}
      {!cargando && pendientes.length === 0 && (
        <div className="estado-vacio">
          <ShieldCheck size={28} />
          <h2>No hay solicitudes pendientes</h2>
          <p>Las nuevas solicitudes de perfil profesional aparecerán aquí.</p>
        </div>
      )}
      <div className="lista-revision-profesional">
        {pendientes.map((perfil) => (
          <article className="panel-simple tarjeta-revision" key={perfil.id}>
            <div className="cabecera-revision">
              <div>
                <p className="ceja">Solicitud profesional</p>
                <h2>{perfil.nombrePublico}</h2>
                <p>{perfil.nombre} · {perfil.correo}</p>
                <span className="etiqueta-categoria">@{perfil.alias}</span>
              </div>
              <span className="estado-pendiente">Pendiente</span>
            </div>
            {perfil.descripcion && <p>{perfil.descripcion}</p>}
            <p className="texto-secundario">Solicitada: {new Date(perfil.solicitadoEn).toLocaleString("es-CL")}</p>
            <label className="campo-formulario">
              <span>Observación de revisión (obligatoria al rechazar)</span>
              <textarea
                rows="3"
                maxLength="1000"
                value={comentarios[perfil.id] || ""}
                onChange={(evento) => setComentarios((actual) => ({ ...actual, [perfil.id]: evento.target.value }))}
              />
            </label>
            <div className="acciones-revision">
              <button className="boton boton-principal" type="button" disabled={ocupado === perfil.id}
                onClick={() => resolver(perfil, "approved")}>
                <Check size={17} /> Aprobar
              </button>
              <button className="boton boton-suave" type="button" disabled={ocupado === perfil.id}
                onClick={() => resolver(perfil, "rejected")}>
                <X size={17} /> Rechazar
              </button>
              <button className="boton boton-texto" type="button" disabled={ocupado === perfil.id}
                onClick={() => resolver(perfil, "suspended")}>
                Suspender
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
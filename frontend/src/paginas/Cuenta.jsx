import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, Plus, Trash2, UserRound, ShieldCheck } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
import { imagenes } from "../datos/imagenes";
import { useApp } from "../contexto/AppContext";
import { obtenerServicios, categorias } from "../datos/catalogo";
import TarjetaServicio from "../componentes/TarjetaServicio";

const esquemaAcceso = z.object({
  correo: z.string().email("Ingresa un correo válido."),
  contrasena: z.string().min(12, "La contraseña debe tener al menos 12 caracteres."),
});
const esquemaRegistro = z.object({
  nombre: z.string().min(2, "Ingresa tu nombre."),
  correo: z.string().email("Ingresa un correo válido."),
  contrasena: z.string().min(12, "Utiliza al menos 12 caracteres."),
  aceptar: z.boolean().refine((valor) => valor, "Debes aceptar las condiciones."),
});
const esquemaSolicitudProfesional = z.object({
  nombrePublico: z.string().trim().min(2, "Ingresa el nombre público de tu actividad.").max(100),
  descripcion: z.string().trim().max(3000).optional().default(""),
});
const esquemaPublicacion = z.object({
  nombre: z.string().trim().min(5, "El título debe tener al menos 5 caracteres.").max(120),
  resumen: z.string().trim().min(10, "Resume el servicio en al menos 10 caracteres.").max(240),
  categoria: z.string().min(1, "Selecciona una categoría."),
  descripcion: z.string().trim().min(20, "Describe el servicio con al menos 20 caracteres.").max(12000),
  modalidadPrecio: z.enum(["cotizacion", "fijo", "desde"]),
  precioDesde: z.string().optional(),
}).superRefine((datos, contexto) => {
  if (datos.modalidadPrecio !== "cotizacion") {
    const importe = Number(datos.precioDesde);
    if (!datos.precioDesde || !Number.isFinite(importe) || importe <= 0 || !Number.isSafeInteger(Math.round(importe * 100))) {
      contexto.addIssue({
        code: "custom",
        path: ["precioDesde"],
        message: "Ingresa un precio válido mayor que cero.",
      });
    }
  }
});

function FormularioCampo({ etiqueta, error, children }) {
  return (
    <label className="campo-formulario">
      <span>{etiqueta}</span>
      {children}
      {error && <small className="mensaje-error">{error.message}</small>}
    </label>
  );
}

function AccesoGoogle({ onToken, onError }) {
  const contenedor = useRef(null);
  const callbacks = useRef({ onToken, onError });
  callbacks.current = { onToken, onError };
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !contenedor.current) return undefined;
    let activo = true;
    const renderizar = () => {
      if (!activo || !window.google?.accounts?.id || !contenedor.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (respuesta) => {
          if (!respuesta.credential) {
            callbacks.current.onError("Google no entregó una credencial válida.");
            return;
          }
          try {
            await callbacks.current.onToken(respuesta.credential);
          } catch (error) {
            callbacks.current.onError(error.message || "No se pudo iniciar sesión con Google.");
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(contenedor.current, {
        type: "standard", theme: "outline", size: "large", shape: "rectangular",
        text: "continue_with", width: 320, logo_alignment: "left",
      });
    };

    let script = document.getElementById("thaigax-google-identity");
    if (window.google?.accounts?.id) {
      renderizar();
    } else if (script) {
      script.addEventListener("load", renderizar, { once: true });
    } else {
      script = document.createElement("script");
      script.id = "thaigax-google-identity";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = renderizar;
      script.onerror = () => callbacks.current.onError("No fue posible cargar el servicio de Google.");
      document.head.appendChild(script);
    }
    return () => { activo = false; };
  }, [clientId]);

  if (!clientId) {
    return (
      <div>
        <button type="button" className="boton boton-google" disabled>Continuar con Google</button>
        <p className="aviso-google" role="status">
          Google se activará al configurar el cliente OAuth en el sitio y en el servidor. No se aceptan credenciales simuladas.
        </p>
      </div>
    );
  }
  return <div className="google-login" ref={contenedor} aria-label="Continuar con Google" />;
}

export function Acceso() {
  useTitulo("Iniciar sesión");
  const { iniciarSesion, iniciarSesionGoogle } = useApp();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [mensaje, setMensaje] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaAcceso),
    defaultValues: { correo: "", contrasena: "" },
  });

  async function enviar(datos) {
    setMensaje("");
    try {
      await iniciarSesion(datos);
      navegar(ubicacion.state?.desde?.pathname ?? "/mi-perfil", { replace: true });
    } catch (error) {
      setMensaje(error.message || "No fue posible iniciar sesión.");
    }
  }
  const manejarGoogle = useCallback(async (idToken) => {
    await iniciarSesionGoogle(idToken);
    navegar(ubicacion.state?.desde?.pathname ?? "/mi-perfil", { replace: true });
  }, [iniciarSesionGoogle, navegar, ubicacion.state]);
  const mostrarErrorGoogle = useCallback((error) => setMensaje(error), []);

  return (
    <section className="seccion-pagina contenedor">
      <div className="cuenta-layout">
        <aside className="cuenta-bienvenida">
          <img src={imagenes.portada} alt="Profesionales colaboran en un entorno de trabajo moderno." width="1800" height="1013" loading="lazy" decoding="async" />
          <div>
            <p className="ceja">Qué bueno tenerte de vuelta</p>
            <h2>Tus proyectos siguen aquí.</h2>
            <p>Entra a tu espacio, revisa tus solicitudes y continúa avanzando con tranquilidad.</p>
          </div>
        </aside>
        <div className="tarjeta-formulario">
        <p className="ceja">Acceso seguro</p><h1>Iniciar sesión</h1>
        <p>Nos alegra tenerte de vuelta. Ingresa y retoma tus proyectos.</p>
        <form onSubmit={handleSubmit(enviar)} noValidate>
          <FormularioCampo etiqueta="Correo electrónico" error={errors.correo}>
            <input type="email" autoComplete="email" {...register("correo")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Contraseña" error={errors.contrasena}>
            <input type="password" autoComplete="current-password" {...register("contrasena")} />
          </FormularioCampo>
          <button className="boton boton-principal w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Validando…" : "Ingresar"}
          </button>
        </form>
        <div className="separador-formulario"><span>o continúa con</span></div>
        <AccesoGoogle onToken={manejarGoogle} onError={mostrarErrorGoogle} />
        <Link className="enlace-auxiliar" to="/recuperar-acceso">¿Olvidaste tu contraseña?</Link>
        <p className="aviso-demostracion"><ShieldCheck size={16} /> La sesión se valida en el servidor; el token de renovación se guarda en una cookie HttpOnly.</p>
        <p className="texto-final-formulario">¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link></p>
        {mensaje && <p className="aviso-google" role="alert">{mensaje}</p>}
        </div>
      </div>
    </section>
  );
}

export function Registro() {
  useTitulo("Crear cuenta");
  const { registrarCuenta, iniciarSesionGoogle } = useApp();
  const navegar = useNavigate();
  const [mensaje, setMensaje] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { nombre: "", correo: "", contrasena: "", aceptar: false },
  });

  async function enviar(datos) {
    setMensaje("");
    try {
      await registrarCuenta({ nombre: datos.nombre, correo: datos.correo, contrasena: datos.contrasena });
      navegar("/mi-perfil", { replace: true });
    } catch (error) {
      setMensaje(error.message || "No fue posible crear la cuenta.");
    }
  }
  const manejarGoogle = useCallback(async (idToken) => {
    await iniciarSesionGoogle(idToken);
    navegar("/mi-perfil", { replace: true });
  }, [iniciarSesionGoogle, navegar]);
  const mostrarErrorGoogle = useCallback((error) => setMensaje(error), []);

  return (
    <section className="seccion-pagina contenedor">
      <div className="cuenta-layout">
        <aside className="cuenta-bienvenida">
          <img src={imagenes.portada} alt="Profesionales colaboran en un entorno de trabajo moderno." width="1800" height="1013" loading="lazy" decoding="async" />
          <div>
            <p className="ceja">Un comienzo a tu ritmo</p>
            <h2>Toda idea merece una oportunidad.</h2>
            <p>Crea tu cuenta para explorar servicios, organizar tus necesidades y hacer crecer tus proyectos.</p>
          </div>
        </aside>
        <div className="tarjeta-formulario">
        <p className="ceja">Comienza aquí</p><h1>Crear cuenta</h1>
        <p>Este es el primer paso para ordenar tus ideas, conectar con profesionales y avanzar a tu ritmo.</p>
        <form onSubmit={handleSubmit(enviar)} noValidate>
          <FormularioCampo etiqueta="Nombre" error={errors.nombre}>
            <input autoComplete="name" {...register("nombre")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Correo electrónico" error={errors.correo}>
            <input type="email" autoComplete="email" {...register("correo")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Contraseña" error={errors.contrasena}>
            <input type="password" autoComplete="new-password" {...register("contrasena")} />
          </FormularioCampo>
          <label className="checkbox-condiciones">
            <input type="checkbox" {...register("aceptar")} />
            <span>Acepto revisar las <Link to="/condiciones">condiciones de uso</Link> y la <Link to="/privacidad">política de privacidad</Link>.</span>
          </label>
          {errors.aceptar && <small className="mensaje-error">{errors.aceptar.message}</small>}
          <button className="boton boton-principal w-100" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
          </button>
        </form>
        <div className="separador-formulario"><span>o continúa con</span></div>
        <AccesoGoogle onToken={manejarGoogle} onError={mostrarErrorGoogle} />
        <p className="aviso-demostracion">Utiliza una contraseña de al menos 12 caracteres. El servidor protege su almacenamiento con Argon2id.</p>
        <p className="texto-final-formulario">¿Ya tienes cuenta? <Link to="/inicio-sesion">Iniciar sesión</Link></p>
        {mensaje && <p className="aviso-google" role="alert">{mensaje}</p>}
        </div>
      </div>
    </section>
  );
}

export function RecuperarAcceso() {
  useTitulo("Recuperar acceso");
  const [correo, setCorreo] = useState("");
  const [enviado, setEnviado] = useState(false);
  return (
    <section className="seccion-pagina contenedor">
      <div className="tarjeta-formulario tarjeta-recuperacion">
        
        <p className="ceja">Recuperación</p><h1>Recuperar acceso</h1>
        <p>La recuperación por correo se habilitará después de implementar la verificación de direcciones y el servicio de correo.</p>
        <form onSubmit={(evento) => { evento.preventDefault(); setEnviado(true); }}>
          <FormularioCampo etiqueta="Correo electrónico">
            <input type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required />
          </FormularioCampo>
          <button className="boton boton-principal w-100" type="submit">Solicitar instrucciones</button>
        </form>
        {enviado && <p className="aviso-demostracion" role="status">La recuperación todavía no está habilitada. No se envió ningún correo.</p>}
        <Link to="/inicio-sesion" className="enlace-regreso"><ArrowLeft size={16} /> Volver al acceso</Link>
      </div>
    </section>
  );
}

export function Perfil() {
  useTitulo("Mi perfil");
  const {
    usuario, cerrarSesion, carrito, favoritos, solicitarPerfilProfesional, obtenerPerfilProfesional,
  } = useApp();
  const [perfilProfesional, setPerfilProfesional] = useState(null);
  const [cargandoPerfilProfesional, setCargandoPerfilProfesional] = useState(false);
  const [mensajeProfesional, setMensajeProfesional] = useState("");
  const [errorProfesional, setErrorProfesional] = useState("");
  const tienePerfilProfesional = usuario?.perfiles?.includes("proveedor");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaSolicitudProfesional),
    defaultValues: { nombrePublico: usuario?.nombre || "", descripcion: "" },
  });

  useEffect(() => {
    let activo = true;
    if (!tienePerfilProfesional) {
      setPerfilProfesional(null);
      setCargandoPerfilProfesional(false);
      return () => { activo = false; };
    }

    setCargandoPerfilProfesional(true);
    obtenerPerfilProfesional()
      .then((data) => { if (activo) setPerfilProfesional(data); })
      .catch((error) => { if (activo) setErrorProfesional(error.message); })
      .finally(() => { if (activo) setCargandoPerfilProfesional(false); });

    return () => { activo = false; };
  }, [tienePerfilProfesional, obtenerPerfilProfesional]);

  async function enviarSolicitud(datos) {
    setErrorProfesional("");
    setMensajeProfesional("");
    const aliasBase = datos.nombrePublico.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 45);
    try {
      const perfil = await solicitarPerfilProfesional({
        alias: aliasBase + "-" + Date.now().toString(36),
        nombrePublico: datos.nombrePublico,
        descripcion: datos.descripcion || "",
      });
      setPerfilProfesional(perfil);
      setMensajeProfesional("Tu solicitud se registró y quedó pendiente de revisión.");
    } catch (error) {
      setErrorProfesional(error.message || "No se pudo enviar la solicitud.");
    }
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Mi cuenta</p><h1>Mi perfil</h1><p>Consulta la información asociada a tu cuenta.</p></div>
      <div className="perfil-panel">
        <div className="avatar-perfil"><UserRound size={30} /></div>
        <div className="perfil-datos">
          <h2>{usuario?.nombre}</h2><p>{usuario?.correo}</p>
          <span className="etiqueta-categoria">Perfiles: {usuario?.perfiles?.join(", ") || "Cliente"}</span>
        </div>
        <button type="button" className="boton boton-suave" onClick={cerrarSesion}>Cerrar sesión</button>
      </div>

      <div className="rejilla-resumen-cuenta">
        <Link to="/carrito" className="tarjeta-resumen"><strong>{carrito.length}</strong><span>Servicios por cotizar</span></Link>
        <Link to="/favoritos" className="tarjeta-resumen"><strong>{favoritos.length}</strong><span>Favoritos guardados</span></Link>
        <Link to="/mis-pedidos" className="tarjeta-resumen"><strong>Ver</strong><span>Solicitudes enviadas</span></Link>
      </div>

      <section className="panel-simple mt-4">
        <p className="ceja">Perfil profesional</p>
        <h2>¿Ofreces servicios profesionales?</h2>
        {cargandoPerfilProfesional && <p role="status">Consultando el estado de tu solicitud…</p>}
        {!tienePerfilProfesional && (
          <>
            <p>Solicita un perfil profesional para publicar servicios. THAIGAX revisará la solicitud antes de habilitar las publicaciones.</p>
            <form className="formulario-editor" onSubmit={handleSubmit(enviarSolicitud)} noValidate>
              <FormularioCampo etiqueta="Nombre público o nombre de tu actividad" error={errors.nombrePublico}>
                <input autoComplete="organization" {...register("nombrePublico")} />
              </FormularioCampo>
              <FormularioCampo etiqueta="Presentación profesional (opcional)" error={errors.descripcion}>
                <textarea rows="4" maxLength="3000" placeholder="Describe brevemente tu experiencia y los servicios que prestas." {...register("descripcion")} />
              </FormularioCampo>
              <button className="boton boton-principal" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Enviando solicitud…" : "Solicitar perfil profesional"}
              </button>
            </form>
          </>
        )}
        {tienePerfilProfesional && perfilProfesional && (
          <div className="aviso-demostracion" role="status">
            Estado de tu perfil: <strong>{({
              pending: "Pendiente de revisión",
              approved: "Aprobado",
              rejected: "Rechazado",
              suspended: "Suspendido",
            })[perfilProfesional.estado] || perfilProfesional.estado}</strong>
            {perfilProfesional.observacionRevision && <p>Observación: {perfilProfesional.observacionRevision}</p>}
            {perfilProfesional.estado === "approved" && <Link className="boton boton-principal mt-3" to="/cuenta/proveedor">Ir al panel profesional</Link>}
          </div>
        )}
        {mensajeProfesional && <p className="aviso-demostracion" role="status">{mensajeProfesional}</p>}
        {errorProfesional && <p className="aviso-google" role="alert">{errorProfesional}</p>}
      </section>

      <p className="nota-demostracion">El carrito se conserva en este navegador hasta que envíes la solicitud. Después queda guardada en tu cuenta. Los favoritos de usuarios autenticados se sincronizan con el servidor.</p>
    </section>
  );
}

export function PublicarServicio() {
  useTitulo("Publicar un servicio");
  const { crearServicio, obtenerPerfilProfesional } = useApp();
  const navegar = useNavigate();
  const [estadoProveedor, setEstadoProveedor] = useState("consultando");
  const [mensaje, setMensaje] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaPublicacion),
    defaultValues: {
      nombre: "", resumen: "", categoria: "", descripcion: "",
      modalidadPrecio: "cotizacion", precioDesde: "",
    },
  });

  useEffect(() => {
    let activo = true;
    obtenerPerfilProfesional()
      .then((perfil) => { if (activo) setEstadoProveedor(perfil?.estado || "sin-perfil"); })
      .catch((error) => { if (activo) { setEstadoProveedor("error"); setErrorEnvio(error.message); } });
    return () => { activo = false; };
  }, [obtenerPerfilProfesional]);

  async function enviar(datos) {
    setMensaje("");
    setErrorEnvio("");
    const slugBase = datos.nombre.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 90);
    const payload = {
      categoria: datos.categoria,
      slug: slugBase + "-" + Date.now().toString(36),
      titulo: datos.nombre,
      resumen: datos.resumen,
      descripcion: datos.descripcion,
      modalidadPrecio: datos.modalidadPrecio,
      precioDesdeCentavos: datos.modalidadPrecio === "cotizacion"
        ? null
        : Math.round(Number(datos.precioDesde) * 100),
      estado: "publicado",
    };
    try {
      const servicio = await crearServicio(payload);
      setMensaje("El servicio se publicó correctamente en el catálogo.");
      navegar("/servicios/" + servicio.slug, { replace: true });
    } catch (error) {
      setErrorEnvio(error.message || "No se pudo publicar el servicio.");
    }
  }

  const modalidadPrecio = watch("modalidadPrecio");

  if (estadoProveedor === "consultando") {
    return <section className="seccion-pagina contenedor"><p role="status">Comprobando la aprobación profesional…</p></section>;
  }
  if (estadoProveedor !== "approved") {
    return (
      <section className="seccion-pagina contenedor">
        <div className="panel-simple">
          <p className="ceja">Publicaciones</p><h1>Perfil profesional no habilitado</h1>
          <p>Para publicar servicios, tu perfil profesional debe estar aprobado por la administración.</p>
          {estadoProveedor === "pending" && <p className="aviso-demostracion">Tu solicitud está pendiente de revisión.</p>}
          {errorEnvio && <p className="aviso-google" role="alert">{errorEnvio}</p>}
          <Link className="boton boton-suave" to="/mi-perfil">Volver a mi perfil</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Panel profesional</p><h1>Publicar un servicio</h1>
        <p>Describe con claridad el resultado, alcance y condiciones de tu oferta.</p>
      </div>
      <div className="panel-editor">
        <form className="formulario-editor" onSubmit={handleSubmit(enviar)} noValidate>
          <FormularioCampo etiqueta="Título del servicio" error={errors.nombre}>
            <input placeholder="Ej.: Diseño y desarrollo web" {...register("nombre")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Resumen" error={errors.resumen}>
            <input maxLength="240" placeholder="Explica el resultado principal en una frase." {...register("resumen")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Categoría" error={errors.categoria}>
            <select {...register("categoria")}>
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => <option value={categoria.id} key={categoria.id}>{categoria.nombre}</option>)}
            </select>
          </FormularioCampo>
          <FormularioCampo etiqueta="Descripción y alcance" error={errors.descripcion}>
            <textarea rows="6" maxLength="12000" placeholder="Detalla qué incluye, qué no incluye y qué antecedentes necesitas del cliente." {...register("descripcion")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Modalidad de precio" error={errors.modalidadPrecio}>
            <select {...register("modalidadPrecio")}>
              <option value="cotizacion">A cotizar</option>
              <option value="fijo">Precio fijo</option>
              <option value="desde">Precio desde</option>
            </select>
          </FormularioCampo>
          {modalidadPrecio !== "cotizacion" && (
            <FormularioCampo etiqueta="Precio en USD" error={errors.precioDesde}>
              <input type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="Ej.: 50.00" {...register("precioDesde")} />
            </FormularioCampo>
          )}
          {errorEnvio && <p className="aviso-google" role="alert">{errorEnvio}</p>}
          {mensaje && <p className="aviso-demostracion" role="status">{mensaje}</p>}
          <button className="boton boton-principal" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Publicando…" : "Publicar servicio"}
          </button>
        </form>
      </div>
    </section>
  );
}

export function PanelProveedor() {
  useTitulo("Panel profesional");
  const { obtenerPerfilProfesional } = useApp();
  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let activo = true;
    obtenerPerfilProfesional()
      .then((data) => { if (activo) setPerfil(data); })
      .catch((problema) => { if (activo) setError(problema.message); });
    return () => { activo = false; };
  }, [obtenerPerfilProfesional]);

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Área privada</p><h1>Panel profesional</h1><p>Administra tu perfil y las publicaciones de servicios.</p></div>
      {error && <p className="aviso-google" role="alert">{error}</p>}
      {perfil?.estado === "approved" ? (
        <div className="panel-simple">
          <p className="aviso-demostracion">Tu perfil profesional está aprobado.</p>
          <h2>Publicaciones</h2><p>Prepara una oferta con un alcance concreto, entregables y condiciones transparentes.</p>
          <Link className="boton boton-principal" to="/servicios/nuevo"><Plus size={17} /> Publicar un servicio</Link>
        </div>
      ) : (
        <div className="panel-simple">
          <h2>Solicitud en revisión</h2><p>Tu perfil profesional todavía no está aprobado. Podrás publicar cuando la administración complete la revisión.</p>
          <Link className="boton boton-suave" to="/mi-perfil">Consultar mi perfil</Link>
        </div>
      )}
    </section>
  );
}

export function MisPedidos() {
  useTitulo("Mis pedidos");
  const { listarCotizaciones } = useApp();
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activa = true;
    listarCotizaciones()
      .then((data) => { if (activa) setSolicitudes(data); })
      .catch((problema) => { if (activa) setError(problema.message || "No se pudieron cargar las solicitudes."); })
      .finally(() => { if (activa) setCargando(false); });
    return () => { activa = false; };
  }, [listarCotizaciones]);

  const estados = {
    submitted: "Recibida",
    in_review: "En revisión",
    quoted: "Cotización preparada",
    accepted: "Aceptada",
    rejected: "No aceptada",
    cancelled: "Cancelada",
  };

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Mi cuenta</p><h1>Mis pedidos y cotizaciones</h1>
        <p>Consulta las solicitudes que enviaste a THAIGAX.</p>
      </div>
      {cargando && <p role="status">Consultando tus solicitudes…</p>}
      {error && <p className="aviso-google" role="alert">{error}</p>}
      {!cargando && !error && solicitudes.length > 0 && (
        <div className="lista-solicitudes">
          {solicitudes.map((solicitud) => (
            <article className="panel-simple" key={solicitud.id}>
              <div className="encabezado-seccion">
                <div>
                  <p className="ceja">Solicitud {solicitud.id.slice(0, 8)}</p>
                  <h2>{estados[solicitud.status] || solicitud.status}</h2>
                </div>
                <span className="texto-secundario">{new Date(solicitud.createdAt).toLocaleString("es-CL")}</span>
              </div>
              {solicitud.items?.length > 0 && (
                <ul className="lista-entregables">
                  {solicitud.items.map((item) => <li key={item.id}>{item.titulo}</li>)}
                </ul>
              )}
              {solicitud.message && <p>{solicitud.message}</p>}
            </article>
          ))}
        </div>
      )}
      {!cargando && !error && solicitudes.length === 0 && (
        <div className="estado-vacio">
          <h2>Aún no has enviado solicitudes</h2>
          <p>Las solicitudes que envíes desde el carrito aparecerán aquí y quedarán asociadas a tu cuenta.</p>
          <Link to="/carrito" className="boton boton-principal">Preparar una cotización</Link>
        </div>
      )}
    </section>
  );
}

export function Favoritos() {
  useTitulo("Mis favoritos");
  const { favoritos, serviciosPublicados, serviciosApi, cargandoFavoritos, errorFavoritos } = useApp();
  const servicios = obtenerServicios(serviciosPublicados, serviciosApi).filter((item) => favoritos.includes(item.id));
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Mi cuenta</p><h1>Mis favoritos</h1><p>Guarda los servicios que quieras revisar más adelante.</p></div>
      {cargandoFavoritos && <p role="status">Consultando tus favoritos…</p>}
      {errorFavoritos && <p className="aviso-google" role="alert">{errorFavoritos}</p>}
      {!cargandoFavoritos && servicios.length ? (
        <div className="rejilla-servicios">{servicios.map((servicio) => <TarjetaServicio key={servicio.id} servicio={servicio} />)}</div>
      ) : !cargandoFavoritos && (
        <div className="estado-vacio">
          
          <h2>Todavía no guardaste favoritos</h2><p>Encuentra servicios que te gusten y guárdalos para revisarlos cuando quieras.</p><Link to="/servicios" className="boton boton-principal">Explorar servicios</Link>
        </div>
      )}
    </section>
  );
}

export function Carrito() {
  useTitulo("Carrito");
  const { carrito, quitarDelCarrito, vaciarCarrito, crearCotizacion } = useApp();
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [solicitud, setSolicitud] = useState(null);

  async function enviarSolicitud(evento) {
    evento.preventDefault();
    setError("");
    if (!carrito.length && mensaje.trim().length < 10) {
      setError("Escribe al menos 10 caracteres para describir lo que necesitas.");
      return;
    }
    setEnviando(true);
    try {
      const creada = await crearCotizacion(mensaje);
      vaciarCarrito();
      setSolicitud(creada);
      setMensaje("");
    } catch (problema) {
      setError(problema.message || "No se pudo registrar la solicitud.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Solicitudes</p><h1>Mi carrito</h1>
        <p>Prepara tu solicitud. No se realiza ningún cobro al enviarla.</p>
      </div>
      {solicitud && (
        <div className="aviso-demostracion" role="status">
          <strong>Solicitud registrada correctamente.</strong>
          <p>Tu número de solicitud es {solicitud.id}. Ya quedó guardada en tu cuenta.</p>
          <Link className="boton boton-secundario" to="/mis-pedidos">Ver mis solicitudes</Link>
        </div>
      )}
      {carrito.length > 0 ? (
        <div className="carrito-contenido">
          <div className="lista-carrito">
            {carrito.map((item) => (
              <article className="item-carrito" key={item.id}>
                <div><strong>{item.nombre}</strong><span>Precio pendiente de cotización</span></div>
                <button className="boton-icono boton-eliminar" type="button" onClick={() => quitarDelCarrito(item.id)} aria-label={"Quitar " + item.nombre}><Trash2 size={18} /></button>
              </article>
            ))}
          </div>
          <aside className="panel-resumen">
            <h2>Resumen</h2>
            <p>{carrito.length} {carrito.length === 1 ? "servicio seleccionado" : "servicios seleccionados"}</p>
            <strong className="precio-por-cotizar">A cotizar</strong>
            <p className="texto-secundario">El equipo revisará el alcance y responderá por esta solicitud.</p>
          </aside>
        </div>
      ) : (
        <div className="estado-vacio">
          <h2>Solicitud personalizada</h2>
          <p>Cuéntanos qué necesitas, incluso cuando todavía no haya un servicio publicado en el catálogo.</p>
        </div>
      )}
      <form className="panel-simple mt-4" onSubmit={enviarSolicitud}>
        <label className="campo-formulario">
          <span>Cuéntanos qué necesitas (opcional si seleccionaste servicios)</span>
          <textarea rows="5" maxLength="4000" value={mensaje}
            onChange={(evento) => setMensaje(evento.target.value)}
            placeholder="Describe el objetivo, el alcance aproximado y cualquier detalle importante." />
        </label>
        {error && <p className="aviso-google" role="alert">{error}</p>}
        <p className="texto-secundario texto-pequeno">Si no seleccionaste servicios, escribe al menos 10 caracteres para explicar tu necesidad.</p>
        <button className="boton boton-principal" type="submit" disabled={enviando}>
          {enviando ? "Enviando solicitud…" : "Enviar solicitud de cotización"}
        </button>
        <p className="texto-secundario texto-pequeno mt-2">Al enviar, la solicitud y sus servicios seleccionados quedarán guardados en el servidor y asociados a tu cuenta.</p>
      </form>
    </section>
  );
}

export function PagoDemostracion() {
  const { idPedido } = useParams();
  useTitulo("Pago académico");
  return (
    <section className="seccion-pagina contenedor">
      <div className="tarjeta-formulario">
        <p className="ceja">Entorno académico</p><h1>Pago simulado</h1>
        <p>Esta pantalla representa el paso de pago de un pedido de referencia: {idPedido}.</p>
        <div className="aviso-demostracion">No se solicita información bancaria ni se procesa ningún cobro. La integración de pagos reales queda fuera de este hito.</div>
        <Link className="boton boton-principal w-100 mt-3" to="/mi-perfil">Volver a mi perfil</Link>
      </div>
    </section>
  );
}
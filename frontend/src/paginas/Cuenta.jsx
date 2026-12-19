import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, Plus, Trash2, UserRound, ShieldCheck } from "lucide-react";
import { useTitulo } from "../hooks/useTitulo";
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
const esquemaPublicacion = z.object({
  nombre: z.string().min(5, "El título debe tener al menos 5 caracteres."),
  categoria: z.string().min(1, "Selecciona una categoría."),
  descripcion: z.string().min(30, "Describe el servicio con al menos 30 caracteres."),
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
      <div className="tarjeta-formulario">
        <p className="ceja">Acceso seguro</p><h1>Iniciar sesión</h1>
        <p>Ingresa a tu cuenta THAIGAX.</p>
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
      <div className="tarjeta-formulario">
        <p className="ceja">Comienza aquí</p><h1>Crear cuenta</h1>
        <p>Crea una cuenta para gestionar tus solicitudes y servicios.</p>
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
    </section>
  );
}

export function RecuperarAcceso() {
  useTitulo("Recuperar acceso");
  const [correo, setCorreo] = useState("");
  const [enviado, setEnviado] = useState(false);
  return (
    <section className="seccion-pagina contenedor">
      <div className="tarjeta-formulario">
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
  const { usuario, cerrarSesion, carrito, favoritos } = useApp();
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
        <Link to="/mis-pedidos" className="tarjeta-resumen"><strong>0</strong><span>Pedidos registrados</span></Link>
      </div>
      <p className="nota-demostracion">Los pedidos y favoritos persistentes todavía no están conectados a la API. El carrito y los favoritos actuales se conservan localmente en este navegador.</p>
    </section>
  );
}

export function PublicarServicio() {
  useTitulo("Publicar un servicio");
  const { publicarServicio } = useApp();
  const navegar = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaPublicacion),
    defaultValues: { nombre: "", categoria: "", descripcion: "" },
  });
  function enviar(datos) {
    const servicio = publicarServicio(datos);
    navegar("/servicios/" + servicio.alias);
  }
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina">
        <p className="ceja">Panel profesional</p><h1>Crear una publicación</h1>
        <p>Completa la información básica. Las publicaciones reales requieren que THAIGAX apruebe tu perfil profesional.</p>
      </div>
      <div className="panel-editor">
        <form className="formulario-editor" onSubmit={handleSubmit(enviar)} noValidate>
          <FormularioCampo etiqueta="Título del servicio" error={errors.nombre}>
            <input placeholder="Ej.: Diseño y desarrollo web" {...register("nombre")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Categoría" error={errors.categoria}>
            <select {...register("categoria")}>
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => <option value={categoria.id} key={categoria.id}>{categoria.nombre}</option>)}
            </select>
          </FormularioCampo>
          <FormularioCampo etiqueta="Descripción" error={errors.descripcion}>
            <textarea rows="6" placeholder="Explica qué problema resuelve, qué incluye y qué información necesitas del cliente." {...register("descripcion")} />
          </FormularioCampo>
          <div className="aviso-demostracion">El formulario todavía conserva una publicación local de demostración; la creación real se habilitará cuando esté conectada a la API.</div>
          <button className="boton boton-principal" type="submit" disabled={isSubmitting}><Plus size={17} /> Guardar ejemplo de publicación</button>
        </form>
      </div>
    </section>
  );
}

export function PanelProveedor() {
  useTitulo("Panel profesional");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Área privada</p><h1>Panel profesional</h1><p>Desde aquí podrás administrar tus publicaciones y solicitudes.</p></div>
      <div className="panel-simple">
        <h2>Publicaciones</h2><p>Prepara una oferta con un alcance concreto, entregables y condiciones transparentes.</p>
        <Link className="boton boton-principal" to="/servicios/nuevo"><Plus size={17} /> Crear publicación</Link>
      </div>
    </section>
  );
}

export function MisPedidos() {
  useTitulo("Mis pedidos");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Mi cuenta</p><h1>Mis pedidos</h1><p>Tu historial aparecerá aquí cuando exista una conexión con el servidor.</p></div>
      <div className="estado-vacio"><h2>Aún no hay pedidos</h2><p>Las contrataciones y sus estados se incorporarán en las siguientes etapas.</p><Link to="/servicios" className="boton boton-principal">Explorar servicios</Link></div>
    </section>
  );
}

export function Favoritos() {
  useTitulo("Mis favoritos");
  const { favoritos, serviciosPublicados, serviciosApi } = useApp();
  const servicios = obtenerServicios(serviciosPublicados, serviciosApi).filter((item) => favoritos.includes(item.id));
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Mi cuenta</p><h1>Mis favoritos</h1><p>Guarda los servicios que quieras revisar más adelante.</p></div>
      {servicios.length ? (
        <div className="rejilla-servicios">{servicios.map((servicio) => <TarjetaServicio key={servicio.id} servicio={servicio} />)}</div>
      ) : (
        <div className="estado-vacio"><Heart size={24} /><h2>Todavía no guardaste favoritos</h2><p>Explora el catálogo y utiliza el corazón de cada tarjeta.</p><Link to="/servicios" className="boton boton-principal">Explorar servicios</Link></div>
      )}
    </section>
  );
}

export function Carrito() {
  useTitulo("Carrito");
  const { carrito, quitarDelCarrito, vaciarCarrito } = useApp();
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Solicitudes</p><h1>Mi carrito</h1><p>Revisa los servicios que quieres cotizar.</p></div>
      {carrito.length ? (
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
            <h2>Resumen</h2><p>{carrito.length} {carrito.length === 1 ? "servicio seleccionado" : "servicios seleccionados"}</p>
            <strong className="precio-por-cotizar">A cotizar</strong>
            <p className="texto-secundario">El importe definitivo dependerá de una propuesta aceptada. No se realiza ningún cobro en este hito.</p>
            <button className="boton boton-principal w-100" type="button" onClick={vaciarCarrito}>Vaciar lista</button>
          </aside>
        </div>
      ) : (
        <div className="estado-vacio"><h2>Tu lista está vacía</h2><p>Agrega servicios que quieras cotizar.</p><Link to="/servicios" className="boton boton-principal">Ir al catálogo</Link></div>
      )}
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
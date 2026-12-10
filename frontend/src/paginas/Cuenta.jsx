import { useState } from "react";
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
  contrasena: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

const esquemaRegistro = z.object({
  nombre: z.string().min(2, "Ingresa tu nombre."),
  correo: z.string().email("Ingresa un correo válido."),
  contrasena: z.string().min(8, "Utiliza al menos 8 caracteres."),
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

function AccesoGoogle() {
  const [avisoVisible, setAvisoVisible] = useState(false);

  return (
    <div>
      <button
        type="button"
        className="boton boton-google"
        onClick={() => setAvisoVisible(true)}
      >
        <svg className="icono-google" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303C33.681 32.657 29.252 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 5.053 29.268 3 24 3 12.402 3 3 12.402 3 24s9.402 21 21 21c11.598 0 21-9.402 21-21 0-1.341-.138-2.65-.389-3.917z" />
          <path fill="#34A853" d="M6.306 14.691 13.02 19.6C14.837 15.1 19.1 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 5.053 29.268 3 24 3c-7.89 0-14.706 4.35-17.694 11.691z" opacity=".0" />
          <path fill="#34A853" d="M24 45c5.17 0 9.86-1.977 13.39-5.197l-6.19-5.238C29.15 36.13 26.7 37 24 37c-5.23 0-9.67-3.34-11.3-8l-6.68 5.16C9.01 40.65 16.01 45 24 45z" />
          <path fill="#FBBC05" d="M12.7 29c-.4-1.1-.7-2.3-.7-5s.3-3.9.7-5l-6.7-5.2C4.72 16.6 3.5 20.2 3.5 24s1.22 7.4 3.5 10.2L12.7 29z" />
          <path fill="#EA4335" d="M24 12c3.06 0 5.84 1.15 7.96 3.04l5.66-5.66C34.05 5.05 29.27 3 24 3 16.01 3 9.01 7.35 5.72 13.8l6.98 5.2C14.33 15.34 18.77 12 24 12z" />
        </svg>
        Continuar con Google
      </button>
      {avisoVisible && (
        <p className="aviso-google" role="status">
          El acceso con Google (incluidas las cuentas Gmail) se habilitará al configurar el cliente OAuth y la validación segura en el servidor. Esta vista previa todavía no inicia una sesión de Google.
        </p>
      )}
    </div>
  );
}

export function Acceso() {
  useTitulo("Iniciar sesión");
  const { iniciarSesion, activarModoDemostracion } = useApp();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [mensaje, setMensaje] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaAcceso),
    defaultValues: { correo: "", contrasena: "" },
  });

  function enviar(datos) {
    iniciarSesion({ nombre: datos.correo.split("@")[0], correo: datos.correo, rol: "cliente" });
    setMensaje("Sesión de demostración iniciada. No se validaron credenciales en un servidor.");
    const destino = ubicacion.state?.desde?.pathname ?? "/mi-perfil";
    navegar(destino, { replace: true });
  }

  function entrarComoProveedor() {
    activarModoDemostracion("proveedor");
    navegar("/cuenta/proveedor", { replace: true });
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="tarjeta-formulario">
        <p className="ceja">Bienvenido de vuelta</p>
        <h1>Iniciar sesión</h1>
        <p>Accede a tu espacio de THAIGAX.</p>
        <form onSubmit={handleSubmit(enviar)} noValidate>
          <FormularioCampo etiqueta="Correo electrónico" error={errors.correo}>
            <input type="email" autoComplete="email" {...register("correo")} />
          </FormularioCampo>
          <FormularioCampo etiqueta="Contraseña" error={errors.contrasena}>
            <input type="password" autoComplete="current-password" {...register("contrasena")} />
          </FormularioCampo>
          <button className="boton boton-principal w-100" type="submit" disabled={isSubmitting}>Ingresar</button>
        </form>
        <div className="separador-formulario"><span>o continúa con</span></div>
        <AccesoGoogle />
        <Link className="enlace-auxiliar" to="/recuperar-acceso">¿Olvidaste tu contraseña?</Link>
        <div className="separador-formulario"><span>o prueba la interfaz</span></div>
        <button type="button" className="boton boton-suave w-100"
          onClick={() => { activarModoDemostracion("cliente"); navegar("/mi-perfil"); }}>
          Entrar como cliente de demostración
        </button>
        <button type="button" className="boton boton-suave w-100 mt-2" onClick={entrarComoProveedor}>
          Entrar como proveedor de demostración
        </button>
        <p className="aviso-demostracion"><ShieldCheck size={16} /> Este acceso es solo una simulación de frontend. La autenticación real se implementará en el Hito 3.</p>
        <p className="texto-final-formulario">¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link></p>
        {mensaje && <p className="texto-secundario" role="status">{mensaje}</p>}
      </div>
    </section>
  );
}

export function Registro() {
  useTitulo("Crear cuenta");
  const { iniciarSesion } = useApp();
  const navegar = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { nombre: "", correo: "", contrasena: "", aceptar: false },
  });

  function enviar(datos) {
    iniciarSesion({ nombre: datos.nombre, correo: datos.correo, rol: "cliente" });
    navegar("/mi-perfil", { replace: true });
  }

  return (
    <section className="seccion-pagina contenedor">
      <div className="tarjeta-formulario">
        <p className="ceja">Comienza aquí</p><h1>Crear cuenta</h1>
        <p>Registra tus datos para utilizar las funciones de demostración.</p>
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
          <button className="boton boton-principal w-100" type="submit" disabled={isSubmitting}>Crear cuenta</button>
        </form>
        <div className="separador-formulario"><span>o continúa con</span></div>
        <AccesoGoogle />
        <p className="aviso-demostracion">El registro guarda una sesión local de demostración. No crea una cuenta en un servidor.</p>
        <p className="texto-final-formulario">¿Ya tienes cuenta? <Link to="/inicio-sesion">Iniciar sesión</Link></p>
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
        <p>En una versión conectada, recibirás instrucciones si corresponde a una cuenta registrada.</p>
        <form onSubmit={(evento) => { evento.preventDefault(); setEnviado(true); }}>
          <FormularioCampo etiqueta="Correo electrónico">
            <input type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} required />
          </FormularioCampo>
          <button className="boton boton-principal w-100" type="submit">Solicitar instrucciones</button>
        </form>
        {enviado && <p className="aviso-demostracion" role="status">Simulación: la solicitud fue recibida. No se envió ningún correo.</p>}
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
      <div className="encabezado-pagina"><p className="ceja">Mi cuenta</p><h1>Mi perfil</h1><p>Consulta la información de tu sesión de demostración.</p></div>
      <div className="perfil-panel">
        <div className="avatar-perfil"><UserRound size={30} /></div>
        <div className="perfil-datos">
          <h2>{usuario?.nombre}</h2><p>{usuario?.correo}</p>
          <span className="etiqueta-categoria">Perfil: {usuario?.rol}</span>
        </div>
        <button type="button" className="boton boton-suave" onClick={cerrarSesion}>Cerrar sesión</button>
      </div>
      <div className="rejilla-resumen-cuenta">
        <Link to="/carrito" className="tarjeta-resumen"><strong>{carrito.length}</strong><span>Servicios por cotizar</span></Link>
        <Link to="/favoritos" className="tarjeta-resumen"><strong>{favoritos.length}</strong><span>Favoritos guardados</span></Link>
        <Link to="/mis-pedidos" className="tarjeta-resumen"><strong>0</strong><span>Pedidos registrados</span></Link>
      </div>
      <p className="nota-demostracion">En esta etapa los datos se guardan únicamente en el navegador para demostrar Context API. No representan una cuenta ni un historial real.</p>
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
        <p className="ceja">Panel de proveedor</p><h1>Crear una publicación</h1>
        <p>Completa la información básica. El precio y las condiciones se definirán antes de publicar una oferta real.</p>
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
          <div className="aviso-demostracion">La publicación se guardará localmente. No será visible para otros usuarios ni se enviará a un servidor.</div>
          <button className="boton boton-principal" type="submit" disabled={isSubmitting}><Plus size={17} /> Guardar ejemplo de publicación</button>
        </form>
      </div>
    </section>
  );
}

export function PanelProveedor() {
  useTitulo("Panel de proveedor");
  return (
    <section className="seccion-pagina contenedor">
      <div className="encabezado-pagina"><p className="ceja">Área privada</p><h1>Panel de proveedor</h1><p>Desde aquí puedes administrar tus publicaciones de demostración.</p></div>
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
      <div className="estado-vacio"><h2>Aún no hay pedidos</h2><p>Las compras y sus estados se incorporarán en los siguientes hitos.</p><Link to="/servicios" className="boton boton-principal">Explorar servicios</Link></div>
    </section>
  );
}

export function Favoritos() {
  useTitulo("Mis favoritos");
  const { favoritos, serviciosPublicados } = useApp();
  const servicios = obtenerServicios(serviciosPublicados).filter((item) => favoritos.includes(item.id));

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
                <button className="boton-icono boton-eliminar" type="button" onClick={() => quitarDelCarrito(item.id)}
                  aria-label={"Quitar " + item.nombre}><Trash2 size={18} /></button>
              </article>
            ))}
          </div>
          <aside className="panel-resumen">
            <h2>Resumen</h2><p>{carrito.length} {carrito.length === 1 ? "servicio seleccionado" : "servicios seleccionados"}</p>
            <strong className="precio-por-cotizar">A cotizar</strong>
            <p className="texto-secundario">El importe definitivo dependerá de una propuesta aceptada. No se realiza ningún cobro en este hito.</p>
            <button className="boton boton-principal w-100" type="button" onClick={vaciarCarrito}>Vaciar carrito</button>
          </aside>
        </div>
      ) : (
        <div className="estado-vacio"><h2>Tu carrito está vacío</h2><p>Agrega servicios que quieras cotizar.</p><Link to="/servicios" className="boton boton-principal">Ir al catálogo</Link></div>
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
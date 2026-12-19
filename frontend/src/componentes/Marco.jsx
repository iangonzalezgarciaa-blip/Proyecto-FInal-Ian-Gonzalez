import { useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag, UserRound, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../contexto/AppContext";

const enlaces = [
  { to: "/", clave: "nav.inicio", exacto: true },
  { to: "/servicios", clave: "nav.servicios" },
  { to: "/marketplace", clave: "THAIGAX Shop" },
  { to: "/comunidad", clave: "nav.comunidad" },
  { to: "/ayuda", clave: "nav.ayuda" },
];

export default function Marco() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [errorSesion, setErrorSesion] = useState("");
  const { t } = useTranslation();
  const { usuario, estaAutenticado, carrito, cerrarSesion } = useApp();
  const ubicacion = useLocation();
  const cerrarMenu = () => setMenuAbierto(false);
  const puedePublicar = usuario?.perfiles?.some((perfil) => ["proveedor", "administrador"].includes(perfil));
  const puedeAdministrar = usuario?.perfiles?.includes("administrador");

  async function salir() {
    try {
      await cerrarSesion();
      setErrorSesion("");
    } catch {
      setErrorSesion("No se pudo confirmar el cierre de sesión. Comprueba tu conexión e inténtalo otra vez.");
    } finally {
      cerrarMenu();
    }
  }

  return (
    <>
      <a className="saltar-contenido" href="#contenido-principal">Saltar al contenido</a>
      {errorSesion && <p className="aviso-google" role="alert">{errorSesion}</p>}
      <header className="barra-navegacion">
        <div className="contenedor-navegacion">
          <Link to="/" className="marca" onClick={cerrarMenu} aria-label="THAIGAX, ir al inicio">
            <img src="/identidad/logotipo-thaigax.svg" alt="THAIGAX" />
          </Link>
          <nav className="navegacion-principal" aria-label="Navegación principal">
            {enlaces.map((enlace) => (
              <NavLink key={enlace.to} to={enlace.to} end={enlace.exacto}
                className={({ isActive }) => isActive ? "enlace-nav activo" : "enlace-nav"}>
                {t(enlace.clave)}
              </NavLink>
            ))}
          </nav>
          <div className="acciones-navegacion">
            {puedeAdministrar && <Link className="boton boton-suave" to="/administracion/profesionales">Administración</Link>}
            {puedeAdministrar && <Link className="boton boton-suave" to="/administracion/marketplace">Tienda</Link>}
            <Link className="acceso-carrito" to="/carrito" aria-label={"Carrito, " + carrito.length + " servicios"}>
              <ShoppingBag size={18} /><span>{carrito.length}</span>
            </Link>
            {estaAutenticado ? (
              <>
                <Link className="boton boton-suave boton-cuenta" to="/mi-perfil"><UserRound size={16} /> {t("nav.perfil")}</Link>
                <button className="boton-icono" type="button" onClick={salir} aria-label="Cerrar sesión"><LogOut size={17} /></button>
              </>
            ) : (
              <Link className="boton boton-principal" to="/inicio-sesion">{t("nav.ingresar")}</Link>
            )}
          </div>
          <button className="boton-menu-movil" type="button" aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto} onClick={() => setMenuAbierto((abierto) => !abierto)}>
            {menuAbierto ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuAbierto && (
          <nav className="menu-movil" aria-label="Navegación móvil">
            {enlaces.map((enlace) => (
              <NavLink key={enlace.to} to={enlace.to} end={enlace.exacto} onClick={cerrarMenu}>{t(enlace.clave)}</NavLink>
            ))}
            <Link to="/marketplace" onClick={cerrarMenu}>THAIGAX Shop</Link>
            <Link to="/carrito" onClick={cerrarMenu}>Solicitudes ({carrito.length})</Link>
            {estaAutenticado ? (
              <>
                <Link to="/mi-perfil" onClick={cerrarMenu}>Mi perfil</Link>
                <Link to="/atencion/solicitudes" onClick={cerrarMenu}>Mis solicitudes de atención</Link>
                {puedePublicar && <Link to="/servicios/nuevo" onClick={cerrarMenu}>{t("nav.publicar")}</Link>}
                {puedeAdministrar && <Link to="/administracion/profesionales" onClick={cerrarMenu}>Revisar profesionales</Link>}
                {puedeAdministrar && <Link to="/administracion/marketplace" onClick={cerrarMenu}>Revisar tienda</Link>}
                <button type="button" onClick={salir}>Cerrar sesión</button>
              </>
            ) : <Link to="/inicio-sesion" onClick={cerrarMenu}>Ingresar</Link>}
          </nav>
        )}
      </header>

      <main id="contenido-principal" key={ubicacion.pathname}><Outlet /></main>

      <footer className="pie-sitio">
        <div className="contenedor pie-sitio-grid">
          <div className="pie-marca">
            <img src="/identidad/logotipo-thaigax.svg" alt="THAIGAX" />
            <p>Soluciones claras. Profesionales que responden.</p>
          </div>
          <div><strong>Explorar</strong><Link to="/servicios">Servicios</Link><Link to="/marketplace">THAIGAX Shop</Link><Link to="/comunidad">Comunidad</Link></div>
          <div><strong>Información</strong><Link to="/ayuda">Atención</Link><Link to="/privacidad">Privacidad</Link><Link to="/condiciones">Condiciones</Link></div>
          <div className="pie-nota"><span>Plataforma en desarrollo</span><span>Los servicios y operaciones se habilitan progresivamente.</span></div>
        </div>
      </footer>
    </>
  );
}
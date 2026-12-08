import { useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag, UserRound, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../contexto/AppContext";

const enlaces = [
  { to: "/", clave: "nav.inicio", exacto: true },
  { to: "/servicios", clave: "nav.servicios" },
  { to: "/partidas", clave: "nav.partidas" },
  { to: "/comunidad", clave: "nav.comunidad" },
  { to: "/ayuda", clave: "nav.ayuda" },
];

export default function Marco() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { t } = useTranslation();
  const { usuario, estaAutenticado, carrito, cerrarSesion } = useApp();
  const ubicacion = useLocation();
  const cerrarMenu = () => setMenuAbierto(false);
  const puedePublicar = ["proveedor", "director_juego", "administrador"].includes(usuario?.rol);

  return (
    <>
      <a className="saltar-contenido" href="#contenido-principal">Saltar al contenido</a>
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
            <Link className="acceso-carrito" to="/carrito" aria-label={"Carrito, " + carrito.length + " productos"}>
              <ShoppingBag size={18} /><span>{carrito.length}</span>
            </Link>
            {estaAutenticado ? (
              <>
                <Link className="boton boton-suave boton-cuenta" to="/mi-perfil"><UserRound size={16} /> {t("nav.perfil")}</Link>
                <button className="boton-icono" type="button" onClick={cerrarSesion} aria-label="Cerrar sesión"><LogOut size={17} /></button>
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
            <Link to="/carrito" onClick={cerrarMenu}>Carrito ({carrito.length})</Link>
            {estaAutenticado ? (
              <>
                <Link to="/mi-perfil" onClick={cerrarMenu}>Mi perfil</Link>
                <Link to="/mis-reservas" onClick={cerrarMenu}>Mis reservas</Link>
                <Link to="/atencion/solicitudes" onClick={cerrarMenu}>Mis solicitudes de atención</Link>
                {puedePublicar && <Link to="/servicios/nuevo" onClick={cerrarMenu}>{t("nav.publicar")}</Link>}
                <button type="button" onClick={() => { cerrarSesion(); cerrarMenu(); }}>Cerrar sesión</button>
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
            <p>Servicios que resuelven. Personas que responden.</p>
          </div>
          <div><strong>Explorar</strong><Link to="/servicios">Servicios</Link><Link to="/partidas">Partidas</Link><Link to="/comunidad">Comunidad</Link></div>
          <div><strong>Información</strong><Link to="/ayuda">Atención</Link><Link to="/privacidad">Privacidad</Link><Link to="/condiciones">Condiciones</Link></div>
          <div className="pie-nota"><span>Proyecto académico en desarrollo</span><span>Las funciones de compra y acceso aún son demostrativas.</span></div>
        </div>
      </footer>
    </>
  );
}

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../contexto/AppContext";

export default function RutaProtegida({ perfilesPermitidos = [] }) {
  const { usuario, estaAutenticado, cargandoSesion } = useApp();
  const ubicacion = useLocation();

  if (cargandoSesion) {
    return <div className="estado-carga" role="status" aria-live="polite">Comprobando tu sesión…</div>;
  }
  if (!estaAutenticado) return <Navigate to="/inicio-sesion" replace state={{ desde: ubicacion }} />;
  if (perfilesPermitidos.length > 0 && !perfilesPermitidos.some((perfil) => usuario?.perfiles?.includes(perfil))) {
    return <Navigate to="/" replace state={{ aviso: "Tu cuenta no tiene autorización para acceder a esta sección." }} />;
  }
  return <Outlet />;
}
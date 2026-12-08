import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../contexto/AppContext";

export default function RutaProtegida({ rolesPermitidos = [] }) {
  const { usuario, estaAutenticado } = useApp();
  const ubicacion = useLocation();

  if (!estaAutenticado) {
    return <Navigate to="/inicio-sesion" replace state={{ desde: ubicacion }} />;
  }

  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuario?.rol)) {
    return <Navigate to="/" replace state={{ aviso: "Tu cuenta de demostración no tiene el perfil necesario." }} />;
  }

  return <Outlet />;
}
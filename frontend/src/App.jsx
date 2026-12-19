import { Route, Routes } from "react-router-dom";
import Marco from "./componentes/Marco";
import RutaProtegida from "./componentes/RutaProtegida";
import Inicio from "./paginas/Inicio";
import { Catalogo, DetalleServicio } from "./paginas/Servicios";
import {
  Acceso, Registro, RecuperarAcceso, Perfil, PublicarServicio, MisPedidos,
  Favoritos, Carrito, PagoDemostracion, PanelProveedor,
} from "./paginas/Cuenta";
import { Comunidad, TemaComunidad, Ayuda, Informacion, NoEncontrada } from "./paginas/ComunidadAyuda";
import PaginaEnPreparacion from "./paginas/PaginaEnPreparacion";
import AdministracionProfesionales from "./paginas/AdministracionProfesionales";

export default function App() {
  return (
    <Routes>
      <Route element={<Marco />}>
        <Route index element={<Inicio />} />
        <Route path="servicios" element={<Catalogo />} />
        <Route path="servicios/:alias" element={<DetalleServicio />} />
        <Route path="categorias/:alias" element={<Catalogo />} />
        <Route path="comunidad" element={<Comunidad />} />
        <Route path="comunidad/temas/:id" element={<TemaComunidad />} />
        <Route path="registro" element={<Registro />} />
        <Route path="inicio-sesion" element={<Acceso />} />
        <Route path="recuperar-acceso" element={<RecuperarAcceso />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="privacidad" element={<Informacion tipo="privacidad" />} />
        <Route path="condiciones" element={<Informacion tipo="condiciones" />} />

        <Route element={<RutaProtegida />}>
          <Route path="mi-perfil" element={<Perfil />} />
          <Route path="mis-pedidos" element={<MisPedidos />} />
          <Route path="favoritos" element={<Favoritos />} />
          <Route path="carrito" element={<Carrito />} />
          <Route path="pago/:idPedido" element={<PagoDemostracion />} />
          <Route path="comunidad/nuevo" element={<PaginaEnPreparacion titulo="Crear una publicación" descripcion="Este espacio permitirá compartir recursos y conocimientos con la comunidad THAIGAX." rutaRegreso="/comunidad" textoRegreso="Volver a la comunidad" />} />
          <Route path="atencion/solicitudes" element={<PaginaEnPreparacion titulo="Mis solicitudes de atención" descripcion="Aquí revisaré mis consultas privadas, sus mensajes y el estado de cada solicitud." rutaRegreso="/ayuda" textoRegreso="Volver al centro de atención" />} />
          <Route path="atencion/solicitudes/:id" element={<PaginaEnPreparacion titulo="Detalle de solicitud" descripcion="Esta pantalla mostrará el historial privado de mensajes y las actualizaciones de la solicitud." rutaRegreso="/atencion/solicitudes" textoRegreso="Volver a mis solicitudes" />} />
        </Route>

        <Route element={<RutaProtegida perfilesPermitidos={["proveedor", "administrador"]} />}>
          <Route path="servicios/nuevo" element={<PublicarServicio />} />
          <Route path="servicios/:id/editar" element={<PaginaEnPreparacion titulo="Editar publicación" descripcion="Podrás modificar el alcance, los entregables, los plazos y las condiciones de una publicación propia." rutaRegreso="/cuenta/proveedor" textoRegreso="Volver al panel profesional" />} />
          <Route path="cuenta/proveedor" element={<PanelProveedor />} />
        </Route>

        <Route element={<RutaProtegida perfilesPermitidos={["administrador"]} />}>
          <Route path="administracion/profesionales" element={<AdministracionProfesionales />} />
          <Route path="administracion/*" element={<PaginaEnPreparacion titulo="Administración" descripcion="El panel administrativo reunirá la gestión de cuentas, publicaciones, atención y auditoría." />} />
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
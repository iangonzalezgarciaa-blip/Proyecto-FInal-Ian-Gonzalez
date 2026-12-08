import { Route, Routes } from "react-router-dom";
import Marco from "./componentes/Marco";
import RutaProtegida from "./componentes/RutaProtegida";
import Inicio from "./paginas/Inicio";
import { Catalogo, DetalleServicio } from "./paginas/Servicios";
import {
  Acceso, Registro, RecuperarAcceso, Perfil, PublicarServicio, MisPedidos,
  Favoritos, Carrito, PagoDemostracion, PanelProveedor,
} from "./paginas/Cuenta";
import {
  Partidas, DetallePartida, Comunidad, TemaComunidad, Ayuda, Informacion, NoEncontrada,
} from "./paginas/ComunidadAyuda";
import PaginaEnPreparacion from "./paginas/PaginaEnPreparacion";

export default function App() {
  return (
    <Routes>
      <Route element={<Marco />}>
        {/* Secciones públicas */}
        <Route index element={<Inicio />} />
        <Route path="servicios" element={<Catalogo />} />
        <Route path="servicios/:alias" element={<DetalleServicio />} />
        <Route path="categorias/:alias" element={<Catalogo />} />
        <Route path="partidas" element={<Partidas />} />
        <Route path="partidas/:id" element={<DetallePartida />} />
        <Route path="comunidad" element={<Comunidad />} />
        <Route path="comunidad/temas/:id" element={<TemaComunidad />} />
        <Route path="registro" element={<Registro />} />
        <Route path="inicio-sesion" element={<Acceso />} />
        <Route path="recuperar-acceso" element={<RecuperarAcceso />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="privacidad" element={<Informacion tipo="privacidad" />} />
        <Route path="condiciones" element={<Informacion tipo="condiciones" />} />

        {/* Secciones privadas de usuario */}
        <Route element={<RutaProtegida />}>
          <Route path="mi-perfil" element={<Perfil />} />
          <Route path="mis-pedidos" element={<MisPedidos />} />
          <Route path="favoritos" element={<Favoritos />} />
          <Route path="carrito" element={<Carrito />} />
          <Route path="pago/:idPedido" element={<PagoDemostracion />} />
          <Route path="mis-reservas" element={<PaginaEnPreparacion titulo="Mis reservas" descripcion="Aquí consultaré las partidas reservadas, sus fechas, horarios, condiciones y estado." rutaRegreso="/partidas" textoRegreso="Ver partidas" />} />
          <Route path="comunidad/nuevo" element={<PaginaEnPreparacion titulo="Crear un tema" descripcion="Este espacio permitirá redactar y publicar conversaciones cuando la comunidad esté conectada al servidor." rutaRegreso="/comunidad" textoRegreso="Volver a la comunidad" />} />
          <Route path="atencion/solicitudes" element={<PaginaEnPreparacion titulo="Mis solicitudes de atención" descripcion="Aquí revisaré mis consultas privadas, sus mensajes y el estado de cada solicitud." rutaRegreso="/ayuda" textoRegreso="Volver al centro de atención" />} />
          <Route path="atencion/solicitudes/:id" element={<PaginaEnPreparacion titulo="Detalle de solicitud" descripcion="Esta pantalla mostrará el historial privado de mensajes y las actualizaciones de la solicitud." rutaRegreso="/atencion/solicitudes" textoRegreso="Volver a mis solicitudes" />} />
        </Route>

        {/* Funciones reservadas a proveedores y Directores de Juego */}
        <Route element={<RutaProtegida rolesPermitidos={["proveedor", "director_juego", "administrador"]} />}>
          <Route path="servicios/nuevo" element={<PublicarServicio />} />
          <Route path="servicios/:id/editar" element={<PaginaEnPreparacion titulo="Editar publicación" descripcion="La edición permitirá modificar el alcance, los entregables, los plazos y las condiciones de una publicación propia." rutaRegreso="/cuenta/proveedor" textoRegreso="Volver al panel de proveedor" />} />
          <Route path="partidas/nueva" element={<PaginaEnPreparacion titulo="Publicar una partida" descripcion="Aquí podré configurar el sistema, la fecha, la zona horaria, la duración, el número de plazas, el precio y las reglas de una sesión." rutaRegreso="/partidas" textoRegreso="Ver partidas" />} />
          <Route path="partidas/:id/editar" element={<PaginaEnPreparacion titulo="Editar partida" descripcion="Aquí podré actualizar una partida propia y administrar sus condiciones y cupos." rutaRegreso="/partidas" textoRegreso="Ver partidas" />} />
          <Route path="cuenta/proveedor" element={<PanelProveedor />} />
        </Route>

        {/* Administración */}
        <Route element={<RutaProtegida rolesPermitidos={["administrador"]} />}>
          <Route path="administracion/*" element={<PaginaEnPreparacion titulo="Administración" descripcion="El panel administrativo reunirá la gestión de cuentas, moderación, publicaciones, atención y auditoría." />} />
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

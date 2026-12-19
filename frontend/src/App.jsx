import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Marco from "./componentes/Marco";
import RutaProtegida from "./componentes/RutaProtegida";

const cargarServicios = () => import("./paginas/Servicios");
const cargarCuenta = () => import("./paginas/Cuenta");
const cargarComunidad = () => import("./paginas/ComunidadAyuda");
const cargarMarketplace = () => import("./paginas/Marketplace");
const lazyNombrado = (cargar, nombre) => lazy(() => cargar().then((modulo) => ({ default: modulo[nombre] })));

const Inicio = lazy(() => import("./paginas/Inicio"));
const Catalogo = lazyNombrado(cargarServicios, "Catalogo");
const DetalleServicio = lazyNombrado(cargarServicios, "DetalleServicio");
const Acceso = lazyNombrado(cargarCuenta, "Acceso");
const Registro = lazyNombrado(cargarCuenta, "Registro");
const RecuperarAcceso = lazyNombrado(cargarCuenta, "RecuperarAcceso");
const Perfil = lazyNombrado(cargarCuenta, "Perfil");
const PublicarServicio = lazyNombrado(cargarCuenta, "PublicarServicio");
const MisPedidos = lazyNombrado(cargarCuenta, "MisPedidos");
const Favoritos = lazyNombrado(cargarCuenta, "Favoritos");
const Carrito = lazyNombrado(cargarCuenta, "Carrito");
const PagoDemostracion = lazyNombrado(cargarCuenta, "PagoDemostracion");
const PanelProveedor = lazyNombrado(cargarCuenta, "PanelProveedor");
const Comunidad = lazyNombrado(cargarComunidad, "Comunidad");
const TemaComunidad = lazyNombrado(cargarComunidad, "TemaComunidad");
const Ayuda = lazyNombrado(cargarComunidad, "Ayuda");
const Informacion = lazyNombrado(cargarComunidad, "Informacion");
const NoEncontrada = lazyNombrado(cargarComunidad, "NoEncontrada");
const PortalMarketplace = lazyNombrado(cargarMarketplace, "PortalMarketplace");
const MarketplaceProduct = lazyNombrado(cargarMarketplace, "MarketplaceProduct");
const MarketplaceSeller = lazyNombrado(cargarMarketplace, "MarketplaceSeller");
const MarketplaceOrders = lazyNombrado(cargarMarketplace, "MarketplaceOrders");
const MarketplaceOrderDetail = lazyNombrado(cargarMarketplace, "MarketplaceOrderDetail");
const MarketplaceResult = lazyNombrado(cargarMarketplace, "MarketplaceResult");
const MarketplaceTerms = lazyNombrado(cargarMarketplace, "MarketplaceTerms");
const MarketplaceAdmin = lazyNombrado(cargarMarketplace, "MarketplaceAdmin");
const PaginaEnPreparacion = lazy(() => import("./paginas/PaginaEnPreparacion"));
const AdministracionProfesionales = lazy(() => import("./paginas/AdministracionProfesionales"));

export default function App() {
  return (
    <Suspense fallback={<main className="container py-5 text-center" role="status" aria-live="polite">Cargando contenido...</main>}>
      <Routes>
        <Route element={<Marco />}>
          <Route index element={<Inicio />} />
          <Route path="marketplace" element={<PortalMarketplace />} />
        <Route path="marketplace/productos/:slug" element={<MarketplaceProduct />} />
        <Route path="marketplace/condiciones" element={<MarketplaceTerms />} />
        <Route path="marketplace/resultado" element={<MarketplaceResult />} />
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
            <Route path="marketplace/publicar" element={<MarketplaceSeller />} />
            <Route path="marketplace/ordenes" element={<MarketplaceOrders />} />
            <Route path="marketplace/ordenes/:id" element={<MarketplaceOrderDetail />} />
            <Route path="favoritos" element={<Favoritos />} />
            <Route path="carrito" element={<Carrito />} />
            <Route path="pago/:idPedido" element={<PagoDemostracion />} />
            <Route path="comunidad/nuevo" element={<PaginaEnPreparacion titulo="Crear una publicación" descripcion="Este espacio permitirá compartir recursos y conocimientos con la comunidad THAIGAX." rutaRegreso="/comunidad" textoRegreso="Volver a la comunidad" />} />
            <Route path="atencion/solicitudes" element={<PaginaEnPreparacion titulo="Mis solicitudes de atención" descripcion="Aquí revisaré mis consultas privadas, sus mensajes y el estado de cada solicitud." rutaRegreso="/ayuda" textoRegreso="Volver a mis solicitudes" />} />
            <Route path="atencion/solicitudes/:id" element={<PaginaEnPreparacion titulo="Detalle de solicitud" descripcion="Esta pantalla mostrará el historial privado de mensajes y las actualizaciones de la solicitud." rutaRegreso="/atencion/solicitudes" textoRegreso="Volver a mis solicitudes" />} />
          </Route>

          <Route element={<RutaProtegida perfilesPermitidos={["proveedor", "administrador"]} />}>
            <Route path="servicios/nuevo" element={<PublicarServicio />} />
            <Route path="servicios/:id/editar" element={<PaginaEnPreparacion titulo="Editar publicación" descripcion="Podrás modificar el alcance, los entregables, los plazos y las condiciones de una publicación propia." rutaRegreso="/cuenta/proveedor" textoRegreso="Volver al panel profesional" />} />
            <Route path="cuenta/proveedor" element={<PanelProveedor />} />
          </Route>

          <Route element={<RutaProtegida perfilesPermitidos={["administrador"]} />}>
            <Route path="administracion/marketplace" element={<MarketplaceAdmin />} />
            <Route path="administracion/profesionales" element={<AdministracionProfesionales />} />
            <Route path="administracion/*" element={<PaginaEnPreparacion titulo="Administración" descripcion="El panel administrativo reunirá la gestión de cuentas, publicaciones, atención y auditoría." />} />
          </Route>

          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

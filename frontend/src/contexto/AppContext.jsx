import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CLAVE_ALMACENAMIENTO = "thaigax:estado-demostracion:v1";
const ContextoApp = createContext(null);

function leerEstadoInicial() {
  const estadoVacio = {
    usuario: null,
    carrito: [],
    favoritos: [],
    serviciosPublicados: [],
  };

  try {
    const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO);
    if (!guardado) return estadoVacio;
    const datos = JSON.parse(guardado);

    return {
      usuario: null,
      carrito: Array.isArray(datos.carrito) ? datos.carrito : [],
      favoritos: Array.isArray(datos.favoritos) ? datos.favoritos : [],
      serviciosPublicados: Array.isArray(datos.serviciosPublicados)
        ? datos.serviciosPublicados
        : [],
    };
  } catch {
    return estadoVacio;
  }
}

export function AppProvider({ children }) {
  const [estado, setEstado] = useState(leerEstadoInicial);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify({
        carrito: estado.carrito,
        favoritos: estado.favoritos,
        serviciosPublicados: estado.serviciosPublicados,
      }));
    } catch {
      // La aplicación sigue funcionando en memoria si el navegador bloquea el almacenamiento.
    }
  }, [estado.carrito, estado.favoritos, estado.serviciosPublicados]);

  const iniciarSesion = useCallback(({ nombre, correo, rol = "cliente" }) => {
    setEstado((actual) => ({
      ...actual,
      usuario: { id: "demo-" + Date.now(), nombre, correo, rol },
    }));
  }, []);

  const activarModoDemostracion = useCallback((rol = "cliente") => {
    const esProveedor = rol === "proveedor";
    setEstado((actual) => ({
      ...actual,
      usuario: {
        id: esProveedor ? "proveedor-demo" : "cliente-demo",
        nombre: esProveedor ? "Proveedor de demostración" : "Cliente de demostración",
        correo: esProveedor ? "proveedor.demo@thaigax.cl" : "cliente.demo@thaigax.cl",
        rol,
      },
    }));
  }, []);

  const cerrarSesion = useCallback(() => {
    setEstado((actual) => ({ ...actual, usuario: null }));
  }, []);

  const alternarFavorito = useCallback((servicioId) => {
    setEstado((actual) => ({
      ...actual,
      favoritos: actual.favoritos.includes(servicioId)
        ? actual.favoritos.filter((id) => id !== servicioId)
        : [...actual.favoritos, servicioId],
    }));
  }, []);

  const agregarAlCarrito = useCallback((servicio) => {
    setEstado((actual) => {
      if (actual.carrito.some((item) => item.id === servicio.id)) return actual;
      return {
        ...actual,
        carrito: [...actual.carrito, {
          id: servicio.id,
          nombre: servicio.nombre,
          tipo: "cotizacion",
          precioCentavos: null,
        }],
      };
    });
  }, []);

  const quitarDelCarrito = useCallback((servicioId) => {
    setEstado((actual) => ({
      ...actual,
      carrito: actual.carrito.filter((item) => item.id !== servicioId),
    }));
  }, []);

  const vaciarCarrito = useCallback(() => {
    setEstado((actual) => ({ ...actual, carrito: [] }));
  }, []);

  const publicarServicio = useCallback((datos) => {
    const identificador = Date.now().toString(36);
    const baseAlias = datos.nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const nuevoServicio = {
      ...datos,
      id: "publicacion-" + identificador,
      alias: baseAlias + "-" + identificador,
      proveedor: "Mi perfil",
      precio: "A cotizar",
      plazo: "Por definir en la cotización",
      esDemostracion: true,
    };

    setEstado((actual) => ({
      ...actual,
      serviciosPublicados: [nuevoServicio, ...actual.serviciosPublicados],
    }));
    return nuevoServicio;
  }, []);

  const valor = useMemo(() => ({
    usuario: estado.usuario,
    carrito: estado.carrito,
    favoritos: estado.favoritos,
    serviciosPublicados: estado.serviciosPublicados,
    estaAutenticado: Boolean(estado.usuario),
    iniciarSesion,
    activarModoDemostracion,
    cerrarSesion,
    alternarFavorito,
    agregarAlCarrito,
    quitarDelCarrito,
    vaciarCarrito,
    publicarServicio,
  }), [
    estado,
    iniciarSesion,
    activarModoDemostracion,
    cerrarSesion,
    alternarFavorito,
    agregarAlCarrito,
    quitarDelCarrito,
    vaciarCarrito,
    publicarServicio,
  ]);

  return <ContextoApp.Provider value={valor}>{children}</ContextoApp.Provider>;
}

export function useApp() {
  const contexto = useContext(ContextoApp);
  if (!contexto) throw new Error("useApp debe utilizarse dentro de AppProvider.");
  return contexto;
}

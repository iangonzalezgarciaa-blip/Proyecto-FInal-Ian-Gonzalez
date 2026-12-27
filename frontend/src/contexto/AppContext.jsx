import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CLAVE_ALMACENAMIENTO = "thaigax:preferencias-locales:v2";
const API_BASE = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");
const ContextoApp = createContext(null);
let renovacionEnCurso = null;

async function solicitar(ruta, opciones = {}, csrfToken = "") {
  const headers = new Headers(opciones.headers || {});
  if (opciones.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (["POST", "PATCH", "DELETE"].includes((opciones.method || "GET").toUpperCase())) {
    if (csrfToken) headers.set("X-CSRF-Token", csrfToken);
  }
  const respuesta = await fetch(API_BASE + ruta, { ...opciones, headers, credentials: "include" });
  if (respuesta.status === 204) return null;
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    const error = new Error(cuerpo?.error?.message || "No se pudo completar la solicitud.");
    error.status = respuesta.status;
    error.code = cuerpo?.error?.code;
    throw error;
  }
  return cuerpo.data;
}

function renovarSesionCompartida(csrfToken) {
  if (!renovacionEnCurso) {
    renovacionEnCurso = solicitar("/auth/refresh", { method: "POST" }, csrfToken)
      .finally(() => { renovacionEnCurso = null; });
  }
  return renovacionEnCurso;
}

async function renovarSesionConBloqueo(csrfToken) {
  const renovar = () => renovarSesionCompartida(csrfToken);
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request("thaigax-refresh-session", renovar);
  }
  return renovar();
}

async function obtenerCsrfInicial() {
  const inicializar = () => solicitar("/auth/csrf");
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request("thaigax-csrf-initialization", inicializar);
  }
  return inicializar();
}

function leerEstadoLocal() {
  const vacio = { carrito: [], favoritos: [], serviciosPublicados: [] };
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO);
    if (!guardado) return vacio;
    const datos = JSON.parse(guardado);
    return {
      carrito: Array.isArray(datos.carrito) ? datos.carrito : [],
      favoritos: Array.isArray(datos.favoritos) ? datos.favoritos : [],
      serviciosPublicados: Array.isArray(datos.serviciosPublicados) ? datos.serviciosPublicados : [],
    };
  } catch {
    return vacio;
  }
}

export function AppProvider({ children }) {
  const [local, setLocal] = useState(leerEstadoLocal);
  const [usuario, setUsuario] = useState(null);
  const [tokenAcceso, setTokenAcceso] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [serviciosApi, setServiciosApi] = useState(null);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState("");
  const [favoritosApi, setFavoritosApi] = useState([]);
  const [propietarioFavoritos, setPropietarioFavoritos] = useState(null);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);
  const [errorFavoritos, setErrorFavoritos] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(local));
    } catch {
      // Los datos no sensibles permanecen en memoria cuando localStorage no está disponible.
    }
  }, [local]);

  const aplicarSesion = useCallback((datos) => {
    setUsuario(datos?.usuario || null);
    setTokenAcceso(datos?.accessToken || "");
    if (typeof datos?.csrfToken === "string" && datos.csrfToken) {
      setCsrfToken(datos.csrfToken);
    }
  }, []);

  const renovarSesion = useCallback(async (csrfAlternativo = csrfToken) => {
    const data = await renovarSesionConBloqueo(csrfAlternativo);
    aplicarSesion(data);
    return data;
  }, [aplicarSesion, csrfToken]);

  useEffect(() => {
    let activa = true;
    (async () => {
      try {
        const respuestaCsrf = await obtenerCsrfInicial();
        const csrfInicial = respuestaCsrf?.csrfToken;
        if (typeof csrfInicial !== "string" || !csrfInicial) {
          throw new Error("No se pudo inicializar la protección CSRF.");
        }
        if (!activa) return;
        setCsrfToken(csrfInicial);
        try {
          const data = await renovarSesion(csrfInicial);
          if (activa) aplicarSesion(data);
        } catch {
          if (activa) aplicarSesion(null);
        }
      } catch {
        if (activa) aplicarSesion(null);
      } finally {
        if (activa) setCargandoSesion(false);
      }
    })();
    return () => { activa = false; };
  }, [aplicarSesion, renovarSesion]);

  const iniciarSesion = useCallback(async ({ correo, contrasena }) => {
    const data = await solicitar("/auth/login", {
      method: "POST",
      body: JSON.stringify({ correo, contrasena }),
    }, csrfToken);
    aplicarSesion(data);
    return data.usuario;
  }, [aplicarSesion, csrfToken]);

  const registrarCuenta = useCallback(async ({ nombre, correo, contrasena }) => {
    const data = await solicitar("/auth/register", {
      method: "POST",
      body: JSON.stringify({ nombre, correo, contrasena }),
    }, csrfToken);
    aplicarSesion(data);
    return data.usuario;
  }, [aplicarSesion, csrfToken]);

  const iniciarSesionGoogle = useCallback(async (idToken) => {
    const data = await solicitar("/auth/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    }, csrfToken);
    aplicarSesion(data);
    return data.usuario;
  }, [aplicarSesion, csrfToken]);

  const cerrarSesion = useCallback(async () => {
    await solicitar("/auth/logout", { method: "POST" }, csrfToken);
    aplicarSesion(null);
  }, [aplicarSesion, csrfToken]);

  const recargarCatalogo = useCallback(async () => {
    setCargandoCatalogo(true);
    setErrorCatalogo("");
    try {
      const respuesta = await solicitar("/services");
      const servicios = Array.isArray(respuesta) ? respuesta : [];
      const normalizados = servicios.map((item) => {
        const centavos = item.precioDesdeCentavos == null ? null : Number(item.precioDesdeCentavos);
        const moneda = item.moneda || "USD";
        let precio = "A cotizar";
        if (["fixed", "from"].includes(item.modalidadPrecio) && Number.isSafeInteger(centavos)) {
          const formatted = new Intl.NumberFormat("es-CL", { style: "currency", currency: moneda }).format(centavos / 100);
          precio = item.modalidadPrecio === "from" ? "Desde " + formatted : formatted;
        }
        return {
          id: item.id,
          alias: item.slug,
          nombre: item.titulo,
          resumen: item.resumen,
          categoria: item.categoria,
          nombreCategoria: item.nombreCategoria,
          descripcion: item.descripcion,
          alcance: item.resumen,
          entregables: [],
          proveedor: item.proveedor || "Profesional por confirmar",
          precio,
          moneda,
          plazo: "Por definir en la propuesta",
          esDemostracion: false,
        };
      });
      setServiciosApi(normalizados);
      return normalizados;
    } catch (error) {
      setServiciosApi(null);
      setErrorCatalogo(error.message || "No fue posible conectar con el catálogo.");
      return null;
    } finally {
      setCargandoCatalogo(false);
    }
  }, []);

  const solicitarPerfilProfesional = useCallback(async (datos) => {
    const data = await solicitar("/auth/provider-profile", {
      method: "POST",
      headers: { Authorization: "Bearer " + tokenAcceso },
      body: JSON.stringify(datos),
    }, csrfToken);
    setUsuario((actual) => actual
      ? { ...actual, perfiles: [...new Set([...(actual.perfiles || []), "proveedor"])] }
      : actual);
    return data;
  }, [tokenAcceso, csrfToken]);

  const obtenerPerfilProfesional = useCallback(async () => {
    return solicitar("/auth/provider-profile", {
      headers: { Authorization: "Bearer " + tokenAcceso },
    });
  }, [tokenAcceso]);

  const crearServicio = useCallback(async (datos) => {
    const data = await solicitar("/services", {
      method: "POST",
      headers: { Authorization: "Bearer " + tokenAcceso },
      body: JSON.stringify(datos),
    }, csrfToken);
    await recargarCatalogo();
    return data;
  }, [tokenAcceso, csrfToken, recargarCatalogo]);

  const crearCotizacion = useCallback(async (mensaje = "") => {
    if (!tokenAcceso) throw new Error("Debes iniciar sesión para enviar una solicitud.");
    if (!local.carrito.length && mensaje.trim().length < 20) {
      throw new Error("Describe tu necesidad en al menos 20 caracteres.");
    }
    const items = local.carrito.map((item) => ({
      serviceId: String(item.id),
      title: String(item.nombre),
    }));
    return solicitar("/quotes", {
      method: "POST",
      headers: { Authorization: "Bearer " + tokenAcceso },
      body: JSON.stringify({ items, message: mensaje }),
    }, csrfToken);
  }, [local.carrito, tokenAcceso, csrfToken]);

  const listarCotizaciones = useCallback(async () => {
    if (!tokenAcceso) throw new Error("Debes iniciar sesión para consultar tus solicitudes.");
    const data = await solicitar("/quotes", {
      headers: { Authorization: "Bearer " + tokenAcceso },
    });
    return Array.isArray(data) ? data : [];
  }, [tokenAcceso]);

  const listarProfesionalesPendientes = useCallback(async () => {
    const data = await solicitar("/admin/providers/pending", {
      headers: { Authorization: "Bearer " + tokenAcceso },
    });
    return Array.isArray(data) ? data : [];
  }, [tokenAcceso]);

  const revisarProfesional = useCallback(async (id, estado, comentario = "") => {
    return solicitar("/admin/providers/" + encodeURIComponent(id) + "/review", {
      method: "PATCH",
      headers: { Authorization: "Bearer " + tokenAcceso },
      body: JSON.stringify({ estado, comentario: comentario.trim() || undefined }),
    }, csrfToken);
  }, [tokenAcceso, csrfToken]);

  const alternarFavorito = useCallback(async (servicioId) => {
    if (tokenAcceso) {
      if (propietarioFavoritos !== usuario?.id) {
        setErrorFavoritos("Tus favoritos todavía se están cargando. Inténtalo nuevamente.");
        return;
      }
      const guardado = favoritosApi.includes(servicioId);
      setErrorFavoritos("");
      try {
        if (guardado) {
          await solicitar("/favorites/" + encodeURIComponent(servicioId), {
            method: "DELETE",
            headers: { Authorization: "Bearer " + tokenAcceso },
          }, csrfToken);
        } else {
          await solicitar("/favorites", {
            method: "POST",
            headers: { Authorization: "Bearer " + tokenAcceso },
            body: JSON.stringify({ serviceId: servicioId }),
          }, csrfToken);
        }
        setFavoritosApi((actuales) => guardado
          ? actuales.filter((id) => id !== servicioId)
          : [...new Set([...actuales, servicioId])]);
      } catch (error) {
        setErrorFavoritos(error.message || "No se pudo actualizar tu lista de favoritos.");
      }
      return;
    }

    setLocal((actual) => ({
      ...actual,
      favoritos: actual.favoritos.includes(servicioId)
        ? actual.favoritos.filter((id) => id !== servicioId)
        : [...actual.favoritos, servicioId],
    }));
  }, [tokenAcceso, usuario?.id, propietarioFavoritos, favoritosApi, csrfToken]);

  const agregarAlCarrito = useCallback((servicio) => {
    setLocal((actual) => {
      if (actual.carrito.some((item) => item.id === servicio.id)) return actual;
      return {
        ...actual,
        carrito: [...actual.carrito, {
          id: servicio.id, nombre: servicio.nombre, tipo: "cotizacion", precioCentavos: null,
        }],
      };
    });
  }, []);

  const quitarDelCarrito = useCallback((servicioId) => {
    setLocal((actual) => ({ ...actual, carrito: actual.carrito.filter((item) => item.id !== servicioId) }));
  }, []);

  const vaciarCarrito = useCallback(() => {
    setLocal((actual) => ({ ...actual, carrito: [] }));
  }, []);

  const publicarServicio = useCallback((datos) => {
    const identificador = Date.now().toString(36);
    const baseAlias = datos.nombre.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const nuevoServicio = {
      ...datos, id: "publicacion-" + identificador, alias: baseAlias + "-" + identificador,
      proveedor: "Mi perfil", precio: "A cotizar", plazo: "Por definir en la cotización", esDemostracion: true,
    };
    setLocal((actual) => ({ ...actual, serviciosPublicados: [nuevoServicio, ...actual.serviciosPublicados] }));
    return nuevoServicio;
  }, []);

  const favoritosVisibles = tokenAcceso
    ? (propietarioFavoritos === usuario?.id ? favoritosApi : [])
    : local.favoritos;

  useEffect(() => {
    let activa = true;
    if (!tokenAcceso || !usuario?.id) {
      setFavoritosApi([]);
      setPropietarioFavoritos(null);
      setCargandoFavoritos(false);
      setErrorFavoritos("");
      return () => { activa = false; };
    }

    setPropietarioFavoritos(null);
    setCargandoFavoritos(true);
    setErrorFavoritos("");
    solicitar("/favorites", {
      headers: { Authorization: "Bearer " + tokenAcceso },
    }).then((data) => {
      if (activa) {
        setFavoritosApi(Array.isArray(data) ? data.map((item) => item.id) : []);
        setPropietarioFavoritos(usuario.id);
      }
    }).catch((error) => {
      if (activa) {
        setFavoritosApi([]);
        setPropietarioFavoritos(usuario.id);
        setErrorFavoritos(error.message || "No se pudieron cargar los favoritos.");
      }
    }).finally(() => {
      if (activa) setCargandoFavoritos(false);
    });

    return () => { activa = false; };
  }, [tokenAcceso, usuario?.id]);

  const valor = useMemo(() => ({
    usuario, tokenAcceso, csrfToken, cargandoSesion, carrito: local.carrito, favoritos: favoritosVisibles,
    cargandoFavoritos, errorFavoritos,
    serviciosPublicados: local.serviciosPublicados, serviciosApi, cargandoCatalogo, errorCatalogo,
    catalogoConectado: serviciosApi !== null, recargarCatalogo,
    estaAutenticado: Boolean(usuario && tokenAcceso),
    iniciarSesion, registrarCuenta, iniciarSesionGoogle, renovarSesion, cerrarSesion,
    solicitarPerfilProfesional, obtenerPerfilProfesional, crearServicio,
    listarProfesionalesPendientes, revisarProfesional, crearCotizacion, listarCotizaciones,
    alternarFavorito, agregarAlCarrito, quitarDelCarrito, vaciarCarrito, publicarServicio,
  }), [usuario, tokenAcceso, csrfToken, cargandoSesion, local, serviciosApi, cargandoCatalogo, errorCatalogo,
    favoritosVisibles, cargandoFavoritos, errorFavoritos,
    recargarCatalogo, iniciarSesion, registrarCuenta, iniciarSesionGoogle, renovarSesion, cerrarSesion,
    solicitarPerfilProfesional, obtenerPerfilProfesional, crearServicio, listarProfesionalesPendientes,
    revisarProfesional, crearCotizacion, listarCotizaciones, alternarFavorito, agregarAlCarrito, quitarDelCarrito, vaciarCarrito, publicarServicio]);

  useEffect(() => {
    recargarCatalogo();
  }, [recargarCatalogo]);

  return <ContextoApp.Provider value={valor}>{children}</ContextoApp.Provider>;
}

export function useApp() {
  const contexto = useContext(ContextoApp);
  if (!contexto) throw new Error("useApp debe utilizarse dentro de AppProvider.");
  return contexto;
}
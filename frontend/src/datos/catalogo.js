import { imagenes } from "./imagenes";

export const categorias = [
  { id: "desarrollo", nombre: "Desarrollo web", descripcion: "Sitios, ajustes y soluciones digitales.", simbolo: "</>", imagen: imagenes.desarrollo },
  { id: "diseno", nombre: "Diseño gráfico", descripcion: "Identidad visual y piezas para comunicar.", simbolo: "✳", imagen: imagenes.diseno },
  { id: "redaccion", nombre: "Redacción y contenido", descripcion: "Textos claros para proyectos y negocios.", simbolo: "Aa", imagen: imagenes.redaccion },
  { id: "documentos", nombre: "Documentos y planillas", descripcion: "Informes, Office y organización de datos.", simbolo: "▤", imagen: imagenes.documentos },
  { id: "video", nombre: "Edición audiovisual", descripcion: "Edición y preparación de videos.", simbolo: "▶", imagen: imagenes.video },
  { id: "automatizacion", nombre: "Automatización", descripcion: "Chatbots y flujos de trabajo básicos.", simbolo: "⌘", imagen: imagenes.automatizacion },
];

export const serviciosIniciales = [
  {
    id: "servicio-web", alias: "desarrollo-y-mejoras-web", nombre: "Desarrollo y mejoras web",
    categoria: "desarrollo", descripcion: "Creación de páginas, ajustes de interfaz y corrección de componentes web.",
    alcance: "El alcance se define según las necesidades del proyecto y la revisión inicial.",
    entregables: ["Propuesta de trabajo", "Implementación acordada", "Resumen de cambios"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según alcance", esDemostracion: true,
  },
  {
    id: "servicio-redaccion", alias: "redaccion-y-contenido", nombre: "Redacción y contenido",
    categoria: "redaccion", descripcion: "Textos para sitios web, artículos, correos y comunicaciones comerciales.",
    alcance: "La extensión, tono, fuentes y formato se acuerdan antes de comenzar.",
    entregables: ["Documento editable", "Revisión según acuerdo"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según extensión", esDemostracion: true,
  },
  {
    id: "servicio-diseno", alias: "diseno-grafico", nombre: "Diseño gráfico",
    categoria: "diseno", descripcion: "Piezas visuales, recursos gráficos y propuestas de identidad para proyectos.",
    alcance: "Los formatos, dimensiones y número de propuestas se establecen en la cotización.",
    entregables: ["Archivos acordados", "Versiones para los usos definidos"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según alcance", esDemostracion: true,
  },
  {
    id: "servicio-documentos", alias: "documentos-y-planillas", nombre: "Documentos y planillas",
    categoria: "documentos", descripcion: "Elaboración y orden de documentos, planillas e informes de trabajo.",
    alcance: "Se revisan los antecedentes, el formato requerido y el resultado esperado.",
    entregables: ["Archivo editable", "Documento final acordado"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según complejidad", esDemostracion: true,
  },
  {
    id: "servicio-video", alias: "edicion-audiovisual", nombre: "Edición audiovisual",
    categoria: "video", descripcion: "Edición de material audiovisual para distintos canales y formatos.",
    alcance: "La duración, material de origen, formato y ajustes se definen previamente.",
    entregables: ["Video exportado", "Formato acordado"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según duración", esDemostracion: true,
  },
  {
    id: "servicio-automatizacion", alias: "automatizacion-y-chatbots", nombre: "Automatización y chatbots",
    categoria: "automatizacion", descripcion: "Automatizaciones sencillas y asistentes conversacionales para web.",
    alcance: "La integración y las plataformas admitidas se revisan antes de cotizar.",
    entregables: ["Flujo acordado", "Instrucciones de uso"],
    proveedor: "THAIGAX", precio: "A cotizar", plazo: "Según integración", esDemostracion: true,
  },
];

export function obtenerServicios(serviciosPublicados = [], serviciosApi = null) {
  const base = serviciosApi === null ? serviciosIniciales : serviciosApi;
  return [...serviciosPublicados, ...base];
}

export function obtenerNombreCategoria(id) {
  return categorias.find((categoria) => categoria.id === id)?.nombre ?? "Otros servicios";
}
// Fotografía editorial para THAIGAX. URLs servidas desde el CDN de Unsplash con tamaños ajustados a cada uso.
const foto = (id, ancho = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${ancho}&q=82`;

export const imagenes = {
  portada: foto("photo-1758873268745-dd2cf0d677b5", 1800),
  comunidad: foto("photo-1603201667230-bd139210db18", 1400),
  soporte: foto("photo-1532617392008-5399d3d8a599", 1200),
  tienda: foto("photo-1631090157169-cb8d8fe483f5", 1600),
  desarrollo: foto("photo-1763568258235-f40425a94af9"),
  diseno: foto("photo-1572044162444-ad60f128bdea"),
  redaccion: foto("photo-1762341117222-f5b87bb70541"),
  documentos: foto("photo-1772588627327-1eeddcf73c11"),
  video: foto("photo-1744686912094-5a25e7c329b6"),
  automatizacion: foto("photo-1763718528755-4bca23f82ac3"),
};

import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n.use(initReactI18next).init({
  resources: {
    es: { translation: {
      "nav.inicio": "Inicio",
      "nav.servicios": "Servicios",
      "nav.partidas": "Partidas",
      "nav.comunidad": "Comunidad",
      "nav.ayuda": "Ayuda",
      "nav.publicar": "Publicar un servicio",
      "nav.perfil": "Mi perfil",
      "nav.ingresar": "Ingresar",
      "nav.carrito": "Carrito",
      "accion.explorar": "Explorar servicios",
    } },
    pt: { translation: {
      "nav.inicio": "Início",
      "nav.servicios": "Serviços",
      "nav.partidas": "Partidas",
      "nav.comunidad": "Comunidade",
      "nav.ayuda": "Ajuda",
      "nav.publicar": "Publicar um serviço",
      "nav.perfil": "Meu perfil",
      "nav.ingresar": "Entrar",
      "nav.carrito": "Carrinho",
      "accion.explorar": "Explorar serviços",
    } },
  },
  lng: "es",
  fallbackLng: "es",
  interpolation: { escapeValue: false },
});

export default i18n;
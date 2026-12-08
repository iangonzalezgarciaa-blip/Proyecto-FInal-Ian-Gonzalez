import { useEffect } from "react";

export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo
      ? titulo + " | THAIGAX"
      : "THAIGAX | Servicios, soluciones y comunidad";
  }, [titulo]);
}
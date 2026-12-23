export type CategoriaId = "cajeros" | "parking" | "fuentes" | "aseos";

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface OverpassResponse {
  elements?: OverpassElement[];
}

/** Modelo propio: un punto de servicio normalizado para la UI. */
export interface Lugar {
  id: string;
  nombre: string;
  categoria: CategoriaId;
  lat: number;
  lon: number;
  distanciaKm: number | null;
  /** Línea secundaria (operador, aforo…). */
  detalle: string | null;
  /** Etiquetas cortas (De pago, Cubierto, 24h, Accesible…). */
  chips: string[];
}

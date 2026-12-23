import type { CategoriaId } from "./types";

type Tags = Record<string, string>;

export interface Categoria {
  id: CategoriaId;
  label: string; // "Cajeros"
  singular: string; // "Cajero"
  plural: string; // "cajeros"
  emoji: string;
  color: string; // color del marcador
  /** Selectores Overpass; se combinan en unión. Ej: ['["amenity"="atm"]']. */
  filtros: string[];
  /** Post-filtro: descarta elementos que no cumplen (p.ej. parking privado). */
  aceptar?: (tags: Tags) => boolean;
  /** Línea secundaria descriptiva. */
  detalle?: (tags: Tags) => string | null;
  /** Etiquetas cortas. */
  chips?: (tags: Tags) => string[];
}

// Helpers de chips reutilizables.
const comunes = (t: Tags): string[] => {
  const c: string[] = [];
  if (t.opening_hours === "24/7") c.push("24h");
  if (t.wheelchair === "yes") c.push("Accesible");
  return c;
};
const pago = (t: Tags): string[] => {
  if (t.fee === "yes" || t.charge) return ["De pago"];
  if (t.fee === "no") return ["Gratis"];
  return [];
};

export const CATEGORIAS: Record<CategoriaId, Categoria> = {
  cajeros: {
    id: "cajeros",
    label: "Cajeros",
    singular: "Cajero",
    plural: "cajeros",
    emoji: "🏧",
    color: "#4f46e5",
    // Cajeros sueltos (amenity=atm) y cajeros en bancos/comercios (atm=yes).
    filtros: ['["amenity"="atm"]', '["atm"="yes"]'],
    detalle: (t) => t.operator || t.brand || t.network || t.name || null,
    chips: (t) => comunes(t),
  },
  parking: {
    id: "parking",
    label: "Parking",
    singular: "Parking",
    plural: "parkings",
    emoji: "🅿️",
    color: "#2563eb",
    filtros: ['["amenity"="parking"]'],
    aceptar: (t) => t.access !== "private" && t.access !== "no",
    detalle: (t) => (t.capacity ? `${t.capacity} plazas` : null),
    chips: (t) => {
      const c = [...pago(t), ...comunes(t)];
      if (t.parking === "underground" || t.parking === "multi-storey")
        c.push("Cubierto");
      if (t.access === "customers") c.push("Clientes");
      return c;
    },
  },
  fuentes: {
    id: "fuentes",
    label: "Fuentes",
    singular: "Fuente de agua",
    plural: "fuentes",
    emoji: "⛲",
    color: "#0891b2",
    filtros: ['["amenity"="drinking_water"]'],
    aceptar: (t) => t.drinking_water !== "no",
    detalle: () => null,
    chips: (t) => [...pago(t), ...comunes(t)],
  },
  aseos: {
    id: "aseos",
    label: "Aseos",
    singular: "Aseo público",
    plural: "aseos",
    emoji: "🚻",
    color: "#7c3aed",
    filtros: ['["amenity"="toilets"]'],
    detalle: () => null,
    chips: (t) => {
      const c = [...pago(t), ...comunes(t)];
      if (t.changing_table === "yes") c.push("Cambiador");
      if (t.access === "customers") c.push("Clientes");
      return c;
    },
  },
};

export const CATEGORIAS_LISTA: Categoria[] = [
  CATEGORIAS.cajeros,
  CATEGORIAS.parking,
  CATEGORIAS.fuentes,
  CATEGORIAS.aseos,
];

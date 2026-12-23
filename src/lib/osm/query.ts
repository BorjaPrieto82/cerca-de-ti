import type { Categoria } from "./categorias";

export interface Centro {
  lat: number;
  lon: number;
  radioKm: number;
}

/** Construye la consulta Overpass QL para una categoría alrededor de un punto. */
export function construirQuery(cat: Categoria, c: Centro): string {
  const r = Math.round(c.radioKm * 1000);
  const partes = cat.filtros
    .map((f) => `nwr${f}(around:${r},${c.lat},${c.lon});`)
    .join("");
  return `[out:json][timeout:25];(${partes});out center tags;`;
}

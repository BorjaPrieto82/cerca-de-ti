import type { Categoria } from "./categorias";
import { construirQuery } from "./query";
import type { OverpassElement, OverpassResponse } from "./types";

// Instancias públicas de Overpass con CORS (envían Access-Control-Allow-Origin).
// Se prueban en orden; si una falla o va saturada, se intenta la siguiente.
export const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

export interface BuscarOpts {
  lat: number;
  lon: number;
  radioKm: number;
  categoria: Categoria;
  fetchImpl?: typeof fetch;
  endpoints?: string[];
  /** Tiempo máximo por espejo antes de abortar y pasar al siguiente. */
  timeoutMs?: number;
}

/** Consulta Overpass para una categoría; prueba varios espejos ante fallo. */
export async function buscarElementos(
  opts: BuscarOpts,
): Promise<OverpassElement[]> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const endpoints = opts.endpoints ?? ENDPOINTS;
  const timeoutMs = opts.timeoutMs ?? 15000;
  const query = construirQuery(opts.categoria, {
    lat: opts.lat,
    lon: opts.lon,
    radioKm: opts.radioKm,
  });

  let ultimoError: unknown;
  for (const url of endpoints) {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: control.signal,
      });
      if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
      const json = (await res.json()) as OverpassResponse;
      return json.elements ?? [];
    } catch (e) {
      ultimoError = e;
    } finally {
      clearTimeout(temporizador);
    }
  }
  throw ultimoError ?? new Error("Overpass no disponible");
}

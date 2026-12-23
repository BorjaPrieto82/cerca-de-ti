import type { Categoria } from "./categorias";
import { distanciaKm, type LatLon } from "./geo";
import type { Lugar, OverpassElement } from "./types";

function coords(el: OverpassElement): LatLon | null {
  if (Number.isFinite(el.lat) && Number.isFinite(el.lon)) {
    return { lat: el.lat as number, lon: el.lon as number };
  }
  if (
    el.center &&
    Number.isFinite(el.center.lat) &&
    Number.isFinite(el.center.lon)
  ) {
    return { lat: el.center.lat, lon: el.center.lon };
  }
  return null;
}

/** Convierte un elemento Overpass en Lugar, o null si no es utilizable. */
export function normalizar(
  el: OverpassElement,
  cat: Categoria,
  centro?: LatLon | null,
): Lugar | null {
  const c = coords(el);
  if (!c) return null;
  const tags = el.tags ?? {};
  if (cat.aceptar && !cat.aceptar(tags)) return null;

  const nombre = tags.name?.trim() || cat.singular;
  const dist = centro
    ? Math.round(distanciaKm(centro, c) * 10) / 10
    : null;

  return {
    id: `${el.type}/${el.id}`,
    nombre,
    categoria: cat.id,
    lat: c.lat,
    lon: c.lon,
    distanciaKm: dist,
    detalle: cat.detalle?.(tags) ?? null,
    chips: cat.chips?.(tags) ?? [],
  };
}

/** Normaliza y ordena por cercanía (los sin distancia, al final). */
export function normalizarLista(
  els: OverpassElement[],
  cat: Categoria,
  centro?: LatLon | null,
): Lugar[] {
  const vistos = new Set<string>();
  return els
    .map((e) => normalizar(e, cat, centro))
    .filter((x): x is Lugar => x !== null)
    .filter((l) => {
      if (vistos.has(l.id)) return false;
      vistos.add(l.id);
      return true;
    })
    .sort(
      (a, b) =>
        (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity),
    );
}

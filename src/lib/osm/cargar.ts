import { CATEGORIAS } from "./categorias";
import { buscarElementos } from "./cliente";
import type { LatLon } from "./geo";
import { normalizarLista } from "./normalize";
import type { CategoriaId, Lugar } from "./types";

export interface CargarOpts {
  centro: LatLon;
  radioKm: number;
  categoria: CategoriaId;
  fetchImpl?: typeof fetch;
}

/** Carga los lugares de una categoría cerca del centro, ordenados por cercanía. */
export async function cargarLugares(opts: CargarOpts): Promise<Lugar[]> {
  const cat = CATEGORIAS[opts.categoria];
  const els = await buscarElementos({
    lat: opts.centro.lat,
    lon: opts.centro.lon,
    radioKm: opts.radioKm,
    categoria: cat,
    fetchImpl: opts.fetchImpl,
  });
  return normalizarLista(els, cat, opts.centro);
}

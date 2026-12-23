"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ListaCerca } from "@/components/ListaCerca";
import type { Punto } from "@/components/MapaCerca";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cargarLugares } from "@/lib/osm/cargar";
import { CATEGORIAS, CATEGORIAS_LISTA } from "@/lib/osm/categorias";
import type { CategoriaId, Lugar } from "@/lib/osm/types";

const MapaCerca = dynamic(
  () => import("@/components/MapaCerca").then((m) => m.MapaCerca),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-slate-400">
        Cargando mapa…
      </div>
    ),
  },
);

type Estado = "cargando" | "error" | "ok";

const DEFECTO: Punto = { lat: 43.3619, lon: -5.8494 }; // Oviedo
const RADIOS_KM = [1, 2, 5, 10, 15];

export default function Home() {
  const [centro, setCentro] = useState<Punto>(DEFECTO);
  const [radioKm, setRadioKm] = useState(2);
  const [categoria, setCategoria] = useState<CategoriaId>("cajeros");
  const [items, setItems] = useState<Lugar[]>([]);
  const [estado, setEstado] = useState<Estado>("cargando");

  const cat = CATEGORIAS[categoria];

  // Al cargar, intenta centrar en tu ubicación.
  useEffect(() => {
    localizar();
  }, []);

  function localizar() {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setCentro({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => {},
      { timeout: 8000 },
    );
  }

  useEffect(() => {
    let cancelado = false;
    setEstado("cargando");
    cargarLugares({ centro, radioKm, categoria })
      .then((d) => {
        if (!cancelado) {
          setItems(d);
          setEstado("ok");
        }
      })
      .catch(() => !cancelado && setEstado("error"));
    return () => {
      cancelado = true;
    };
  }, [centro, radioKm, categoria]);

  const selectCls =
    "rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 dark:border-white/15 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div className="min-h-full pb-24">
      <header className="bg-gradient-to-br from-indigo-600 via-violet-500 to-sky-500 text-white shadow-lg">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pb-10 pt-7">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 text-2xl backdrop-blur">
            📍
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">Cerca de ti</h1>
            <p className="text-sm text-indigo-50/90">
              Servicios cercanos en el mapa, ordenados por cercanía.
            </p>
          </div>
          <div className="ml-auto self-start">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <section className="-mt-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={localizar}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
            >
              📍 Mi ubicación
            </button>
            <label className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              Qué
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaId)}
                className={selectCls}
              >
                {CATEGORIAS_LISTA.map((c) => (
                  <option key={c.id} value={c.id} className="text-black">
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              Radio
              <select
                value={radioKm}
                onChange={(e) => setRadioKm(Number(e.target.value))}
                className={selectCls}
              >
                {RADIOS_KM.map((r) => (
                  <option key={r} value={r} className="text-black">
                    {r} km
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            Toca el mapa para elegir el punto. Se muestran los {cat.plural} a{" "}
            <strong className="text-indigo-600 dark:text-indigo-400">
              {radioKm} km
            </strong>{" "}
            alrededor, ordenados por cercanía.
          </p>
        </section>

        <div className="relative mt-4 h-72 overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <MapaCerca
            items={items}
            centro={centro}
            radioKm={radioKm}
            color={cat.color}
            onPick={setCentro}
          />
        </div>

        {estado === "cargando" && (
          <p className="py-10 text-center text-sm text-slate-400">
            Buscando {cat.plural}…
          </p>
        )}
        {estado === "error" && (
          <p className="py-10 text-center text-sm text-red-600">
            No se pudieron cargar los datos. El servicio de OpenStreetMap puede
            estar saturado; inténtalo de nuevo en un momento.
          </p>
        )}
        {estado === "ok" && items.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-400">
            No hay {cat.plural} a {radioKm} km de aquí. Prueba a ampliar el radio
            o mover el punto.
          </p>
        )}
        {estado === "ok" && items.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs text-slate-400">
              {items.length}{" "}
              {items.length === 1 ? cat.singular.toLowerCase() : cat.plural}
            </p>
            <ListaCerca items={items} emoji={cat.emoji} />
          </div>
        )}

        <footer className="mt-8 text-center text-xs text-slate-400">
          Datos: OpenStreetMap (ODbL). La cobertura y los detalles dependen de lo
          que la comunidad haya mapeado; pueden faltar o estar desactualizados.
        </footer>
      </main>
    </div>
  );
}

"use client";

import type { Lugar } from "@/lib/osm/types";

export function ListaCerca({
  items,
  emoji,
}: {
  items: Lugar[];
  emoji: string;
}) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-400">
        No hay resultados para mostrar.
      </p>
    );
  }

  return (
    <ol className="space-y-2.5">
      {items.map((e, i) => {
        const primera = i === 0;
        const subtitulo = [
          e.distanciaKm != null ? `📍 ${e.distanciaKm} km` : null,
          e.detalle,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <li
            key={e.id}
            className={`flex items-start gap-3 rounded-2xl p-3.5 shadow-sm transition ${
              primera
                ? "bg-indigo-50/70 ring-2 ring-indigo-500/60 dark:bg-indigo-500/10"
                : "bg-white ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10"
            }`}
          >
            <span
              className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                primera
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {i + 1}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-base" aria-hidden>
                  {emoji}
                </span>
                <span className="truncate font-semibold">{e.nombre}</span>
              </div>
              {subtitulo && (
                <div className="truncate text-xs text-slate-400">
                  {subtitulo}
                </div>
              )}
              {e.chips.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {e.chips.map((c, j) => (
                    <span
                      key={j}
                      className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

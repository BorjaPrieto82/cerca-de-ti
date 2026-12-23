import { describe, expect, it } from "vitest";
import { CATEGORIAS } from "./categorias";
import { normalizarLista } from "./normalize";
import type { OverpassElement } from "./types";

const centro = { lat: 43.3619, lon: -5.8494 }; // Oviedo

describe("normalizarLista — cajeros", () => {
  it("ordena por cercanía, resuelve nombre y operador", () => {
    const els: OverpassElement[] = [
      { type: "node", id: 2, lat: 43.5, lon: -5.66, tags: { amenity: "atm" } },
      {
        type: "node",
        id: 1,
        lat: 43.37,
        lon: -5.85,
        tags: { amenity: "atm", name: "BBVA", operator: "BBVA" },
      },
    ];
    const r = normalizarLista(els, CATEGORIAS.cajeros, centro);
    expect(r).toHaveLength(2);
    expect(r[0].id).toBe("node/1"); // el más cercano primero
    expect(r[0].nombre).toBe("BBVA");
    expect(r[0].detalle).toBe("BBVA");
    expect(r[1].nombre).toBe("Cajero"); // fallback al singular
    expect(r[0].distanciaKm).toBeGreaterThan(0);
    expect(r[0].distanciaKm!).toBeLessThan(r[1].distanciaKm!);
  });

  it("deduplica por id (un cajero que casa dos filtros)", () => {
    const uno = {
      type: "node" as const,
      id: 1,
      lat: 43.37,
      lon: -5.85,
      tags: { amenity: "atm", atm: "yes", name: "X" },
    };
    expect(normalizarLista([uno, { ...uno }], CATEGORIAS.cajeros, centro)).toHaveLength(1);
  });

  it("descarta elementos sin coordenadas", () => {
    const els: OverpassElement[] = [
      { type: "way", id: 9, tags: { amenity: "atm" } },
    ];
    expect(normalizarLista(els, CATEGORIAS.cajeros, centro)).toHaveLength(0);
  });
});

describe("normalizarLista — parking", () => {
  it("descarta privados y describe aforo y tipo", () => {
    const els: OverpassElement[] = [
      {
        type: "way",
        id: 10,
        center: { lat: 43.362, lon: -5.85 },
        tags: { amenity: "parking", access: "private" },
      },
      {
        type: "way",
        id: 11,
        center: { lat: 43.363, lon: -5.851 },
        tags: {
          amenity: "parking",
          fee: "yes",
          capacity: "120",
          parking: "underground",
        },
      },
    ];
    const r = normalizarLista(els, CATEGORIAS.parking, centro);
    expect(r).toHaveLength(1);
    expect(r[0].id).toBe("way/11");
    expect(r[0].detalle).toBe("120 plazas");
    expect(r[0].chips).toContain("De pago");
    expect(r[0].chips).toContain("Cubierto");
  });
});

describe("normalizarLista — aseos", () => {
  it("genera chips de pago, accesibilidad y cambiador", () => {
    const els: OverpassElement[] = [
      {
        type: "node",
        id: 20,
        lat: 43.362,
        lon: -5.849,
        tags: {
          amenity: "toilets",
          fee: "no",
          wheelchair: "yes",
          changing_table: "yes",
        },
      },
    ];
    const r = normalizarLista(els, CATEGORIAS.aseos, centro);
    expect(r[0].chips).toEqual(
      expect.arrayContaining(["Gratis", "Accesible", "Cambiador"]),
    );
  });
});

import { describe, expect, it, vi } from "vitest";
import { cargarLugares } from "./cargar";

describe("cargarLugares", () => {
  it("consulta la categoría y ordena por cercanía", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        elements: [
          { type: "node", id: 1, lat: 43.5, lon: -5.66, tags: { amenity: "atm" } },
          {
            type: "node",
            id: 2,
            lat: 43.362,
            lon: -5.849,
            tags: { amenity: "atm", name: "Cerca" },
          },
        ],
      }),
    });
    const r = await cargarLugares({
      centro: { lat: 43.3619, lon: -5.8494 },
      radioKm: 10,
      categoria: "cajeros",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(r).toHaveLength(2);
    expect(r[0].nombre).toBe("Cerca");
    expect(r[0].distanciaKm!).toBeLessThan(r[1].distanciaKm!);
  });
});

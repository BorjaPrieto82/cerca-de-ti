import { describe, expect, it, vi } from "vitest";
import { CATEGORIAS } from "./categorias";
import { buscarElementos } from "./cliente";

const ok = (elements: unknown[]) => ({
  ok: true,
  json: async () => ({ elements }),
});

describe("buscarElementos", () => {
  it("hace POST con la query y devuelve los elements", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      ok([{ type: "node", id: 1, lat: 1, lon: 2, tags: { amenity: "atm" } }]),
    );
    const els = await buscarElementos({
      lat: 43.36,
      lon: -5.84,
      radioKm: 5,
      categoria: CATEGORIAS.cajeros,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(els).toHaveLength(1);
    const [, init] = fetchImpl.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(String(init.body)).toContain("data=");
    expect(decodeURIComponent(String(init.body))).toContain(
      '["amenity"="atm"]',
    );
    // Debe pasar una señal de aborto para poder cortar espejos lentos.
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("prueba el siguiente endpoint si el primero falla", async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new Error("net"))
      .mockResolvedValueOnce(ok([]));
    const els = await buscarElementos({
      lat: 1,
      lon: 2,
      radioKm: 5,
      categoria: CATEGORIAS.cajeros,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      endpoints: ["a", "b"],
    });
    expect(els).toEqual([]);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("reintenta toda la ronda tras una pausa si todos los espejos fallan", async () => {
    // 1ª ronda: ambos espejos fallan (saturados); 2ª ronda: el primero responde.
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new Error("saturado"))
      .mockRejectedValueOnce(new Error("saturado"))
      .mockResolvedValueOnce(
        ok([{ type: "node", id: 1, lat: 1, lon: 2, tags: { amenity: "atm" } }]),
      );
    const els = await buscarElementos({
      lat: 1,
      lon: 2,
      radioKm: 5,
      categoria: CATEGORIAS.cajeros,
      fetchImpl: fetchImpl as unknown as typeof fetch,
      endpoints: ["a", "b"],
      esperaMs: 0,
    });
    expect(els).toHaveLength(1);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it("lanza si todos los endpoints fallan en todas las rondas", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("net"));
    await expect(
      buscarElementos({
        lat: 1,
        lon: 2,
        radioKm: 5,
        categoria: CATEGORIAS.cajeros,
        fetchImpl: fetchImpl as unknown as typeof fetch,
        endpoints: ["a", "b"],
        intentos: 2,
        esperaMs: 0,
      }),
    ).rejects.toThrow();
    // 2 espejos × 2 rondas.
    expect(fetchImpl).toHaveBeenCalledTimes(4);
  });
});

import { describe, expect, it } from "vitest";
import { CATEGORIAS } from "./categorias";
import { construirQuery } from "./query";

describe("construirQuery", () => {
  it("incluye el filtro de la categoría y el radio en metros", () => {
    const q = construirQuery(CATEGORIAS.cajeros, {
      lat: 43.36,
      lon: -5.84,
      radioKm: 5,
    });
    expect(q).toContain("[out:json]");
    expect(q).toContain('nwr["amenity"="atm"](around:5000,43.36,-5.84);');
    // También los cajeros marcados con atm=yes (bancos, comercios).
    expect(q).toContain('nwr["atm"="yes"](around:5000,43.36,-5.84);');
    expect(q).toContain("out center tags;");
  });

  it("convierte km fraccionarios a metros redondeados", () => {
    const q = construirQuery(CATEGORIAS.aseos, {
      lat: 1,
      lon: 2,
      radioKm: 2.5,
    });
    expect(q).toContain("(around:2500,1,2)");
    expect(q).toContain('["amenity"="toilets"]');
  });
});

import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cerca de ti",
    short_name: "Cerca de ti",
    description:
      "Servicios cercanos en el mapa: cajeros, parking, fuentes de agua y aseos públicos, ordenados por cercanía. Datos de OpenStreetMap.",
    start_url: ".",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#4f46e5",
    lang: "es",
    icons: [
      {
        src: "icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

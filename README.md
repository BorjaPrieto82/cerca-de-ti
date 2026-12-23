# Cerca de ti

PWA estática para encontrar **servicios cercanos** en el mapa —cajeros, parking, fuentes de agua y aseos públicos— ordenados por cercanía. Los datos vienen de **OpenStreetMap** a través de la API **Overpass** (sin clave).

Hermana de *Tu Gasolina* y *Tu Electrolinera*. En producción se sirve bajo `/cerca`.

## Cómo funciona

- Eliges un punto tocando el mapa (o con "Mi ubicación") y un radio.
- Se consulta Overpass por `amenity` según la categoría y se ordena por distancia (haversine) en el cliente.
- Dos espejos públicos de Overpass con CORS, con _failover_ y timeout por petición.

La cobertura y el detalle dependen de lo que la comunidad haya mapeado en OSM.

## Stack

Next.js 16 (App Router, export estático) · React 19 · TypeScript · Tailwind v4 · react-leaflet · Vitest.

## Desarrollo

```bash
npm install --legacy-peer-deps
npm run dev      # http://localhost:3500/cerca
npm test         # Vitest
npm run build    # export estático en ./out
```

## Despliegue

Export estático (`output: "export"`, `basePath: "/cerca"`). El contenido de `out/` se sube a la subcarpeta `/cerca` del hosting.

## Datos y licencia

Datos de mapa y puntos: © colaboradores de OpenStreetMap (ODbL). Teselas: OpenStreetMap.

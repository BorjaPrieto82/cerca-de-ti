"use client";

import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import type { Lugar } from "@/lib/osm/types";

export type Punto = { lat: number; lon: number };

const DEFECTO: Punto = { lat: 43.3619, lon: -5.8494 }; // Oviedo

function pin(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="width:16px;height:16px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,.4)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 16],
    popupAnchor: [0, -14],
  });
}

const iconoCentro = L.divIcon({
  className: "",
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#111827;border:3px solid white;box-shadow:0 0 0 2px #111827"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function AjustarVista({
  centro,
  radioKm,
  items,
}: {
  centro: Punto | null;
  radioKm: number;
  items: Lugar[];
}) {
  const map = useMap();
  useEffect(() => {
    if (centro && Number.isFinite(centro.lat) && Number.isFinite(centro.lon)) {
      const bounds = L.latLng(centro.lat, centro.lon).toBounds(radioKm * 2000);
      map.fitBounds(bounds.pad(0.1));
    } else {
      const puntos = items
        .map((e) => [e.lat, e.lon] as [number, number])
        .filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));
      if (puntos.length > 0) map.fitBounds(L.latLngBounds(puntos).pad(0.2));
    }
    const t = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {
        // el mapa pudo desmontarse (StrictMode en dev); se ignora
      }
    }, 100);
    return () => clearTimeout(t);
    // Solo re-encuadra al cambiar el centro o el radio, no al abrir un popup.
  }, [centro, radioKm, map]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function ClicMapa({ onPick }: { onPick?: (p: Punto) => void }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lon: e.latlng.lng });
    },
  });
  return null;
}

export function MapaCerca({
  items,
  centro = null,
  radioKm = 10,
  color = "#4f46e5",
  onPick,
}: {
  items: Lugar[];
  centro?: Punto | null;
  radioKm?: number;
  color?: string;
  onPick?: (p: Punto) => void;
}) {
  const validas = items.filter(
    (e) => Number.isFinite(e.lat) && Number.isFinite(e.lon),
  );
  const icono = pin(color);

  return (
    <MapContainer
      center={[centro?.lat ?? DEFECTO.lat, centro?.lon ?? DEFECTO.lon]}
      zoom={13}
      className="absolute inset-0 h-full w-full"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {centro && (
        <>
          <Circle
            center={[centro.lat, centro.lon]}
            radius={radioKm * 1000}
            pathOptions={{ color, weight: 1, fillOpacity: 0.06 }}
          />
          <Marker position={[centro.lat, centro.lon]} icon={iconoCentro}>
            <Popup>Tu punto · radio {radioKm} km</Popup>
          </Marker>
        </>
      )}
      {validas.map((e) => (
        <Marker key={e.id} position={[e.lat, e.lon]} icon={icono}>
          <Popup>
            <strong>{e.nombre}</strong>
            {e.detalle ? (
              <>
                <br />
                {e.detalle}
              </>
            ) : null}
          </Popup>
        </Marker>
      ))}
      <ClicMapa onPick={onPick} />
      <AjustarVista centro={centro} radioKm={radioKm} items={validas} />
    </MapContainer>
  );
}

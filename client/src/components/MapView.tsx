import { useEffect, type ReactNode } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  color: string;
  label?: string;
  popup: ReactNode;
}

const iconCache = new Map<string, L.DivIcon>();
function dotIcon(color: string, label?: string) {
  const key = `${color}|${label ?? ''}`;
  if (!iconCache.has(key)) {
    iconCache.set(
      key,
      L.divIcon({
        className: '',
        html: `<div style="background:${color};width:26px;height:26px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:grid;place-items:center"><span style="transform:rotate(45deg);color:#fff;font:800 11px Manrope,sans-serif">${label ?? ''}</span></div>`,
        iconSize: [26, 26],
        iconAnchor: [4, 26],
        popupAnchor: [9, -24],
      }),
    );
  }
  return iconCache.get(key)!;
}

function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function MapView({ center, zoom, points, me, height = 440 }: { center: [number, number]; zoom: number; points: MapPoint[]; me?: [number, number] | null; height?: number }) {
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height, width: '100%' }} className="z-0">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Recenter center={center} zoom={zoom} />
      {me && <CircleMarker center={me} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563EB', fillOpacity: 1 }} />}
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={dotIcon(p.color, p.label)}>
          <Popup>{p.popup}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export function directionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

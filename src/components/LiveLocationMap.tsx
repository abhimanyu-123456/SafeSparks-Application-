import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Props = {
  latitude: number | null;
  longitude: number | null;
  accuracy?: number | null;
};

/* -----------------------------------
   FIX LEAFLET DEFAULT ICON
----------------------------------- */
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* -----------------------------------
   AUTO RECENTER COMPONENT
----------------------------------- */
function AutoRecenter({
  lat,
  lng,
}: {
  lat: number;
  lng: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), {
      animate: true,
    });
  }, [lat, lng, map]);

  return null;
}

/* -----------------------------------
   MAIN MAP COMPONENT
----------------------------------- */
export default function LiveLocationMap({
  latitude,
  longitude,
  accuracy,
}: Props) {
  if (!latitude || !longitude) {
    return (
      <p className="text-center text-gray-500 mt-4">
        📡 Waiting for precise GPS signal...
      </p>
    );
  }

  return (
    <div className="mt-4 rounded-xl overflow-hidden border shadow-sm">
      <MapContainer
        center={[latitude, longitude]}
        zoom={17}
        scrollWheelZoom={false}
        style={{ height: "320px", width: "100%" }}
      >
        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Auto recenter on live movement */}
        <AutoRecenter lat={latitude} lng={longitude} />

        {/* Accuracy circle */}
        {accuracy && (
          <Circle
            center={[latitude, longitude]}
            radius={accuracy}
            pathOptions={{
              color: "blue",
              fillColor: "blue",
              fillOpacity: 0.15,
            }}
          />
        )}

        {/* Live marker */}
        <Marker position={[latitude, longitude]}>
          <Popup>
            <div className="text-sm space-y-1">
              <p className="font-semibold">📍 Live Device Location</p>
              <p>Latitude: {latitude.toFixed(6)}</p>
              <p>Longitude: {longitude.toFixed(6)}</p>
              {accuracy && (
                <p>Accuracy: ±{Math.round(accuracy)} meters</p>
              )}
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline text-xs"
              >
                Open in Google Maps
              </a>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

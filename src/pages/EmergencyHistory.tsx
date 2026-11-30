import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

/* Leaflet */
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* Fix default marker icons */
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* 🔵 Custom icon for LIVE LOCATION */
const liveIcon = new L.Icon({
  iconUrl:
    "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35],
});

interface EmergencyItem {
  _id: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

function EmergencyHistory() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<EmergencyItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [liveLocation, setLiveLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  /* ---------------- FETCH HISTORY ---------------- */
  useEffect(() => {
    fetchHistory();
    getLiveLocation();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/emergency/history"
      );
      setHistory(res.data);
    } catch (error) {
      console.error("History fetch failed", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- LIVE LOCATION ---------------- */
  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      console.warn("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      (err) => {
        console.error("Location error:", err);
      },
      { enableHighAccuracy: true }
    );
  };

  /* ---------------- MAP CENTER ---------------- */
  const mapCenter =
    liveLocation
      ? [liveLocation.latitude, liveLocation.longitude]
      : history.length > 0
      ? [history[0].latitude, history[0].longitude]
      : [20.5937, 78.9629]; // India fallback

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-red-600">
          🚨 Emergency History & Live Location
        </h1>

        <button
          onClick={() => navigate("/")}
          className="bg-black text-white px-4 py-2 rounded"
        >
          ⬅ Back
        </button>
      </div>

      {/* MAP */}
      <div className="h-[60vh] w-full rounded-lg overflow-hidden border mb-6">
        <MapContainer
          center={mapCenter as any}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* 🔴 EMERGENCY HISTORY MARKERS */}
          {history.map((item) => (
            <Marker
              key={item._id}
              position={[item.latitude, item.longitude]}
            >
              <Popup>
                <strong>Emergency Triggered</strong>
                <br />
                {new Date(item.createdAt).toLocaleString()}
              </Popup>
            </Marker>
          ))}

          {/* 🔵 LIVE LOCATION MARKER */}
          {liveLocation && (
            <Marker
              position={[
                liveLocation.latitude,
                liveLocation.longitude,
              ]}
              icon={liveIcon}
            >
              <Popup>
                <strong>Your Live Location</strong>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* LIST */}
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-3">
          📍 Emergency Records
        </h2>

        {loading ? (
          <p>Loading...</p>
        ) : history.length === 0 ? (
          <p>No emergency history found.</p>
        ) : (
          <ul className="space-y-3">
            {history.map((item, index) => (
              <li
                key={item._id}
                className="border p-3 rounded flex justify-between"
              >
                <span>
                  #{index + 1} —{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </span>
                <span className="text-sm text-gray-500">
                  ({item.latitude.toFixed(4)},{" "}
                  {item.longitude.toFixed(4)})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default EmergencyHistory;

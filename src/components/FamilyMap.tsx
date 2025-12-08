import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with webpack/vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface MemberLocation {
  user_id: string;
  display_name: string;
  lat: number;
  lon: number;
  updated_at: string;
}

interface FamilyMapProps {
  members: Record<string, MemberLocation>;
  currentUserId?: string;
}

// Custom marker icon for current user
const currentUserIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom marker icon for other members
const memberIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Component to auto-fit bounds
const FitBounds = ({ members }: { members: Record<string, MemberLocation> }) => {
  const map = useMap();
  
  useEffect(() => {
    const positions = Object.values(members);
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions.map((m) => [m.lat, m.lon]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [members, map]);

  return null;
};

const FamilyMap: React.FC<FamilyMapProps> = ({ members, currentUserId }) => {
  const [defaultCenter, setDefaultCenter] = useState<[number, number]>([20.59, 78.96]);

  // Get current user's location as default center
  useEffect(() => {
    if (currentUserId && members[currentUserId]) {
      setDefaultCenter([members[currentUserId].lat, members[currentUserId].lon]);
    } else if (Object.keys(members).length > 0) {
      const firstMember = Object.values(members)[0];
      setDefaultCenter([firstMember.lat, firstMember.lon]);
    }
  }, [members, currentUserId]);

  const memberEntries = Object.entries(members);

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {memberEntries.map(([userId, loc]) => (
        <Marker
          key={userId}
          position={[loc.lat, loc.lon]}
          icon={userId === currentUserId ? currentUserIcon : memberIcon}
        >
          <Popup>
            <div className="text-center">
              <p className="font-semibold text-base">{loc.display_name}</p>
              {userId === currentUserId && (
                <span className="text-xs text-green-600 font-medium">(You)</span>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {new Date(loc.updated_at).toLocaleTimeString()}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {memberEntries.length > 0 && <FitBounds members={members} />}
    </MapContainer>
  );
};

export default FamilyMap;

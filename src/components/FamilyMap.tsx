import { useEffect, useState, useMemo } from "react";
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
function FitBounds({ members }: { members: MemberLocation[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (members.length > 0) {
      const bounds = L.latLngBounds(members.map((m) => [m.lat, m.lon]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [members, map]);

  return null;
}

// Individual marker component
function MemberMarker({ 
  member, 
  isCurrentUser 
}: { 
  member: MemberLocation; 
  isCurrentUser: boolean;
}) {
  return (
    <Marker
      position={[member.lat, member.lon]}
      icon={isCurrentUser ? currentUserIcon : memberIcon}
    >
      <Popup>
        <div className="text-center">
          <p className="font-semibold text-base">{member.display_name}</p>
          {isCurrentUser && (
            <span className="text-xs text-green-600 font-medium">(You)</span>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Last updated: {new Date(member.updated_at).toLocaleTimeString()}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}

function FamilyMap({ members, currentUserId }: FamilyMapProps) {
  const [defaultCenter] = useState<[number, number]>([20.59, 78.96]);

  const memberList = useMemo(() => Object.values(members), [members]);

  const center = useMemo((): [number, number] => {
    if (currentUserId && members[currentUserId]) {
      return [members[currentUserId].lat, members[currentUserId].lon];
    }
    if (memberList.length > 0) {
      return [memberList[0].lat, memberList[0].lon];
    }
    return defaultCenter;
  }, [members, currentUserId, memberList, defaultCenter]);

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {memberList.map((member) => (
        <MemberMarker
          key={member.user_id}
          member={member}
          isCurrentUser={member.user_id === currentUserId}
        />
      ))}

      {memberList.length > 0 && <FitBounds members={memberList} />}
    </MapContainer>
  );
}

export default FamilyMap;
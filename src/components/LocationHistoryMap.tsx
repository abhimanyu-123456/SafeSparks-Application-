import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useLocationHistory, LocationPoint } from "@/hooks/useLocationHistory";
import { Button } from "@/components/ui/button";
import { Clock, MapPin, RefreshCw, Trash2 } from "lucide-react";
import { format } from "date-fns";
import "leaflet/dist/leaflet.css";

// Custom marker icons
const startIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const endIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const waypointIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [20, 33],
  iconAnchor: [10, 33],
  popupAnchor: [1, -28],
  shadowSize: [33, 33],
});

interface FitBoundsProps {
  points: LocationPoint[];
}

function FitBounds({ points }: FitBoundsProps) {
  const map = useMap();

  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map(p => [p.lat, p.lon]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [points, map]);

  return null;
}

function LocationHistoryMap() {
  const { history, loading, fetchHistory, clearOldHistory } = useLocationHistory();
  const [selectedHours, setSelectedHours] = useState(24);

  const handleRefresh = () => {
    fetchHistory(selectedHours);
  };

  const handleClear = async () => {
    await clearOldHistory(0); // Clear all history
    fetchHistory(selectedHours);
  };

  const handleHoursChange = (hours: number) => {
    setSelectedHours(hours);
    fetchHistory(hours);
  };

  // Get path coordinates for polyline
  const pathCoordinates: [number, number][] = history.map(point => [point.lat, point.lon]);

  // Default center (will be overridden by FitBounds if there are points)
  const defaultCenter: [number, number] = history.length > 0 
    ? [history[history.length - 1].lat, history[history.length - 1].lon]
    : [20.5937, 78.9629]; // Default to India center

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 p-4 bg-card border-b border-border">
        <div className="flex items-center gap-2 mr-4">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Time Range:</span>
        </div>
        
        <div className="flex gap-1">
          {[6, 12, 24].map((hours) => (
            <Button
              key={hours}
              variant={selectedHours === hours ? "default" : "outline"}
              size="sm"
              onClick={() => handleHoursChange(hours)}
            >
              {hours}h
            </Button>
          ))}
        </div>

        <div className="flex gap-2 ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClear}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 px-4 py-2 bg-secondary/50 text-sm">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-primary" />
          <span>{history.length} location points</span>
        </div>
        {history.length > 0 && (
          <>
            <div className="text-muted-foreground">
              First: {format(new Date(history[0].recorded_at), "HH:mm")}
            </div>
            <div className="text-muted-foreground">
              Last: {format(new Date(history[history.length - 1].recorded_at), "HH:mm")}
            </div>
          </>
        )}
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {loading && (
          <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-background/50">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card shadow-lg">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Loading history...</span>
            </div>
          </div>
        )}

        <MapContainer
          center={defaultCenter}
          zoom={13}
          className="h-full w-full"
          style={{ minHeight: "400px" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Path polyline */}
          {pathCoordinates.length > 1 && (
            <Polyline
              positions={pathCoordinates}
              color="hsl(var(--primary))"
              weight={4}
              opacity={0.8}
              dashArray="10, 10"
            />
          )}

          {/* Start marker */}
          {history.length > 0 && (
            <Marker position={[history[0].lat, history[0].lon]} icon={startIcon}>
              <Popup>
                <div className="text-sm">
                  <strong className="text-green-600">Start Point</strong>
                  <br />
                  {format(new Date(history[0].recorded_at), "PPp")}
                </div>
              </Popup>
            </Marker>
          )}

          {/* End marker */}
          {history.length > 1 && (
            <Marker
              position={[history[history.length - 1].lat, history[history.length - 1].lon]}
              icon={endIcon}
            >
              <Popup>
                <div className="text-sm">
                  <strong className="text-red-600">Current/Last Point</strong>
                  <br />
                  {format(new Date(history[history.length - 1].recorded_at), "PPp")}
                </div>
              </Popup>
            </Marker>
          )}

          {/* Intermediate waypoints (show every 5th point to avoid clutter) */}
          {history.length > 2 &&
            history.slice(1, -1).filter((_, i) => i % 5 === 0).map((point) => (
              <Marker
                key={point.id}
                position={[point.lat, point.lon]}
                icon={waypointIcon}
              >
                <Popup>
                  <div className="text-sm">
                    {format(new Date(point.recorded_at), "PPp")}
                  </div>
                </Popup>
              </Marker>
            ))}

          <FitBounds points={history} />
        </MapContainer>

        {/* Empty state */}
        {!loading && history.length === 0 && (
          <div className="absolute inset-0 z-[1000] flex items-center justify-center pointer-events-none">
            <div className="bg-card/90 backdrop-blur-sm rounded-lg p-6 shadow-lg text-center">
              <MapPin className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <h3 className="font-semibold mb-1">No Location History</h3>
              <p className="text-sm text-muted-foreground">
                Start automated location sharing to track your history.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LocationHistoryMap;

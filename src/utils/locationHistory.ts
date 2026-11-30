export type LocationEntry = {
  lat: number;
  lng: number;
  accuracy?: number | null;
  timestamp: number;
};

const KEY = "location_history";

export function saveLocation(entry: LocationEntry) {
  const history = getLocationHistory();

  history.unshift(entry);

  // keep last 50 entries only
  localStorage.setItem(KEY, JSON.stringify(history.slice(0, 50)));
}

export function getLocationHistory(): LocationEntry[] {
  return JSON.parse(localStorage.getItem(KEY) || "[]");
}

export function clearOldLocations(days = 7) {
  const now = Date.now();
  const filtered = getLocationHistory().filter(
    (l) => now - l.timestamp < days * 24 * 60 * 60 * 1000
  );

  localStorage.setItem(KEY, JSON.stringify(filtered));
}

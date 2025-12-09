import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface LocationPoint {
  id: string;
  lat: number;
  lon: number;
  recorded_at: string;
}

export const useLocationHistory = () => {
  const [history, setHistory] = useState<LocationPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async (hours: number = 24) => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      const cutoffTime = new Date();
      cutoffTime.setHours(cutoffTime.getHours() - hours);

      const { data, error: fetchError } = await supabase
        .from("location_history")
        .select("id, lat, lon, recorded_at")
        .eq("user_id", user.id)
        .gte("recorded_at", cutoffTime.toISOString())
        .order("recorded_at", { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      setHistory(data || []);
    } catch (err) {
      console.error("Error fetching location history:", err);
      setError("Failed to load location history");
    } finally {
      setLoading(false);
    }
  }, []);

  const saveLocationPoint = useCallback(async (lat: number, lon: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from("location_history").insert({
        user_id: user.id,
        lat,
        lon,
      });
    } catch (err) {
      console.error("Error saving location history:", err);
    }
  }, []);

  const clearOldHistory = useCallback(async (hoursToKeep: number = 24) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const cutoffTime = new Date();
      cutoffTime.setHours(cutoffTime.getHours() - hoursToKeep);

      await supabase
        .from("location_history")
        .delete()
        .eq("user_id", user.id)
        .lt("recorded_at", cutoffTime.toISOString());
    } catch (err) {
      console.error("Error clearing old location history:", err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    history,
    loading,
    error,
    fetchHistory,
    saveLocationPoint,
    clearOldHistory,
  };
};

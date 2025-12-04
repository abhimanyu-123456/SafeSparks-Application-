import { useState, useRef, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
const QUEUE_KEY = "safespaks_location_queue";

interface LocationPayload {
  userId: string;
  groupId: string;
  lat: number;
  lon: number;
  ts: number;
}

export const useAutomatedLocationSharing = () => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { toast } = useToast();

  const saveToQueue = (payload: LocationPayload) => {
    const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
    queue.push(payload);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  };

  const flushQueue = async (groupId: string) => {
    if (!navigator.onLine) return;
    
    const queue: LocationPayload[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
    if (!queue.length) return;

    try {
      // Send queued locations to Supabase
      for (const item of queue) {
        await supabase.from("user_locations").upsert({
          user_id: item.userId,
          group_id: item.groupId,
          lat: item.lat,
          lon: item.lon,
          updated_at: new Date(item.ts).toISOString(),
        }, { onConflict: "user_id,group_id" });
      }
      localStorage.removeItem(QUEUE_KEY);
    } catch (err) {
      console.warn("Failed to flush location queue:", err);
    }
  };

  const sendLocation = async (userId: string, groupId: string, lat: number, lon: number) => {
    const payload: LocationPayload = { userId, groupId, lat, lon, ts: Date.now() };
    
    try {
      if (!navigator.onLine) throw new Error("offline");
      
      await supabase.from("user_locations").upsert({
        user_id: userId,
        group_id: groupId,
        lat,
        lon,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,group_id" });
      
    } catch (err) {
      // Save to local queue for later
      saveToQueue(payload);
      console.log("Location queued for later sync");
    }
  };

  const tick = useCallback(async (userId: string, groupId: string) => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await sendLocation(userId, groupId, position.coords.latitude, position.coords.longitude);
        await flushQueue(groupId);
      },
      (err) => console.error("Geolocation error:", err),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }, []);

  const startAutoSharing = async () => {
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to use automated location sharing.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Check if user has a group
      const { data: membership } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", user.id)
        .limit(1)
        .single();

      if (!membership) {
        toast({
          title: "No Family Group",
          description: "Join or create a family group first to share your location.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (!("geolocation" in navigator)) {
        toast({
          title: "Geolocation Not Supported",
          description: "Your browser doesn't support location services.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Request permission and start
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const groupId = membership.group_id;
          
          // Send initial location
          await sendLocation(user.id, groupId, position.coords.latitude, position.coords.longitude);
          
          // Start interval
          timerRef.current = window.setInterval(() => {
            tick(user.id, groupId);
          }, INTERVAL_MS);

          // Listen for online event to flush queue
          window.addEventListener("online", () => flushQueue(groupId));

          setIsActive(true);
          toast({
            title: "Automated Sharing Started",
            description: "Your location will be shared every 10 minutes with your family group.",
          });
          setLoading(false);
        },
        (err) => {
          toast({
            title: "Location Permission Denied",
            description: "Please allow location access to use this feature.",
            variant: "destructive",
          });
          setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 15000 }
      );
    } catch (error) {
      console.error("Auto sharing error:", error);
      toast({
        title: "Failed to Start",
        description: "Unable to start automated location sharing.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  const stopAutoSharing = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsActive(false);
    toast({
      title: "Automated Sharing Stopped",
      description: "Your location is no longer being shared automatically.",
    });
  };

  const toggleAutoSharing = () => {
    if (isActive) {
      stopAutoSharing();
    } else {
      startAutoSharing();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    isActive,
    loading,
    toggleAutoSharing,
    startAutoSharing,
    stopAutoSharing,
  };
};

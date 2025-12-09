import { useState, useRef, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
const QUEUE_KEY = "safespaks_location_queue";

export interface ShareTarget {
  id: string;
  name: string;
  type: "group" | "contact";
}

interface LocationPayload {
  userId: string;
  targetId: string;
  targetType: "group" | "contact";
  lat: number;
  lon: number;
  ts: number;
}

export const useAutomatedLocationSharing = () => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [activeTargets, setActiveTargets] = useState<ShareTarget[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lon: number } | null>(null);
  const timerRef = useRef<number | null>(null);
  const { toast } = useToast();

  const generateShareLink = () => {
    if (!currentLocation) return null;
    return `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lon}`;
  };

  const shareLocationLink = async () => {
    const link = generateShareLink();
    if (!link) {
      toast({
        title: "No Location Available",
        description: "Please wait for location to be acquired.",
        variant: "destructive",
      });
      return;
    }

    const shareText = `📍 My Live Location (updates every 10 min)\n${link}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Live Location",
          text: shareText,
          url: link,
        });
      } catch (err) {
        // User cancelled or share failed, copy to clipboard instead
        await navigator.clipboard.writeText(shareText);
        toast({
          title: "Link Copied",
          description: "Location link copied to clipboard.",
        });
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: "Link Copied",
        description: "Location link copied to clipboard.",
      });
    }
  };

  const saveToQueue = (payload: LocationPayload) => {
    const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
    queue.push(payload);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  };

  const flushQueue = async () => {
    if (!navigator.onLine) return;
    
    const queue: LocationPayload[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
    if (!queue.length) return;

    try {
      for (const item of queue) {
        if (item.targetType === "group") {
          await supabase.from("user_locations").upsert({
            user_id: item.userId,
            group_id: item.targetId,
            lat: item.lat,
            lon: item.lon,
            updated_at: new Date(item.ts).toISOString(),
          }, { onConflict: "user_id,group_id" });
        }
        
        // Also update location_shares table
        await supabase.from("location_shares").upsert({
          user_id: item.userId,
          share_type: item.targetType,
          target_id: item.targetId,
          lat: item.lat,
          lon: item.lon,
          is_active: true,
          updated_at: new Date(item.ts).toISOString(),
        }, { onConflict: "user_id,target_id" });
      }
      localStorage.removeItem(QUEUE_KEY);
    } catch (err) {
      console.warn("Failed to flush location queue:", err);
    }
  };

  const sendLocation = async (
    userId: string,
    targets: ShareTarget[],
    lat: number,
    lon: number
  ) => {
    // Update current location state
    setCurrentLocation({ lat, lon });
    setLastUpdated(new Date());

    // Save to location history
    try {
      await supabase.from("location_history").insert({
        user_id: userId,
        lat,
        lon,
      });
    } catch (err) {
      console.warn("Failed to save location history:", err);
    }

    for (const target of targets) {
      const payload: LocationPayload = {
        userId,
        targetId: target.id,
        targetType: target.type,
        lat,
        lon,
        ts: Date.now(),
      };

      try {
        if (!navigator.onLine) throw new Error("offline");

        // For groups, update the user_locations table
        if (target.type === "group") {
          await supabase.from("user_locations").upsert({
            user_id: userId,
            group_id: target.id,
            lat,
            lon,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id,group_id" });
        }

        // Update location_shares for all targets
        await supabase.from("location_shares").upsert({
          user_id: userId,
          share_type: target.type,
          target_id: target.id,
          lat,
          lon,
          is_active: true,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,target_id" });
      } catch (err) {
        saveToQueue(payload);
        console.log("Location queued for later sync");
      }
    }
  };

  const tick = useCallback(async (userId: string, targets: ShareTarget[]) => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await sendLocation(userId, targets, position.coords.latitude, position.coords.longitude);
        await flushQueue();
      },
      (err) => console.error("Geolocation error:", err),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }, []);

  const startAutoSharingWithTargets = async (targets: ShareTarget[]) => {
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
        setShowDialog(false);
        return;
      }

      if (!("geolocation" in navigator)) {
        toast({
          title: "Geolocation Not Supported",
          description: "Your browser doesn't support location services.",
          variant: "destructive",
        });
        setLoading(false);
        setShowDialog(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          await sendLocation(user.id, targets, position.coords.latitude, position.coords.longitude);

          timerRef.current = window.setInterval(() => {
            tick(user.id, targets);
          }, INTERVAL_MS);

          window.addEventListener("online", flushQueue);

          setActiveTargets(targets);
          setIsActive(true);
          setShowDialog(false);
          
          const targetNames = targets.map((t) => t.name).join(", ");
          toast({
            title: "Automated Sharing Started",
            description: `Your location will be shared every 10 minutes with: ${targetNames}`,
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
          setShowDialog(false);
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
      setShowDialog(false);
    }
  };

  const stopAutoSharing = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Mark all shares as inactive
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from("location_shares")
          .update({ is_active: false })
          .eq("user_id", user.id);
      }
    } catch (error) {
      console.error("Error stopping shares:", error);
    }

    setIsActive(false);
    setActiveTargets([]);
    toast({
      title: "Automated Sharing Stopped",
      description: "Your location is no longer being shared automatically.",
    });
  };

  const toggleAutoSharing = () => {
    if (isActive) {
      stopAutoSharing();
    } else {
      setShowDialog(true);
    }
  };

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
    showDialog,
    setShowDialog,
    activeTargets,
    lastUpdated,
    currentLocation,
    toggleAutoSharing,
    startAutoSharingWithTargets,
    stopAutoSharing,
    shareLocationLink,
    generateShareLink,
  };
};
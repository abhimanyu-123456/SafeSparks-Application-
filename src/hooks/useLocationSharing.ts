import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Location {
  lat: number;
  lon: number;
  updated_at: string;
}

interface MemberLocation {
  user_id: string;
  display_name: string;
  lat: number;
  lon: number;
  updated_at: string;
}

export const useLocationSharing = (groupId: string | null, userId: string | null) => {
  const [memberLocations, setMemberLocations] = useState<Record<string, MemberLocation>>({});
  const [isSharing, setIsSharing] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  // Fetch initial locations
  const fetchLocations = useCallback(async () => {
    if (!groupId) return;

    // Fetch locations
    const { data: locationsData, error: locationsError } = await supabase
      .from("user_locations")
      .select("user_id, lat, lon, updated_at")
      .eq("group_id", groupId);

    if (locationsError) {
      console.error("Error fetching locations:", locationsError);
      return;
    }

    // Fetch group members separately
    const { data: membersData, error: membersError } = await supabase
      .from("group_members")
      .select("user_id, display_name")
      .eq("group_id", groupId);

    if (membersError) {
      console.error("Error fetching members:", membersError);
      return;
    }

    // Create a map of user_id to display_name
    const memberNames: Record<string, string> = {};
    membersData?.forEach((m) => {
      memberNames[m.user_id] = m.display_name;
    });

    const locations: Record<string, MemberLocation> = {};
    locationsData?.forEach((loc) => {
      locations[loc.user_id] = {
        user_id: loc.user_id,
        display_name: memberNames[loc.user_id] || "Unknown",
        lat: loc.lat,
        lon: loc.lon,
        updated_at: loc.updated_at,
      };
    });
    setMemberLocations(locations);
  }, [groupId]);

  // Subscribe to realtime location updates
  useEffect(() => {
    if (!groupId) return;

    fetchLocations();

    const channel = supabase
      .channel(`locations-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_locations",
          filter: `group_id=eq.${groupId}`,
        },
        async (payload) => {
          console.log("Location update received:", payload);
          // Refetch to get display names
          fetchLocations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId, fetchLocations]);

  // Start sharing location
  const startSharing = useCallback(async () => {
    if (!groupId || !userId) {
      toast({
        title: "Error",
        description: "Please join a group first",
        variant: "destructive",
      });
      return;
    }

    if (!("geolocation" in navigator)) {
      toast({
        title: "Error",
        description: "Geolocation not supported on this device",
        variant: "destructive",
      });
      return;
    }

    setIsSharing(true);

    const updateLocation = async (position: GeolocationPosition) => {
      const { latitude: lat, longitude: lon } = position.coords;

      const { error } = await supabase
        .from("user_locations")
        .upsert(
          {
            user_id: userId,
            group_id: groupId,
            lat,
            lon,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id,group_id",
          }
        );

      if (error) {
        console.error("Error updating location:", error);
      } else {
        console.log("Location updated:", { lat, lon });
      }
    };

    // Watch position continuously
    watchIdRef.current = navigator.geolocation.watchPosition(
      updateLocation,
      (err) => {
        console.error("Location error:", err);
        toast({
          title: "Location Error",
          description: "Unable to get your location",
          variant: "destructive",
        });
        setIsSharing(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      }
    );

    toast({
      title: "Location Sharing Started",
      description: "Your location is now being shared with your group",
    });
  }, [groupId, userId]);

  // Stop sharing location
  const stopSharing = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsSharing(false);
    toast({
      title: "Location Sharing Stopped",
      description: "You are no longer sharing your location",
    });
  }, []);

  return {
    memberLocations,
    isSharing,
    startSharing,
    stopSharing,
  };
};

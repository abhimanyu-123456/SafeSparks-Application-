import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Position {
  lat: number;
  lon: number;
}

interface Contact {
  phone: string;
  name?: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
}

declare global {
  interface Window {
    state?: {
      position?: Position;
    };
  }
}

export const useEmergencySOS = () => {
  const [loading, setLoading] = useState(false);

  const getCurrentPosition = async (): Promise<Position> => {
    if (!("geolocation" in navigator)) {
      toast({
        title: "Error",
        description: "Geolocation not supported on this device",
        variant: "destructive",
      });
      throw new Error("no geolocation");
    }
    return new Promise<Position>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude: lat, longitude: lon } = pos.coords;
          const position = { lat, lon };
          window.state = window.state || {};
          window.state.position = position;
          resolve(position);
        },
        (err) => {
          toast({
            title: "Permission Denied",
            description: "Location permission denied. Please allow location.",
            variant: "destructive",
          });
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  };

  const fetchEmergencyContacts = async (): Promise<EmergencyContact[]> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("emergency_contacts")
        .select("id, name, phone, email")
        .eq("user_id", user.id);

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error("Failed to fetch emergency contacts:", err);
      return [];
    }
  };

  const updateLocationShares = async (pos: Position, contacts: EmergencyContact[]) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Update location_shares for each emergency contact
      for (const contact of contacts) {
        await supabase.from("location_shares").upsert({
          user_id: user.id,
          share_type: "contact",
          target_id: contact.id,
          lat: pos.lat,
          lon: pos.lon,
          is_active: true,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,target_id" });
      }

      // Also update user's groups
      const { data: groups } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", user.id);

      if (groups) {
        for (const group of groups) {
          await supabase.from("user_locations").upsert({
            user_id: user.id,
            group_id: group.group_id,
            lat: pos.lat,
            lon: pos.lon,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id,group_id" });
        }
      }
    } catch (err) {
      console.error("Failed to update location shares:", err);
    }
  };

  const triggerSOS = async () => {
    try {
      setLoading(true);
      
      // Fetch emergency contacts from database
      const emergencyContacts = await fetchEmergencyContacts();
      
      // Get current position
      const pos = await getCurrentPosition();
      const mapsLink = `https://maps.google.com/?q=${pos.lat},${pos.lon}`;
      const msg = `🚨 EMERGENCY SOS\nI need help. My live location: ${mapsLink}\nPlease contact me ASAP.`;

      // Update location shares in database for all contacts and groups
      await updateLocationShares(pos, emergencyContacts);

      // Get contacts with phone numbers for SMS
      const contactsWithPhone = emergencyContacts.filter(c => c.phone);

      if (navigator.share && navigator.canShare && navigator.canShare({ text: msg })) {
        await navigator.share({ title: "SOS Alert", text: msg, url: mapsLink });
        toast({
          title: "SOS Sent",
          description: `Shared via system share sheet. Location updated for ${emergencyContacts.length} contacts.`,
        });
      } else if (contactsWithPhone.length > 0) {
        // Open SMS for each contact with phone number
        for (const contact of contactsWithPhone) {
          const url = `sms:${encodeURIComponent(contact.phone!)}?body=${encodeURIComponent(msg)}`;
          window.open(url, "_blank");
          await new Promise(resolve => setTimeout(resolve, 600));
        }
        toast({
          title: "SOS Sent",
          description: `SMS alerts opened for ${contactsWithPhone.length} emergency contacts`,
        });
      } else {
        // Fallback to empty SMS
        const url = `sms:?body=${encodeURIComponent(msg)}`;
        window.open(url, "_blank");
        toast({
          title: "SOS Alert",
          description: emergencyContacts.length > 0 
            ? "Location shared with contacts. Add phone numbers for SMS alerts."
            : "No emergency contacts found. Add contacts in Profile.",
        });
      }

      // Ask to call emergency helpline
      const dial = confirm("Call Emergency Helpline 112?");
      if (dial) window.location.href = "tel:112";
    } catch (err) {
      console.error(err);
      toast({
        title: "SOS Failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return { triggerSOS, loading };
};

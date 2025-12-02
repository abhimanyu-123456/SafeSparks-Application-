import { useState } from "react";
import { toast } from "@/hooks/use-toast";

interface Position {
  lat: number;
  lon: number;
}

interface Contact {
  phone: string;
  name?: string;
}

declare global {
  interface Window {
    state?: {
      position?: Position;
    };
  }
}

export const useEmergencySOS = (contacts: Contact[] = []) => {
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

  const triggerSOS = async () => {
    try {
      setLoading(true);
      const pos = await getCurrentPosition();
      const mapsLink = `https://maps.google.com/?q=${pos.lat},${pos.lon}`;
      const msg = `🚨 EMERGENCY SOS\nI need help. My live location: ${mapsLink}\nPlease contact me ASAP.`;

      if (navigator.share && navigator.canShare && navigator.canShare({ text: msg })) {
        await navigator.share({ title: "SOS Alert", text: msg, url: mapsLink });
        toast({
          title: "SOS Sent",
          description: "Shared via system share sheet",
        });
      } else if (contacts.length) {
        for (const c of contacts) {
          const url = `sms:${encodeURIComponent(c.phone)}?body=${encodeURIComponent(msg)}`;
          window.open(url, "_blank");
          await new Promise(resolve => setTimeout(resolve, 600));
        }
        toast({
          title: "SOS Sent",
          description: "SMS alerts opened for your contacts",
        });
      } else {
        const url = `sms:?body=${encodeURIComponent(msg)}`;
        window.open(url, "_blank");
      }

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

import { motion } from "framer-motion";
import { AlertTriangle, Phone, MapPin, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

interface Position {
  lat: number;
  lon: number;
}

declare global {
  interface Window {
    state?: {
      position?: Position;
    };
  }
}

const EmergencyFeatures = () => {
  const [loading, setLoading] = useState(false);
  const [contacts] = useState([]); // Add your contacts here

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

  const oneTapSOS = async () => {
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

  return (
    <section className="py-24 bg-gradient-to-br from-accent/10 via-background to-primary/10">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <div className="inline-block px-4 py-2 bg-accent/20 rounded-full border border-accent/30">
              <span className="text-accent font-semibold text-sm">EMERGENCY FEATURES</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold leading-tight">
              Built for <span className="bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">Critical Moments</span>
            </h2>

            <p className="text-xl text-muted-foreground leading-relaxed">
              When every second counts, Safespaks delivers instant emergency response with advanced safety features that work even when your device doesn't.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Silent SOS Alerts</h3>
                  <p className="text-muted-foreground">
                    Send emergency alerts with your exact location without making a sound. Perfect for situations where discretion is critical.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">24/7 Emergency Dispatch</h3>
                  <p className="text-muted-foreground">
                    Direct connection to emergency services with live responder support available around the clock.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Offline Location Sharing</h3>
                  <p className="text-muted-foreground">
                    Your location is shared every 10 minutes even without internet or cellular network access.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Emergency Backup Mode</h3>
                  <p className="text-muted-foreground">
                    Automatically activates when battery reaches 0%, ensuring you're never truly disconnected.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative bg-gradient-to-br from-accent/20 to-primary/20 rounded-3xl p-12 backdrop-blur-sm border border-border">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-primary/10 rounded-3xl blur-2xl" />
              
              <div className="relative space-y-6">
                <div className="bg-card rounded-2xl p-6 shadow-soft border border-border">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-muted-foreground">EMERGENCY STATUS</span>
                    <span className="px-3 py-1 bg-green-500/20 text-green-600 rounded-full text-xs font-semibold border border-green-500/30">
                      ACTIVE
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Location Tracking</span>
                      <span className="text-sm font-semibold text-green-600">Every 10 min</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Emergency Contacts</span>
                      <span className="text-sm font-semibold">5 Connected</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Crash Detection</span>
                      <span className="text-sm font-semibold text-primary">Enabled</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-accent to-accent/80 rounded-2xl p-6 shadow-glow text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle className="w-6 h-6" />
                    <span className="font-semibold">SOS READY</span>
                  </div>
                  <p className="text-sm text-white/90 mb-4">
                    Tap to instantly alert your emergency contacts with your current location.
                  </p>
                  <button 
                    onClick={oneTapSOS}
                    disabled={loading}
                    className="w-full bg-white text-accent font-semibold py-3 rounded-xl hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Sending SOS..." : "Activate Emergency SOS"}
                  </button>
                </div>

                <div className="bg-card rounded-2xl p-6 shadow-soft border border-border">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-semibold">Live Location Active</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Last updated: 2 minutes ago
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default EmergencyFeatures;

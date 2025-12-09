import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  MapPin,
  Battery,
  Users,
  AlertCircle,
  Lock,
  Bell,
  Activity,
  Phone,
  Eye,
  Zap,
  Heart,
  Share2,
  History,
} from "lucide-react";
import { useEmergencySOS } from "@/hooks/useEmergencySOS";
import { useContactPicker } from "@/hooks/useContactPicker";
import { useIdentityProtection } from "@/hooks/useIdentityProtection";
import { useAutomatedLocationSharing } from "@/hooks/useAutomatedLocationSharing";
import { LocationShareDialog } from "@/components/LocationShareDialog";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Shield,
    title: "Secure Authentication",
    description: "Sign up with phone number, name, and email with OTP verification for maximum security.",
    color: "from-primary to-primary/70",
  },
  {
    icon: MapPin,
    title: "Automated Location Sharing",
    description: "Precise location updates every 10 minutes, even without internet or network access.",
    color: "from-accent to-accent/70",
  },
  {
    icon: Battery,
    title: "Smart Battery Management",
    description: "Intelligent power-saving technology with automatic emergency backup mode activation.",
    color: "from-green-500 to-green-400",
  },
  {
    icon: Users,
    title: "Family Circle Tracking",
    description: "Real-time location sharing with family groups on a secure, private map interface.",
    color: "from-blue-500 to-blue-400",
  },
  {
    icon: AlertCircle,
    title: "Crash Detection",
    description: "Instant alerts to emergency contacts in case of collisions with 24/7 dispatch support.",
    color: "from-red-500 to-red-400",
  },
  {
    icon: Lock,
    title: "Privacy Controls",
    description: "Manual location sharing controls with temporary location bubbles for enhanced privacy.",
    color: "from-purple-500 to-purple-400",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Arrival/departure alerts, driver safety summaries, and comprehensive activity reports.",
    color: "from-yellow-500 to-yellow-400",
  },
  {
    icon: Activity,
    title: "Emergency SOS",
    description: "Send silent SOS alerts with exact location to family and emergency responders instantly.",
    color: "from-orange-500 to-orange-400",
  },
  {
    icon: Phone,
    title: "Emergency Contacts",
    description: "Import and manage emergency contacts directly from your device with instant updates.",
    color: "from-teal-500 to-teal-400",
  },
  {
    icon: Eye,
    title: "Identity Protection",
    description: "Identity theft monitoring, data breach alerts, and stolen phone protection included.",
    color: "from-indigo-500 to-indigo-400",
  },
  {
    icon: Zap,
    title: "Real-Time Sync",
    description: "Battery indicator syncs with device level for accurate monitoring and alerts.",
    color: "from-pink-500 to-pink-400",
  },
  {
    icon: Heart,
    title: "24/7 Support",
    description: "Round-the-clock roadside assistance and emergency responder support whenever you need it.",
    color: "from-rose-500 to-rose-400",
  },
];

function Features() {
  const navigate = useNavigate();
  const { triggerSOS, loading: sosLoading } = useEmergencySOS();
  const { pickContact, loading: contactLoading } = useContactPicker();
  const { checkIdentity, loading: identityLoading } = useIdentityProtection();
  const { 
    toggleAutoSharing, 
    isActive: autoSharingActive, 
    loading: autoSharingLoading,
    showDialog,
    setShowDialog,
    startAutoSharingWithTargets,
    lastUpdated,
    shareLocationLink,
  } = useAutomatedLocationSharing();

  const formatLastUpdated = () => {
    if (!lastUpdated) return "";
    const now = new Date();
    const diffMs = now.getTime() - lastUpdated.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins === 1) return "1 min ago";
    return `${diffMins} mins ago`;
  };

  const handleFeatureClick = (title: string) => {
    if (title === "Emergency SOS") {
      triggerSOS();
    } else if (title === "Emergency Contacts") {
      pickContact();
    } else if (title === "Family Circle Tracking") {
      navigate("/live-map");
    } else if (title === "Automated Location Sharing") {
      toggleAutoSharing();
    } else if (title === "Identity Protection") {
      checkIdentity();
    }
  };

  return (
    <section className="py-24 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Everything You Need to Stay Safe
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive safety features designed to protect you and your loved ones in every situation.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                whileHover={{ y: -5 }}
                onClick={() => handleFeatureClick(feature.title)}
                className={`bg-card rounded-2xl p-6 border border-border shadow-soft hover:shadow-hover transition-all duration-300 group ${
                  feature.title === "Emergency SOS" ? "cursor-pointer hover:border-orange-500/50" : ""
                } ${feature.title === "Emergency Contacts" ? "cursor-pointer hover:border-teal-500/50" : ""} ${
                  feature.title === "Family Circle Tracking" ? "cursor-pointer hover:border-blue-500/50" : ""
                } ${feature.title === "Automated Location Sharing" 
                    ? `cursor-pointer hover:border-accent/50 ${autoSharingActive ? "border-accent ring-2 ring-accent/30" : ""}` : ""
                } ${feature.title === "Identity Protection" ? "cursor-pointer hover:border-indigo-500/50" : ""}`}
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-foreground">
                  {feature.title}
                  {feature.title === "Emergency SOS" && sosLoading && (
                    <span className="ml-2 text-sm text-orange-500">Sending...</span>
                  )}
                  {feature.title === "Emergency Contacts" && contactLoading && (
                    <span className="ml-2 text-sm text-teal-500">Loading...</span>
                  )}
                  {feature.title === "Identity Protection" && identityLoading && (
                    <span className="ml-2 text-sm text-indigo-500">Scanning...</span>
                  )}
                  {feature.title === "Automated Location Sharing" && autoSharingLoading && (
                    <span className="ml-2 text-sm text-accent">Starting...</span>
                  )}
                </h3>
                {feature.title === "Automated Location Sharing" && autoSharingActive && !autoSharingLoading && (
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/20 text-accent text-sm font-medium">
                      <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                      Live Location Active
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatLastUpdated() && `• ${formatLastUpdated()}`}
                    </span>
                  </div>
                )}
                {feature.title === "Automated Location Sharing" && autoSharingActive && !autoSharingLoading && (
                  <div className="flex gap-2 mb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        shareLocationLink();
                      }}
                    >
                      <Share2 className="w-4 h-4" />
                      Share Link
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate("/location-history");
                      }}
                    >
                      <History className="w-4 h-4" />
                      View History
                    </Button>
                  </div>
                )}
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>

        <LocationShareDialog
          open={showDialog}
          onOpenChange={setShowDialog}
          onConfirm={startAutoSharingWithTargets}
          loading={autoSharingLoading}
        />
      </div>
    </section>
  );
}

export default Features;

import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Bell,
  Shield,
  Moon,
  Sun,
  Globe,
  UserPlus,
  Trash2,
  Edit2,
  Save,
  ChevronRight,
  LogOut,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useContactPicker } from "@/hooks/useContactPicker";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

const Profile = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { pickContact, loading: contactLoading } = useContactPicker();

  // Profile state
  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+1 234 567 8900",
    country: "us",
  });

  // Emergency contacts
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    { id: "1", name: "Jane Doe", phone: "+1 234 567 8901", relationship: "Spouse" },
    { id: "2", name: "Mike Smith", phone: "+1 234 567 8902", relationship: "Friend" },
  ]);

  // Settings state
  const [settings, setSettings] = useState({
    locationSharing: true,
    crashDetection: true,
    sosNotifications: true,
    arrivalAlerts: true,
    batteryAlerts: true,
    silentSOS: false,
    autoLocationUpdate: true,
  });

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
    toast({
      title: darkMode ? "Light Mode Enabled" : "Dark Mode Enabled",
      description: "Theme preference updated.",
    });
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your profile information has been saved.",
    });
  };

  const handleAddContact = async () => {
    const contact = await pickContact();
    if (contact) {
      const newContact: EmergencyContact = {
        id: Date.now().toString(),
        name: contact.name,
        phone: contact.phone,
        relationship: "Contact",
      };
      setEmergencyContacts([...emergencyContacts, newContact]);
      toast({
        title: "Contact Added",
        description: `${contact.name} has been added to your emergency contacts.`,
      });
    }
  };

  const handleRemoveContact = (id: string) => {
    setEmergencyContacts(emergencyContacts.filter((c) => c.id !== id));
    toast({
      title: "Contact Removed",
      description: "Emergency contact has been removed.",
    });
  };

  const handleSettingChange = (key: keyof typeof settings) => {
    setSettings({ ...settings, [key]: !settings[key] });
    toast({
      title: "Setting Updated",
      description: `${key.replace(/([A-Z])/g, " $1").trim()} has been ${settings[key] ? "disabled" : "enabled"}.`,
    });
  };

  const countries = [
    { value: "us", label: "United States (+1)" },
    { value: "uk", label: "United Kingdom (+44)" },
    { value: "ca", label: "Canada (+1)" },
    { value: "au", label: "Australia (+61)" },
    { value: "de", label: "Germany (+49)" },
    { value: "fr", label: "France (+33)" },
    { value: "in", label: "India (+91)" },
    { value: "jp", label: "Japan (+81)" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Profile & Settings</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl space-y-8">
        {/* Profile Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-6 border border-border shadow-soft"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                <User className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Personal Information</h2>
                <p className="text-sm text-muted-foreground">Manage your profile details</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
            >
              {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit2 className="h-4 w-4 mr-2" />}
              {isEditing ? "Save" : "Edit"}
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-muted-foreground">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-muted-foreground">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-muted-foreground">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  disabled={!isEditing}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country" className="text-muted-foreground">Country</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                <Select
                  value={profile.country}
                  onValueChange={(value) => setProfile({ ...profile, country: value })}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="pl-10">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.value} value={country.value}>
                        {country.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Emergency Contacts Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl p-6 border border-border shadow-soft"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
                <Phone className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Emergency Contacts</h2>
                <p className="text-sm text-muted-foreground">People to notify in emergencies</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddContact}
              disabled={contactLoading}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {contactLoading ? "Loading..." : "Add"}
            </Button>
          </div>

          <div className="space-y-3">
            {emergencyContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    {contact.relationship}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleRemoveContact(contact.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {emergencyContacts.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No emergency contacts added yet. Add contacts to notify them during emergencies.
              </p>
            )}
          </div>
        </motion.section>

        {/* Safety Settings */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl p-6 border border-border shadow-soft"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Safety Settings</h2>
              <p className="text-sm text-muted-foreground">Configure your safety features</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Location Sharing</p>
                  <p className="text-sm text-muted-foreground">Share location with emergency contacts</p>
                </div>
              </div>
              <Switch
                checked={settings.locationSharing}
                onCheckedChange={() => handleSettingChange("locationSharing")}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Crash Detection</p>
                  <p className="text-sm text-muted-foreground">Auto-detect crashes and alert contacts</p>
                </div>
              </div>
              <Switch
                checked={settings.crashDetection}
                onCheckedChange={() => handleSettingChange("crashDetection")}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Silent SOS</p>
                  <p className="text-sm text-muted-foreground">Send alerts without sound or vibration</p>
                </div>
              </div>
              <Switch
                checked={settings.silentSOS}
                onCheckedChange={() => handleSettingChange("silentSOS")}
              />
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Auto Location Updates</p>
                  <p className="text-sm text-muted-foreground">Update location every 10 minutes</p>
                </div>
              </div>
              <Switch
                checked={settings.autoLocationUpdate}
                onCheckedChange={() => handleSettingChange("autoLocationUpdate")}
              />
            </div>
          </div>
        </motion.section>

        {/* Notification Settings */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl p-6 border border-border shadow-soft"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
              <p className="text-sm text-muted-foreground">Manage your alert preferences</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div>
                <p className="font-medium text-foreground">SOS Notifications</p>
                <p className="text-sm text-muted-foreground">Get notified when SOS is triggered</p>
              </div>
              <Switch
                checked={settings.sosNotifications}
                onCheckedChange={() => handleSettingChange("sosNotifications")}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-border">
              <div>
                <p className="font-medium text-foreground">Arrival Alerts</p>
                <p className="text-sm text-muted-foreground">Notify contacts when you arrive safely</p>
              </div>
              <Switch
                checked={settings.arrivalAlerts}
                onCheckedChange={() => handleSettingChange("arrivalAlerts")}
              />
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-foreground">Battery Alerts</p>
                <p className="text-sm text-muted-foreground">Alert when battery is critically low</p>
              </div>
              <Switch
                checked={settings.batteryAlerts}
                onCheckedChange={() => handleSettingChange("batteryAlerts")}
              />
            </div>
          </div>
        </motion.section>

        {/* More Options */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-2xl border border-border shadow-soft overflow-hidden"
        >
          <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors border-b border-border">
            <div className="flex items-center gap-3">
              <HelpCircle className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Help & Support</span>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>

          <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors border-b border-border">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Report a Problem</span>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>

          <button className="w-full flex items-center justify-between p-4 hover:bg-destructive/10 transition-colors text-destructive">
            <div className="flex items-center gap-3">
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Log Out</span>
            </div>
            <ChevronRight className="h-5 w-5" />
          </button>
        </motion.section>
      </main>
    </div>
  );
};

export default Profile;

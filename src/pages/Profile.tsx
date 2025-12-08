import { useState, useEffect, FormEvent } from "react";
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
  Plus,
  X,
  Loader2,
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
import { supabase } from "@/integrations/supabase/client";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  relationship: string | null;
}

const RELATIONSHIP_OPTIONS = [
  { value: "family", label: "Family" },
  { value: "friend", label: "Friend" },
  { value: "work", label: "Work" },
  { value: "neighbor", label: "Neighbor" },
  { value: "other", label: "Other" },
];

function Profile() {
  const [darkMode, setDarkMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { pickContact, loading: contactLoading } = useContactPicker();
  
  // Emergency contacts state
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "", email: "", relationship: "family" });
  const [savingContact, setSavingContact] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [editContact, setEditContact] = useState({ name: "", phone: "", email: "", relationship: "family" });
  const [relationshipFilter, setRelationshipFilter] = useState<string>("all");

  // Filtered contacts
  const filteredContacts = relationshipFilter === "all" 
    ? emergencyContacts 
    : emergencyContacts.filter(c => c.relationship === relationshipFilter);

  // Profile state
  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+1 234 567 8900",
    country: "us",
  });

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

  // Fetch emergency contacts from Supabase
  const fetchEmergencyContacts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setContactsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("emergency_contacts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setEmergencyContacts(data || []);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      toast({
        title: "Error",
        description: "Failed to load emergency contacts.",
        variant: "destructive",
      });
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmergencyContacts();
  }, []);

  const handleAddContactFromPicker = async () => {
    const contact = await pickContact();
    if (contact) {
      await saveNewContact(contact.name, contact.phone, "", "family");
    }
  };

  const saveNewContact = async (name: string, phone: string, email: string, relationship: string) => {
    setSavingContact(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "Please log in to add emergency contacts.",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase
        .from("emergency_contacts")
        .insert({
          user_id: user.id,
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          relationship: relationship,
        })
        .select()
        .single();

      if (error) throw error;

      setEmergencyContacts([data, ...emergencyContacts]);
      setNewContact({ name: "", phone: "", email: "", relationship: "family" });
      setShowAddForm(false);
      toast({
        title: "Contact Added",
        description: `${name} has been added to your emergency contacts.`,
      });
    } catch (error) {
      console.error("Error adding contact:", error);
      toast({
        title: "Error",
        description: "Failed to add emergency contact.",
        variant: "destructive",
      });
    } finally {
      setSavingContact(false);
    }
  };

  const handleSubmitNewContact = async (e: FormEvent) => {
    e.preventDefault();
    if (!newContact.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a name for the contact.",
        variant: "destructive",
      });
      return;
    }
    await saveNewContact(newContact.name, newContact.phone, newContact.email, newContact.relationship);
  };

  const handleRemoveContact = async (id: string) => {
    try {
      const { error } = await supabase
        .from("emergency_contacts")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setEmergencyContacts(emergencyContacts.filter((c) => c.id !== id));
      toast({
        title: "Contact Removed",
        description: "Emergency contact has been removed.",
      });
    } catch (error) {
      console.error("Error removing contact:", error);
      toast({
        title: "Error",
        description: "Failed to remove emergency contact.",
        variant: "destructive",
      });
    }
  };

  const handleStartEdit = (contact: EmergencyContact) => {
    setEditingContactId(contact.id);
    setEditContact({
      name: contact.name,
      phone: contact.phone || "",
      email: contact.email || "",
      relationship: contact.relationship || "other",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingContactId || !editContact.name.trim()) return;

    try {
      const { error } = await supabase
        .from("emergency_contacts")
        .update({
          name: editContact.name.trim(),
          phone: editContact.phone.trim() || null,
          email: editContact.email.trim() || null,
          relationship: editContact.relationship,
        })
        .eq("id", editingContactId);

      if (error) throw error;

      setEmergencyContacts(
        emergencyContacts.map((c) =>
          c.id === editingContactId
            ? { ...c, name: editContact.name.trim(), phone: editContact.phone.trim() || null, email: editContact.email.trim() || null, relationship: editContact.relationship }
            : c
        )
      );
      setEditingContactId(null);
      toast({
        title: "Contact Updated",
        description: "Emergency contact has been updated.",
      });
    } catch (error) {
      console.error("Error updating contact:", error);
      toast({
        title: "Error",
        description: "Failed to update emergency contact.",
        variant: "destructive",
      });
    }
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
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
                <Phone className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Emergency Contacts</h2>
                <p className="text-sm text-muted-foreground">People to notify in emergencies</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddContactFromPicker}
                disabled={contactLoading}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {contactLoading ? "Loading..." : "Import"}
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => setShowAddForm(!showAddForm)}
              >
                {showAddForm ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                {showAddForm ? "Cancel" : "Add"}
              </Button>
            </div>
          </div>

          {/* Filter */}
          <div className="mb-4">
            <Select value={relationshipFilter} onValueChange={setRelationshipFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by relationship" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Contacts</SelectItem>
                {RELATIONSHIP_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Add Contact Form */}
          {showAddForm && (
            <form onSubmit={handleSubmitNewContact} className="mb-4 p-4 bg-secondary/30 rounded-xl space-y-3">
              <div className="space-y-2">
                <Label htmlFor="new-name" className="text-muted-foreground">Name *</Label>
                <Input
                  id="new-name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="Contact name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-phone" className="text-muted-foreground">Phone</Label>
                <Input
                  id="new-phone"
                  type="tel"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-email" className="text-muted-foreground">Email</Label>
                <Input
                  id="new-email"
                  type="email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  placeholder="contact@email.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-relationship" className="text-muted-foreground">Relationship</Label>
                <Select
                  value={newContact.relationship}
                  onValueChange={(value) => setNewContact({ ...newContact, relationship: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    {RELATIONSHIP_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={savingContact} className="w-full">
                {savingContact ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                {savingContact ? "Saving..." : "Add Contact"}
              </Button>
            </form>
          )}

          <div className="space-y-3">
            {contactsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="p-4 bg-secondary/50 rounded-xl"
                  >
                    {editingContactId === contact.id ? (
                      <div className="space-y-3">
                        <Input
                          value={editContact.name}
                          onChange={(e) => setEditContact({ ...editContact, name: e.target.value })}
                          placeholder="Name"
                        />
                        <Input
                          type="tel"
                          value={editContact.phone}
                          onChange={(e) => setEditContact({ ...editContact, phone: e.target.value })}
                          placeholder="Phone"
                        />
                        <Input
                          type="email"
                          value={editContact.email}
                          onChange={(e) => setEditContact({ ...editContact, email: e.target.value })}
                          placeholder="Email"
                        />
                        <Select
                          value={editContact.relationship}
                          onValueChange={(value) => setEditContact({ ...editContact, relationship: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            {RELATIONSHIP_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveEdit}>
                            <Save className="h-4 w-4 mr-1" /> Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingContactId(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-foreground">{contact.name}</p>
                              {contact.relationship && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">
                                  {contact.relationship}
                                </span>
                              )}
                            </div>
                            {contact.phone && <p className="text-sm text-muted-foreground">{contact.phone}</p>}
                            {contact.email && <p className="text-sm text-muted-foreground">{contact.email}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleStartEdit(contact)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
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
                    )}
                  </div>
                ))}
                {filteredContacts.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    {relationshipFilter === "all" 
                      ? "No emergency contacts added yet. Add contacts to notify them during emergencies."
                      : `No ${relationshipFilter} contacts found.`}
                  </p>
                )}
              </>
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
}

export default Profile;

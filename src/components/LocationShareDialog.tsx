import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, User, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ShareTarget {
  id: string;
  name: string;
  type: "group" | "contact";
}

interface LocationShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (targets: ShareTarget[]) => void;
  loading?: boolean;
}

export const LocationShareDialog = ({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: LocationShareDialogProps) => {
  const [groups, setGroups] = useState<ShareTarget[]>([]);
  const [contacts, setContacts] = useState<ShareTarget[]>([]);
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (open) {
      fetchShareTargets();
    }
  }, [open]);

  const fetchShareTargets = async () => {
    setLoadingData(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch groups
      const { data: memberships } = await supabase
        .from("group_members")
        .select("group_id, family_groups(id, name)")
        .eq("user_id", user.id);

      if (memberships) {
        const groupTargets: ShareTarget[] = memberships
          .filter((m) => m.family_groups)
          .map((m) => ({
            id: (m.family_groups as any).id,
            name: (m.family_groups as any).name,
            type: "group" as const,
          }));
        setGroups(groupTargets);
      }

      // Fetch emergency contacts
      const { data: emergencyContacts } = await supabase
        .from("emergency_contacts")
        .select("id, name")
        .eq("user_id", user.id);

      if (emergencyContacts) {
        const contactTargets: ShareTarget[] = emergencyContacts.map((c) => ({
          id: c.id,
          name: c.name,
          type: "contact" as const,
        }));
        setContacts(contactTargets);
      }
    } catch (error) {
      console.error("Error fetching share targets:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const toggleTarget = (id: string) => {
    setSelectedTargets((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const allTargets = [...groups, ...contacts];
    const selected = allTargets.filter((t) => selectedTargets.includes(t.id));
    onConfirm(selected);
    setSelectedTargets([]);
  };

  const hasNoTargets = groups.length === 0 && contacts.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Location With</DialogTitle>
        </DialogHeader>

        {loadingData ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : hasNoTargets ? (
          <div className="py-6 text-center text-muted-foreground">
            <p>No groups or emergency contacts found.</p>
            <p className="text-sm mt-2">
              Create a family group or add emergency contacts first.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groups.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Family Groups
                </h4>
                <div className="space-y-2">
                  {groups.map((group) => (
                    <label
                      key={group.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
                    >
                      <Checkbox
                        checked={selectedTargets.includes(group.id)}
                        onCheckedChange={() => toggleTarget(group.id)}
                      />
                      <span>{group.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {contacts.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Emergency Contacts
                </h4>
                <div className="space-y-2">
                  {contacts.map((contact) => (
                    <label
                      key={contact.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-secondary/50 cursor-pointer transition-colors"
                    >
                      <Checkbox
                        checked={selectedTargets.includes(contact.id)}
                        onCheckedChange={() => toggleTarget(contact.id)}
                      />
                      <span>{contact.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={handleConfirm}
              disabled={selectedTargets.length === 0 || loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                `Share with ${selectedTargets.length} selected`
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
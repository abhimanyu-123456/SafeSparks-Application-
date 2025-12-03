import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useLocationSharing } from "@/hooks/useLocationSharing";
import FamilyMap from "@/components/FamilyMap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  MapPin,
  Users,
  Play,
  Square,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";

const LiveMap = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [currentGroupId, setCurrentGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [copied, setCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { memberLocations, isSharing, startSharing, stopSharing } =
    useLocationSharing(currentGroupId, user?.id || null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      } else {
        // Check if user has existing groups
        fetchUserGroups(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchUserGroups = async (userId: string) => {
    const { data, error } = await supabase
      .from("group_members")
      .select("group_id, family_groups(id, name)")
      .eq("user_id", userId)
      .limit(1);

    if (data && data.length > 0) {
      setCurrentGroupId(data[0].group_id);
    }
  };

  const createGroup = async () => {
    if (!user || !groupName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a group name",
        variant: "destructive",
      });
      return;
    }

    const { data: group, error: groupError } = await supabase
      .from("family_groups")
      .insert({
        name: groupName,
        created_by: user.id,
      })
      .select()
      .single();

    if (groupError) {
      toast({
        title: "Error",
        description: groupError.message,
        variant: "destructive",
      });
      return;
    }

    // Add creator as member
    const { error: memberError } = await supabase
      .from("group_members")
      .insert({
        group_id: group.id,
        user_id: user.id,
        display_name: displayName || user.email?.split("@")[0] || "User",
      });

    if (memberError) {
      toast({
        title: "Error",
        description: memberError.message,
        variant: "destructive",
      });
      return;
    }

    setCurrentGroupId(group.id);
    setDialogOpen(false);
    toast({
      title: "Group Created",
      description: `"${groupName}" has been created. Share the group ID to invite members.`,
    });
  };

  const joinGroup = async () => {
    if (!user || !joinCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter a group ID",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase
      .from("group_members")
      .insert({
        group_id: joinCode,
        user_id: user.id,
        display_name: displayName || user.email?.split("@")[0] || "User",
      });

    if (error) {
      toast({
        title: "Error",
        description: error.message.includes("duplicate")
          ? "You're already in this group"
          : "Invalid group ID",
        variant: "destructive",
      });
      return;
    }

    setCurrentGroupId(joinCode);
    setDialogOpen(false);
    toast({
      title: "Joined Group",
      description: "You've successfully joined the group",
    });
  };

  const copyGroupId = () => {
    if (currentGroupId) {
      navigator.clipboard.writeText(currentGroupId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Group ID copied to clipboard",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-orange-950/20">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back</span>
          </Link>

          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-500" />
            Live Location
          </h1>

          <div className="w-20" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {!currentGroupId ? (
          /* No Group - Show setup options */
          <Card className="max-w-md mx-auto border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-500" />
                Join or Create a Family Group
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                Create a new family group or join an existing one to start sharing locations.
              </p>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Your Display Name</Label>
                  <Input
                    placeholder="Enter your name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Create New Group</Label>
                  <Input
                    placeholder="Family group name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                  />
                  <Button
                    onClick={createGroup}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Group
                  </Button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Join Existing Group</Label>
                  <Input
                    placeholder="Enter group ID"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                  />
                  <Button onClick={joinGroup} variant="outline" className="w-full">
                    <Users className="w-4 h-4 mr-2" />
                    Join Group
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Has Group - Show map and controls */
          <div className="space-y-4">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  onClick={isSharing ? stopSharing : startSharing}
                  className={
                    isSharing
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-gradient-to-r from-orange-500 to-orange-600"
                  }
                >
                  {isSharing ? (
                    <>
                      <Square className="w-4 h-4 mr-2" />
                      Stop Sharing
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Start Sharing
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyGroupId}
                  title="Copy Group ID"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>{Object.keys(memberLocations).length} members online</span>
              </div>
            </div>

            {/* Map */}
            <div className="h-[calc(100vh-250px)] min-h-[400px] rounded-xl overflow-hidden border border-border/50 shadow-lg">
              <FamilyMap members={memberLocations} currentUserId={user?.id} />
            </div>

            {/* Member list */}
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader className="py-3">
                <CardTitle className="text-base">Group Members</CardTitle>
              </CardHeader>
              <CardContent className="py-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {Object.values(memberLocations).map((member) => (
                    <div
                      key={member.user_id}
                      className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          member.user_id === user?.id
                            ? "bg-green-500"
                            : "bg-blue-500"
                        }`}
                      />
                      <span className="text-sm truncate">{member.display_name}</span>
                    </div>
                  ))}
                  {Object.keys(memberLocations).length === 0 && (
                    <p className="text-sm text-muted-foreground col-span-full">
                      No members sharing location yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default LiveMap;

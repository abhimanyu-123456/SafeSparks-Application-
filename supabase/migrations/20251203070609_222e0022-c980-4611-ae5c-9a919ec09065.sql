-- Create family groups table
CREATE TABLE public.family_groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create group members table
CREATE TABLE public.group_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.family_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  display_name TEXT NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Create user locations table for real-time tracking
CREATE TABLE public.user_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  group_id UUID NOT NULL REFERENCES public.family_groups(id) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL,
  lon DOUBLE PRECISION NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, group_id)
);

-- Enable RLS
ALTER TABLE public.family_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for family_groups
CREATE POLICY "Users can view groups they belong to"
ON public.family_groups FOR SELECT
USING (
  id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  OR created_by = auth.uid()
);

CREATE POLICY "Users can create groups"
ON public.family_groups FOR INSERT
WITH CHECK (created_by = auth.uid());

-- RLS Policies for group_members
CREATE POLICY "Members can view group members"
ON public.group_members FOR SELECT
USING (
  group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
);

CREATE POLICY "Group creators can add members"
ON public.group_members FOR INSERT
WITH CHECK (
  group_id IN (SELECT id FROM public.family_groups WHERE created_by = auth.uid())
  OR user_id = auth.uid()
);

-- RLS Policies for user_locations
CREATE POLICY "Group members can view locations"
ON public.user_locations FOR SELECT
USING (
  group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
);

CREATE POLICY "Users can update their own location"
ON public.user_locations FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their location"
ON public.user_locations FOR UPDATE
USING (user_id = auth.uid());

-- Enable realtime for locations
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_locations;

-- Set replica identity for realtime updates
ALTER TABLE public.user_locations REPLICA IDENTITY FULL;
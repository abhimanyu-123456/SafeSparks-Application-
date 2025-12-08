-- Drop existing problematic policies
DROP POLICY IF EXISTS "Members can view group members" ON public.group_members;
DROP POLICY IF EXISTS "Group creators can add members" ON public.group_members;

-- Create security definer function to get user's group IDs without triggering RLS
CREATE OR REPLACE FUNCTION public.get_user_group_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT group_id FROM public.group_members WHERE user_id = _user_id
$$;

-- Create security definer function to check if user created a group
CREATE OR REPLACE FUNCTION public.is_group_creator(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.family_groups 
    WHERE id = _group_id AND created_by = _user_id
  )
$$;

-- Recreate SELECT policy using the function
CREATE POLICY "Members can view group members"
ON public.group_members
FOR SELECT
USING (group_id IN (SELECT public.get_user_group_ids(auth.uid())));

-- Recreate INSERT policy using the function
CREATE POLICY "Group creators can add members"
ON public.group_members
FOR INSERT
WITH CHECK (
  public.is_group_creator(auth.uid(), group_id) OR user_id = auth.uid()
);
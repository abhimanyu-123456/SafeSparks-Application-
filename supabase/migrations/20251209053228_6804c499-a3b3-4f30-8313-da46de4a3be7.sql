-- Add unique constraint on location_shares for user_id and target_id
ALTER TABLE public.location_shares 
ADD CONSTRAINT location_shares_user_target_unique UNIQUE (user_id, target_id);
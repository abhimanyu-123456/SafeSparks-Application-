-- Add relationship column to emergency_contacts
ALTER TABLE public.emergency_contacts 
ADD COLUMN relationship text DEFAULT 'other';
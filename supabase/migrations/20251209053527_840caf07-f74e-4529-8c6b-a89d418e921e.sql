-- Create location_history table to track user location over time
CREATE TABLE public.location_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lon DOUBLE PRECISION NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.location_history ENABLE ROW LEVEL SECURITY;

-- Users can view their own location history
CREATE POLICY "Users can view their own location history"
ON public.location_history
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own location history
CREATE POLICY "Users can insert their own location history"
ON public.location_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own location history
CREATE POLICY "Users can delete their own location history"
ON public.location_history
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for efficient querying by user and time
CREATE INDEX idx_location_history_user_time ON public.location_history (user_id, recorded_at DESC);

-- Enable realtime for location_history
ALTER PUBLICATION supabase_realtime ADD TABLE public.location_history;
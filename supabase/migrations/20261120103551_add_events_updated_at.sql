ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS events_status_updated_at_idx
ON public.events (status, updated_at);
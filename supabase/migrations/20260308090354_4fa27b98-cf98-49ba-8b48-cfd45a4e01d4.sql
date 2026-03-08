ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS monetization_code text DEFAULT NULL;
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS code_sent_at timestamp with time zone DEFAULT NULL;
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS code_verified boolean DEFAULT false;
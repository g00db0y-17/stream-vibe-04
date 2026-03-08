
-- Platform settings table for admin-configured values
CREATE TABLE public.platform_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed for code verification)
CREATE POLICY "Anyone can read settings" ON public.platform_settings FOR SELECT USING (true);

-- Only admins can modify (via has_role function)
CREATE POLICY "Admins can manage settings" ON public.platform_settings FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Insert default monetization code
INSERT INTO public.platform_settings (key, value) VALUES ('monetization_secret_code', 'STREAM2026');

-- Add monetization application fields
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS application_status text NOT NULL DEFAULT 'none';
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS application_date timestamptz;
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS channel_name text;
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS channel_description text;
ALTER TABLE public.monetization ADD COLUMN IF NOT EXISTS content_type text;

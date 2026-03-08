
-- Channel subscriptions
CREATE TABLE public.channel_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid NOT NULL,
  channel_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(subscriber_id, channel_id)
);
ALTER TABLE public.channel_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view subscriptions" ON public.channel_subscriptions FOR SELECT USING (true);
CREATE POLICY "Users can subscribe" ON public.channel_subscriptions FOR INSERT WITH CHECK (auth.uid() = subscriber_id);
CREATE POLICY "Users can unsubscribe" ON public.channel_subscriptions FOR DELETE USING (auth.uid() = subscriber_id);

-- Monetization settings per channel
CREATE TABLE public.monetization (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  is_monetized boolean NOT NULL DEFAULT false,
  google_ads_enabled boolean NOT NULL DEFAULT false,
  total_earnings numeric NOT NULL DEFAULT 0,
  play_button_level text NOT NULL DEFAULT 'none',
  subscriber_milestone integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);
ALTER TABLE public.monetization ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own monetization" ON public.monetization FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own monetization" ON public.monetization FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own monetization" ON public.monetization FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all monetization" ON public.monetization FOR SELECT USING (true);

-- Copyright strikes
CREATE TABLE public.copyright_strikes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id uuid NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reported_user_id uuid NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  appeal_text text,
  appeal_status text DEFAULT 'none',
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
ALTER TABLE public.copyright_strikes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own strikes" ON public.copyright_strikes FOR SELECT USING (auth.uid() = reported_user_id OR auth.uid() = reporter_id);
CREATE POLICY "Users can report copyright" ON public.copyright_strikes FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Users can appeal own strikes" ON public.copyright_strikes FOR UPDATE USING (auth.uid() = reported_user_id);

-- Channel bans
CREATE TABLE public.channel_bans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  reason text NOT NULL DEFAULT 'Three copyright strikes',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  lifted_at timestamptz,
  UNIQUE(user_id)
);
ALTER TABLE public.channel_bans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own ban status" ON public.channel_bans FOR SELECT USING (auth.uid() = user_id);

-- Support tickets
CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  status text NOT NULL DEFAULT 'open',
  priority text NOT NULL DEFAULT 'medium',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own tickets" ON public.support_tickets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create tickets" ON public.support_tickets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tickets" ON public.support_tickets FOR UPDATE USING (auth.uid() = user_id);

-- Support messages
CREATE TABLE public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  message text NOT NULL,
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view messages for their tickets" ON public.support_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.support_tickets WHERE id = ticket_id AND user_id = auth.uid())
);
CREATE POLICY "Users can send messages" ON public.support_messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- User roles for admin
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- Add banner_url to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS banner_url text;

-- Function to get subscriber count
CREATE OR REPLACE FUNCTION public.get_subscriber_count(_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM public.channel_subscriptions WHERE channel_id = _user_id
$$;

-- Auto create monetization row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  INSERT INTO public.monetization (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$;

-- Enable realtime for support messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.support_messages;

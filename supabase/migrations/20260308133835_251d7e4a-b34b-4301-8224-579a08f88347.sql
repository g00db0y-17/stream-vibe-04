
CREATE TABLE public.premieres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  video_id uuid REFERENCES public.videos(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  scheduled_at timestamp with time zone NOT NULL,
  status text NOT NULL DEFAULT 'upcoming',
  reminder_count integer NOT NULL DEFAULT 0,
  live_viewer_count integer NOT NULL DEFAULT 0,
  chat_enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.premieres ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all premieres" ON public.premieres FOR SELECT USING (true);
CREATE POLICY "Users can create own premieres" ON public.premieres FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own premieres" ON public.premieres FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own premieres" ON public.premieres FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE public.premiere_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  premiere_id uuid NOT NULL REFERENCES public.premieres(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(premiere_id, user_id)
);

ALTER TABLE public.premiere_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reminder counts" ON public.premiere_reminders FOR SELECT USING (true);
CREATE POLICY "Users can set reminders" ON public.premiere_reminders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove reminders" ON public.premiere_reminders FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE public.premiere_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  premiere_id uuid NOT NULL REFERENCES public.premieres(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  message text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.premiere_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view premiere messages" ON public.premiere_messages FOR SELECT USING (true);
CREATE POLICY "Auth users can send messages" ON public.premiere_messages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own messages" ON public.premiere_messages FOR DELETE USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.premiere_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.premieres;

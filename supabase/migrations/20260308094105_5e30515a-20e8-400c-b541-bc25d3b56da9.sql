
-- Watch party rooms
CREATE TABLE public.watch_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  host_id UUID NOT NULL,
  video_id UUID REFERENCES public.videos(id) ON DELETE CASCADE,
  is_public BOOLEAN NOT NULL DEFAULT true,
  invite_code TEXT NOT NULL UNIQUE,
  current_time_seconds NUMERIC NOT NULL DEFAULT 0,
  is_playing BOOLEAN NOT NULL DEFAULT false,
  max_participants INTEGER NOT NULL DEFAULT 20,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.watch_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view public rooms" ON public.watch_rooms FOR SELECT USING (is_public OR host_id = auth.uid());
CREATE POLICY "Authenticated can create rooms" ON public.watch_rooms FOR INSERT TO authenticated WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Host can update room" ON public.watch_rooms FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "Host can delete room" ON public.watch_rooms FOR DELETE USING (auth.uid() = host_id);

-- Watch room messages
CREATE TABLE public.watch_room_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.watch_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.watch_room_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone in room can view messages" ON public.watch_room_messages FOR SELECT USING (true);
CREATE POLICY "Authenticated can send messages" ON public.watch_room_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Creator donations
CREATE TABLE public.creator_donations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL,
  donor_id UUID,
  donor_name TEXT,
  amount NUMERIC NOT NULL,
  message TEXT,
  method TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.creator_donations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Creators can view own donations" ON public.creator_donations FOR SELECT USING (auth.uid() = creator_id OR auth.uid() = donor_id);
CREATE POLICY "Anyone can donate" ON public.creator_donations FOR INSERT TO authenticated WITH CHECK (auth.uid() = donor_id);
CREATE POLICY "Admins can view all donations" ON public.creator_donations FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Enable realtime for watch rooms
ALTER PUBLICATION supabase_realtime ADD TABLE public.watch_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.watch_room_messages;

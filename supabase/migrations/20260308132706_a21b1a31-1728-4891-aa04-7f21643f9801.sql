
-- Fan club posts (exclusive content)
CREATE TABLE public.fan_club_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  media_url TEXT,
  media_type TEXT DEFAULT 'text',
  likes INTEGER NOT NULL DEFAULT 0,
  comments_count INTEGER NOT NULL DEFAULT 0,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.fan_club_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view fan club posts" ON public.fan_club_posts FOR SELECT USING (true);
CREATE POLICY "Creators can create posts" ON public.fan_club_posts FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Creators can update own posts" ON public.fan_club_posts FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY "Creators can delete own posts" ON public.fan_club_posts FOR DELETE USING (auth.uid() = creator_id);

-- Fan club memberships
CREATE TABLE public.fan_club_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  club_owner_id UUID NOT NULL,
  member_id UUID NOT NULL,
  tier TEXT NOT NULL DEFAULT 'bronze',
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  messages_count INTEGER NOT NULL DEFAULT 0,
  UNIQUE(club_owner_id, member_id)
);

ALTER TABLE public.fan_club_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view fan club members" ON public.fan_club_members FOR SELECT USING (true);
CREATE POLICY "Users can join clubs" ON public.fan_club_members FOR INSERT WITH CHECK (auth.uid() = member_id);
CREATE POLICY "Members can leave" ON public.fan_club_members FOR DELETE USING (auth.uid() = member_id OR auth.uid() = club_owner_id);
CREATE POLICY "Owner can update members" ON public.fan_club_members FOR UPDATE USING (auth.uid() = club_owner_id);

-- Fan club chat rooms
CREATE TABLE public.fan_club_chat_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.fan_club_chat_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view chat rooms" ON public.fan_club_chat_rooms FOR SELECT USING (true);
CREATE POLICY "Owner can manage rooms" ON public.fan_club_chat_rooms FOR ALL USING (auth.uid() = owner_id);

-- Fan club chat messages
CREATE TABLE public.fan_club_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.fan_club_chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.fan_club_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view messages" ON public.fan_club_messages FOR SELECT USING (true);
CREATE POLICY "Authenticated can send messages" ON public.fan_club_messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can delete own messages" ON public.fan_club_messages FOR DELETE USING (auth.uid() = sender_id);

-- Enable realtime for chat messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.fan_club_messages;

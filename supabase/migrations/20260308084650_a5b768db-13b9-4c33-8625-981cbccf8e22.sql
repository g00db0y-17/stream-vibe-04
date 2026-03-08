
-- Create shorts table
CREATE TABLE public.shorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  video_url text NOT NULL,
  thumbnail_url text,
  duration text,
  views integer NOT NULL DEFAULT 0,
  likes integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  category text NOT NULL DEFAULT 'Uncategorized',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shorts ENABLE ROW LEVEL SECURITY;

-- Everyone can view published shorts
CREATE POLICY "Shorts are viewable by everyone"
ON public.shorts FOR SELECT
TO authenticated, anon
USING (true);

-- Users can insert their own shorts
CREATE POLICY "Users can insert their own shorts"
ON public.shorts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own shorts
CREATE POLICY "Users can update their own shorts"
ON public.shorts FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Users can delete their own shorts
CREATE POLICY "Users can delete their own shorts"
ON public.shorts FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Admins can manage all shorts
CREATE POLICY "Admins can manage all shorts"
ON public.shorts FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

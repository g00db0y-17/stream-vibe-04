
-- Create audio_library table
CREATE TABLE public.audio_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL DEFAULT 'Unknown',
  genre TEXT NOT NULL DEFAULT 'Uncategorized',
  mood TEXT NOT NULL DEFAULT 'Neutral',
  type TEXT NOT NULL DEFAULT 'music',
  duration TEXT,
  audio_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  uploaded_by UUID
);

-- Enable RLS
ALTER TABLE public.audio_library ENABLE ROW LEVEL SECURITY;

-- Anyone can view active audio tracks
CREATE POLICY "Anyone can view active audio" ON public.audio_library
  FOR SELECT USING (is_active = true);

-- Admins can manage all audio
CREATE POLICY "Admins can manage audio library" ON public.audio_library
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public) VALUES ('audio-library', 'audio-library', true);

-- Storage policies for audio-library bucket
CREATE POLICY "Anyone can view audio files" ON storage.objects
  FOR SELECT USING (bucket_id = 'audio-library');

CREATE POLICY "Admins can upload audio files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'audio-library' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete audio files" ON storage.objects
  FOR DELETE USING (bucket_id = 'audio-library' AND has_role(auth.uid(), 'admin'::app_role));

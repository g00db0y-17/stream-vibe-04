INSERT INTO storage.buckets (id, name, public) VALUES ('verification-docs', 'verification-docs', false) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload verification docs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can view own verification docs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Admins can view all verification docs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'verification-docs' AND public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.verification_requests ADD COLUMN IF NOT EXISTS document_type text DEFAULT 'nid';
ALTER TABLE public.verification_requests ADD COLUMN IF NOT EXISTS total_views integer DEFAULT 0;
ALTER TABLE public.verification_requests ADD COLUMN IF NOT EXISTS total_subscribers integer DEFAULT 0;
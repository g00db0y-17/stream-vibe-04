
CREATE TABLE public.banned_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  value text NOT NULL,
  type text NOT NULL DEFAULT 'ip',
  reason text DEFAULT '',
  banned_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.banned_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage banned entries"
  ON public.banned_entries FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

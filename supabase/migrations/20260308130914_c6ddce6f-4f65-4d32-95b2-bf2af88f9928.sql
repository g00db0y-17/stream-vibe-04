
-- Creator earnings table: tracks each earning from course sales
CREATE TABLE public.creator_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL,
  buyer_id uuid,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  amount numeric NOT NULL DEFAULT 0,
  commission_rate numeric NOT NULL DEFAULT 20,
  commission_amount numeric NOT NULL DEFAULT 0,
  net_amount numeric NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'course',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.creator_earnings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creators can view own earnings"
ON public.creator_earnings FOR SELECT
TO authenticated
USING (auth.uid() = creator_id);

CREATE POLICY "System can insert earnings"
ON public.creator_earnings FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Admins can view all earnings"
ON public.creator_earnings FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Withdrawal requests table
CREATE TABLE public.withdrawal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount numeric NOT NULL,
  fee numeric NOT NULL DEFAULT 1,
  net_amount numeric NOT NULL,
  method text NOT NULL DEFAULT 'bkash',
  status text NOT NULL DEFAULT 'pending',
  reference_number text,
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own withdrawals"
ON public.withdrawal_requests FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create withdrawals"
ON public.withdrawal_requests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can manage all withdrawals"
ON public.withdrawal_requests FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

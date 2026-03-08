
-- Boost campaigns table
CREATE TABLE public.boost_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'video',
  content_id UUID NOT NULL,
  content_title TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT 'views',
  status TEXT NOT NULL DEFAULT 'pending',
  duration_days INTEGER NOT NULL DEFAULT 1,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  daily_budget NUMERIC NOT NULL DEFAULT 0,
  total_budget NUMERIC NOT NULL DEFAULT 0,
  budget_spent NUMERIC NOT NULL DEFAULT 0,
  pricing_model TEXT NOT NULL DEFAULT 'cpv',
  target_countries TEXT[] DEFAULT '{}',
  target_age_groups TEXT[] DEFAULT '{}',
  target_languages TEXT[] DEFAULT '{}',
  target_interests TEXT[] DEFAULT '{}',
  target_devices TEXT[] DEFAULT '{}',
  impressions INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  engagements INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  payment_amount NUMERIC NOT NULL DEFAULT 0,
  admin_note TEXT,
  rejected_reason TEXT,
  commission_rate NUMERIC NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.boost_campaigns ENABLE ROW LEVEL SECURITY;

-- Users can view their own campaigns
CREATE POLICY "Users can view own campaigns" ON public.boost_campaigns
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Users can create campaigns
CREATE POLICY "Users can create campaigns" ON public.boost_campaigns
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update own campaigns
CREATE POLICY "Users can update own campaigns" ON public.boost_campaigns
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Admins can manage all campaigns
CREATE POLICY "Admins can manage all campaigns" ON public.boost_campaigns
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Boost campaign payments table
CREATE TABLE public.boost_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.boost_campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  amount NUMERIC NOT NULL,
  method TEXT NOT NULL DEFAULT 'stripe',
  status TEXT NOT NULL DEFAULT 'pending',
  reference_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.boost_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own boost payments" ON public.boost_payments
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create boost payments" ON public.boost_payments
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all boost payments" ON public.boost_payments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));


-- Fix overly permissive INSERT policy on creator_earnings
DROP POLICY "System can insert earnings" ON public.creator_earnings;

CREATE POLICY "Authenticated can insert earnings"
ON public.creator_earnings FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = buyer_id OR auth.uid() = creator_id);

ALTER TABLE public.listings ADD COLUMN expires_at date DEFAULT (current_date + 14);
UPDATE public.listings SET expires_at = (created_at::date + 14) WHERE expires_at IS NULL;
DROP POLICY "public read active listings" ON public.listings;
CREATE POLICY "public read active listings" ON public.listings FOR SELECT TO anon, authenticated USING (status = 'active' AND quantity > 0 AND (expires_at IS NULL OR expires_at >= current_date));
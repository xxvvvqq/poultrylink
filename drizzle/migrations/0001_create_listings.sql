CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  farm_id uuid NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  product_type text NOT NULL,
  title text NOT NULL,
  description text,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit text NOT NULL DEFAULT 'birds',
  price numeric(12,2),
  available_from date,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','sold_out')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active listings" ON public.listings FOR SELECT TO anon, authenticated USING (status = 'active' AND quantity > 0);
CREATE POLICY "owner read listings" ON public.listings FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "owner insert listings" ON public.listings FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id AND public.has_role(auth.uid(),'farmer') AND EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "owner update listings" ON public.listings FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "owner delete listings" ON public.listings FOR DELETE TO authenticated USING (auth.uid() = owner_id);
CREATE OR REPLACE FUNCTION public.listings_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
begin
  new.updated_at := now();
  if new.quantity = 0 and new.status = 'active' then new.status := 'sold_out'; end if;
  return new;
end $$;
CREATE TRIGGER listings_touch BEFORE INSERT OR UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.listings_touch();
CREATE INDEX listings_owner_idx ON public.listings(owner_id);
CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  request_type text NOT NULL DEFAULT 'teklif',
  from_city text NOT NULL,
  from_district text,
  to_city text NOT NULL,
  cargo_type text NOT NULL,
  weight text,
  full_name text NOT NULL,
  phone text NOT NULL,
  note text
);
GRANT INSERT ON public.quote_requests TO anon, authenticated;
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit quote request" ON public.quote_requests FOR INSERT TO anon, authenticated
WITH CHECK (char_length(full_name) BETWEEN 2 AND 100 AND char_length(phone) BETWEEN 7 AND 20 AND char_length(from_city) <= 60 AND char_length(to_city) <= 60 AND char_length(coalesce(note,'')) <= 1000);
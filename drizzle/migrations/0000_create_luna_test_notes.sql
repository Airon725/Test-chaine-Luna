CREATE TABLE public.test_notes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 text text NOT NULL CHECK (char_length(btrim(text)) BETWEEN 1 AND 1000),
 note_date date NOT NULL CHECK (note_date BETWEEN DATE '1900-01-01' AND DATE '2100-12-31'),
 done boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.test_notes TO anon, authenticated;
GRANT ALL ON public.test_notes TO service_role;
ALTER TABLE public.test_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Shared test notes read" ON public.test_notes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Shared test notes add" ON public.test_notes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Shared test notes update" ON public.test_notes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Shared test notes delete" ON public.test_notes FOR DELETE TO anon, authenticated USING (true);
CREATE INDEX test_notes_created_at_idx ON public.test_notes (created_at DESC);
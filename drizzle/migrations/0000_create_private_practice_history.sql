CREATE TABLE public.practice_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 concept text NOT NULL,
 question_index integer NOT NULL DEFAULT 0,
 explanation text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX practice_sessions_user_created_idx ON public.practice_sessions(user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.practice_sessions TO authenticated;
GRANT ALL ON public.practice_sessions TO service_role;
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own practice" ON public.practice_sessions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Students save own practice" ON public.practice_sessions FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Students delete own practice" ON public.practice_sessions FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
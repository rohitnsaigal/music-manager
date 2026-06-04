-- Grant authenticated role access to all tables.
-- Required because CREATE TABLE does not automatically grant permissions
-- to the anon/authenticated roles in Supabase.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects       TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tags           TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_tags   TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collaborators  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.folder_scans   TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_settings  TO authenticated;

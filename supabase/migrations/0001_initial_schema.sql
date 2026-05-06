-- ============================================================
-- Music Manager — Initial Schema
-- ============================================================

-- updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- projects
-- ============================================================
CREATE TABLE public.projects (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title               text NOT NULL,
  status              text NOT NULL DEFAULT 'idea'
                        CHECK (status IN ('idea','in_progress','mixing','mastering','released','archived')),
  priority            text NOT NULL DEFAULT 'medium'
                        CHECK (priority IN ('low','medium','high','urgent')),
  bpm                 integer CHECK (bpm BETWEEN 20 AND 300),
  musical_key         text,
  genre               text,
  daw                 text,
  notes               text,
  cover_url           text,
  linked_folder_path  text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_status  ON public.projects(status);
CREATE INDEX idx_projects_updated ON public.projects(updated_at DESC);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "projects: owner full access"
  ON public.projects FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- tags
-- ============================================================
CREATE TABLE public.tags (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name     text NOT NULL,
  color    text NOT NULL DEFAULT '#6366f1',
  UNIQUE (user_id, name)
);

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tags: owner full access"
  ON public.tags FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- project_tags (junction)
-- ============================================================
CREATE TABLE public.project_tags (
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  tag_id     uuid REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, tag_id)
);

ALTER TABLE public.project_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "project_tags: owner full access"
  ON public.project_tags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE id = project_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- collaborators
-- ============================================================
CREATE TABLE public.collaborators (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name       text NOT NULL,
  email      text,
  role       text NOT NULL DEFAULT 'collaborator'
               CHECK (role IN ('owner','producer','vocalist','mixer','mastering_engineer','collaborator')),
  added_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "collaborators: owner full access"
  ON public.collaborators FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE id = project_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- folder_scans
-- ============================================================
CREATE TABLE public.folder_scans (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  root_path    text NOT NULL,
  scanned_at   timestamptz NOT NULL DEFAULT now(),
  folder_count integer,
  scan_result  jsonb
);

ALTER TABLE public.folder_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "folder_scans: owner full access"
  ON public.folder_scans FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- user_settings
-- ============================================================
CREATE TABLE public.user_settings (
  user_id        uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  daw_root_path  text,
  default_daw    text,
  theme          text NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark','light','system')),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_settings: owner full access"
  ON public.user_settings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER trg_user_settings_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

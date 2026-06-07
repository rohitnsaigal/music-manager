-- Add new status values: beat (Beat/Loop) and song (Song/Arrangement)
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_status_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_status_check
    CHECK (status IN ('idea','beat','song','in_progress','mixing','mastering','released','archived'));

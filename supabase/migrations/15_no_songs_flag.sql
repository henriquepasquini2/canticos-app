-- =============================================================
-- Canticos App - "Sem cânticos" flag for a service date
-- Execute this SQL in the Supabase SQL Editor.
-- =============================================================
-- Marks a date (usually a Sunday) on which no songs will be sung,
-- e.g. a Christmas cantata. Combine with `title` (migration 14) to say why.

ALTER TABLE sundays ADD COLUMN IF NOT EXISTS no_songs BOOLEAN NOT NULL DEFAULT false;

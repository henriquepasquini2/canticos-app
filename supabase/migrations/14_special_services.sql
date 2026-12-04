-- =============================================================
-- Canticos App - Special services (Natal, Ação de Graças, ...)
-- Execute this SQL in the Supabase SQL Editor.
-- =============================================================
-- The `sundays` table already accepts any date; this adds an optional
-- name so a date can be shown as "Culto de Natal" instead of "Domingo".
-- Existing write policies on `sundays` (approved users) already cover it.

ALTER TABLE sundays ADD COLUMN IF NOT EXISTS title TEXT;

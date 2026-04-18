ALTER TABLE public.section_blocks
  ADD COLUMN IF NOT EXISTS width TEXT NOT NULL DEFAULT 'full',
  ADD COLUMN IF NOT EXISTS height INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.brand_books
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'section_blocks_width_check'
  ) THEN
    ALTER TABLE public.section_blocks
      ADD CONSTRAINT section_blocks_width_check
      CHECK (width IN ('full','half','third'));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'section_blocks_height_check'
  ) THEN
    ALTER TABLE public.section_blocks
      ADD CONSTRAINT section_blocks_height_check
      CHECK (height BETWEEN 1 AND 4);
  END IF;
END $$;
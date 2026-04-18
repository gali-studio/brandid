ALTER TABLE public.brand_books
  ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS custom_slug TEXT,
  ADD COLUMN IF NOT EXISTS share_password TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS brand_books_custom_slug_key
  ON public.brand_books (custom_slug)
  WHERE custom_slug IS NOT NULL;
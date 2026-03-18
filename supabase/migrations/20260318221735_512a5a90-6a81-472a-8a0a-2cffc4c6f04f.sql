
-- Create storage bucket for block assets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('assets', 'assets', true, 524288000, ARRAY[
  'image/jpeg','image/png','image/webp','image/gif','image/svg+xml','image/avif','image/bmp','image/tiff','image/x-icon',
  'video/mp4','video/quicktime','video/webm','video/x-msvideo','video/x-matroska',
  'audio/mpeg','audio/wav','audio/ogg','audio/mp4','audio/aac','audio/flac',
  'application/pdf','application/zip','application/x-rar-compressed',
  'application/postscript','application/x-figma',
  'font/ttf','font/otf','font/woff','font/woff2',
  'text/plain','text/csv','text/markdown','application/json','application/xml',
  'application/octet-stream'
])
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Authenticated users can upload to assets"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'assets');

CREATE POLICY "Anyone can read assets"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'assets');

CREATE POLICY "Authenticated users can delete own assets"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'assets');

CREATE POLICY "Authenticated users can update own assets"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'assets');

-- ============================================================
-- FLUX - Supabase Setup SQL
-- Run this in Supabase SQL Editor AFTER schema.sql
-- ============================================================

-- 1. STORAGE BUCKET FOR MEDIA
-- ============================================================
INSERT INTO
    storage.buckets (id, name, public)
VALUES ('media', 'media', true) ON CONFLICT (id) DO NOTHING;

-- 2. STORAGE POLICIES
-- ============================================================
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;

DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;

DROP POLICY IF EXISTS "Users can delete own media" ON storage.objects;

CREATE POLICY "Authenticated users can upload media" ON storage.objects FOR
INSERT
WITH
    CHECK (
        bucket_id = 'media'
        AND auth.role () = 'authenticated'
    );

CREATE POLICY "Anyone can view media" ON storage.objects FOR
SELECT USING (bucket_id = 'media');

CREATE POLICY "Users can delete own media" ON storage.objects
    FOR DELETE USING (bucket_id = 'media' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 3. ENABLE REALTIME (safe — ignores if already exists)
-- ============================================================
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE messages;

EXCEPTION WHEN duplicate_object THEN NULL;

END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE message_reactions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE group_members;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE join_requests;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- Done! Your FLUX backend is ready.
-- ============================================================
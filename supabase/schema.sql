-- =============================================
-- FLUX Database Schema
-- Version 2.0 — Fixed RLS (no infinite recursion)
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    is_online BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_username ON public.users (username);

CREATE INDEX idx_users_is_online ON public.users (is_online);

-- =============================================
-- GROUPS TABLE
-- =============================================
CREATE TABLE public.groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    name TEXT NOT NULL,
    description TEXT,
    avatar_url TEXT,
    theme TEXT DEFAULT 'default',
    invite_code TEXT UNIQUE NOT NULL,
    created_by UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_groups_invite_code ON public.groups (invite_code);

CREATE INDEX idx_groups_created_by ON public.groups (created_by);

CREATE INDEX idx_groups_theme ON public.groups (theme);

-- =============================================
-- GROUP MEMBERS TABLE
-- =============================================
CREATE TABLE public.group_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    group_id UUID NOT NULL REFERENCES public.groups (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    pinned_at TIMESTAMPTZ DEFAULT NULL,
    UNIQUE (group_id, user_id)
);

COMMENT ON COLUMN group_members.pinned_at IS 'Timestamp when user pinned this group, NULL if not pinned';

CREATE INDEX idx_group_members_group_id ON public.group_members (group_id);

CREATE INDEX idx_group_members_user_id ON public.group_members (user_id);

CREATE INDEX idx_group_members_pinned ON public.group_members (
    user_id,
    pinned_at DESC NULLS LAST
);

-- =============================================
-- JOIN REQUESTS TABLE
-- =============================================
CREATE TABLE public.join_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    group_id UUID NOT NULL REFERENCES public.groups (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'approved',
            'rejected'
        )
    ),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (group_id, user_id, status)
);

CREATE INDEX idx_join_requests_group_id ON public.join_requests (group_id);

CREATE INDEX idx_join_requests_user_id ON public.join_requests (user_id);

CREATE INDEX idx_join_requests_status ON public.join_requests (status);

-- =============================================
-- MESSAGES TABLE
-- =============================================
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    group_id UUID NOT NULL REFERENCES public.groups (id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    content TEXT,
    type TEXT NOT NULL DEFAULT 'text' CHECK (
        type IN (
            'text',
            'image',
            'video',
            'audio'
        )
    ),
    media_url TEXT,
    reply_to UUID REFERENCES public.messages (id) ON DELETE SET NULL,
    is_edited BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_group_id ON public.messages (group_id);

CREATE INDEX idx_messages_sender_id ON public.messages (sender_id);

CREATE INDEX idx_messages_created_at ON public.messages (created_at DESC);

CREATE INDEX idx_messages_group_created ON public.messages (group_id, created_at DESC);

-- =============================================
-- MESSAGE REACTIONS TABLE
-- =============================================
CREATE TABLE public.message_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    message_id UUID NOT NULL REFERENCES public.messages (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    emoji TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (message_id, user_id, emoji)
);

CREATE INDEX idx_message_reactions_message_id ON public.message_reactions (message_id);

-- =============================================
-- MESSAGE READS TABLE
-- =============================================
CREATE TABLE public.message_reads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    message_id UUID NOT NULL REFERENCES public.messages (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (message_id, user_id)
);

CREATE INDEX idx_message_reads_message_id ON public.message_reads (message_id);

CREATE INDEX idx_message_reads_user_id ON public.message_reads (user_id);

-- =============================================
-- HELPER FUNCTION: Check group membership
-- Using a SECURITY DEFINER function avoids RLS
-- infinite recursion on group_members.
-- =============================================
CREATE OR REPLACE FUNCTION public.is_group_member(
    _group_id UUID,
    _user_id UUID
) RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.group_members
        WHERE group_id = _group_id
          AND user_id = _user_id
    );
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(
    _group_id UUID,
    _user_id UUID
) RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.group_members
        WHERE group_id = _group_id
          AND user_id = _user_id
          AND role = 'admin'
    );
$$;

-- =============================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.join_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES: USERS
-- =============================================
CREATE POLICY "Users can view all users" ON public.users FOR
SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.users FOR
UPDATE USING (auth.uid () = id);

CREATE POLICY "Users can insert own profile" ON public.users FOR
INSERT
WITH
    CHECK (auth.uid () = id);

-- =============================================
-- RLS POLICIES: GROUPS
-- =============================================
CREATE POLICY "Authenticated users can view groups" ON public.groups FOR
SELECT USING (true);

CREATE POLICY "Users can create groups" ON public.groups FOR
INSERT
WITH
    CHECK (auth.uid () = created_by);

CREATE POLICY "Admins can update groups" ON public.groups FOR
UPDATE USING (
    public.is_group_admin (id, auth.uid ())
);

CREATE POLICY "Creators can delete groups" ON public.groups FOR DELETE USING (created_by = auth.uid ());

-- =============================================
-- RLS POLICIES: GROUP MEMBERS
-- No self-referencing! Uses SECURITY DEFINER helpers.
-- =============================================

-- SELECT: Members can see other members of their groups
CREATE POLICY "Members can view group members" ON public.group_members FOR
SELECT USING (
        user_id = auth.uid ()
        OR public.is_group_member (group_id, auth.uid ())
    );

-- INSERT: Users can add themselves, OR admins can add others
CREATE POLICY "Users and admins can add members" ON public.group_members FOR
INSERT
WITH
    CHECK (
        user_id = auth.uid ()
        OR public.is_group_admin (group_id, auth.uid ())
    );

-- UPDATE: Only admins can change roles etc.
CREATE POLICY "Admins can update members" ON public.group_members FOR
UPDATE USING (
    public.is_group_admin (group_id, auth.uid ())
);

-- DELETE: Admins can remove anyone, users can leave (remove self)
CREATE POLICY "Admins and self can remove members" ON public.group_members FOR DELETE USING (
    user_id = auth.uid ()
    OR public.is_group_admin (group_id, auth.uid ())
);

-- =============================================
-- RLS POLICIES: JOIN REQUESTS
-- =============================================
CREATE POLICY "Users can view own and admin requests" ON public.join_requests FOR
SELECT USING (
        user_id = auth.uid ()
        OR public.is_group_admin (group_id, auth.uid ())
    );

CREATE POLICY "Users can create requests" ON public.join_requests FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

CREATE POLICY "Admins can update requests" ON public.join_requests FOR
UPDATE USING (
    public.is_group_admin (group_id, auth.uid ())
);

CREATE POLICY "Admins can delete requests" ON public.join_requests FOR DELETE USING (
    public.is_group_admin (group_id, auth.uid ())
);

-- =============================================
-- RLS POLICIES: MESSAGES
-- =============================================
CREATE POLICY "Members can view messages" ON public.messages FOR
SELECT USING (
        public.is_group_member (group_id, auth.uid ())
    );

CREATE POLICY "Members can send messages" ON public.messages FOR
INSERT
WITH
    CHECK (
        auth.uid () = sender_id
        AND public.is_group_member (group_id, auth.uid ())
    );

CREATE POLICY "Senders can update own messages" ON public.messages FOR
UPDATE USING (auth.uid () = sender_id);

CREATE POLICY "Senders can delete own messages" ON public.messages FOR DELETE USING (auth.uid () = sender_id);

-- =============================================
-- RLS POLICIES: MESSAGE REACTIONS
-- =============================================
CREATE POLICY "Members can view reactions" ON public.message_reactions FOR
SELECT USING (
        EXISTS (
            SELECT 1
            FROM public.messages m
            WHERE
                m.id = message_reactions.message_id
                AND public.is_group_member (m.group_id, auth.uid ())
        )
    );

CREATE POLICY "Members can add reactions" ON public.message_reactions FOR
INSERT
WITH
    CHECK (
        auth.uid () = user_id
        AND EXISTS (
            SELECT 1
            FROM public.messages m
            WHERE
                m.id = message_reactions.message_id
                AND public.is_group_member (m.group_id, auth.uid ())
        )
    );

CREATE POLICY "Users can remove own reactions" ON public.message_reactions FOR DELETE USING (auth.uid () = user_id);

-- =============================================
-- RLS POLICIES: MESSAGE READS
-- =============================================
CREATE POLICY "Members can view reads" ON public.message_reads FOR
SELECT USING (
        EXISTS (
            SELECT 1
            FROM public.messages m
            WHERE
                m.id = message_reads.message_id
                AND public.is_group_member (m.group_id, auth.uid ())
        )
    );

CREATE POLICY "Users can mark as read" ON public.message_reads FOR
INSERT
WITH
    CHECK (auth.uid () = user_id);

-- =============================================
-- REALTIME SUBSCRIPTIONS
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

ALTER PUBLICATION supabase_realtime
ADD
TABLE public.message_reactions;

ALTER PUBLICATION supabase_realtime ADD TABLE public.users;

ALTER PUBLICATION supabase_realtime ADD TABLE public.group_members;

ALTER PUBLICATION supabase_realtime ADD TABLE public.join_requests;

-- =============================================
-- FUNCTIONS & TRIGGERS
-- =============================================
CREATE OR REPLACE FUNCTION update_user_last_seen()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_seen = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_message_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_message_timestamp
    BEFORE UPDATE ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION update_message_timestamp();

-- =============================================
-- STORAGE BUCKET
-- =============================================
-- Run separately in Supabase SQL Editor:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);
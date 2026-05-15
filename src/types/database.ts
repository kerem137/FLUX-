// =============================================
// FLUX Types - Complete Type System
// Version 2.0 - Type-safe & Comprehensive
// =============================================

// ===== Base Types =====
export type UUID = string;
export type Timestamp = string; // ISO 8601 format

// ===== User Types =====
export interface User {
    id: UUID;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    email?: string | null;
    phone?: string | null;
    bio?: string | null;
    status?: string;
    status_emoji?: string | null;
    language?: string;
    timezone?: string;
    last_seen: Timestamp;
    is_online: boolean;
    last_active_group?: UUID | null;
    created_at: Timestamp;
    updated_at?: Timestamp;
}

export interface UserProfile extends User {
    settings?: UserSettings;
    stats?: UserStats;
}

export interface UserStats {
    groups_count: number;
    messages_sent: number;
    reactions_received: number;
    member_since_days: number;
}

// ===== User Settings =====
export interface UserSettings {
    id: UUID;
    user_id: UUID;
    // Notifications
    notifications_enabled: boolean;
    notification_sound: boolean;
    notification_preview: boolean;
    desktop_notifications: boolean;
    // Privacy
    show_online_status: boolean;
    show_last_seen: boolean;
    show_read_receipts: boolean;
    // Appearance
    theme: 'dark' | 'light' | 'system' | 'oled';
    accent_color: string;
    font_size: 'small' | 'medium' | 'large';
    compact_mode: boolean;
    // Chat
    enter_to_send: boolean;
    auto_download_media: boolean;
    media_quality: 'low' | 'medium' | 'high' | 'original';
    // Meta
    created_at: Timestamp;
    updated_at: Timestamp;
}

// ===== Group Types =====
export type GroupTheme = 'default' | 'ocean' | 'sunset' | 'forest' | 'galaxy' | 'fire' | 'neon' | 'midnight';

export interface Group {
    id: UUID;
    name: string;
    description: string | null;
    avatar_url: string | null;
    theme: GroupTheme;
    invite_code: string;
    created_by: UUID;
    is_private: boolean;
    max_members: number;
    slow_mode_interval: number;
    welcome_message: string | null;
    rules: string | null;
    created_at: Timestamp;
    updated_at: Timestamp;
}

export type MemberRole = 'admin' | 'member';

export interface GroupMember {
    id: UUID;
    group_id: UUID;
    user_id: UUID;
    role: MemberRole;
    joined_at: Timestamp;
    pinned_at: Timestamp | null;
    muted_until: Timestamp | null;
    show_notifications: boolean;
    last_read_at: Timestamp | null;
    unread_count: number;
    user?: User;
}

export interface GroupWithMembers extends Group {
    members: GroupMember[];
    member_count: number;
    unread_count?: number;
    last_message?: Message;
    is_pinned?: boolean;
    pinned_at?: Timestamp | null;
    user_role?: MemberRole;
}

export interface GroupStats {
    member_count: number;
    message_count: number;
    media_count: number;
    today_messages: number;
    active_members: number;
}

// ===== Join Request Types =====
export type JoinRequestStatus = 'pending' | 'approved' | 'rejected';

export interface JoinRequest {
    id: UUID;
    group_id: UUID;
    user_id: UUID;
    status: JoinRequestStatus;
    created_at: Timestamp;
    user?: User;
    group?: Group;
}

// ===== Message Types =====
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'system';

export interface Message {
    id: UUID;
    group_id: UUID;
    sender_id: UUID;
    content: string | null;
    type: MessageType;
    media_url: string | null;
    reply_to: UUID | null;
    forwarded_from: UUID | null;
    is_edited: boolean;
    is_deleted: boolean;
    pinned_at: Timestamp | null;
    pinned_by: UUID | null;
    scheduled_at: Timestamp | null;
    expires_at: Timestamp | null;
    edited_at: Timestamp | null;
    created_at: Timestamp;
    updated_at: Timestamp;
    // Joined data
    sender?: User;
    reply_message?: Message;
    reactions?: MessageReaction[];
    read_by?: MessageRead[];
    attachments?: MessageAttachment[];
    mentions?: UUID[];
}

export interface MessageAttachment {
    id: UUID;
    message_id: UUID;
    file_name: string;
    file_type: string;
    file_size: number;
    url: string;
    thumbnail_url: string | null;
    width: number | null;
    height: number | null;
    duration: number | null;
    created_at: Timestamp;
}

export interface MessageReaction {
    id: UUID;
    message_id: UUID;
    user_id: UUID;
    emoji: string;
    created_at?: Timestamp;
    user?: User;
}

export interface MessageRead {
    id: UUID;
    message_id: UUID;
    user_id: UUID;
    read_at: Timestamp;
    user?: User;
}

export interface MessageDraft {
    id: UUID;
    user_id: UUID;
    group_id: UUID;
    content: string;
    reply_to: UUID | null;
    updated_at: Timestamp;
}

// ===== Notification Types =====
export type NotificationType = 
    | 'new_message' 
    | 'mention' 
    | 'reaction' 
    | 'join_request'
    | 'request_approved' 
    | 'request_rejected' 
    | 'group_invite'
    | 'member_joined' 
    | 'member_left' 
    | 'promoted_to_admin';

export interface Notification {
    id: UUID;
    user_id: UUID;
    type: NotificationType;
    title: string;
    body: string | null;
    data: Record<string, unknown>;
    group_id: UUID | null;
    message_id: UUID | null;
    from_user_id: UUID | null;
    is_read: boolean;
    read_at: Timestamp | null;
    created_at: Timestamp;
    // Joined data
    group?: Group;
    from_user?: User;
}

// ===== Blocked Users =====
export interface BlockedUser {
    id: UUID;
    blocker_id: UUID;
    blocked_id: UUID;
    reason: string | null;
    created_at: Timestamp;
    blocked_user?: User;
}

// ===== Typing Indicator =====
export interface TypingIndicator {
    id: UUID;
    user_id: UUID;
    group_id: UUID;
    started_at: Timestamp;
    user?: User;
}

export interface TypingUser {
    user_id: UUID;
    group_id: UUID;
    username: string;
    display_name?: string;
    timestamp: number;
}

// ===== Push Subscription =====
export interface PushSubscription {
    id: UUID;
    user_id: UUID;
    endpoint: string;
    p256dh: string;
    auth: string;
    device_info: Record<string, unknown>;
    is_active: boolean;
    created_at: Timestamp;
    last_used_at: Timestamp;
}

// ===== Audit Log =====
export type AuditAction = 
    | 'login' | 'logout' | 'register' | 'password_change'
    | 'group_create' | 'group_update' | 'group_delete'
    | 'member_add' | 'member_remove' | 'member_promote' | 'member_demote'
    | 'message_delete' | 'message_edit'
    | 'user_block' | 'user_unblock'
    | 'settings_update' | 'profile_update';

export interface AuditLog {
    id: UUID;
    user_id: UUID | null;
    action: AuditAction;
    target_type: 'user' | 'group' | 'message' | null;
    target_id: UUID | null;
    details: Record<string, unknown>;
    ip_address: string | null;
    user_agent: string | null;
    created_at: Timestamp;
}

// ===== Realtime Payload Types =====
export type RealtimeEventType = 'INSERT' | 'UPDATE' | 'DELETE';

export interface RealtimePayload<T> {
    commit_timestamp: Timestamp;
    eventType: RealtimeEventType;
    new: T;
    old: T | null;
    schema: string;
    table: string;
}

// ===== API Response Types =====
export interface ApiSuccess<T> {
    success: true;
    data: T;
}

export interface ApiError {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ===== Pagination Types =====
export interface PaginationParams {
    cursor?: Timestamp;
    limit?: number;
    direction?: 'older' | 'newer';
}

export interface PaginatedResponse<T> {
    data: T[];
    has_more: boolean;
    next_cursor: Timestamp | null;
    total_count?: number;
}

// ===== Search Types =====
export interface SearchParams {
    query: string;
    group_id?: UUID;
    limit?: number;
}

export interface SearchResult {
    id: UUID;
    group_id: UUID;
    group_name: string;
    sender_id: UUID;
    sender_name: string;
    content: string;
    created_at: Timestamp;
    rank: number;
}

// ===== Form Types =====
export interface LoginFormData {
    username: string;
    password: string;
}

export interface RegisterFormData {
    username: string;
    password: string;
    display_name?: string;
    email?: string;
}

export interface CreateGroupFormData {
    name: string;
    description?: string;
    is_private?: boolean;
    theme?: GroupTheme;
}

export interface UpdateGroupFormData {
    name?: string;
    description?: string;
    avatar_url?: string;
    theme?: GroupTheme;
    is_private?: boolean;
    slow_mode_interval?: number;
    welcome_message?: string;
    rules?: string;
}

export interface SendMessageFormData {
    content?: string;
    type?: MessageType;
    media_url?: string;
    reply_to?: UUID;
    mentions?: UUID[];
}

export interface UpdateProfileFormData {
    display_name?: string;
    avatar_url?: string;
    bio?: string;
    status?: string;
    status_emoji?: string;
}

export interface UpdateSettingsFormData extends Partial<Omit<UserSettings, 'id' | 'user_id' | 'created_at' | 'updated_at'>> {}

// ===== Error Types =====
export type ErrorCode = 
    | 'UNAUTHORIZED'
    | 'FORBIDDEN'
    | 'NOT_FOUND'
    | 'VALIDATION_ERROR'
    | 'RATE_LIMITED'
    | 'SERVER_ERROR'
    | 'NETWORK_ERROR'
    | 'DUPLICATE_ERROR'
    | 'BLOCKED_USER';

export interface FluxError extends Error {
    code: ErrorCode;
    details?: unknown;
}

// ===== Rate Limit Types =====
export type RateLimitAction = 
    | 'message' 
    | 'group_create' 
    | 'join_request' 
    | 'reaction' 
    | 'media_upload' 
    | 'search';

export interface RateLimitConfig {
    action: RateLimitAction;
    max_count: number;
    window_seconds: number;
}

// ===== UI State Types =====
export interface LoadingState {
    isLoading: boolean;
    error: string | null;
}

export interface ModalState {
    isOpen: boolean;
    data?: unknown;
}

// ===== Database Function Return Types =====
export interface MessageWithDetails {
    id: UUID;
    group_id: UUID;
    sender_id: UUID;
    content: string | null;
    type: MessageType;
    media_url: string | null;
    reply_to: UUID | null;
    is_edited: boolean;
    is_deleted: boolean;
    created_at: Timestamp;
    updated_at: Timestamp;
    sender_username: string;
    sender_display_name: string | null;
    sender_avatar_url: string | null;
    reply_content: string | null;
    reply_sender_name: string | null;
    reaction_count: number;
}

export interface UnreadCount {
    group_id: UUID;
    unread_count: number;
}

// ===== Utility Types =====
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Without<T, K extends keyof T> = Omit<T, K>;
export type WithRequired<T, K extends keyof T> = T & Required<Pick<T, K>>;

import { create } from 'zustand';
import { User, Group, GroupWithMembers, Message, JoinRequest, TypingUser } from '@/types';

// ===== Auth Store =====
interface AuthState {
    user: User | null;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: true,
    setUser: (user) => set({ user, isLoading: false }),
    setLoading: (isLoading) => set({ isLoading }),
    logout: () => set({ user: null, isLoading: false }),
}));

// ===== Groups Store =====
interface GroupsState {
    groups: GroupWithMembers[];
    activeGroup: GroupWithMembers | null;
    isLoading: boolean;
    setGroups: (groups: GroupWithMembers[]) => void;
    setActiveGroup: (group: GroupWithMembers | null) => void;
    addGroup: (group: GroupWithMembers) => void;
    updateGroup: (groupId: string, updates: Partial<GroupWithMembers>) => void;
    removeGroup: (groupId: string) => void;
    setLoading: (loading: boolean) => void;
}

export const useGroupsStore = create<GroupsState>((set) => ({
    groups: [],
    activeGroup: null,
    isLoading: true,
    setGroups: (groups) => set({ groups, isLoading: false }),
    setActiveGroup: (activeGroup) => set({ activeGroup }),
    addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
    updateGroup: (groupId, updates) =>
        set((state) => ({
            groups: state.groups.map((g) =>
                g.id === groupId ? { ...g, ...updates } : g
            ),
            activeGroup:
                state.activeGroup?.id === groupId
                    ? { ...state.activeGroup, ...updates }
                    : state.activeGroup,
        })),
    removeGroup: (groupId) =>
        set((state) => ({
            groups: state.groups.filter((g) => g.id !== groupId),
            activeGroup: state.activeGroup?.id === groupId ? null : state.activeGroup,
        })),
    setLoading: (isLoading) => set({ isLoading }),
}));

// ===== Messages Store =====
interface MessagesState {
    messages: Message[];
    isLoading: boolean;
    hasMore: boolean;
    replyTo: Message | null;
    editingMessage: Message | null;
    scrollToMessageId: string | null;
    highlightedMessageId: string | null;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    updateMessage: (messageId: string, updates: Partial<Message>) => void;
    removeMessage: (messageId: string) => void;
    prependMessages: (messages: Message[]) => void;
    setReplyTo: (message: Message | null) => void;
    setEditingMessage: (message: Message | null) => void;
    setLoading: (loading: boolean) => void;
    setHasMore: (hasMore: boolean) => void;
    clearMessages: () => void;
    setScrollToMessageId: (messageId: string | null) => void;
    setHighlightedMessageId: (messageId: string | null) => void;
}

export const useMessagesStore = create<MessagesState>((set) => ({
    messages: [],
    isLoading: true,
    hasMore: true,
    replyTo: null,
    editingMessage: null,
    scrollToMessageId: null,
    highlightedMessageId: null,
    setMessages: (messages) => set({ messages, isLoading: false }),
    addMessage: (message) =>
        set((state) => ({
            messages: [...state.messages, message],
        })),
    updateMessage: (messageId, updates) =>
        set((state) => ({
            messages: state.messages.map((m) =>
                m.id === messageId ? { ...m, ...updates } : m
            ),
        })),
    removeMessage: (messageId) =>
        set((state) => ({
            messages: state.messages.filter((m) => m.id !== messageId),
        })),
    prependMessages: (newMessages) =>
        set((state) => ({
            messages: [...newMessages, ...state.messages],
        })),
    setReplyTo: (replyTo) => set({ replyTo }),
    setEditingMessage: (editingMessage) => set({ editingMessage }),
    setLoading: (isLoading) => set({ isLoading }),
    setHasMore: (hasMore) => set({ hasMore }),
    clearMessages: () => set({ messages: [], isLoading: true, hasMore: true, scrollToMessageId: null, highlightedMessageId: null }),
    setScrollToMessageId: (scrollToMessageId) => set({ scrollToMessageId }),
    setHighlightedMessageId: (highlightedMessageId) => set({ highlightedMessageId }),
}));

// ===== Online Users Store =====
interface OnlineUsersState {
    onlineUsers: Set<string>;
    typingUsers: TypingUser[];
    setOnlineUsers: (userIds: string[]) => void;
    addOnlineUser: (userId: string) => void;
    removeOnlineUser: (userId: string) => void;
    setTypingUser: (user: TypingUser) => void;
    removeTypingUser: (userId: string) => void;
}

export const useOnlineUsersStore = create<OnlineUsersState>((set) => ({
    onlineUsers: new Set(),
    typingUsers: [],
    setOnlineUsers: (userIds) => set({ onlineUsers: new Set(userIds) }),
    addOnlineUser: (userId) =>
        set((state) => ({
            onlineUsers: new Set([...state.onlineUsers, userId]),
        })),
    removeOnlineUser: (userId) =>
        set((state) => {
            const newSet = new Set(state.onlineUsers);
            newSet.delete(userId);
            return { onlineUsers: newSet };
        }),
    setTypingUser: (user) =>
        set((state) => ({
            typingUsers: [
                ...state.typingUsers.filter((u) => u.user_id !== user.user_id),
                user,
            ],
        })),
    removeTypingUser: (userId) =>
        set((state) => ({
            typingUsers: state.typingUsers.filter((u) => u.user_id !== userId),
        })),
}));

// ===== Join Requests Store =====
interface JoinRequestsState {
    requests: JoinRequest[];
    isLoading: boolean;
    setRequests: (requests: JoinRequest[]) => void;
    addRequest: (request: JoinRequest) => void;
    updateRequest: (requestId: string, updates: Partial<JoinRequest>) => void;
    removeRequest: (requestId: string) => void;
    setLoading: (loading: boolean) => void;
}

export const useJoinRequestsStore = create<JoinRequestsState>((set) => ({
    requests: [],
    isLoading: true,
    setRequests: (requests) => set({ requests, isLoading: false }),
    addRequest: (request) =>
        set((state) => ({ requests: [...state.requests, request] })),
    updateRequest: (requestId, updates) =>
        set((state) => ({
            requests: state.requests.map((r) =>
                r.id === requestId ? { ...r, ...updates } : r
            ),
        })),
    removeRequest: (requestId) =>
        set((state) => ({
            requests: state.requests.filter((r) => r.id !== requestId),
        })),
    setLoading: (isLoading) => set({ isLoading }),
}));

// ===== UI Store =====
interface UIState {
    isSidebarOpen: boolean;
    isGroupInfoOpen: boolean;
    isMediaViewerOpen: boolean;
    mediaViewerUrl: string | null;
    mediaViewerType: 'image' | 'video' | null;
    // Modal states
    showCreateGroupModal: boolean;
    showJoinGroupModal: boolean;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    toggleGroupInfo: () => void;
    setGroupInfoOpen: (open: boolean) => void;
    openMediaViewer: (url: string, type: 'image' | 'video') => void;
    closeMediaViewer: () => void;
    // Modal actions
    openCreateGroupModal: () => void;
    closeCreateGroupModal: () => void;
    openJoinGroupModal: () => void;
    closeJoinGroupModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    isSidebarOpen: true,
    isGroupInfoOpen: false,
    isMediaViewerOpen: false,
    mediaViewerUrl: null,
    mediaViewerType: null,
    showCreateGroupModal: false,
    showJoinGroupModal: false,
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
    setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
    toggleGroupInfo: () => set((state) => ({ isGroupInfoOpen: !state.isGroupInfoOpen })),
    setGroupInfoOpen: (isGroupInfoOpen) => set({ isGroupInfoOpen }),
    openMediaViewer: (url, type) =>
        set({ isMediaViewerOpen: true, mediaViewerUrl: url, mediaViewerType: type }),
    closeMediaViewer: () =>
        set({ isMediaViewerOpen: false, mediaViewerUrl: null, mediaViewerType: null }),
    openCreateGroupModal: () => set({ showCreateGroupModal: true }),
    closeCreateGroupModal: () => set({ showCreateGroupModal: false }),
    openJoinGroupModal: () => set({ showJoinGroupModal: true }),
    closeJoinGroupModal: () => set({ showJoinGroupModal: false }),
}));


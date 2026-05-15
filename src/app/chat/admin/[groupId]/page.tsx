'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import { Button, Avatar, Input, Modal, PageLoading } from '@/components/ui';
import { JoinRequest, GroupMember, Group } from '@/types';
import { formatRelativeTime, cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks';
import {
    ArrowLeft,
    Users,
    UserCheck,
    UserX,
    Settings,
    Copy,
    Check,
    Shield,
    Crown,
    Trash2,
    RefreshCw,
    Bell,
    Hash,
    AlertTriangle,
    Loader2,
    ChevronRight,
    Share2,
    Edit3
} from 'lucide-react';

type TabType = 'requests' | 'members' | 'settings';

const TABS = [
    { id: 'requests' as TabType, label: 'İstekler', icon: Bell },
    { id: 'members' as TabType, label: 'Üyeler', icon: Users },
    { id: 'settings' as TabType, label: 'Ayarlar', icon: Settings },
];

export default function AdminPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const groupId = params.groupId as string;
    const isMobile = useIsMobile();

    const [group, setGroup] = useState<Group | null>(null);
    const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
    const [members, setMembers] = useState<GroupMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabType>('requests');
    const [copiedCode, setCopiedCode] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({ name: '', description: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        if (!user || !groupId) return;
        loadGroupData();
    }, [user, groupId]);

    const loadGroupData = useCallback(async () => {
        const supabase = createClient();
        setIsLoading(true);

        // Check if user is admin
        const { data: memberData } = await supabase
            .from('group_members')
            .select('role')
            .eq('group_id', groupId)
            .eq('user_id', user!.id)
            .single();

        if (!memberData || memberData.role !== 'admin') {
            router.push('/chat');
            return;
        }
        setIsAdmin(true);

        // Get group info
        const { data: groupData } = await supabase
            .from('groups')
            .select('*')
            .eq('id', groupId)
            .single();

        if (groupData) {
            setGroup(groupData);
            setEditForm({
                name: groupData.name,
                description: groupData.description || ''
            });
        }

        // Get pending join requests
        const { data: requestsData } = await supabase
            .from('join_requests')
            .select('*, user:users(*)')
            .eq('group_id', groupId)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (requestsData) {
            setJoinRequests(requestsData);
        }

        // Get members
        const { data: membersData } = await supabase
            .from('group_members')
            .select('*, user:users(*)')
            .eq('group_id', groupId)
            .order('joined_at', { ascending: true });

        if (membersData) {
            setMembers(membersData);
        }

        setIsLoading(false);
    }, [groupId, user, router]);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await loadGroupData();
        setIsRefreshing(false);
    };

    const handleApproveRequest = async (request: JoinRequest) => {
        const supabase = createClient();
        setJoinRequests((prev) => prev.filter((r) => r.id !== request.id));

        try {
            const { error: memberError } = await supabase.from('group_members').insert({
                group_id: request.group_id,
                user_id: request.user_id,
                role: 'member',
            });

            if (memberError) {
                setJoinRequests((prev) => [...prev, request]);
                return;
            }

            await supabase.from('join_requests').delete().eq('id', request.id);
            loadGroupData();
        } catch {
            setJoinRequests((prev) => [...prev, request]);
        }
    };

    const handleRejectRequest = async (request: JoinRequest) => {
        const supabase = createClient();
        setJoinRequests((prev) => prev.filter((r) => r.id !== request.id));
        await supabase.from('join_requests').update({ status: 'rejected' }).eq('id', request.id);
    };

    const handleRemoveMember = async (member: GroupMember) => {
        if (member.role === 'admin') return;
        if (!confirm(`${member.user?.display_name || member.user?.username} gruptan çıkarılsın mı?`)) return;

        const supabase = createClient();
        await supabase.from('group_members').delete().eq('id', member.id);
        setMembers((prev) => prev.filter((m) => m.id !== member.id));
    };

    const handlePromoteToAdmin = async (member: GroupMember) => {
        if (!confirm(`${member.user?.display_name || member.user?.username} admin yapılsın mı?`)) return;

        const supabase = createClient();
        await supabase.from('group_members').update({ role: 'admin' }).eq('id', member.id);
        setMembers((prev) => prev.map((m) => m.id === member.id ? { ...m, role: 'admin' } : m));
    };

    const handleSaveSettings = async () => {
        if (!editForm.name.trim()) return;
        setIsSaving(true);

        const supabase = createClient();
        await supabase.from('groups').update({
            name: editForm.name.trim(),
            description: editForm.description.trim() || null,
        }).eq('id', groupId);

        setGroup((prev) => prev ? { ...prev, ...editForm } : null);
        setShowEditModal(false);
        setIsSaving(false);
    };

    const copyInviteCode = async () => {
        if (!group) return;
        await navigator.clipboard.writeText(group.invite_code);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const handleDeleteGroup = async () => {
        if (!group || deleteConfirmText !== group.name) return;
        setIsDeleting(true);

        const supabase = createClient();
        try {
            await supabase.from('messages').delete().eq('group_id', group.id);
            await supabase.from('group_members').delete().eq('group_id', group.id);
            await supabase.from('groups').delete().eq('id', group.id);
            router.push('/chat');
        } catch {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return <PageLoading />;
    }

    if (!group || !isAdmin) {
        return null;
    }

    const adminCount = members.filter(m => m.role === 'admin').length;
    const memberCount = members.length;

    return (
        <div className="fixed inset-0 bg-[#0a0a0f] overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px]" />
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
                {/* Top Bar */}
                <div className="px-4 py-3 sm:py-4">
                    <div className="max-w-4xl mx-auto flex items-center gap-3 sm:gap-4">
                        <button
                            onClick={() => router.push('/chat')}
                            className="p-2 -ml-2 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>

                        <div className="relative">
                            <Avatar name={group.name} src={group.avatar_url} size="lg" />
                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                                <Shield className="w-2.5 h-2.5 text-white" />
                            </div>
                        </div>

                        <div className="flex-1 min-w-0">
                            <h1 className="font-bold text-white text-base sm:text-lg truncate">
                                {group.name}
                            </h1>
                            <p className="text-xs sm:text-sm text-white/50">
                                Admin Paneli • {memberCount} üye
                            </p>
                        </div>

                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                        >
                            <RefreshCw className={cn("w-4 h-4 sm:w-5 sm:h-5", isRefreshing && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex">
                            {TABS.map((tab) => {
                                const count = tab.id === 'requests' ? joinRequests.length : tab.id === 'members' ? members.length : undefined;
                                const isActive = activeTab === tab.id;

                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-6 py-3 border-b-2 transition-all",
                                            isActive
                                                ? "border-indigo-500 text-indigo-400"
                                                : "border-transparent text-white/50 hover:text-white/80"
                                        )}
                                    >
                                        <tab.icon className="w-4 h-4" />
                                        <span className="text-sm font-medium hidden sm:inline">{tab.label}</span>
                                        {count !== undefined && count > 0 && (
                                            <span className={cn(
                                                "px-1.5 py-0.5 text-xs rounded-full min-w-[20px] text-center",
                                                tab.id === 'requests' && count > 0
                                                    ? "bg-orange-500/20 text-orange-400"
                                                    : "bg-white/10 text-white/60"
                                            )}>
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="relative z-10 flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto p-4 pb-8">
                    <AnimatePresence mode="wait">
                        {/* Requests Tab */}
                        {activeTab === 'requests' && (
                            <motion.div
                                key="requests"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-3"
                            >
                                {joinRequests.length === 0 ? (
                                    <div className="text-center py-16 sm:py-24">
                                        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                                            <UserCheck className="w-8 h-8 sm:w-10 sm:h-10 text-green-400" />
                                        </div>
                                        <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">Bekleyen İstek Yok</h3>
                                        <p className="text-sm text-white/50 max-w-xs mx-auto">
                                            Yeni katılma istekleri burada görünecek
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center justify-between mb-4">
                                            <h2 className="text-sm font-medium text-white/60">
                                                {joinRequests.length} bekleyen istek
                                            </h2>
                                        </div>
                                        {joinRequests.map((request, index) => (
                                            <motion.div
                                                key={request.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/[0.07] transition-colors"
                                            >
                                                <div className="flex items-center gap-3 sm:gap-4">
                                                    <Avatar
                                                        name={request.user?.display_name || request.user?.username || 'U'}
                                                        src={request.user?.avatar_url}
                                                        size={isMobile ? "md" : "lg"}
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-semibold text-white truncate">
                                                            {request.user?.display_name || request.user?.username}
                                                        </p>
                                                        <p className="text-sm text-white/50 truncate">
                                                            @{request.user?.username} • {formatRelativeTime(request.created_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 mt-4">
                                                    <button
                                                        onClick={() => handleRejectRequest(request)}
                                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
                                                    >
                                                        <UserX className="w-4 h-4" />
                                                        <span className="hidden sm:inline">Reddet</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleApproveRequest(request)}
                                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors text-sm font-medium"
                                                    >
                                                        <UserCheck className="w-4 h-4" />
                                                        <span className="hidden sm:inline">Onayla</span>
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </>
                                )}
                            </motion.div>
                        )}

                        {/* Members Tab */}
                        {activeTab === 'members' && (
                            <motion.div
                                key="members"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                            >
                                {/* Stats */}
                                <div className="grid grid-cols-2 gap-3 mb-6">
                                    <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                                                <Users className="w-5 h-5 text-indigo-400" />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-white">{memberCount}</p>
                                                <p className="text-xs text-white/50">Toplam Üye</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-2xl p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                                                <Crown className="w-5 h-5 text-yellow-400" />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-white">{adminCount}</p>
                                                <p className="text-xs text-white/50">Admin</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Member List */}
                                <div className="space-y-2">
                                    {members.map((member, index) => (
                                        <motion.div
                                            key={member.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.03 }}
                                            className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 hover:bg-white/[0.07] transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <Avatar
                                                        name={member.user?.display_name || member.user?.username || 'U'}
                                                        src={member.user?.avatar_url}
                                                        size="md"
                                                    />
                                                    {member.role === 'admin' && (
                                                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                                                            <Crown className="w-2.5 h-2.5 text-yellow-900" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium text-white truncate">
                                                            {member.user?.display_name || member.user?.username}
                                                        </p>
                                                        {member.user_id === user?.id && (
                                                            <span className="px-1.5 py-0.5 text-[10px] bg-indigo-500/20 text-indigo-400 rounded-md">
                                                                Sen
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-white/50">
                                                        @{member.user?.username}
                                                    </p>
                                                </div>
                                                {member.role !== 'admin' && member.user_id !== user?.id && (
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => handlePromoteToAdmin(member)}
                                                            className="p-2 rounded-lg hover:bg-yellow-500/10 text-white/40 hover:text-yellow-400 transition-colors"
                                                            title="Admin Yap"
                                                        >
                                                            <Crown className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveMember(member)}
                                                            className="p-2 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors"
                                                            title="Çıkar"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Settings Tab */}
                        {activeTab === 'settings' && (
                            <motion.div
                                key="settings"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-4"
                            >
                                {/* Invite Code Card */}
                                <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 rounded-2xl p-5 sm:p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                                            <Share2 className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">Davet Kodu</h3>
                                            <p className="text-xs text-white/50">Bu kodu paylaşarak davet et</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 px-4 py-3 bg-black/30 rounded-xl border border-white/10">
                                            <code className="text-xl sm:text-2xl font-bold text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text tracking-wider">
                                                {group.invite_code}
                                            </code>
                                        </div>
                                        <button
                                            onClick={copyInviteCode}
                                            className={cn(
                                                "p-3 sm:p-4 rounded-xl transition-all",
                                                copiedCode
                                                    ? "bg-green-500 text-white"
                                                    : "bg-indigo-500 hover:bg-indigo-600 text-white"
                                            )}
                                        >
                                            {copiedCode ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Group Info Card */}
                                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                                    <div className="p-5 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                                    <Hash className="w-5 h-5 text-white/60" />
                                                </div>
                                                <h3 className="font-semibold text-white">Grup Bilgileri</h3>
                                            </div>
                                            <button
                                                onClick={() => setShowEditModal(true)}
                                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors text-sm"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                                <span className="hidden sm:inline">Düzenle</span>
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-xs text-white/40 mb-1">Grup Adı</p>
                                                <p className="text-white font-medium">{group.name}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-white/40 mb-1">Açıklama</p>
                                                <p className="text-white/70">
                                                    {group.description || 'Açıklama eklenmemiş'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Danger Zone */}
                                <div className="bg-red-500/5 border border-red-500/20 rounded-2xl overflow-hidden">
                                    <button
                                        onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
                                        className="w-full flex items-center gap-4 p-5 hover:bg-red-500/10 transition-colors"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                                            <AlertTriangle className="w-5 h-5 text-red-400" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <h3 className="font-semibold text-red-400">Tehlikeli Bölge</h3>
                                            <p className="text-sm text-white/50">Grubu kalıcı olarak sil</p>
                                        </div>
                                        <ChevronRight className={cn(
                                            "w-5 h-5 text-red-400 transition-transform",
                                            showDeleteConfirm && "rotate-90"
                                        )} />
                                    </button>

                                    <AnimatePresence>
                                        {showDeleteConfirm && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="p-5 border-t border-red-500/20 space-y-4">
                                                    <div className="p-3 bg-red-500/10 rounded-xl">
                                                        <p className="text-sm text-red-300">
                                                            ⚠️ Bu işlem geri alınamaz! Tüm mesajlar, üyeler ve grup verileri kalıcı olarak silinecek.
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <label className="text-sm text-white/50 block mb-2">
                                                            Onaylamak için grup adını yazın: <span className="font-mono text-red-400">{group.name}</span>
                                                        </label>
                                                        <Input
                                                            value={deleteConfirmText}
                                                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                                                            placeholder={group.name}
                                                        />
                                                    </div>
                                                    <button
                                                        onClick={handleDeleteGroup}
                                                        disabled={deleteConfirmText !== group.name || isDeleting}
                                                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 hover:bg-red-600 disabled:bg-red-500/50 disabled:cursor-not-allowed text-white font-medium transition-colors"
                                                    >
                                                        {isDeleting ? (
                                                            <>
                                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                                Siliniyor...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Trash2 className="w-4 h-4" />
                                                                Grubu Sil
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Edit Modal */}
            <Modal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="Grup Bilgilerini Düzenle"
            >
                <div className="space-y-4">
                    <Input
                        label="Grup Adı"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        leftIcon={<Hash className="w-5 h-5" />}
                    />
                    <Input
                        label="Açıklama"
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        placeholder="Grubun amacı..."
                    />
                    <div className="flex gap-3 pt-2">
                        <Button
                            variant="secondary"
                            onClick={() => setShowEditModal(false)}
                            className="flex-1"
                        >
                            İptal
                        </Button>
                        <Button
                            onClick={handleSaveSettings}
                            isLoading={isSaving}
                            disabled={!editForm.name.trim()}
                            className="flex-1"
                        >
                            Kaydet
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
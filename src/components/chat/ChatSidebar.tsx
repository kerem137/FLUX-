'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore, useUIStore, useOnlineUsersStore } from '@/store';
import { Button, Input, Avatar, Modal } from '@/components/ui';
import { GroupWithMembers } from '@/types';
import { generateInviteCode, formatRelativeTime, truncate, cn } from '@/lib/utils';
import {
  MessageCircle,
  Plus,
  Search,
  Settings,
  LogOut,
  Users,
  Hash,
  ChevronDown,
  Copy,
  Check,
  UserPlus,
  X,
  Send,
  Home,
  Pin,
  Sparkles,
  Zap,
  ArrowLeft,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ChatSidebarProps {
  onRefresh: () => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

export function ChatSidebar({ onRefresh, isMobile = false, onCloseMobile }: ChatSidebarProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { groups, activeGroup, setActiveGroup } = useGroupsStore();
  const { onlineUsers } = useOnlineUsersStore();
  const { showCreateGroupModal, showJoinGroupModal, closeCreateGroupModal, closeJoinGroupModal, openCreateGroupModal, openJoinGroupModal } = useUIStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({ name: '', description: '' });
  const [joinCode, setJoinCode] = useState('');
  const [copiedGroupId, setCopiedGroupId] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load collapsed state from localStorage
  useEffect(() => {
    if (!isMobile) {
      const saved = localStorage.getItem('sidebar-collapsed');
      if (saved) setIsCollapsed(JSON.parse(saved));
    }
  }, [isMobile]);

  // Save collapsed state to localStorage
  const toggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(newState));
  };

  // Handle group selection
  const handleGroupSelect = (group: GroupWithMembers) => {
    setActiveGroup(group);
    if (isMobile && onCloseMobile) {
      onCloseMobile();
    }
  };

  // Filter groups by search
  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Create group handler
  const handleCreateGroup = async () => {
    if (!createForm.name.trim() || !user) return;
    setIsCreating(true);

    try {
      const supabase = createClient();
      const inviteCode = generateInviteCode();

      const { data: group, error: groupError } = await supabase
        .from('groups')
        .insert({
          name: createForm.name.trim(),
          description: createForm.description.trim() || null,
          invite_code: inviteCode,
          created_by: user.id,
        })
        .select()
        .single();

      if (groupError) {
        alert('Grup oluşturulamadı: ' + groupError.message);
        return;
      }

      await supabase.from('group_members').insert({
        group_id: group.id,
        user_id: user.id,
        role: 'admin',
      });

      closeCreateGroupModal();
      setCreateForm({ name: '', description: '' });
      onRefresh();
    } catch (error: any) {
      alert('Bir hata oluştu');
    } finally {
      setIsCreating(false);
    }
  };

  // Join group handler
  const handleJoinGroup = async () => {
    if (!joinCode.trim() || !user) return;
    setIsJoining(true);
    setJoinError(null);

    try {
      const supabase = createClient();

      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('*')
        .eq('invite_code', joinCode.trim().toUpperCase())
        .single();

      if (groupError || !group) {
        setJoinError('Geçersiz davet kodu');
        return;
      }

      const { data: existingMember } = await supabase
        .from('group_members')
        .select('*')
        .eq('group_id', group.id)
        .eq('user_id', user.id)
        .single();

      if (existingMember) {
        setJoinError('Bu gruba zaten üyesin');
        return;
      }

      // Send join request
      await supabase.from('join_requests').insert({
        group_id: group.id,
        user_id: user.id,
        status: 'pending',
      });

      closeJoinGroupModal();
      setJoinCode('');
      alert('Katılma isteği gönderildi! Admin onayı bekleniyor.');
    } catch (error) {
      setJoinError('Bir hata oluştu');
    } finally {
      setIsJoining(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    const supabase = createClient();

    if (user) {
      await supabase.from('users').update({ is_online: false }).eq('id', user.id);
    }

    await supabase.auth.signOut();
    logout();
    router.push('/login');
  };

  // Copy invite code
  const copyInviteCode = async (code: string, groupId: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedGroupId(groupId);
    setTimeout(() => setCopiedGroupId(null), 2000);
  };

  return (
    <>
      <motion.div
        animate={{ width: isMobile ? '100%' : isCollapsed ? 72 : 320 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="h-full flex flex-col bg-[#0c0c12] border-r border-white/5 relative"
      >
        {/* Collapse Toggle Button - Desktop only */}
        {!isMobile && (
          <motion.button
            onClick={toggleCollapse}
            className="absolute -right-3 top-1/2 -translate-y-1/2 z-50 w-6 h-12 bg-[#16161f] border border-white/10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-[#1a1a24] transition-colors shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {isCollapsed ? (
              <ChevronsRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronsLeft className="w-3.5 h-3.5" />
            )}
          </motion.button>
        )}

        {/* Header */}
        <div className={cn("border-b border-white/5", isCollapsed && !isMobile ? "p-3" : "p-4")}>
          {isCollapsed && !isMobile ? (
            /* Collapsed Header */
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0c0c12]" />
              </div>
              <div className="flex flex-col gap-1.5 w-full">
                <Link href="/">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full p-2 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/40 transition-all flex items-center justify-center"
                  >
                    <Home className="w-4 h-4" />
                  </motion.button>
                </Link>
                <button
                  onClick={openJoinGroupModal}
                  className="w-full p-2 rounded-xl hover:bg-white/5 text-white/50 hover:text-white transition-colors flex items-center justify-center"
                  title="Gruba Katıl"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={openCreateGroupModal}
                  className="w-full p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-shadow flex items-center justify-center"
                  title="Grup Oluştur"
                >
                  <Plus className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          ) : (
            /* Expanded Header */
            <>
          <div className="flex items-center justify-between mb-4">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0c0c12]" />
              </div>
              <div>
                <span className="font-extrabold text-white text-lg tracking-tight">FLUX</span>
                <p className="text-[10px] text-white/35 -mt-0.5">Bağlantıda kal.</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5">
              {isMobile && onCloseMobile && (
                <button
                  onClick={onCloseMobile}
                  className="p-2.5 rounded-xl hover:bg-white/5 text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
              {!isMobile && (
                <>
                  {/* Home Button - Improved */}
                  <Link href="/">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="relative p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/40 transition-all group overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Home className="w-5 h-5 relative z-10" />
                    </motion.button>
                  </Link>
                  <button
                    onClick={openJoinGroupModal}
                    className="p-2.5 rounded-xl hover:bg-white/5 text-white/50 hover:text-white transition-colors"
                    title="Gruba Katıl"
                  >
                    <UserPlus className="w-5 h-5" />
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={openCreateGroupModal}
                    className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-shadow"
                    title="Grup Oluştur"
                  >
                    <Plus className="w-5 h-5" />
                  </motion.button>
                </>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Sohbet ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.07] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile action buttons */}
          {isMobile && (
            <div className="flex gap-2 mt-3">
              <Link href="/" className="w-10 h-10 flex-shrink-0">
                <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-400 hover:border-indigo-500/40 transition-colors">
                  <Home className="w-5 h-5" />
                </button>
              </Link>
              <button
                onClick={openJoinGroupModal}
                className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-xl bg-white/5 border border-white/10 text-white/70 text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Katıl</span>
              </button>
              <button
                onClick={openCreateGroupModal}
                className="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Oluştur</span>
              </button>
            </div>
          )}
            </>
          )}
        </div>

        {/* Groups List */}
        <div className={cn("flex-1 overflow-y-auto", isCollapsed && !isMobile ? "p-1.5" : "p-2")}>
          {filteredGroups.length === 0 ? (
            isCollapsed && !isMobile ? (
              <div className="flex flex-col items-center py-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-indigo-400" />
                </div>
              </div>
            ) : (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center">
                <Users className="w-7 h-7 text-indigo-400" />
              </div>
              <p className="text-sm text-white/60 font-medium mb-1">Henüz grup yok</p>
              <p className="text-xs text-white/30 mb-4">İlk grubunu oluştur veya bir gruba katıl</p>
              <button
                onClick={openCreateGroupModal}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-medium shadow-lg shadow-indigo-500/25 transition-all"
              >
                <Plus className="w-4 h-4 inline mr-1.5 -mt-0.5" />
                Grup Oluştur
              </button>
            </div>
            )
          ) : (
            <div className="space-y-1">
              {filteredGroups.map((group, index) => (
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <GroupItem
                    group={group}
                    isActive={activeGroup?.id === group.id}
                    onClick={() => handleGroupSelect(group)}
                    onCopyCode={copyInviteCode}
                    copiedGroupId={copiedGroupId}
                    onlineUsers={onlineUsers}
                    isCollapsed={isCollapsed && !isMobile}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* User Section */}
        <div className={cn("border-t border-white/5 pb-safe", isCollapsed && !isMobile ? "p-2" : "p-3")}>
          <div className="relative">
            {isCollapsed && !isMobile ? (
              /* Collapsed User Section */
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="relative p-1 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <Avatar
                    name={user?.display_name || user?.username || 'U'}
                    src={user?.avatar_url}
                    size="md"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0c0c12]" />
                </button>
              </div>
            ) : (
              /* Expanded User Section */
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <div className="relative">
                  <Avatar
                    name={user?.display_name || user?.username || 'U'}
                    src={user?.avatar_url}
                    size="md"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#0c0c12]" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {user?.display_name || user?.username}
                  </p>
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    Çevrimiçi
                  </p>
                </div>
                <ChevronDown className={cn(
                  "w-4 h-4 text-white/40 transition-transform",
                  showUserMenu && "rotate-180"
                )} />
              </button>
            )}

            {/* User Menu */}
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className={cn(
                    "absolute bottom-full mb-2 py-1.5 bg-[#16161f] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50",
                    isCollapsed && !isMobile ? "left-0 w-48" : "left-0 right-0"
                  )}
                >
                  <div className="px-3 py-2 border-b border-white/5">
                    <p className="text-xs text-white/40">@{user?.username}</p>
                  </div>

                  <button
                    onClick={() => {
                      router.push('/chat/settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-sm">Ayarlar</span>
                  </button>

                  <div className="h-px bg-white/5 mx-2" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Çıkış Yap</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Create Group Modal */}
      <Modal
        isOpen={showCreateGroupModal}
        onClose={closeCreateGroupModal}
        title="Yeni Grup Oluştur"
      >
        <div className="space-y-4">
          <Input
            label="Grup Adı"
            placeholder="Arkadaşlar"
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            leftIcon={<Hash className="w-5 h-5" />}
          />
          <Input
            label="Açıklama (Opsiyonel)"
            placeholder="Grubun amacı..."
            value={createForm.description}
            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
          />

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={closeCreateGroupModal} className="flex-1">
              İptal
            </Button>
            <Button
              onClick={handleCreateGroup}
              isLoading={isCreating}
              disabled={!createForm.name.trim()}
              className="flex-1"
            >
              Oluştur
            </Button>
          </div>
        </div>
      </Modal>

      {/* Join Group Modal */}
      <Modal
        isOpen={showJoinGroupModal}
        onClose={() => {
          closeJoinGroupModal();
          setJoinError(null);
          setJoinCode('');
        }}
        title="Gruba Katıl"
      >
        <div className="space-y-4">
          <Input
            label="Davet Kodu"
            placeholder="ABCD1234"
            value={joinCode}
            onChange={(e) => {
              setJoinCode(e.target.value.toUpperCase());
              setJoinError(null);
            }}
            error={joinError || undefined}
            leftIcon={<Hash className="w-5 h-5" />}
          />

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={closeJoinGroupModal} className="flex-1">
              İptal
            </Button>
            <Button
              onClick={handleJoinGroup}
              isLoading={isJoining}
              disabled={!joinCode.trim()}
              className="flex-1"
            >
              İstek Gönder
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

// Group Item Component
function GroupItem({
  group,
  isActive,
  onClick,
  onCopyCode,
  copiedGroupId,
  onlineUsers,
  isCollapsed = false,
}: {
  group: GroupWithMembers;
  isActive: boolean;
  onClick: () => void;
  onCopyCode: (code: string, groupId: string) => void;
  copiedGroupId: string | null;
  onlineUsers: Set<string>;
  isCollapsed?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const onlineCount = group.members?.filter((m) => onlineUsers.has(m.user_id)).length || 0;

  if (isCollapsed) {
    return (
      <button
        onClick={onClick}
        className={cn(
          "w-full flex items-center justify-center p-2 rounded-xl transition-all",
          isActive
            ? "bg-gradient-to-r from-indigo-500/15 to-purple-500/10 border border-indigo-500/30"
            : "hover:bg-white/5 border border-transparent"
        )}
        title={group.name}
      >
        <div className="relative">
          <Avatar name={group.name} src={group.avatar_url} size="sm" />
          {onlineCount > 0 && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0c0c12]" />
          )}
        </div>
      </button>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        onClick={onClick}
        className={cn(
          "w-full flex items-center gap-3 p-3 rounded-xl transition-all",
          isActive
            ? "bg-gradient-to-r from-indigo-500/15 to-purple-500/10 border border-indigo-500/30 shadow-lg shadow-indigo-500/5"
            : "hover:bg-white/5 border border-transparent"
        )}
      >
        <div className="relative">
          <Avatar name={group.name} src={group.avatar_url} size="md" />
          {onlineCount > 0 && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#0c0c12] flex items-center justify-center">
              {onlineCount > 1 && (
                <span className="text-[8px] font-bold text-white">{onlineCount}</span>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-center justify-between">
            <p className={cn(
              "font-medium text-sm truncate",
              isActive ? "text-white" : "text-white/90"
            )}>
              {group.name}
            </p>
            {group.last_message && (
              <span className="text-[10px] text-white/30 flex-shrink-0 ml-2">
                {formatRelativeTime(group.last_message.created_at)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-0.5">
            {group.last_message ? (
              <p className="text-xs text-white/40 truncate">
                {group.last_message.type === 'text'
                  ? truncate(group.last_message.content || '', 25)
                  : '📷 Medya'}
              </p>
            ) : (
              <p className="text-xs text-white/30 italic">Sohbete başla</p>
            )}
          </div>
        </div>

        {/* Copy button on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={(e) => {
                e.stopPropagation();
                onCopyCode(group.invite_code, group.id);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/50 transition-colors cursor-pointer"
              title={`Davet: ${group.invite_code}`}
            >
              {copiedGroupId === group.id ? (
                <Check className="w-3.5 h-3.5 text-green-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}

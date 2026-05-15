'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore, useOnlineUsersStore } from '@/store';
import { Avatar } from '@/components/ui';
import {
  Users,
  Settings,
  Copy,
  Check,
  Shield,
  Search,
  Menu,
  Hash,
  X,
  Crown,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { GroupSettingsModal } from './GroupSettingsModal';
import { MessageSearch } from './MessageSearch';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface GroupHeaderProps {
  isMobile?: boolean;
  onOpenSidebar?: () => void;
}

export function GroupHeader({ isMobile = false, onOpenSidebar }: GroupHeaderProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGroup, setActiveGroup, removeGroup } = useGroupsStore();
  const { onlineUsers } = useOnlineUsersStore();

  const [showInfo, setShowInfo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!activeGroup) return null;

  const isAdmin = (activeGroup as any).user_role === 'admin';
  const memberCount = activeGroup.member_count || activeGroup.members?.length || 0;
  const onlineCount = activeGroup.members?.filter(m => onlineUsers.has(m.user_id)).length || 0;

  const copyInviteCode = async () => {
    await navigator.clipboard.writeText(activeGroup.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleLeaveGroup = async () => {
    if (!user || !activeGroup) return;
    if (!confirm('Bu gruptan ayrılmak istediğinize emin misiniz?')) return;
    const supabase = createClient();
    await supabase.from('group_members').delete().eq('group_id', activeGroup.id).eq('user_id', user.id);
    removeGroup(activeGroup.id);
    setActiveGroup(null);
  };

  return (
    <>
      {/* Header */}
      <div className="h-[56px] md:h-[60px] flex-shrink-0 bg-[#0b0b14]/80 backdrop-blur-xl flex items-center justify-between px-2.5 md:px-4">
        {/* Left */}
        <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
          {isMobile && onOpenSidebar && (
            <button onClick={onOpenSidebar} className="p-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors flex-shrink-0 active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Menu className="w-5 h-5" />
            </button>
          )}

          <button onClick={() => setShowInfo(true)} className="flex items-center gap-2.5 md:gap-3 min-w-0 flex-1 group">
            <div className="relative flex-shrink-0">
              {activeGroup.avatar_url ? (
                <img src={activeGroup.avatar_url} alt={activeGroup.name} className="w-9 h-9 md:w-10 md:h-10 rounded-2xl object-cover ring-1 ring-white/10 group-hover:ring-white/20 transition-all" />
              ) : (
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center ring-1 ring-white/10 shadow-lg shadow-indigo-500/20">
                  <Hash className="w-4 h-4 md:w-5 md:h-5 text-white/90" />
                </div>
              )}
              {onlineCount > 0 && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0b0b14] shadow-sm shadow-emerald-500/50" />
              )}
            </div>

            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-1.5">
                <h2 className="font-semibold text-white text-[14px] md:text-[15px] truncate max-w-[140px] md:max-w-[240px] group-hover:text-white/90 transition-colors">{activeGroup.name}</h2>
                {isAdmin && !isMobile && (
                  <span className="flex-shrink-0 px-1.5 py-[2px] text-[9px] font-bold bg-amber-500/15 text-amber-400 rounded-md flex items-center gap-0.5 tracking-wide uppercase">
                    <Crown className="w-2.5 h-2.5" /> Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] md:text-xs text-white/35 flex items-center gap-1.5 leading-tight mt-0.5">
                <span className="flex items-center gap-1">{memberCount} üye</span>
                {onlineCount > 0 && (
                  <>
                    <span className="w-[3px] h-[3px] rounded-full bg-white/20" />
                    <span className="text-emerald-400/80 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {onlineCount} çevrimiçi
                    </span>
                  </>
                )}
              </p>
            </div>
          </button>
        </div>

        {/* Right */}
        <div className="flex items-center gap-0.5 md:gap-1">
          <HeaderBtn icon={<Search className="w-[18px] h-[18px]" />} onClick={() => setShowSearch(true)} tooltip="Ara" />
          {!isMobile && <HeaderBtn icon={<Users className="w-[18px] h-[18px]" />} onClick={() => setShowInfo(true)} tooltip="Üyeler" />}
          {isAdmin && <HeaderBtn icon={<Shield className="w-[18px] h-[18px]" />} onClick={() => router.push(`/chat/admin/${activeGroup.id}`)} tooltip="Admin" accent />}
          {isAdmin && !isMobile && <HeaderBtn icon={<Settings className="w-[18px] h-[18px]" />} onClick={() => setShowSettings(true)} tooltip="Ayarlar" />}
          {isMobile && <HeaderBtn icon={<Users className="w-[18px] h-[18px]" />} onClick={() => setShowInfo(true)} tooltip="Bilgi" />}
        </div>
      </div>

      {/* Group Info Panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowInfo(false)} />
            <motion.div
              initial={{ opacity: 0, y: isMobile ? 200 : 20, scale: isMobile ? 1 : 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: isMobile ? 200 : 20, scale: isMobile ? 1 : 0.95 }}
              transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
              className={cn(
                "relative bg-[#0d0d18] border-white/[0.08] shadow-2xl overflow-hidden w-full",
                isMobile
                  ? "border-t rounded-t-3xl max-h-[85vh]"
                  : "border rounded-3xl max-w-[420px]"
              )}
            >
              {/* Mobile drag handle */}
              {isMobile && (
                <div className="flex justify-center pt-3 pb-1">
                  <div className="w-10 h-1 rounded-full bg-white/15" />
                </div>
              )}

              {/* Gradient accent top */}
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-indigo-500/15 to-transparent pointer-events-none" />

              {/* Close */}
              <button onClick={() => setShowInfo(false)} className="absolute top-4 right-4 z-10 p-2 rounded-xl bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-4 h-4" />
              </button>

              <div className="relative p-5 pt-6 space-y-5 max-h-[80vh] overflow-y-auto scrollbar-hide" style={{ paddingBottom: `max(20px, env(safe-area-inset-bottom, 20px))` }}>
                {/* Avatar & Name */}
                <div className="flex flex-col items-center text-center">
                  {activeGroup.avatar_url ? (
                    <img src={activeGroup.avatar_url} alt={activeGroup.name} className="w-20 h-20 rounded-3xl object-cover ring-2 ring-white/10 shadow-xl mb-3" />
                  ) : (
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center ring-2 ring-white/10 shadow-xl shadow-indigo-500/25 mb-3">
                      <Hash className="w-9 h-9 text-white/90" />
                    </div>
                  )}
                  <h2 className="text-xl font-bold text-white tracking-tight">{activeGroup.name}</h2>
                  {activeGroup.description && <p className="text-sm text-white/45 mt-1 max-w-[280px] leading-relaxed">{activeGroup.description}</p>}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3.5 bg-white/[0.03] rounded-2xl text-center border border-white/[0.05]">
                    <p className="text-2xl font-bold text-white">{memberCount}</p>
                    <p className="text-[11px] text-white/40 mt-0.5">Üye</p>
                  </div>
                  <div className="p-3.5 bg-white/[0.03] rounded-2xl text-center border border-white/[0.05]">
                    <p className="text-2xl font-bold text-emerald-400">{onlineCount}</p>
                    <p className="text-[11px] text-white/40 mt-0.5">Çevrimiçi</p>
                  </div>
                </div>

                {/* Invite Code */}
                <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/[0.05]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Davet Kodu</span>
                    <button onClick={copyInviteCode} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-colors text-xs active:scale-95">
                      {copiedCode ? <><Check className="w-3 h-3 text-emerald-400" /> Kopyalandı</> : <><Copy className="w-3 h-3" /> Kopyala</>}
                    </button>
                  </div>
                  <div className="p-3 bg-black/30 rounded-xl text-center">
                    <code className="text-xl font-mono font-bold text-indigo-400 tracking-[0.25em] select-all">{activeGroup.invite_code}</code>
                  </div>
                </div>

                {/* Members List */}
                {activeGroup.members && activeGroup.members.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-medium text-white/40 uppercase tracking-wider px-1">Üyeler ({memberCount})</h4>
                    <div className="space-y-0.5 max-h-[200px] overflow-y-auto scrollbar-hide rounded-2xl bg-white/[0.02] border border-white/[0.04]">
                      {activeGroup.members.map((member) => (
                        <div key={member.user_id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.03] transition-colors">
                          <div className="relative flex-shrink-0">
                            <Avatar name={member.user?.display_name || member.user?.username || ''} src={member.user?.avatar_url} size="sm" />
                            {onlineUsers.has(member.user_id) && <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0d0d18]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{member.user?.display_name || member.user?.username}</p>
                            <p className="text-[11px]">
                              {member.user_id === activeGroup.created_by ? (
                                <span className="text-amber-400">Kurucu</span>
                              ) : member.role === 'admin' ? (
                                <span className="text-indigo-400">Admin</span>
                              ) : (
                                <span className="text-white/30">Üye</span>
                              )}
                            </p>
                          </div>
                          {onlineUsers.has(member.user_id) && <span className="text-[10px] text-emerald-400/70">Aktif</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Leave Group */}
                <button onClick={handleLeaveGroup} className="w-full p-3 rounded-2xl bg-red-500/8 hover:bg-red-500/15 text-red-400 transition-colors flex items-center justify-center gap-2 text-sm font-medium border border-red-500/10 active:scale-[0.98]">
                  <LogOut className="w-4 h-4" />
                  Gruptan Ayrıl
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showSettings && (
        <GroupSettingsModal group={activeGroup} isOpen={showSettings} onClose={() => setShowSettings(false)} onUpdate={() => { }} currentUserId={user?.id} />
      )}
      {showSearch && <MessageSearch onClose={() => setShowSearch(false)} />}
    </>
  );
}

function HeaderBtn({ icon, onClick, tooltip, accent }: { icon: React.ReactNode; onClick: () => void; tooltip: string; accent?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className={cn(
        'p-2.5 rounded-xl transition-all active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center',
        accent
          ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
          : 'text-white/40 hover:text-white/70 hover:bg-white/5'
      )}
    >
      {icon}
    </button>
  );
}

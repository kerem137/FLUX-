'use client';

import { useState, useRef, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { GroupWithMembers } from '@/types';
import {
  X,
  Settings,
  Camera,
  Save,
  Loader2,
  Check,
  Hash,
  Users,
  Shield,
  Trash2,
  LogOut,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';
import { Avatar, LoadingSpinner } from '@/components/ui';

interface GroupSettingsModalProps {
  group: GroupWithMembers;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  currentUserId?: string;
}

type TabType = 'general' | 'members' | 'danger';

const TABS = [
  { key: 'general' as TabType, label: 'Genel', icon: Settings },
  { key: 'members' as TabType, label: 'Üyeler', icon: Users },
  { key: 'danger' as TabType, label: 'Tehlikeli', icon: Shield },
];

export function GroupSettingsModal({
  group,
  isOpen,
  onClose,
  onUpdate,
  currentUserId,
}: GroupSettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(group.avatar_url);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);

  const isOwner = group.created_by === currentUserId;

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName(group.name);
      setDescription(group.description || '');
      setAvatarUrl(group.avatar_url);
      setActiveTab('general');
      setSaveSuccess(false);
    }
  }, [isOpen, group]);

  // Fetch members when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const fetchMembers = async () => {
      setIsLoadingMembers(true);
      const supabase = createClient();
      
      const { data } = await supabase
        .from('group_members')
        .select('*, user:users(*)')
        .eq('group_id', group.id)
        .order('joined_at', { ascending: true });
      
      if (data) {
        setMembers(data);
      }
      setIsLoadingMembers(false);
    };

    fetchMembers();
  }, [isOpen, group.id]);

  // Handle avatar upload
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Dosya boyutu 5MB\'dan küçük olmalı');
      return;
    }

    // Preview
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarUrl(ev.target?.result as string);
    reader.readAsDataURL(file);

    // Upload
    setIsUploading(true);
    const supabase = createClient();

    try {
      const fileName = `groups/${group.id}/${uuidv4()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('media').upload(fileName, file);

      if (error) throw error;

      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      setAvatarUrl(data.publicUrl);
    } catch (err) {
      console.error('Avatar upload error:', err);
      setAvatarUrl(group.avatar_url);
      alert('Fotoğraf yüklenemedi');
    } finally {
      setIsUploading(false);
    }
  };

  // Save settings
  const handleSave = async () => {
    if (!name.trim()) return;

    setIsSaving(true);
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from('groups')
        .update({
          name: name.trim(),
          description: description.trim() || null,
          avatar_url: avatarUrl,
        })
        .eq('id', group.id);

      if (error) throw error;

      setSaveSuccess(true);
      setTimeout(() => {
        onUpdate();
        onClose();
      }, 800);
    } catch (err) {
      console.error('Save error:', err);
      alert('Değişiklikler kaydedilemedi');
    } finally {
      setIsSaving(false);
    }
  };

  // Leave group
  const handleLeaveGroup = async () => {
    if (!currentUserId) return;
    if (!confirm('Gruptan ayrılmak istediğinize emin misiniz?')) return;

    const supabase = createClient();
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', group.id)
      .eq('user_id', currentUserId);

    if (error) {
      alert('Gruptan ayrılırken hata oluştu');
    } else {
      onUpdate();
      onClose();
    }
  };

  // Delete group (owner only)
  const handleDeleteGroup = async () => {
    if (!isOwner) return;
    if (!confirm('Grubu silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) return;

    const supabase = createClient();
    const { error } = await supabase.from('groups').delete().eq('id', group.id);

    if (error) {
      alert('Grup silinemedi');
    } else {
      onUpdate();
      onClose();
    }
  };

  // Kick member (owner only)
  const handleKickMember = async (memberId: string) => {
    if (!isOwner || memberId === currentUserId) return;
    if (!confirm('Bu üyeyi gruptan çıkarmak istediğinize emin misiniz?')) return;

    const supabase = createClient();
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', group.id)
      .eq('user_id', memberId);

    if (error) {
      alert('Üye çıkarılamadı');
    } else {
      setMembers(prev => prev.filter(m => m.user_id !== memberId));
      onUpdate();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-[#0c0c12] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Grup Ayarları</h2>
              <p className="text-sm text-white/50">{group.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg">
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">Kaydedildi</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-2 border-b border-white/5">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all min-h-[44px]',
                activeTab === tab.key
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Avatar */}
              <div className="flex items-start gap-4">
                <div className="relative">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="relative w-24 h-24 rounded-2xl overflow-hidden group"
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                        <Hash className="w-10 h-10 text-white/80" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {isUploading ? (
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      ) : (
                        <Camera className="w-6 h-6 text-white" />
                      )}
                    </div>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-medium text-white mb-1">Grup Fotoğrafı</h3>
                  <p className="text-xs text-white/50 mb-2">PNG, JPG veya GIF. Max 5MB.</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 text-sm text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                  >
                    Fotoğraf Seç
                  </button>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Grup Adı</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Grup adı"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500/50 transition-colors"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">Açıklama</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Grup açıklaması (opsiyonel)"
                  rows={3}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 resize-none focus:outline-none focus:border-indigo-500/50 transition-colors"
                />
              </div>

              {/* Group Info */}
              <div className="p-4 bg-white/5 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50">Davet Kodu</span>
                  <span className="text-white font-mono">{group.invite_code}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50">Üye Sayısı</span>
                  <span className="text-white">{group.member_count || group.members?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50">Oluşturulma</span>
                  <span className="text-white">
                    {new Date(group.created_at).toLocaleDateString('tr-TR')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className="space-y-3">
              <p className="text-sm text-white/50 mb-4">
                {members.length} üye
              </p>

              {isLoadingMembers ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner size="md" />
                </div>
              ) : members.length === 0 ? (
                <p className="text-center text-white/40 py-8">Üye bulunamadı</p>
              ) : (
                members.map((member) => (
                  <div
                    key={member.user_id}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={member.user?.display_name || member.user?.username || ''}
                        src={member.user?.avatar_url}
                        size="md"
                      />
                      <div>
                        <p className="text-sm font-medium text-white">
                          {member.user?.display_name || member.user?.username}
                        </p>
                        <p className="text-xs text-white/50">
                          @{member.user?.username}
                          {member.user_id === group.created_by && (
                            <span className="ml-2 text-indigo-400">• Kurucu</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {isOwner && member.user_id !== currentUserId && (
                      <button
                        onClick={() => handleKickMember(member.user_id)}
                        className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Danger Tab */}
          {activeTab === 'danger' && (
            <div className="space-y-4">
              {/* Leave Group */}
              <div className="p-4 bg-white/5 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <LogOut className="w-5 h-5 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-white">Gruptan Ayrıl</h3>
                    <p className="text-xs text-white/50 mt-1 mb-3">
                      Bu gruptan ayrılacaksınız. Tekrar katılmak için davet koduna ihtiyacınız olacak.
                    </p>
                    <button
                      onClick={handleLeaveGroup}
                      disabled={isOwner}
                      className="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Gruptan Ayrıl
                    </button>
                    {isOwner && (
                      <p className="text-xs text-orange-400 mt-2">
                        Grup kurucusu olarak ayrılamazsınız. Önce grubu silmelisiniz.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Delete Group (Owner Only) */}
              {isOwner && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-red-500/20 rounded-lg">
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-red-400">Grubu Sil</h3>
                      <p className="text-xs text-white/50 mt-1 mb-3">
                        Bu işlem geri alınamaz! Tüm mesajlar ve üyelikler silinecektir.
                      </p>
                      <button
                        onClick={handleDeleteGroup}
                        className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
                      >
                        Grubu Kalıcı Olarak Sil
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-4 border-t border-white/5">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-colors"
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !name.trim()}
            className="flex-1 px-4 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Kaydet
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

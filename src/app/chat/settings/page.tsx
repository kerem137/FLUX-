'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store';
import { Button, Input, Avatar, PageLoading } from '@/components/ui';
import { useIsMobile } from '@/hooks';
import {
    ArrowLeft,
    Camera,
    User,
    Mail,
    Calendar,
    Shield,
    LogOut,
    Loader2,
    Check,
    Bell,
    Volume2,
    VolumeX,
    Eye,
    EyeOff,
    Smartphone,
    Monitor,
    Sparkles,
    ChevronRight,
    Info,
    Lock,
    Globe,
    MessageSquare,
    Star
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';

type SettingsTab = 'profile' | 'account' | 'notifications';

const TABS = [
    { id: 'profile' as SettingsTab, label: 'Profil', icon: User, color: 'indigo' },
    { id: 'account' as SettingsTab, label: 'Hesap', icon: Shield, color: 'cyan' },
    { id: 'notifications' as SettingsTab, label: 'Bildirimler', icon: Bell, color: 'yellow' },
];

export default function SettingsPage() {
    const router = useRouter();
    const { user, setUser, logout } = useAuthStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isMobile = useIsMobile();

    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
    const [displayName, setDisplayName] = useState(user?.display_name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    // Settings states - Load from localStorage
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [showOnlineStatus, setShowOnlineStatus] = useState(true);

    // Load settings from localStorage on mount
    useEffect(() => {
        const savedSettings = localStorage.getItem('FLUX-settings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                setNotificationsEnabled(settings.notificationsEnabled ?? true);
                setSoundEnabled(settings.soundEnabled ?? true);
                setShowOnlineStatus(settings.showOnlineStatus ?? true);
            } catch (e) {
                console.error('Failed to parse settings:', e);
            }
        }
    }, []);

    // Save settings to localStorage when they change
    const handleSettingChange = (key: string, value: boolean) => {
        const newSettings = {
            notificationsEnabled: key === 'notificationsEnabled' ? value : notificationsEnabled,
            soundEnabled: key === 'soundEnabled' ? value : soundEnabled,
            showOnlineStatus: key === 'showOnlineStatus' ? value : showOnlineStatus,
        };
        
        if (key === 'notificationsEnabled') setNotificationsEnabled(value);
        if (key === 'soundEnabled') setSoundEnabled(value);
        if (key === 'showOnlineStatus') setShowOnlineStatus(value);
        
        localStorage.setItem('FLUX-settings', JSON.stringify(newSettings));
    };

    useEffect(() => {
        if (user) {
            setDisplayName(user.display_name || '');
            setBio(user.bio || '');
        }
    }, [user]);

    const handleFileSelect = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Lütfen bir resim dosyası seçin');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => setPreviewUrl(e.target?.result as string);
        reader.readAsDataURL(file);

        setIsUploading(true);
        const supabase = createClient();

        try {
            const fileName = `avatars/${user?.id}/${uuidv4()}-${file.name}`;
            const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(fileName);
            const { error: updateError } = await supabase.from('users').update({ avatar_url: publicUrl }).eq('id', user?.id);
            if (updateError) throw updateError;

            if (user) setUser({ ...user, avatar_url: publicUrl });
            showSuccessMessage();
        } catch (error) {
            console.error('Avatar upload error:', error);
            alert('Profil resmi yüklenirken hata oluştu');
            setPreviewUrl(null);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        const supabase = createClient();

        try {
            const { error } = await supabase
                .from('users')
                .update({ 
                    display_name: displayName.trim() || null,
                    bio: bio.trim() || null
                })
                .eq('id', user.id);

            if (error) throw error;
            setUser({ ...user, display_name: displayName.trim() || null, bio: bio.trim() || null });
            showSuccessMessage();
        } catch (error) {
            console.error('Profile save error:', error);
            alert('Profil kaydedilirken hata oluştu');
        } finally {
            setIsSaving(false);
        }
    };

    const showSuccessMessage = () => {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2500);
    };

    const handleLogout = async () => {
        const supabase = createClient();
        if (user) {
            await supabase.from('users').update({ is_online: false }).eq('id', user.id);
        }
        await supabase.auth.signOut();
        logout();
        router.push('/login');
    };

    if (!user) return <PageLoading />;

    const currentAvatarUrl = previewUrl || user.avatar_url;

    return (
        <div className="fixed inset-0 bg-[#0a0a0f] overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px]" />
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
                <div className="px-4 py-4 sm:py-5">
                    <div className="max-w-4xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <Link href="/chat">
                                <button className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center">
                                    <ArrowLeft className="w-5 h-5" />
                                </button>
                            </Link>
                            <div>
                                <h1 className="text-lg sm:text-xl font-bold text-white">Ayarlar</h1>
                                <p className="text-xs sm:text-sm text-white/50 hidden sm:block">Profil ve hesap ayarlarını yönet</p>
                            </div>
                        </div>

                        <AnimatePresence>
                            {showSuccess && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.8, x: 20 }}
                                    className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30"
                                >
                                    <Check className="w-4 h-4 text-green-400" />
                                    <span className="text-xs sm:text-sm text-green-400 font-medium">Kaydedildi!</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Tabs */}
                <div className="px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                            {TABS.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-4 sm:px-6 py-3 border-b-2 transition-all whitespace-nowrap",
                                            isActive
                                                ? "border-indigo-500 text-white"
                                                : "border-transparent text-white/50 hover:text-white/80"
                                        )}
                                    >
                                        <tab.icon className="w-4 h-4" />
                                        <span className="text-sm font-medium">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="relative z-10 flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-8">
                    <AnimatePresence mode="wait">
                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <motion.div
                                key="profile"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-6"
                            >
                                {/* Avatar Section */}
                                <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 rounded-2xl p-6 sm:p-8">
                                    <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
                                        {/* Avatar Upload */}
                                        <div className="relative group">
                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                className="relative cursor-pointer"
                                            >
                                                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden ring-4 ring-indigo-500/30 ring-offset-4 ring-offset-[#0a0a0f]">
                                                    {currentAvatarUrl ? (
                                                        <img src={currentAvatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                                            <span className="text-3xl sm:text-4xl font-bold text-white">
                                                                {(user.display_name || user.username)?.[0]?.toUpperCase()}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/50 flex items-center justify-center transition-all">
                                                    {isUploading ? (
                                                        <Loader2 className="w-8 h-8 text-white animate-spin" />
                                                    ) : (
                                                        <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    )}
                                                </div>
                                                <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center border-4 border-[#0a0a0f]">
                                                    <Camera className="w-4 h-4 text-white" />
                                                </div>
                                            </div>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) handleFileSelect(file);
                                                }}
                                            />
                                        </div>

                                        {/* User Info */}
                                        <div className="flex-1 text-center sm:text-left">
                                            <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                                                {user.display_name || user.username}
                                            </h2>
                                            <p className="text-white/50 mb-3">@{user.username}</p>
                                            <div className="flex items-center justify-center sm:justify-start gap-2">
                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                                <span className="text-sm text-green-400">Çevrimiçi</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Profile Form */}
                                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                                            <User className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">Profil Bilgileri</h3>
                                            <p className="text-xs text-white/50">Başkalarının seni nasıl göreceğini ayarla</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Kullanıcı Adı</label>
                                            <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-xl border border-white/10">
                                                <span className="text-white/40">@</span>
                                                <span className="text-white">{user.username}</span>
                                                <Lock className="w-4 h-4 text-white/30 ml-auto" />
                                            </div>
                                            <p className="text-xs text-white/40 mt-1">Kullanıcı adı değiştirilemez</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Görüntü Adı</label>
                                            <Input
                                                value={displayName}
                                                onChange={(e) => setDisplayName(e.target.value)}
                                                placeholder="Görüntü adınızı girin..."
                                                leftIcon={<Sparkles className="w-4 h-4" />}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-white/70 mb-2">Hakkımda</label>
                                            <textarea
                                                value={bio}
                                                onChange={(e) => setBio(e.target.value)}
                                                placeholder="Kendinden bahset..."
                                                rows={3}
                                                maxLength={150}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 resize-none focus:outline-none focus:border-indigo-500/50 transition-colors"
                                            />
                                            <p className="text-xs text-white/40 mt-1 text-right">{bio.length}/150</p>
                                        </div>
                                    </div>

                                    <Button onClick={handleSaveProfile} isLoading={isSaving} className="w-full">
                                        {isSaving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Account Tab */}
                        {activeTab === 'account' && (
                            <motion.div
                                key="account"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-4"
                            >
                                {/* Account Info */}
                                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                                    <div className="p-5 sm:p-6 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                                                <Shield className="w-5 h-5 text-cyan-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white">Hesap Bilgileri</h3>
                                                <p className="text-xs text-white/50">Hesap detaylarını görüntüle</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="divide-y divide-white/5">
                                        <SettingsRow
                                            icon={<Mail className="w-5 h-5" />}
                                            label="E-posta"
                                            value="Gizli"
                                            iconColor="text-blue-400"
                                        />
                                        <SettingsRow
                                            icon={<Calendar className="w-5 h-5" />}
                                            label="Katılım Tarihi"
                                            value={new Date(user.created_at).toLocaleDateString('tr-TR', {
                                                year: 'numeric', month: 'long', day: 'numeric'
                                            })}
                                            iconColor="text-green-400"
                                        />
                                        <SettingsRow
                                            icon={<Globe className="w-5 h-5" />}
                                            label="Hesap Durumu"
                                            value="Aktif"
                                            valueColor="text-green-400"
                                            iconColor="text-indigo-400"
                                        />
                                        <SettingsRow
                                            icon={<MessageSquare className="w-5 h-5" />}
                                            label="Hesap Tipi"
                                            value="Standart"
                                            iconColor="text-purple-400"
                                        />
                                    </div>
                                </div>

                                {/* Privacy Settings */}
                                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                                    <div className="p-5 sm:p-6 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                                <Eye className="w-5 h-5 text-purple-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white">Gizlilik</h3>
                                                <p className="text-xs text-white/50">Gizlilik ayarlarını yönet</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="divide-y divide-white/5">
                                        <SettingsToggle
                                            icon={<Eye className="w-5 h-5" />}
                                            label="Çevrimiçi durumunu göster"
                                            description="Diğer kullanıcılar seni çevrimiçi görebilsin"
                                            enabled={showOnlineStatus}
                                            onToggle={() => handleSettingChange('showOnlineStatus', !showOnlineStatus)}
                                            iconColor="text-green-400"
                                        />
                                    </div>
                                </div>

                                {/* Danger Zone */}
                                <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5 sm:p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                                            <LogOut className="w-5 h-5 text-red-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">Oturum</h3>
                                            <p className="text-xs text-white/50">Hesabından çıkış yap</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-white/50 mb-4">
                                        Çıkış yaptıktan sonra tekrar giriş yapmak için kullanıcı adı ve şifreni kullanabilirsin.
                                    </p>
                                    <Button
                                        variant="ghost"
                                        onClick={handleLogout}
                                        className="border border-red-500/30 text-red-400 hover:bg-red-500/10"
                                    >
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Çıkış Yap
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Notifications Tab */}
                        {activeTab === 'notifications' && (
                            <motion.div
                                key="notifications"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-4"
                            >
                                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                                    <div className="p-5 sm:p-6 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                                                <Bell className="w-5 h-5 text-yellow-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-white">Bildirim Ayarları</h3>
                                                <p className="text-xs text-white/50">Bildirimleri özelleştir</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="divide-y divide-white/5">
                                        <SettingsToggle
                                            icon={<Bell className="w-5 h-5" />}
                                            label="Bildirimleri Etkinleştir"
                                            description="Yeni mesajlar için bildirim al"
                                            enabled={notificationsEnabled}
                                            onToggle={() => handleSettingChange('notificationsEnabled', !notificationsEnabled)}
                                            iconColor="text-yellow-400"
                                        />
                                        <SettingsToggle
                                            icon={soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                                            label="Bildirim Sesi"
                                            description="Bildirimlerde ses çal"
                                            enabled={soundEnabled}
                                            onToggle={() => handleSettingChange('soundEnabled', !soundEnabled)}
                                            iconColor="text-blue-400"
                                        />
                                    </div>
                                </div>

                                {/* Info Card */}
                                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-5">
                                    <div className="flex gap-3">
                                        <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm text-white/70">
                                                Bildirim ayarları tarayıcı bazlıdır. Değişiklikler yalnızca bu cihazda geçerli olur.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}

// Settings Row Component
function SettingsRow({ 
    icon, 
    label, 
    value, 
    iconColor = "text-white/50",
    valueColor = "text-white/50"
}: { 
    icon: React.ReactNode; 
    label: string; 
    value: string;
    iconColor?: string;
    valueColor?: string;
}) {
    return (
        <div className="flex items-center justify-between px-5 sm:px-6 py-4">
            <div className="flex items-center gap-3">
                <span className={iconColor}>{icon}</span>
                <span className="text-white/80">{label}</span>
            </div>
            <span className={valueColor}>{value}</span>
        </div>
    );
}

// Settings Toggle Component
function SettingsToggle({ 
    icon, 
    label, 
    description, 
    enabled, 
    onToggle,
    iconColor = "text-white/50"
}: { 
    icon: React.ReactNode; 
    label: string; 
    description: string;
    enabled: boolean;
    onToggle: () => void;
    iconColor?: string;
}) {
    return (
        <div className="flex items-center justify-between px-5 sm:px-6 py-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className={iconColor}>{icon}</span>
                <div className="min-w-0">
                    <p className="text-white/80 font-medium">{label}</p>
                    <p className="text-xs text-white/40 truncate">{description}</p>
                </div>
            </div>
            <button
                onClick={onToggle}
                className={cn(
                    "w-12 h-7 rounded-full transition-all flex-shrink-0 ml-3",
                    enabled ? "bg-indigo-500" : "bg-white/10"
                )}
            >
                <div className={cn(
                    "w-5 h-5 bg-white rounded-full shadow-md transition-transform mx-1",
                    enabled ? "translate-x-5" : "translate-x-0"
                )} />
            </button>
        </div>
    );
}

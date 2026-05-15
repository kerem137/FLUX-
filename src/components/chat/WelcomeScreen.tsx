'use client';

import { useState, useEffect, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    UserPlus,
    Zap,
    ArrowRight,
    Menu,
    Send,
    MessageSquare,
    Bot,
    Image as ImageIcon,
    Mic,
    Shield,
    Users,
    Sparkles,
    Hash,
} from 'lucide-react';
import { useUIStore, useAuthStore, useGroupsStore } from '@/store';

interface WelcomeScreenProps {
    isMobile?: boolean;
    onOpenSidebar?: () => void;
}

// ===== Constants =====
const QUICK_FEATURES = [
    { icon: MessageSquare, label: 'Anlık Sohbet', color: 'text-indigo-400 bg-indigo-500/10' },
    { icon: Bot, label: 'KeroBOT AI', color: 'text-violet-400 bg-violet-500/10' },
    { icon: ImageIcon, label: 'Medya', color: 'text-emerald-400 bg-emerald-500/10' },
    { icon: Mic, label: 'Sesli Mesaj', color: 'text-pink-400 bg-pink-500/10' },
] as const;

const TIPS = [
    { emoji: '💡', text: 'Grup oluşturup davet kodu ile arkadaşlarını ekle' },
    { emoji: '🤖', text: '@KeroBOT yazarak AI asistanla sohbet et' },
    { emoji: '🎨', text: 'Her gruba farklı tema uygulayabilirsin' },
    { emoji: '⌨️', text: 'Mention için @ kullanabilirsin' },
] as const;

export function WelcomeScreen({ isMobile = false, onOpenSidebar }: WelcomeScreenProps) {
    const { openCreateGroupModal, openJoinGroupModal } = useUIStore();
    const { user } = useAuthStore();
    const { groups } = useGroupsStore();
    const [currentTip, setCurrentTip] = useState(0);

    const totalMembers = groups.reduce((acc, g) => acc + (g.member_count || 0), 0);
    const displayName = user?.display_name || user?.username || 'Kullanıcı';

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTip((prev) => (prev + 1) % TIPS.length);
        }, 4500);
        return () => clearInterval(interval);
    }, []);

    const handleOpenSidebar = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onOpenSidebar?.();
    }, [onOpenSidebar]);

    // ===== MOBILE =====
    if (isMobile) {
        return (
            <div className="flex-1 flex flex-col bg-[#07070d] w-full h-full">
                {/* Header */}
                <header className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] bg-[#07070d]/80 backdrop-blur-xl">
                    <button
                        onClick={handleOpenSidebar}
                        className="w-11 h-11 rounded-xl bg-white/[0.05] flex items-center justify-center text-white/60 active:scale-95 transition-transform"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-extrabold text-white tracking-tight">FLUX</span>
                    </div>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-y-auto overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
                    <div className="p-4 space-y-4 pb-8">
                        {/* Welcome */}
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/[0.08] to-purple-500/[0.05] border border-white/[0.06] p-5">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-[60px] pointer-events-none" />
                            <div className="relative">
                                <p className="text-2xl mb-1">👋</p>
                                <h2 className="text-lg font-bold text-white mb-1">
                                    Hoş geldin, <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{displayName}</span>
                                </h2>
                                <p className="text-sm text-white/40 leading-relaxed">
                                    Bir grup seç veya yeni oluştur
                                </p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="text-center py-4 px-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                                <p className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{groups.length}</p>
                                <p className="text-[11px] text-white/30 font-medium mt-0.5">Aktif Grup</p>
                            </div>
                            <div className="text-center py-4 px-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                                <p className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{totalMembers}</p>
                                <p className="text-[11px] text-white/30 font-medium mt-0.5">Toplam Üye</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2.5">
                            <button
                                onClick={openCreateGroupModal}
                                className="w-full h-[52px] flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold text-[15px] active:scale-[0.98] transition-transform shadow-lg shadow-indigo-500/20"
                            >
                                <Plus className="w-5 h-5" />
                                Yeni Grup Oluştur
                            </button>
                            <button
                                onClick={openJoinGroupModal}
                                className="w-full h-[52px] flex items-center justify-center gap-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/70 font-medium text-[15px] active:scale-[0.98] transition-transform"
                            >
                                <UserPlus className="w-5 h-5" />
                                Davet Kodu ile Katıl
                            </button>
                        </div>

                        {/* Quick Features */}
                        <div className="grid grid-cols-4 gap-2">
                            {QUICK_FEATURES.map((f) => (
                                <div key={f.label} className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                                    <div className={`w-9 h-9 rounded-lg ${f.color} flex items-center justify-center`}>
                                        <f.icon className="w-4 h-4" />
                                    </div>
                                    <span className="text-[10px] text-white/35 font-medium">{f.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Tip */}
                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                            <span className="text-lg flex-shrink-0">{TIPS[currentTip].emoji}</span>
                            <p className="text-[13px] text-white/35 leading-relaxed">{TIPS[currentTip].text}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ===== DESKTOP =====
    return (
        <div className="flex-1 flex bg-[#07070d] relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-[20%] w-[500px] h-[500px] bg-indigo-600/[0.04] rounded-full blur-[130px]" />
                <div className="absolute bottom-0 right-[20%] w-[400px] h-[400px] bg-purple-600/[0.04] rounded-full blur-[130px]" />
                <div
                    className="absolute inset-0 opacity-[0.02]"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
                        backgroundSize: '60px 60px',
                    }}
                />
            </div>

            {/* Left — Info Panel */}
            <div className="flex-1 flex flex-col justify-center px-12 xl:px-16 relative z-10">
                <div className="max-w-lg">
                    {/* Logo */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex items-center gap-4 mb-10"
                    >
                        <div className="relative">
                            <div className="absolute -inset-2 bg-indigo-500/20 rounded-2xl blur-xl" />
                            <div className="relative w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20">
                                <Zap className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight text-white">FLUX</h1>
                            <p className="text-sm text-white/35 mt-0.5">Gerçek zamanlı sohbet platformu</p>
                        </div>
                    </motion.div>

                    {/* Description */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="mb-10"
                    >
                        <p className="text-xl text-white/80 leading-relaxed font-medium mb-3">
                            Sohbetin <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent font-bold">en akıcı hali.</span>
                        </p>
                        <p className="text-[15px] text-white/35 leading-relaxed">
                            Anlık mesajlaş, medya paylaş, KeroBOT yapay zeka asistanıyla eğlen. Güvenli, hızlı ve tamamen ücretsiz.
                        </p>
                    </motion.div>

                    {/* Features 2x2 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="grid grid-cols-2 gap-3 mb-10"
                    >
                        {QUICK_FEATURES.map((f, i) => (
                            <motion.div
                                key={f.label}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.08 }}
                                className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.1] transition-colors"
                            >
                                <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center flex-shrink-0`}>
                                    <f.icon className="w-[18px] h-[18px]" />
                                </div>
                                <span className="text-sm font-medium text-white/60">{f.label}</span>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Bottom badges */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="flex items-center gap-5"
                    >
                        <div className="flex items-center gap-1.5 text-xs text-white/25">
                            <Shield className="w-3.5 h-3.5 text-emerald-400/60" />
                            <span>Güvenli</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-white/25">
                            <Zap className="w-3.5 h-3.5 text-amber-400/60" />
                            <span>{'< 50ms'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-white/25">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400/60" />
                            <span>AI Destekli</span>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Divider */}
            <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="w-px bg-gradient-to-b from-transparent via-white/[0.06] to-transparent my-16"
            />

            {/* Right — Actions Panel */}
            <div className="flex-1 flex flex-col justify-center items-center px-12 xl:px-16 relative z-10">
                <div className="w-full max-w-md">
                    {/* Welcome card */}
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 }}
                        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/[0.06] to-purple-500/[0.04] border border-white/[0.06] p-7 mb-6"
                    >
                        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/[0.08] rounded-full blur-[80px] pointer-events-none" />
                        <div className="relative text-center">
                            <motion.div
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.35, type: 'spring', stiffness: 200 }}
                                className="text-4xl mb-3"
                            >
                                👋
                            </motion.div>
                            <h2 className="text-xl font-bold text-white mb-1.5">
                                Hoş geldin, <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{displayName}</span>
                            </h2>
                            <p className="text-sm text-white/35">Sol panelden bir grup seç veya yeni oluştur</p>
                        </div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="grid grid-cols-2 gap-3 mb-6"
                    >
                        <div className="text-center py-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                            <p className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{groups.length}</p>
                            <p className="text-xs text-white/30 font-medium mt-1">Aktif Grup</p>
                        </div>
                        <div className="text-center py-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                            <p className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{totalMembers}</p>
                            <p className="text-xs text-white/30 font-medium mt-1">Toplam Üye</p>
                        </div>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                        className="space-y-3 mb-6"
                    >
                        <motion.button
                            onClick={openCreateGroupModal}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-shadow"
                        >
                            <Plus className="w-5 h-5" />
                            Yeni Grup Oluştur
                            <ArrowRight className="w-4 h-4 ml-1 opacity-60" />
                        </motion.button>

                        <motion.button
                            onClick={openJoinGroupModal}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.12] text-white/70 font-medium transition-all"
                        >
                            <UserPlus className="w-5 h-5" />
                            Davet Kodu ile Katıl
                        </motion.button>
                    </motion.div>

                    {/* Tip */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]"
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentTip}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.25 }}
                                className="flex items-center gap-3"
                            >
                                <span className="text-lg flex-shrink-0">{TIPS[currentTip].emoji}</span>
                                <p className="text-[13px] text-white/30 leading-relaxed">{TIPS[currentTip].text}</p>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

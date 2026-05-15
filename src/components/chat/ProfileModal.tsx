'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, Modal, Button } from '@/components/ui';
import { User } from '@/types';
import {
    MessageCircle,
    Calendar,
    AtSign,
    Shield,
    Sparkles
} from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface ProfileModalProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
    onMessage?: () => void;
    showMessageButton?: boolean;
}

export function ProfileModal({
    user,
    isOpen,
    onClose,
    onMessage,
    showMessageButton = false
}: ProfileModalProps) {
    if (!user) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="sm">
            <div className="relative">
                {/* Header Background */}
                <div className="h-24 bg-gradient-to-br from-[var(--accent)] via-[var(--neon-purple)] to-[var(--neon-cyan)] rounded-t-2xl" />

                {/* Avatar */}
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-12 top-12">
                    <div className="relative">
                        <Avatar
                            src={user.avatar_url}
                            name={user.display_name || user.username}
                            size="2xl"
                            showRing
                            isOnline={user.is_online}
                        />
                        {user.is_online && (
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-4 border-[var(--bg-card)]"
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="pt-16 pb-6 px-6 text-center">
                {/* Name */}
                <h2 className="text-xl font-bold text-[var(--text-primary)] flex items-center justify-center gap-2">
                    {user.display_name || user.username}
                    {user.display_name && (
                        <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                    )}
                </h2>

                {/* Username */}
                <p className="text-sm text-[var(--text-muted)] flex items-center justify-center gap-1 mt-1">
                    <AtSign className="w-3 h-3" />
                    {user.username}
                </p>

                {/* Status */}
                <div className="flex items-center justify-center gap-2 mt-3">
                    <span className={`w-2 h-2 rounded-full ${user.is_online ? 'bg-green-500' : 'bg-gray-500'}`} />
                    <span className={`text-sm ${user.is_online ? 'text-green-400' : 'text-[var(--text-muted)]'}`}>
                        {user.is_online ? 'Çevrimiçi' : `Son görülme: ${formatRelativeTime(user.last_seen)}`}
                    </span>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-[var(--border-secondary)] to-transparent my-6" />

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[var(--bg-tertiary)] rounded-xl p-3 text-center">
                        <Calendar className="w-5 h-5 text-[var(--accent)] mx-auto mb-2" />
                        <p className="text-xs text-[var(--text-muted)]">Katılım</p>
                        <p className="text-sm font-medium text-[var(--text-secondary)]">
                            {new Date(user.created_at).toLocaleDateString('tr-TR', {
                                month: 'short',
                                year: 'numeric'
                            })}
                        </p>
                    </div>
                    <div className="bg-[var(--bg-tertiary)] rounded-xl p-3 text-center">
                        <Shield className="w-5 h-5 text-[var(--neon-purple)] mx-auto mb-2" />
                        <p className="text-xs text-[var(--text-muted)]">Durum</p>
                        <p className="text-sm font-medium text-[var(--text-secondary)]">Üye</p>
                    </div>
                </div>

                {/* Action Button */}
                {showMessageButton && onMessage && (
                    <Button
                        onClick={onMessage}
                        className="w-full mt-6"
                    >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Mesaj Gönder
                    </Button>
                )}
            </div>
        </Modal>
    );
}

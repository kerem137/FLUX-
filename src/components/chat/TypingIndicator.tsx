'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useOnlineUsersStore, useAuthStore, useGroupsStore } from '@/store';
import { Avatar } from '@/components/ui';

export function TypingIndicator() {
    const { user } = useAuthStore();
    const { activeGroup } = useGroupsStore();
    const { typingUsers } = useOnlineUsersStore();

    const activeTypingUsers = typingUsers.filter(
        (t) => t.group_id === activeGroup?.id && t.user_id !== user?.id
    );

    if (activeTypingUsers.length === 0) return null;

    const getTypingText = () => {
        if (activeTypingUsers.length === 1) return activeTypingUsers[0].username;
        if (activeTypingUsers.length === 2) return `${activeTypingUsers[0].username}, ${activeTypingUsers[1].username}`;
        return `${activeTypingUsers.length} kişi`;
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="px-4 md:px-5 py-1.5 bg-[#0a0a12]/80"
            >
                <div className="flex items-center gap-2.5">
                    <div className="flex -space-x-1.5">
                        {activeTypingUsers.slice(0, 3).map((typingUser, i) => (
                            <motion.div
                                key={typingUser.user_id}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.08 }}
                            >
                                <Avatar name={typingUser.username} size="xs" className="ring-[1.5px] ring-[#0a0a12]" />
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-[3px]">
                            {[0, 1, 2].map((i) => (
                                <motion.span
                                    key={i}
                                    className="w-[5px] h-[5px] bg-indigo-400/60 rounded-full"
                                    animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                                    transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                                />
                            ))}
                        </div>
                        <span className="text-[11px] text-white/35 font-medium">
                            {getTypingText()} <span className="text-white/25">yazıyor</span>
                        </span>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

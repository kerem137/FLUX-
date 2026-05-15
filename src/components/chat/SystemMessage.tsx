'use client';

import { motion } from 'framer-motion';
import { UserPlus, UserMinus, Info, Shield, Bell } from 'lucide-react';

export type SystemMessageType = 'join' | 'leave' | 'info' | 'admin' | 'notification';

interface SystemMessageProps {
    type: SystemMessageType;
    username: string;
    timestamp?: Date;
    content?: string;
}

export function SystemMessage({ type, username, timestamp, content }: SystemMessageProps) {
    const config = {
        join: {
            icon: UserPlus,
            text: 'gruba katıldı',
            color: 'text-[var(--success)]',
            bgColor: 'bg-[var(--success)]/10',
            borderColor: 'border-[var(--success)]/20'
        },
        leave: {
            icon: UserMinus,
            text: 'gruptan ayrıldı',
            color: 'text-[var(--text-muted)]',
            bgColor: 'bg-[var(--bg-tertiary)]',
            borderColor: 'border-[var(--border-primary)]'
        },
        info: {
            icon: Info,
            text: '',
            color: 'text-[var(--info)]',
            bgColor: 'bg-[var(--info)]/10',
            borderColor: 'border-[var(--info)]/20'
        },
        admin: {
            icon: Shield,
            text: '',
            color: 'text-[var(--warning)]',
            bgColor: 'bg-[var(--warning)]/10',
            borderColor: 'border-[var(--warning)]/20'
        },
        notification: {
            icon: Bell,
            text: '',
            color: 'text-[var(--accent)]',
            bgColor: 'bg-[var(--accent)]/10',
            borderColor: 'border-[var(--accent)]/20'
        }
    };

    const { icon: Icon, text, color, bgColor, borderColor } = config[type];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center my-3"
        >
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${bgColor} border ${borderColor}`}>
                <Icon className={`w-3.5 h-3.5 ${color}`} />
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                    <span className={`font-semibold ${color}`}>{username}</span>
                    {text && <span className="text-[var(--text-muted)]"> {text}</span>}
                    {content && <span className="text-[var(--text-muted)]"> {content}</span>}
                </span>
            </div>
        </motion.div>
    );
}

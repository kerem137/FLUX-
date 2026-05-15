'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

interface AvatarProps {
    src?: string | null;
    name: string;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    isOnline?: boolean;
    showRing?: boolean;
    showStatus?: boolean;
    status?: 'online' | 'away' | 'busy' | 'offline';
    className?: string;
}

const sizeMap = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-24 h-24 text-2xl',
};

const onlineSizeMap = {
    xs: 'w-2 h-2 border',
    sm: 'w-2.5 h-2.5 border',
    md: 'w-3 h-3 border-2',
    lg: 'w-3.5 h-3.5 border-2',
    xl: 'w-4 h-4 border-2',
    '2xl': 'w-5 h-5 border-2',
};

const gradientColors = [
    'from-[var(--accent)] to-[var(--neon-purple)]',
    'from-[var(--neon-pink)] to-[var(--neon-purple)]',
    'from-[var(--neon-cyan)] to-[var(--accent)]',
    'from-[var(--success)] to-[var(--neon-cyan)]',
    'from-[var(--neon-orange)] to-[var(--neon-yellow)]',
    'from-[var(--neon-purple)] to-[var(--neon-pink)]',
    'from-[var(--neon-cyan)] to-[var(--success)]',
    'from-[var(--neon-orange)] to-[var(--neon-pink)]',
];

const statusColors = {
    online: 'bg-[var(--success)] shadow-[0_0_10px_var(--success)]',
    away: 'bg-[var(--neon-yellow)] shadow-[0_0_10px_var(--neon-yellow)]',
    busy: 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]',
    offline: 'bg-gray-500',
};

export function Avatar({ 
    src, 
    name, 
    size = 'md', 
    isOnline, 
    showRing, 
    showStatus = true,
    status = 'offline',
    className 
}: AvatarProps) {
    const initials = getInitials(name);
    const colorIndex = name.charCodeAt(0) % gradientColors.length;
    const gradientColor = gradientColors[colorIndex];
    
    // Determine status from isOnline prop for backward compatibility
    const actualStatus = isOnline ? 'online' : status;

    return (
        <div className={cn('relative flex-shrink-0 group', className)}>
            {/* Gradient Ring (optional) - Premium */}
            {showRing && (
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    className={cn(
                        'absolute -inset-1 bg-gradient-to-br rounded-xl opacity-60 blur-sm transition-all duration-300 group-hover:opacity-100 group-hover:blur-md',
                        gradientColor
                    )} 
                />
            )}

            <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                className={cn(
                    'relative rounded-xl flex items-center justify-center font-semibold overflow-hidden',
                    'transition-all duration-300 shadow-lg group-hover:shadow-xl',
                    sizeMap[size]
                )}
            >
                {src ? (
                    <>
                        <img
                            src={src}
                            alt={name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                        {/* Image overlay on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </>
                ) : (
                    <div
                        className={cn(
                            'w-full h-full flex items-center justify-center bg-gradient-to-br text-white font-bold',
                            'transition-all duration-300',
                            gradientColor
                        )}
                    >
                        <span className="drop-shadow-lg">{initials}</span>
                    </div>
                )}
            </motion.div>

            {/* Online/Status indicator with pulse - Premium */}
            {showStatus && isOnline !== undefined && (
                <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className={cn(
                        'absolute bottom-0 right-0 rounded-full border-[var(--bg-secondary)] transition-all duration-300',
                        onlineSizeMap[size],
                        statusColors[actualStatus]
                    )}
                >
                    {actualStatus === 'online' && (
                        <motion.span 
                            animate={{ scale: [1, 1.5, 1], opacity: [0.75, 0, 0.75] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute inset-0 rounded-full bg-[var(--success)]" 
                        />
                    )}
                </motion.span>
            )}
        </div>
    );
}


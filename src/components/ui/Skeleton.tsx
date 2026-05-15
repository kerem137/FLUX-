'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface SkeletonProps {
    className?: string;
    variant?: 'default' | 'circular' | 'text';
    width?: string | number;
    height?: string | number;
    animate?: boolean;
}

export function Skeleton({
    className,
    variant = 'default',
    width,
    height,
    animate = true,
}: SkeletonProps) {
    const baseStyles = 'bg-[var(--bg-tertiary)]';

    const variantStyles = {
        default: 'rounded-lg',
        circular: 'rounded-full',
        text: 'rounded h-4',
    };

    return (
        <motion.div
            className={cn(
                baseStyles,
                variantStyles[variant],
                animate && 'animate-shimmer',
                className
            )}
            style={{ width, height }}
            initial={animate ? { opacity: 0.6 } : undefined}
            animate={animate ? { opacity: [0.6, 1, 0.6] } : undefined}
            transition={animate ? { duration: 1.5, repeat: Infinity } : undefined}
        />
    );
}

// Message Skeleton
export function MessageSkeleton({ isOwn = false }: { isOwn?: boolean }) {
    return (
        <div className={cn('flex gap-2 px-2 py-1', isOwn ? 'justify-end' : 'justify-start')}>
            {!isOwn && <Skeleton variant="circular" width={32} height={32} />}
            <div className={cn('max-w-[70%] space-y-2', isOwn && 'order-first')}>
                {!isOwn && <Skeleton variant="text" width={80} className="h-3" />}
                <Skeleton
                    className={cn(
                        'px-4 py-2.5 rounded-2xl',
                        isOwn ? 'rounded-br-md' : 'rounded-bl-md'
                    )}
                    width={Math.floor(Math.random() * 100) + 150}
                    height={40}
                />
            </div>
        </div>
    );
}

// Group Item Skeleton
export function GroupItemSkeleton() {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl">
            <Skeleton variant="circular" width={44} height={44} />
            <div className="flex-1 space-y-2">
                <Skeleton variant="text" width="70%" className="h-4" />
                <Skeleton variant="text" width="40%" className="h-3" />
            </div>
        </div>
    );
}

// Chat Area Skeleton
export function ChatAreaSkeleton() {
    return (
        <div className="flex-1 flex flex-col bg-[var(--bg-primary)] h-full">
            {/* Header Skeleton */}
            <div className="flex items-center gap-3 p-4 border-b border-[var(--border-primary)]">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-2">
                    <Skeleton variant="text" width={120} className="h-5" />
                    <Skeleton variant="text" width={80} className="h-3" />
                </div>
            </div>

            {/* Messages Skeleton */}
            <div className="flex-1 p-4 space-y-4">
                <MessageSkeleton />
                <MessageSkeleton isOwn />
                <MessageSkeleton />
                <MessageSkeleton isOwn />
                <MessageSkeleton />
            </div>

            {/* Input Skeleton */}
            <div className="p-4">
                <Skeleton className="rounded-2xl" height={52} />
            </div>
        </div>
    );
}

// Profile Skeleton
export function ProfileSkeleton() {
    return (
        <div className="flex flex-col items-center gap-4 p-6">
            <Skeleton variant="circular" width={96} height={96} />
            <Skeleton variant="text" width={150} className="h-6" />
            <Skeleton variant="text" width={100} className="h-4" />
        </div>
    );
}

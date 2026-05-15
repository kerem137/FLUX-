'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    showClose?: boolean;
    variant?: 'default' | 'premium';
    mobileFullScreen?: boolean;
}

const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-4xl',
};

export function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
    size = 'md',
    showClose = true,
    variant = 'default',
    mobileFullScreen = true,
}: ModalProps) {
    const [isMobile, setIsMobile] = useState(false);

    // Check if mobile
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 640);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    const isFullScreenMobile = isMobile && mobileFullScreen;
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop - Premium with blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[var(--z-modal)]"
                    />

                    {/* Modal Container */}
                    <div className={cn(
                        "fixed inset-0 flex z-[var(--z-modal)]",
                        isFullScreenMobile 
                            ? "items-stretch justify-stretch" 
                            : "items-center justify-center p-4"
                    )}>
                        <motion.div
                            initial={{ opacity: 0, scale: isFullScreenMobile ? 1 : 0.9, y: isFullScreenMobile ? '100%' : 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: isFullScreenMobile ? 1 : 0.95, y: isFullScreenMobile ? '100%' : 20 }}
                            transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 30,
                            }}
                            className={cn(
                                'relative w-full overflow-y-auto custom-scrollbar',
                                'bg-[var(--bg-card)]/95 backdrop-blur-2xl',
                                'shadow-2xl shadow-black/40',
                                isFullScreenMobile 
                                    ? 'h-full max-h-full rounded-none border-0 pt-safe pb-safe' 
                                    : cn(
                                        'max-h-[90vh] rounded-3xl border border-[var(--border-secondary)]/50',
                                        sizeMap[size]
                                    )
                            )}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Premium gradient accent line at top */}
                            {!isFullScreenMobile && (
                                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-80" />
                            )}
                            
                            {/* Animated corner accents for premium variant */}
                            {variant === 'premium' && (
                                <>
                                    <div className="absolute top-0 left-0 w-16 h-16 bg-gradient-to-br from-[var(--accent)]/20 to-transparent rounded-tl-3xl" />
                                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-[var(--neon-purple)]/20 to-transparent rounded-tr-3xl" />
                                    <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-[var(--neon-cyan)]/20 to-transparent rounded-bl-3xl" />
                                    <div className="absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-tl from-[var(--neon-pink)]/20 to-transparent rounded-br-3xl" />
                                </>
                            )}

                            {/* Subtle glow effect */}
                            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-[var(--accent)]/10 rounded-full blur-3xl pointer-events-none" />

                            {/* Header - Premium */}
                            {(title || showClose) && (
                                <div className={cn(
                                    "relative flex items-start justify-between border-b border-[var(--border-primary)]/50",
                                    isFullScreenMobile ? "p-4 sticky top-0 bg-[var(--bg-card)]/95 backdrop-blur-xl z-10" : "p-6"
                                )}>
                                    <div className="flex-1">
                                        {title && (
                                            <h2 className={cn(
                                                "font-bold text-[var(--text-primary)] flex items-center gap-2",
                                                isFullScreenMobile ? "text-lg" : "text-xl"
                                            )}>
                                                {variant === 'premium' && (
                                                    <motion.span
                                                        animate={{ rotate: [0, 15, -15, 0] }}
                                                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                                    >
                                                        <Sparkles className="w-5 h-5 text-[var(--neon-yellow)]" />
                                                    </motion.span>
                                                )}
                                                {title}
                                            </h2>
                                        )}
                                        {description && (
                                            <p className="text-sm text-[var(--text-muted)] mt-1.5">
                                                {description}
                                            </p>
                                        )}
                                    </div>
                                    {showClose && (
                                        <button
                                            onClick={onClose}
                                            className="p-2.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors border border-transparent hover:border-[var(--border-secondary)] active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Content */}
                            <div className={cn("relative", isFullScreenMobile ? "p-4" : "p-6")}>{children}</div>
                            
                            {/* Bottom gradient fade */}
                            {!isFullScreenMobile && (
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--border-primary)]/30 to-transparent" />
                            )}
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
}


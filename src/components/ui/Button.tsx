'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { forwardRef, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'premium';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    shine?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = 'primary',
            size = 'md',
            isLoading = false,
            leftIcon,
            rightIcon,
            shine = false,
            children,
            disabled,
            ...props
        },
        ref
    ) => {
        const baseStyles =
            'relative inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group active:scale-[0.97]';

        const variants = {
            primary:
                'bg-gradient-to-r from-[var(--accent)] to-[var(--neon-purple)] text-white hover:shadow-xl hover:shadow-[var(--accent)]/25 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:ring-[var(--accent)]',
            secondary:
                'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-primary)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent)]/30 focus-visible:ring-[var(--accent)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
            ghost:
                'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] focus-visible:ring-[var(--accent)] active:scale-[0.98]',
            danger:
                'bg-gradient-to-r from-red-500/10 to-red-600/10 text-red-400 border border-red-500/20 hover:from-red-500/20 hover:to-red-600/20 hover:border-red-500/40 focus-visible:ring-red-500 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
            premium:
                'bg-gradient-to-r from-[var(--neon-yellow)] via-[var(--neon-orange)] to-[var(--neon-pink)] text-black font-bold hover:shadow-xl hover:shadow-[var(--neon-yellow)]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:ring-[var(--neon-yellow)]',
        };

        const sizes = {
            sm: 'px-3 py-2 text-xs rounded-lg gap-1.5 min-h-[36px]',
            md: 'px-5 py-2.5 text-sm rounded-xl gap-2 min-h-[44px]',
            lg: 'px-7 py-3.5 text-base rounded-2xl gap-2.5 min-h-[52px]',
        };

        return (
            <button
                ref={ref}
                className={cn(baseStyles, variants[variant], sizes[size], className)}
                disabled={disabled || isLoading}
                {...props}
            >
                {/* Loading spinner */}
                {isLoading && (
                    <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                )}
                
                {/* Left icon */}
                {!isLoading && leftIcon && (
                    <span className="flex-shrink-0">
                        {leftIcon}
                    </span>
                )}
                
                {/* Content */}
                <span className="relative z-10">{children}</span>
                
                {/* Right icon */}
                {!isLoading && rightIcon && (
                    <span className="flex-shrink-0">
                        {rightIcon}
                    </span>
                )}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button };

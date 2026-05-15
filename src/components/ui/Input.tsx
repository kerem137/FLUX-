'use client';

import { forwardRef, InputHTMLAttributes, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle, Check } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    success?: boolean;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    variant?: 'default' | 'filled' | 'outlined';
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ 
        className, 
        label, 
        error, 
        success, 
        hint, 
        leftIcon, 
        rightIcon, 
        type, 
        variant = 'default',
        ...props 
    }, ref) => {
        const [showPassword, setShowPassword] = useState(false);
        const [isFocused, setIsFocused] = useState(false);
        const [hasValue, setHasValue] = useState(!!props.value || !!props.defaultValue);
        const isPassword = type === 'password';

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            setHasValue(e.target.value.length > 0);
            props.onChange?.(e);
        };

        return (
            <div className="w-full space-y-2">
                {label && (
                    <label 
                        className={cn(
                            'block text-sm font-medium transition-colors duration-150',
                            isFocused ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]',
                            error && 'text-red-400'
                        )}
                    >
                        {label}
                    </label>
                )}
                <div className="relative group">
                    {/* Focus ring - simplified for mobile performance */}
                    {isFocused && !error && (
                        <div className="absolute -inset-[1px] rounded-xl bg-[var(--accent)] opacity-40 blur-[2px]" />
                    )}
                    
                    {/* Error glow */}
                    {error && (
                        <div className="absolute -inset-[1px] rounded-xl bg-red-500 opacity-30 blur-[2px]" />
                    )}

                    {leftIcon && (
                        <div className={cn(
                            'absolute left-3.5 top-1/2 -translate-y-1/2 z-10 transition-colors duration-150',
                            isFocused ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
                            error && 'text-red-400'
                        )}>
                            {leftIcon}
                        </div>
                    )}
                    
                    <input
                        ref={ref}
                        type={isPassword && showPassword ? 'text' : type}
                        onFocus={(e) => { setIsFocused(true); props.onFocus?.(e); }}
                        onBlur={(e) => { setIsFocused(false); props.onBlur?.(e); }}
                        onChange={handleChange}
                        className={cn(
                            'relative w-full rounded-xl px-4 py-3.5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/50',
                            'transition-all duration-300 ease-out min-h-[48px]',
                            'focus:outline-none',
                            // Variant styles
                            variant === 'default' && 'bg-[var(--bg-secondary)]/80 border border-[var(--border-primary)] focus:border-[var(--accent)] focus:bg-[var(--bg-secondary)]',
                            variant === 'filled' && 'bg-[var(--bg-tertiary)] border-2 border-transparent focus:border-[var(--accent)]/50 focus:bg-[var(--bg-secondary)]',
                            variant === 'outlined' && 'bg-transparent border-2 border-[var(--border-primary)] focus:border-[var(--accent)]',
                            // Hover states
                            'hover:border-[var(--border-secondary)]',
                            // Icon padding
                            leftIcon && 'pl-11',
                            (rightIcon || isPassword || success) && 'pr-11',
                            // Error/Success states
                            error && 'border-red-500/50 focus:border-red-500 bg-red-500/5',
                            success && 'border-[var(--success)]/50 focus:border-[var(--success)] bg-[var(--success)]/5',
                            // Touch-friendly
                            'touch-action-manipulation',
                            className
                        )}
                        {...props}
                    />
                    
                    {/* Password toggle */}
                    {isPassword && (
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setShowPassword(!showPassword)}
                            className={cn(
                                'absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all',
                                'text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10'
                            )}
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </motion.button>
                    )}
                    
                    {/* Success indicator */}
                    {success && !isPassword && (
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full bg-[var(--success)]/20"
                        >
                            <Check className="w-4 h-4 text-[var(--success)]" />
                        </motion.div>
                    )}
                    
                    {/* Custom right icon */}
                    {rightIcon && !isPassword && !success && (
                        <div className={cn(
                            'absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200',
                            isFocused ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        )}>
                            {rightIcon}
                        </div>
                    )}
                </div>
                
                {/* Error message */}
                <AnimatePresence mode="wait">
                    {error && (
                        <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="text-sm text-red-400 flex items-center gap-2"
                        >
                            <AlertCircle className="w-3.5 h-3.5" />
                            {error}
                        </motion.p>
                    )}
                </AnimatePresence>
                
                {/* Hint text */}
                {hint && !error && (
                    <p className="text-xs text-[var(--text-muted)]">{hint}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export { Input };


'use client';

import { useIsMobile } from '@/hooks';
import { Zap } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  showLogo?: boolean;
  text?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({ 
  size = 'md', 
  showLogo = false,
  text,
  fullScreen = false 
}: LoadingSpinnerProps) {
  const isMobile = useIsMobile();

  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const containerClasses = fullScreen 
    ? 'fixed inset-0 bg-[#0a0a0f] flex flex-col items-center justify-center z-50' 
    : 'flex flex-col items-center justify-center';

  // Mobile: Simple elegant spinner
  if (isMobile) {
    return (
      <div className={containerClasses}>
        <div className="relative">
          {/* Outer ring */}
          <div 
            className={`${sizeClasses[size]} rounded-full border-2 border-indigo-500/20`}
          />
          {/* Spinning arc */}
          <div 
            className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-2 border-transparent border-t-indigo-500 animate-spin`}
            style={{ animationDuration: '0.8s' }}
          />
        </div>
        {text && (
          <p className="mt-3 text-sm text-white/50">{text}</p>
        )}
      </div>
    );
  }

  // Desktop: Fancy animated spinner
  return (
    <div className={containerClasses}>
      <div className="relative">
        {/* Logo in center (optional) */}
        {showLogo && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center animate-pulse">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </div>
        )}

        {/* Outer glow ring */}
        <div 
          className={`${size === 'lg' ? 'w-20 h-20' : size === 'md' ? 'w-16 h-16' : 'w-10 h-10'} rounded-full`}
          style={{
            background: 'conic-gradient(from 0deg, transparent, rgba(99, 102, 241, 0.1), transparent)',
            animation: 'spin 3s linear infinite',
          }}
        />

        {/* Main spinning rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Ring 1 - Fast */}
          <div 
            className={`absolute ${size === 'lg' ? 'w-16 h-16' : size === 'md' ? 'w-12 h-12' : 'w-8 h-8'} rounded-full`}
            style={{
              border: '2px solid transparent',
              borderTopColor: '#6366f1',
              borderRightColor: '#6366f1',
              animation: 'spin 0.8s ease-in-out infinite',
            }}
          />
          
          {/* Ring 2 - Medium, opposite direction */}
          <div 
            className={`absolute ${size === 'lg' ? 'w-12 h-12' : size === 'md' ? 'w-9 h-9' : 'w-6 h-6'} rounded-full`}
            style={{
              border: '2px solid transparent',
              borderBottomColor: '#a855f7',
              borderLeftColor: '#a855f7',
              animation: 'spin 1.2s ease-in-out infinite reverse',
            }}
          />

          {/* Center dot - pulse */}
          {!showLogo && (
            <div 
              className={`${size === 'lg' ? 'w-3 h-3' : size === 'md' ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-gradient-to-r from-indigo-500 to-purple-500`}
              style={{
                animation: 'pulse 1s ease-in-out infinite',
              }}
            />
          )}
        </div>

        {/* Orbiting dots */}
        <div 
          className="absolute inset-0"
          style={{ animation: 'spin 2s linear infinite' }}
        >
          <div 
            className={`absolute ${size === 'lg' ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-indigo-400`}
            style={{ 
              top: '0%', 
              left: '50%', 
              transform: 'translateX(-50%)',
              boxShadow: '0 0 8px rgba(99, 102, 241, 0.6)'
            }}
          />
        </div>
        <div 
          className="absolute inset-0"
          style={{ animation: 'spin 2s linear infinite', animationDelay: '-0.66s' }}
        >
          <div 
            className={`absolute ${size === 'lg' ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-purple-400`}
            style={{ 
              top: '0%', 
              left: '50%', 
              transform: 'translateX(-50%)',
              boxShadow: '0 0 8px rgba(168, 85, 247, 0.6)'
            }}
          />
        </div>
        <div 
          className="absolute inset-0"
          style={{ animation: 'spin 2s linear infinite', animationDelay: '-1.33s' }}
        >
          <div 
            className={`absolute ${size === 'lg' ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-pink-400`}
            style={{ 
              top: '0%', 
              left: '50%', 
              transform: 'translateX(-50%)',
              boxShadow: '0 0 8px rgba(244, 114, 182, 0.6)'
            }}
          />
        </div>
      </div>

      {/* Text */}
      {text && (
        <p className="mt-4 text-sm text-white/60 animate-pulse">{text}</p>
      )}
    </div>
  );
}

// Full page loading with branding
export function PageLoading() {
  const isMobile = useIsMobile();

  // Shared inline keyframes (injected once via style tag)
  const keyframes = `
    @keyframes flux-breathe { 0%, 100% { opacity: 0.4; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.08); } }
    @keyframes flux-shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
    @keyframes flux-bar { 0% { transform: scaleX(0); opacity: 0.6; } 50% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(0); opacity: 0.6; } }
    @keyframes flux-fade-in { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }
    @keyframes flux-logo-in { 0% { opacity: 0; transform: scale(0.8); } 100% { opacity: 1; transform: scale(1); } }
    @keyframes flux-float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
    @keyframes flux-orbit { 0% { transform: rotate(0deg) translateX(48px) rotate(0deg); } 100% { transform: rotate(360deg) translateX(48px) rotate(-360deg); } }
    @keyframes flux-ring-pulse { 0%, 100% { transform: scale(1); opacity: 0.15; } 50% { transform: scale(1.15); opacity: 0.05; } }
  `;

  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-[#07070d] flex flex-col items-center justify-center z-50 overflow-hidden">
        <style dangerouslySetInnerHTML={{ __html: keyframes }} />

        {/* Ambient glow — single element, GPU-friendly */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.06) 40%, transparent 70%)',
            animation: 'flux-breathe 3s ease-in-out infinite',
          }}
        />

        {/* Logo */}
        <div
          className="relative mb-5"
          style={{ animation: 'flux-logo-in 0.6s ease-out both' }}
        >
          {/* Soft glow behind logo */}
          <div
            className="absolute -inset-3 rounded-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
              animation: 'flux-breathe 2.5s ease-in-out infinite',
            }}
          />
          <div className="relative w-[60px] h-[60px] rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/20">
            <Zap className="w-7 h-7 text-white drop-shadow-sm" />
          </div>
        </div>

        {/* Brand name (static on mobile for clearer rendering) */}
        <h1 className="text-[22px] font-extrabold tracking-tight mb-8 bg-gradient-to-r from-white via-indigo-200 to-white bg-clip-text text-transparent">
          FLUX
        </h1>

        {/* Minimal progress bar */}
        <div className="w-24 h-[2px] rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full origin-left"
            style={{
              background: 'linear-gradient(90deg, #6366f1, #a78bfa)',
              animation: 'flux-bar 1.8s ease-in-out infinite',
            }}
          />
        </div>

        {/* Loading text */}
        <p
          className="mt-5 text-[13px] text-white/30 font-medium"
          style={{ animation: 'flux-fade-in 0.8s ease-out 0.4s both' }}
        >
          Yükleniyor
        </p>
      </div>
    );
  }

  // Desktop: Premium loading experience
  return (
    <div className="fixed inset-0 bg-[#07070d] flex flex-col items-center justify-center z-50 overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: keyframes }} />

      {/* Layered ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.04) 40%, transparent 65%)',
            animation: 'flux-breathe 4s ease-in-out infinite',
          }}
        />
        {/* Secondary accent glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 60%)',
            animation: 'flux-breathe 4s ease-in-out infinite',
            animationDelay: '-2s',
          }}
        />
      </div>

      {/* Logo area with orbiting accents */}
      <div
        className="relative mb-8"
        style={{ animation: 'flux-logo-in 0.7s ease-out both' }}
      >
        {/* Expanding rings */}
        <div
          className="absolute -inset-6 rounded-[28px] border border-indigo-500/15"
          style={{ animation: 'flux-ring-pulse 3s ease-in-out infinite' }}
        />
        <div
          className="absolute -inset-12 rounded-[36px] border border-indigo-500/10"
          style={{ animation: 'flux-ring-pulse 3s ease-in-out infinite', animationDelay: '-1s' }}
        />

        {/* Orbiting dots */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div style={{ animation: 'flux-orbit 6s linear infinite' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" style={{ boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div style={{ animation: 'flux-orbit 6s linear infinite', animationDelay: '-2s' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400" style={{ boxShadow: '0 0 8px rgba(139,92,246,0.5)' }} />
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div style={{ animation: 'flux-orbit 6s linear infinite', animationDelay: '-4s' }}>
            <div className="w-1 h-1 rounded-full bg-purple-400/70" style={{ boxShadow: '0 0 6px rgba(168,85,247,0.4)' }} />
          </div>
        </div>

        {/* Glow behind logo */}
        <div
          className="absolute -inset-4 rounded-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
            animation: 'flux-breathe 2.5s ease-in-out infinite',
          }}
        />

        {/* Logo */}
        <div
          className="relative w-[72px] h-[72px] rounded-[22px] bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/25"
          style={{ animation: 'flux-float 3s ease-in-out infinite' }}
        >
          <Zap className="w-9 h-9 text-white drop-shadow-md" />
        </div>
      </div>

      {/* Brand name with shimmer */}
      <h1
        className="text-[28px] font-extrabold tracking-tight mb-10"
        style={{
          background: 'linear-gradient(90deg, #e0e7ff 0%, #fff 30%, #c7d2fe 48%, #a5b4fc 50%, #c7d2fe 52%, #fff 70%, #e0e7ff 100%)',
          backgroundSize: '200% 100%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          animation: 'flux-shimmer 3.5s ease-in-out infinite, flux-fade-in 0.8s ease-out 0.2s both',
        }}
      >
        FLUX
      </h1>

      {/* Elegant progress bar */}
      <div className="w-32 h-[2px] rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className="h-full rounded-full origin-left"
          style={{
            background: 'linear-gradient(90deg, #6366f1, #a78bfa, #6366f1)',
            animation: 'flux-bar 2s ease-in-out infinite',
          }}
        />
      </div>

      {/* Loading text */}
      <p
        className="mt-6 text-sm text-white/25 font-medium tracking-wide"
        style={{ animation: 'flux-fade-in 0.8s ease-out 0.5s both' }}
      >
        Yükleniyor
      </p>
    </div>
  );
}

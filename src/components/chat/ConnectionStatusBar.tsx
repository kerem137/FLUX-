'use client';

import { useConnectionStatus } from '@/hooks';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function ConnectionStatusBar() {
  const { status, isConnected, isConnecting, error } = useConnectionStatus();

  // Only show when there's an issue
  if (isConnected) return null;

  const isError = status === 'error' || status === 'disconnected';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -10, height: 0 }}
        className={cn(
          'px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 border-b transition-all',
          isConnecting && 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
          isError && 'bg-red-500/10 text-red-400 border-red-500/20'
        )}
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Bağlanıyor...</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3" />
            <span>Bağlantı kesildi. Yeniden bağlanılıyor...</span>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

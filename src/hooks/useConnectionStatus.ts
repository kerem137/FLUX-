'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

interface ConnectionState {
    status: ConnectionStatus;
    lastConnected: Date | null;
    reconnectAttempts: number;
    error: string | null;
}

const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 10;

export function useConnectionStatus() {
    const [state, setState] = useState<ConnectionState>({
        status: 'connecting',
        lastConnected: null,
        reconnectAttempts: 0,
        error: null,
    });

    const channelRef = useRef<RealtimeChannel | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isReconnectingRef = useRef(false);
    const attemptsRef = useRef(0);
    const mountedRef = useRef(true);

    // Use ref to hold connect function so scheduleReconnect can always access latest version
    const connectRef = useRef<() => void>(() => {});

    const cleanupChannel = useCallback(() => {
        const ch = channelRef.current;
        if (ch) {
            channelRef.current = null;
            try {
                const supabase = createClient();
                supabase.removeChannel(ch);
            } catch {
                // Ignore cleanup errors
            }
        }
    }, []);

    const scheduleReconnect = useCallback(() => {
        if (!mountedRef.current) return;

        if (attemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
            setState({
                status: 'error',
                lastConnected: null,
                reconnectAttempts: attemptsRef.current,
                error: 'Bağlantı kurulamadı. Lütfen sayfayı yenileyin.',
            });
            isReconnectingRef.current = false;
            return;
        }

        attemptsRef.current += 1;
        setState(prev => ({
            ...prev,
            status: 'connecting',
            reconnectAttempts: attemptsRef.current,
        }));

        cleanupChannel();

        reconnectTimeoutRef.current = setTimeout(() => {
            if (!mountedRef.current) return;
            isReconnectingRef.current = false;
            connectRef.current();
        }, RECONNECT_DELAY);
    }, [cleanupChannel]);

    const connect = useCallback(() => {
        if (channelRef.current || !mountedRef.current) return;

        const supabase = createClient();

        const channel = supabase.channel('connection-health', {
            config: {
                broadcast: { self: true },
            },
        });

        channelRef.current = channel;

        channel
            .on('broadcast', { event: 'ping' }, () => {
                // Ping received — connection alive
            })
            .subscribe((status: string, err?: { message?: string }) => {
                if (!mountedRef.current) return;

                if (status === 'SUBSCRIBED') {
                    isReconnectingRef.current = false;
                    attemptsRef.current = 0;
                    setState({
                        status: 'connected',
                        lastConnected: new Date(),
                        reconnectAttempts: 0,
                        error: null,
                    });
                } else if (
                    (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') &&
                    !isReconnectingRef.current
                ) {
                    isReconnectingRef.current = true;

                    const errorMsg =
                        status === 'TIMED_OUT'
                            ? 'Bağlantı zaman aşımına uğradı'
                            : (err?.message || 'Bağlantı kesildi');

                    setState(prev => ({
                        ...prev,
                        status: 'disconnected',
                        error: errorMsg,
                    }));

                    scheduleReconnect();
                }
            });
    }, [scheduleReconnect]);

    // Keep connectRef in sync so scheduleReconnect's setTimeout always calls latest connect
    useEffect(() => {
        connectRef.current = connect;
    }, [connect]);

    const forceReconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        isReconnectingRef.current = false;
        attemptsRef.current = 0;

        setState({
            status: 'connecting',
            lastConnected: null,
            reconnectAttempts: 0,
            error: null,
        });

        cleanupChannel();
        // Small delay to avoid sync removeChannel → callback race
        setTimeout(() => {
            if (mountedRef.current) connectRef.current();
        }, 50);
    }, [cleanupChannel]);

    // Initialize
    useEffect(() => {
        mountedRef.current = true;
        connect();

        return () => {
            mountedRef.current = false;
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            cleanupChannel();
        };
    }, [connect, cleanupChannel]);

    // Heartbeat
    useEffect(() => {
        if (state.status !== 'connected') return;

        const heartbeat = setInterval(() => {
            if (channelRef.current) {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'ping',
                    payload: { timestamp: Date.now() },
                });
            }
        }, 30000);

        return () => clearInterval(heartbeat);
    }, [state.status]);

    return {
        ...state,
        isConnected: state.status === 'connected',
        isConnecting: state.status === 'connecting',
        forceReconnect,
    };
}
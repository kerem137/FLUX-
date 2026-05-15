'use client';

import { useCallback, useRef, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore } from '@/store';

const TYPING_DEBOUNCE = 300; // ms
const TYPING_TIMEOUT = 2000; // ms - stop typing after inactivity

export function useTypingIndicator() {
    const { user } = useAuthStore();
    const { activeGroup } = useGroupsStore();
    
    const lastTypingRef = useRef<number>(0);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null);
    const isTypingRef = useRef(false);

    // Initialize channel reference
    useEffect(() => {
        if (!activeGroup || !user) return;

        const supabase = createClient();
        channelRef.current = supabase.channel(`group:${activeGroup.id}`);

        return () => {
            // Send stop typing on cleanup
            if (isTypingRef.current && channelRef.current) {
                channelRef.current.send({
                    type: 'broadcast',
                    event: 'typing',
                    payload: { user_id: user.id, username: user.username, typing: false },
                });
            }
        };
    }, [activeGroup?.id, user?.id]);

    // Send typing indicator with debounce
    const sendTyping = useCallback(() => {
        if (!user || !activeGroup || !channelRef.current) return;

        const now = Date.now();
        
        // Debounce - don't send too frequently
        if (now - lastTypingRef.current < TYPING_DEBOUNCE) return;
        
        lastTypingRef.current = now;

        // Clear previous timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Send typing start if not already typing
        if (!isTypingRef.current) {
            isTypingRef.current = true;
            channelRef.current.send({
                type: 'broadcast',
                event: 'typing',
                payload: { 
                    user_id: user.id, 
                    username: user.display_name || user.username, 
                    typing: true 
                },
            });
        }

        // Set timeout to stop typing
        typingTimeoutRef.current = setTimeout(() => {
            stopTyping();
        }, TYPING_TIMEOUT);
    }, [user, activeGroup]);

    // Stop typing indicator
    const stopTyping = useCallback(() => {
        if (!user || !activeGroup || !channelRef.current) return;

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }

        if (isTypingRef.current) {
            isTypingRef.current = false;
            channelRef.current.send({
                type: 'broadcast',
                event: 'typing',
                payload: { user_id: user.id, username: user.username, typing: false },
            });
        }
    }, [user, activeGroup]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    return {
        sendTyping,
        stopTyping,
    };
}

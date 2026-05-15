'use client';

import { useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useOnlineUsersStore } from '@/store';
import { RealtimeChannel } from '@supabase/supabase-js';

export function usePresence() {
    const { user } = useAuthStore();
    const { setOnlineUsers, addOnlineUser, removeOnlineUser, onlineUsers } = useOnlineUsersStore();

    // Check if a user is online
    const isUserOnline = useCallback((userId: string) => {
        return onlineUsers.has(userId);
    }, [onlineUsers]);

    useEffect(() => {
        if (!user) return;

        const supabase = createClient();
        let presenceChannel: RealtimeChannel | null = null;

        const setupPresence = async () => {
            // Subscribe to presence channel
            presenceChannel = supabase.channel('online-users', {
                config: {
                    presence: {
                        key: user.id,
                    },
                },
            });

            const channel = presenceChannel!;
            channel
                .on('presence', { event: 'sync' }, () => {
                    const state = channel.presenceState();
                    if (state) {
                        const userIds = Object.keys(state);
                        setOnlineUsers(userIds);
                    }
                })
                .on('presence', { event: 'join' }, ({ key }: { key: string }) => {
                    addOnlineUser(key);
                })
                .on('presence', { event: 'leave' }, ({ key }: { key: string }) => {
                    removeOnlineUser(key);
                })
                .subscribe(async (status: string) => {
                    if (status === 'SUBSCRIBED') {
                        // Track this user's presence
                        await channel.track({
                            online_at: new Date().toISOString(),
                            user_id: user.id,
                            username: user.display_name || user.username,
                        });
                    }
                });

            // Update last_seen in database periodically
            const updateLastSeen = async () => {
                await supabase
                    .from('users')
                    .update({
                        last_seen: new Date().toISOString(),
                        is_online: true
                    })
                    .eq('id', user.id);
            };

            // Update immediately
            updateLastSeen();

            // Update every 30 seconds
            const interval = setInterval(updateLastSeen, 30000);

            // Cleanup function
            return () => {
                clearInterval(interval);
                // Set offline on cleanup
                supabase
                    .from('users')
                    .update({ is_online: false })
                    .eq('id', user.id);
            };
        };

        setupPresence();

        // Cleanup on unmount
        return () => {
            if (presenceChannel) {
                presenceChannel.unsubscribe();
            }
        };
    }, [user, setOnlineUsers, addOnlineUser, removeOnlineUser]);

    return { isUserOnline, onlineUsers: Array.from(onlineUsers) };
}

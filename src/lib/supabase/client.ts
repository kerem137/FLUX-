import { createBrowserClient } from '@supabase/ssr';

// Singleton instance for better connection management
let supabaseInstance: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
    // Use singleton to prevent multiple connections
    if (!supabaseInstance) {
        supabaseInstance = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                realtime: {
                    params: {
                        eventsPerSecond: 100, // Higher rate for smooth messaging
                    },
                },
                auth: {
                    persistSession: true,
                    autoRefreshToken: true,
                    detectSessionInUrl: true,
                },
            }
        );
    }
    return supabaseInstance;
}

// Reset client (useful for logout)
export function resetClient() {
    supabaseInstance = null;
}

// Get realtime channel with optimized settings
export function getOptimizedChannel(channelName: string) {
    const supabase = createClient();
    return supabase.channel(channelName, {
        config: {
            broadcast: {
                self: false, // Don't receive own broadcasts
                ack: false, // Faster without acknowledgment
            },
            presence: {
                key: channelName,
            },
        },
    });
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore } from '@/store';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatArea } from '@/components/chat/ChatArea';
import { WelcomeScreen } from '@/components/chat/WelcomeScreen';
import { PageLoading } from '@/components/ui';
import { GroupWithMembers } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { usePresence, usePrefetchCriticalRoutes } from '@/hooks';

export default function ChatPage() {
    const router = useRouter();
    const { user, setUser, isLoading: authLoading } = useAuthStore();
    const { groups, activeGroup, setGroups, setActiveGroup, setLoading } = useGroupsStore();
    const [isInitializing, setIsInitializing] = useState(true);
    
    // Prefetch critical routes on idle for faster navigation
    usePrefetchCriticalRoutes();
    
    // Mobile sidebar state
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Check if mobile on mount and resize
    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
        };
        
        // Check immediately
        checkMobile();
        
        // Also check on resize
        window.addEventListener('resize', checkMobile);
        
        // Check again after a short delay to ensure accurate detection
        const timeout = setTimeout(checkMobile, 100);
        
        return () => {
            window.removeEventListener('resize', checkMobile);
            clearTimeout(timeout);
        };
    }, []);

    // Close mobile sidebar when selecting a group
    useEffect(() => {
        if (activeGroup && isMobile) {
            setIsMobileSidebarOpen(false);
        }
    }, [activeGroup, isMobile]);

    // Handle back button on mobile
    useEffect(() => {
        const handlePopState = () => {
            if (isMobileSidebarOpen) {
                setIsMobileSidebarOpen(false);
            }
        };
        
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isMobileSidebarOpen]);

    // Mobile sidebar handlers
    const closeMobileSidebar = useCallback(() => setIsMobileSidebarOpen(false), []);
    const openMobileSidebar = useCallback(() => setIsMobileSidebarOpen(true), []);

    // Initialize presence tracking
    usePresence();

    // Initialize auth and fetch user data
    useEffect(() => {
        const initializeApp = async () => {
            const supabase = createClient();

            // Get current user
            const { data: { user: authUser } } = await supabase.auth.getUser();

            if (!authUser) {
                router.push('/login');
                return;
            }

            // Fetch user profile
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (profile) {
                setUser(profile);

                // Update online status
                await supabase
                    .from('users')
                    .update({ is_online: true, last_seen: new Date().toISOString() })
                    .eq('id', authUser.id);
            }

            // Fetch user's groups
            await fetchGroups(authUser.id);

            setIsInitializing(false);
        };

        initializeApp();

        // Set up auth state listener
        const supabase = createClient();
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: string, session: unknown) => {
            if (event === 'SIGNED_OUT') {
                router.push('/login');
            }
        });

        // Update offline status on page unload
        const handleBeforeUnload = async () => {
            if (user) {
                const supabase = createClient();
                await supabase
                    .from('users')
                    .update({ is_online: false, last_seen: new Date().toISOString() })
                    .eq('id', user.id);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            subscription.unsubscribe();
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    const fetchGroups = async (userId: string) => {
        const supabase = createClient();
        setLoading(true);

        const { data: memberGroups } = await supabase
            .from('group_members')
            .select(`
        group_id,
        role,
        pinned_at,
        groups (
          id,
          name,
          description,
          avatar_url,
          theme,
          invite_code,
          created_by,
          created_at
        )
      `)
            .eq('user_id', userId);

        if (memberGroups) {
            const groupsWithDetails: GroupWithMembers[] = await Promise.all(
                memberGroups.map(async (mg: { groups: unknown; role?: string; pinned_at?: string | null }) => {
                    const group = mg.groups as any;

                    // Get member count
                    const { count } = await supabase
                        .from('group_members')
                        .select('*', { count: 'exact', head: true })
                        .eq('group_id', group.id);

                    // Get last message
                    const { data: lastMessage } = await supabase
                        .from('messages')
                        .select('*, sender:users(*)')
                        .eq('group_id', group.id)
                        .order('created_at', { ascending: false })
                        .limit(1)
                        .single();

                    return {
                        ...group,
                        members: [],
                        member_count: count || 0,
                        last_message: lastMessage,
                        user_role: mg.role,
                        is_pinned: !!mg.pinned_at,
                        pinned_at: mg.pinned_at,
                    };
                })
            );

            setGroups(groupsWithDetails);
        }

        setLoading(false);
    };

    if (isInitializing || authLoading) {
        return <PageLoading />;
    }

    return (
        <div className="fixed inset-0 flex bg-[var(--bg-primary)]">
            {/* Mobile Overlay - Must be clickable */}
            <AnimatePresence>
                {isMobile && isMobileSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
                        onClick={closeMobileSidebar}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar - Desktop: always visible, Mobile: drawer */}
            <div 
                className={`
                    ${isMobile 
                        ? `fixed inset-y-0 left-0 z-[70] transform transition-transform duration-300 ease-out will-change-transform pt-safe pb-safe
                           ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
                        : 'relative flex-shrink-0'
                    }
                `}
                style={isMobile ? { width: 'min(300px, 85vw)' } : undefined}
            >
                <ChatSidebar 
                    onRefresh={() => user && fetchGroups(user.id)} 
                    isMobile={isMobile}
                    onCloseMobile={closeMobileSidebar}
                />
            </div>

            {/* Main Chat Area - Full width on mobile */}
            <div className={`flex-1 flex flex-col ${isMobile ? 'w-full' : 'min-w-0'}`}>
                {activeGroup ? (
                    <ChatArea 
                        isMobile={isMobile}
                        onOpenSidebar={openMobileSidebar}
                    />
                ) : (
                    <WelcomeScreen 
                        isMobile={isMobile}
                        onOpenSidebar={openMobileSidebar}
                    />
                )}
            </div>
        </div>
    );
}

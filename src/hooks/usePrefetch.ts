'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Critical routes to prefetch
const CRITICAL_ROUTES = [
    '/chat',
    '/chat/settings',
    '/login',
    '/register',
];

/**
 * Hook to prefetch critical routes on idle
 * Should be used in layout or main page component
 */
export function usePrefetchCriticalRoutes() {
    const router = useRouter();

    useEffect(() => {
        // Only prefetch after initial render is complete
        const prefetch = () => {
            CRITICAL_ROUTES.forEach((route) => {
                router.prefetch(route);
            });
        };

        // Use requestIdleCallback if available
        if ('requestIdleCallback' in window) {
            requestIdleCallback(prefetch, { timeout: 2000 });
        } else {
            // Fallback to setTimeout
            setTimeout(prefetch, 1000);
        }
    }, [router]);
}

/**
 * Prefetch specific routes dynamically
 */
export function useDynamicPrefetch(routes: string[]) {
    const router = useRouter();

    useEffect(() => {
        if (routes.length === 0) return;

        const prefetch = () => {
            routes.forEach((route) => {
                router.prefetch(route);
            });
        };

        if ('requestIdleCallback' in window) {
            requestIdleCallback(prefetch, { timeout: 1000 });
        } else {
            setTimeout(prefetch, 500);
        }
    }, [routes, router]);
}

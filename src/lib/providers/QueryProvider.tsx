'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function QueryProvider({ children }: { children: React.ReactNode }) {
    // Create QueryClient instance with optimistic defaults
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        // Don't refetch on window focus for mobile
                        refetchOnWindowFocus: false,
                        // Retry failed requests once
                        retry: 1,
                        // Data is fresh for 30 seconds
                        staleTime: 30 * 1000,
                        // Keep data in cache for 5 minutes
                        gcTime: 5 * 60 * 1000,
                    },
                    mutations: {
                        // Retry mutations once on failure
                        retry: 1,
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}

import { QueryClient } from '@tanstack/react-query'

/**
 * Shared TanStack Query client. Sensible defaults for a prototype:
 * data is considered fresh for 30s, retries once, and refetch-on-focus
 * is off so demos and screenshots stay calm.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

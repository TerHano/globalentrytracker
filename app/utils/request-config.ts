/**
 * Mutation-specific retry config
 * Mutations should have stricter retry logic than queries
 */
export const mutationRetryConfig = {
  retry: 1, // Only 1 retry for mutations (2 attempts total)
  retryDelay: (attemptIndex: number) => {
    return 1000 * (attemptIndex + 1); // 1s, 2s
  },
};

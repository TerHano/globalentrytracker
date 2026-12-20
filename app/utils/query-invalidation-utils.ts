import { type QueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "~/api/query-keys";

/**
 * Invalidates all tracked location related queries
 */
export function invalidateTrackedLocationQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.TRACKED_LOCATIONS,
    }),
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.TRACKED_LOCATION,
    }),
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.NOTIFICATION_CHECK,
    }),
  ]);
}

/**
 * Invalidates user-related queries
 */
export function invalidateUserQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.ME,
    }),
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.PERMISSIONS,
    }),
  ]);
}

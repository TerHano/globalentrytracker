import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { $api } from "~/utils/fetchData";
import type { MutationHookOptions } from "./mutationOptions";
import type { paths } from "~/types/api";
import {
  invalidateTrackedLocationQueries,
  invalidateUserQueries,
} from "~/utils/query-invalidation-utils";
import { mutationRetryConfig } from "~/utils/request-config";
import type { APIError } from "~/utils/error-utils";

type TrackLocationPath = paths["/api/v1/track-location"];
export type CreateTrackerRequest =
  TrackLocationPath["post"]["requestBody"]["content"]["application/json"];
export type UpdateTrackerRequest =
  TrackLocationPath["put"]["requestBody"]["content"]["application/json"];
export type CreateUpdateTrackerRequest =
  | CreateTrackerRequest
  | UpdateTrackerRequest;

type TrackerMutationOptions<Request> = MutationHookOptions<
  Request,
  number,
  APIError[]
>;

/** Shared retry, cache invalidation and callback wiring for both mutations. */
const trackerMutationOptions = <Request,>(
  queryClient: QueryClient,
  { onSuccess, onError }: TrackerMutationOptions<Request>,
) => ({
  ...mutationRetryConfig,
  onSuccess: async (data: { data: number }, request: { body?: Request }) => {
    await Promise.all([
      invalidateTrackedLocationQueries(queryClient),
      invalidateUserQueries(queryClient),
    ]);
    if (request.body !== undefined) {
      onSuccess?.(data.data, request.body);
    }
  },
  onError: (r: { errors: APIError[] }) => onError?.(r.errors),
});

export const useCreateTracker = (
  options: TrackerMutationOptions<CreateTrackerRequest> = {},
) => {
  const queryClient = useQueryClient();
  return $api.useMutation(
    "post",
    "/api/v1/track-location",
    trackerMutationOptions(queryClient, options),
  );
};

export const useUpdateTracker = (
  options: TrackerMutationOptions<UpdateTrackerRequest> = {},
) => {
  const queryClient = useQueryClient();
  return $api.useMutation(
    "put",
    "/api/v1/track-location",
    trackerMutationOptions(queryClient, options),
  );
};

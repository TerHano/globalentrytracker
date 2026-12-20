import type { ApiResponse } from "~/models/ApiResponse";
import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import type { paths } from "~/types/api";
import { formatApiErrors } from "./error-utils";

const BASE_URL: string | undefined = import.meta.env.VITE_API_SERVER_BASE_URL;
if (!BASE_URL) {
  // Fail loudly: without this, requests silently go to the frontend's own
  // origin and every page looks "signed out".
  throw new Error(
    "VITE_API_SERVER_BASE_URL is not set. Copy .env.example to .env (it is read at build time).",
  );
}

/**
 * Unwraps the API's `{ success, data, errors }` envelope, returning `data` or
 * throwing an Error with a readable message.
 */
function validateResponse<T>(response: {
  data?: ApiResponse<T>;
  error?: unknown;
  response: Response;
}): NonNullable<T> {
  const { status } = response.response;

  // Non-2xx: openapi-fetch puts the parsed error body in `error`
  if (response.error !== undefined) {
    throw new Error(
      `API request failed (${status}): ${formatApiErrors(response.error)}`,
    );
  }

  if (!response.data) {
    throw new Error(`API returned no body (${status})`);
  }

  if (!response.data.success) {
    throw new Error(`API error (${status}): ${formatApiErrors(response.data.errors)}`);
  }

  if (response.data.data === null || response.data.data === undefined) {
    throw new Error(`API returned no data (${status})`);
  }

  return response.data.data;
}

const fetchClient = createFetchClient<paths>({
  baseUrl: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  credentials: "include",
});

const $api = createClient(fetchClient);

export { fetchClient, $api, validateResponse };

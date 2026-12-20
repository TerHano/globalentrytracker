import type { components } from "~/types/api";

/** Error entry returned by the API. Alias of the generated schema so the two never drift. */
export type ApiError = components["schemas"]["Error"];

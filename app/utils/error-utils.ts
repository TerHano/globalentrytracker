import type { components } from "~/types/api";

export type APIError = components["schemas"]["Error"];

/**
 * Turns an API error payload into a readable message. Accepts an `errors`
 * array or a full `{ errors: [...] }` envelope, whichever the caller has.
 */
export function formatApiErrors(payload: unknown): string {
  const errors =
    typeof payload === "object" && payload !== null && "errors" in payload
      ? (payload as { errors: unknown }).errors
      : payload;

  if (!Array.isArray(errors) || errors.length === 0) {
    return "Unknown error";
  }

  return errors
    .map((err) => {
      if (typeof err === "string") return err;
      if (typeof err === "object" && err !== null) {
        const { code, message } = err as Partial<APIError>;
        if (message) return code ? `${code}: ${message}` : message;
      }
      return JSON.stringify(err);
    })
    .join("; ");
}

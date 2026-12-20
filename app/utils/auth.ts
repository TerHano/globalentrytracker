import { QueryClient } from "@tanstack/react-query";
import { meQuery } from "~/api/me-api";
import { RoleEnum } from "~/enum/RoleEnum";

export type CurrentUser = Awaited<
  ReturnType<NonNullable<ReturnType<typeof meQuery>["queryFn"]>>
>;

/**
 * Loads the signed-in user via `GET /api/v1/me`, or returns `null` if there is
 * no valid session (or the API is unreachable).
 *
 * The result is stored in `queryClient` under the `me` key, so a loader can
 * dehydrate that client and the page won't fetch `/me` a second time.
 *
 * Pass `request` from server loaders so the browser's cookie is forwarded;
 * omit it in client loaders, where the browser sends the cookie itself.
 */
export async function getCurrentUser(
  request?: Request,
  queryClient: QueryClient = new QueryClient(),
): Promise<CurrentUser | null> {
  try {
    return await queryClient.fetchQuery(meQuery(request));
  } catch {
    return null;
  }
}

export function isAdminUser(user: CurrentUser | null): boolean {
  return user?.role.code === RoleEnum.Admin;
}

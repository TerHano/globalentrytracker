import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/protected-layout";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { GlobalEntryTrackerShell } from "~/components/appshell/global-entry-tracker-shell";
import { getCurrentUser } from "~/utils/auth";

export async function loader({ request }: Route.LoaderArgs) {
  const queryClient = new QueryClient();
  // One /me call both checks the session and fills the cache for the page.
  const user = await getCurrentUser(request, queryClient);
  if (!user) {
    throw redirect("/login");
  }

  return { dehydratedState: dehydrate(queryClient) };
}

export default function ProtectedLayout({ loaderData }: Route.ComponentProps) {
  return (
    <HydrationBoundary state={loaderData.dehydratedState}>
      <GlobalEntryTrackerShell>
        <Outlet />
      </GlobalEntryTrackerShell>
    </HydrationBoundary>
  );
}

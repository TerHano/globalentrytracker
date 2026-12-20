import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/admin-layout";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { GlobalEntryTrackerShell } from "~/components/appshell/global-entry-tracker-shell";
import { getCurrentUser, isAdminUser } from "~/utils/auth";

// Runs in the browser, which sends the auth cookie itself. This only gates
// navigation; the API enforces admin access on every admin endpoint.
export async function clientLoader() {
  const queryClient = new QueryClient();
  const user = await getCurrentUser(undefined, queryClient);
  if (!user) {
    throw redirect("/login");
  }
  if (!isAdminUser(user)) {
    throw redirect("/dashboard");
  }

  return { dehydratedState: dehydrate(queryClient) };
}

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  return (
    <HydrationBoundary state={loaderData.dehydratedState}>
      <GlobalEntryTrackerShell>
        <Outlet />
      </GlobalEntryTrackerShell>
    </HydrationBoundary>
  );
}

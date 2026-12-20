# Architecture

This document explains how the Global Entry Tracker frontend is put together and the conventions to follow when changing it. For setup and scripts, see the [README](../README.md).

## Overview

The app is a server-rendered [React Router v7](https://reactrouter.com/) application (framework mode, `ssr: true`). It has no database or business logic of its own: every piece of data comes from the [GlobalEntryTrackerAPI](https://github.com/TerHano/GlobalEntryTrackerAPI) backend over HTTP.

```
Browser ──► React Router SSR server (this repo) ──► GlobalEntryTrackerAPI ──► PostgreSQL
   │                                                       ▲
   └───────────────── client-side fetches ─────────────────┘
```

Requests reach the API on two paths:

1. **During SSR**, route `loader`s call the API from the Node server, forwarding the browser's `cookie` header so the API sees the user's session.
2. **In the browser**, TanStack Query hooks call the API directly with `credentials: "include"`, so the browser sends the auth cookie itself.

Because both paths go straight to the API, the API must allow CORS with credentials from the frontend origin, and its auth cookie must be readable by both.

## Routing

All routes are declared in [`app/routes.ts`](../app/routes.ts). Route modules live in [`app/routes/`](../app/routes/).

| Path | Module | Layout | Notes |
| --- | --- | --- | --- |
| `/` | `home.tsx` | `default-layout` | Public marketing page |
| `/login`, `/signup` | `login.tsx`, `signup.tsx` | none | Redirect to `/dashboard` if already signed in |
| `/auth/reset-password` | `auth/reset-password.tsx` | none | Reads `email` and `code` from the query string |
| `/auth/confirm-email` | `auth/auth.confirm.tsx` | none | Confirms email server-side and forwards the API's `Set-Cookie` |
| `/dashboard` | `dashboard.tsx` | `protected-layout` | |
| `/create-tracker`, `/edit-tracker/:trackerId` | | `protected-layout` | Share `CreateEditTrackerForm` |
| `/subscribed` | `successful-subscription.tsx` | `protected-layout` | Stripe checkout return URL |
| `/settings/*` | `settings-page.tsx` and children | `protected-layout` → `settings-page-layout` | Profile, notifications, subscription |
| `/admin/dashboard` | `admin/dashboard.tsx` | `admin-layout` | Client-only (`clientLoader`) |

### Layouts and auth guards

Both guards use `getCurrentUser(request?, queryClient?)` from [`app/utils/auth.ts`](../app/utils/auth.ts). It fetches `GET /api/v1/me` through the shared `meQuery` and returns the user, or `null` when there is no session. Because the result lands in the given `QueryClient`, one request both checks the session and fills the cache for the page.

- **`protected-layout.tsx`** runs a server `loader`. Signed-out users are redirected to `/login`.
- **`admin-layout.tsx`** runs a `clientLoader`. Signed-out users go to `/login`, and signed-in users without the admin role (`isAdminUser()`, which checks `role.code`) go to `/dashboard`.
- **`/login`** and **`/signup`** do the reverse: they send signed-in users to `/dashboard`.

These guards only control navigation. The API enforces authorization on every endpoint.

## Data fetching

### The API client

[`app/utils/fetchData.ts`](../app/utils/fetchData.ts) exports:

- `fetchClient`: an [openapi-fetch](https://openapi-ts.dev/openapi-fetch/) client typed against `paths` from [`app/types/api.d.ts`](../app/types/api.d.ts).
- `$api`: an [openapi-react-query](https://openapi-ts.dev/openapi-react-query/) wrapper, used mostly for mutations (`$api.useMutation(...)`).
- `validateResponse()`: unwraps the API's `{ success, data, errors }` envelope. It returns `data` or throws an `Error` whose message includes the HTTP status and the API's error codes and messages.

The module throws at startup if `VITE_API_SERVER_BASE_URL` is not set.

`app/types/api.d.ts` is **generated**: never edit it by hand. Regenerate it with `npm run generate-types` while the API is running locally.

### Queries: SSR prefetch, then client hydration

Every read endpoint has a query-options factory in [`app/api/`](../app/api/), keyed by [`QUERY_KEYS`](../app/api/query-keys.ts):

```ts
export const trackedLocationsQuery = (request?: Request) =>
  queryOptions({
    queryKey: QUERY_KEYS.TRACKED_LOCATIONS,
    queryFn: async () => {
      const response = await fetchClient.GET("/api/v1/tracked-locations", {
        credentials: "include",
        headers: { cookie: request?.headers.get("cookie") },
      });
      return validateResponse(response);
    },
  });
```

The optional `request` argument is what makes SSR work. On the server, pass the loader's `request` so the cookie is forwarded. In the browser, call it with no argument and the browser sends the cookie.

A route loader prefetches the queries it needs into a fresh `QueryClient` and returns the dehydrated state:

```ts
export async function loader({ request }: Route.LoaderArgs) {
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery(meQuery(request)),
    queryClient.prefetchQuery(trackedLocationsQuery(request)),
  ]);
  return { dehydratedState: dehydrate(queryClient) };
}
```

The component wraps its tree in `<HydrationBoundary state={dehydratedState}>`. Components below it call `useQuery(trackedLocationsQuery())` and get the server data with no extra request. The browser-wide `QueryClient` is created once in [`app/root.tsx`](../app/root.tsx) with a 60-second default `staleTime`.

> **Important:** a query factory called on the server **without** `request` sends no cookie. The API returns 401, and `prefetchQuery` fails silently.

Use `prefetchQuery` for data that components read through hooks. Use `fetchQuery` when the loader itself needs the value, for example to pass it as a prop.

### Mutations

Mutation hooks live in [`app/hooks/api/`](../app/hooks/api/) and follow one shape:

```ts
export function useDeleteTracker({ onSuccess, onError }: MutationHookOptions<...>) {
  const queryClient = useQueryClient();
  return $api.useMutation("delete", "/api/v1/track-location/{locationTrackerId}", {
    ...mutationRetryConfig,
    onSuccess: async (data, request) => {
      await invalidateTrackedLocationQueries(queryClient);
      onSuccess?.(data.data, request.params.path.locationTrackerId);
    },
    onError: (r) => onError?.(r.errors),
  });
}
```

- `MutationHookOptions` ([`mutationOptions.ts`](../app/hooks/api/mutationOptions.ts)) gives every hook the same `onSuccess` / `onError` callbacks.
- After a mutation, invalidate the affected caches with the helpers in [`app/utils/query-invalidation-utils.ts`](../app/utils/query-invalidation-utils.ts). Add a helper there instead of invalidating keys ad hoc.
- `mutationRetryConfig` ([`app/utils/request-config.ts`](../app/utils/request-config.ts)) retries a mutation once.
- [`app/utils/optimistic-updates-utils.ts`](../app/utils/optimistic-updates-utils.ts) has an optimistic toggle for enabling and disabling trackers.
- Call each mutation hook unconditionally. For create-or-edit forms, call both hooks and choose which one to `mutate` (see `useCreateTracker` / `useUpdateTracker` in `create-edit-tracker-form.tsx`). Choosing between hooks based on a prop breaks the rules of hooks.

### Errors

The API returns errors as `{ success: false, errors: [{ code, message }] }`, where `code` is a string enum from the OpenAPI spec (for example `TrackerForLocationAndTypeExists`).

- In mutation `onError` handlers, pass `errors` to `showErrorCodeNotification()` from [`useShowNotification`](../app/hooks/useShowNotification.tsx). It maps known codes to friendly toasts and falls back to a generic message. To handle a new error code, add it to that map.
- For success toasts, use `showNotification()` from the same hook.
- Uncaught loader and render errors go to the `ErrorBoundary` in `root.tsx`. In development it shows the error message and stack trace. In production it shows a friendly "not found" page for 404s and a generic "something went wrong" page for everything else. The dashboard also has its own `DashboardErrorBoundary`.
- To show a 404 from a loader, `throw data("Not found", { status: 404 })` (see `edit-tracker.tsx`).

## UI

- **Mantine v8** provides the components, theme, modals (`@mantine/modals`) and toasts (`@mantine/notifications`). Dark mode is the default.
- **Tailwind v4** handles occasional utility classes. Component-specific styles use CSS modules (`*.module.css`), processed by `postcss-preset-mantine`.
- **Forms** use `@mantine/form` with Zod schemas via `mantine-form-zod-resolver`. See [`components/create-tracker/form-schema.ts`](../app/components/create-tracker/form-schema.ts).
- **Upgrade prompts:** call `useShowUpgradeModal()` to open the plan-upgrade modal from anywhere. It is provided by `UpgradeModalProvider` in `root.tsx`.
- **Icons:** `lucide-react`, plus a few custom SVG components in `components/ui/icons/`.

### Directory guide

```
app/
├── api/            # Query-options factories (one file per read endpoint) + QUERY_KEYS
├── assets/         # Images bundled by Vite
├── components/     # UI, grouped by feature (dashboard/, settings/, admin/, …); generic pieces in ui/
├── context/        # React contexts
├── enum/           # Frontend enums (roles, notification types, plan frequency)
├── hooks/
│   ├── api/        # Mutation hooks (admin/ for admin-only endpoints)
│   └── *.tsx       # UI and behaviour hooks
├── i18n/           # i18next setup
├── models/         # Hand-written shared types
├── pages/          # Large page bodies rendered by route modules
├── provider/       # Context providers
├── routes/         # Route modules (loaders, meta, page entry points) and layouts/
├── types/api.d.ts  # GENERATED OpenAPI types: do not edit
└── utils/          # API client, auth checks, error and cache helpers
```

## Recipes

### Add a page

1. Create `app/routes/my-page.tsx` with `meta`, an optional `loader`, and a default export.
2. Register it in `app/routes.ts`. Put it inside the `protected-layout` block if it needs a signed-in user.
3. Run `npm run typecheck`. React Router generates `./+types/my-page` for typed `Route.LoaderArgs` and `Route.ComponentProps`.

### Use a new API endpoint

1. Add the endpoint to the API and run it locally.
2. Run `npm run generate-types`.
3. For reads, add a factory in `app/api/` and a key in `QUERY_KEYS`. Prefetch it in the route loader with `request`.
4. For writes, add a hook in `app/hooks/api/` that follows the mutation pattern above, and invalidate the affected queries.

## Environment and deployment

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_SERVER_BASE_URL` | Yes | Base URL of the API, for example `http://localhost:5145` |

`VITE_*` variables are inlined at **build time** by Vite. Changing one requires a rebuild; setting it at container runtime has no effect on the client bundle.

The production server is `react-router-serve` on port 3000 (`npm start`; it honours `PORT`). The [`Dockerfile`](../Dockerfile) is a multi-stage build that ends in that command, running as the unprivileged `node` user. It declares `VITE_API_SERVER_BASE_URL` as a build arg, and `.dockerignore` keeps `.env` and `.git` out of the image.

Production (https://entryalert.terhano.com) is deployed by Coolify, which builds this Dockerfile on every push to `main`. In the Coolify application, `VITE_API_SERVER_BASE_URL` must have **Build Variable** enabled; otherwise it is only set at runtime and never reaches the bundle.

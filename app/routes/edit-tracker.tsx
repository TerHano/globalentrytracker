import { Anchor, Text } from "@mantine/core";
import { data, Link } from "react-router";
import { notificationCheckQuery } from "~/api/notification-check-api";
import { CreateEditTrackerForm } from "~/components/create-tracker/create-edit-tracker-form";
import type { Route } from "../routes/+types/edit-tracker";
import { locationStatesQuery } from "~/api/location-states-api";
import { notificationTypesQuery } from "~/api/notification-types-api";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { locationsQuery } from "~/api/location-api";
import { trackedLocationQuery } from "~/api/tracked-location-api";
import { Page } from "~/components/ui/layout/page";

export function meta() {
  return [
    { title: "Edit Tracker" },
    { name: "description", content: "Edit a Global Entry appointment tracker" },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const trackerIdNumber = Number(params.trackerId);
  if (!Number.isInteger(trackerIdNumber) || trackerIdNumber <= 0) {
    throw data("Tracker not found", { status: 404 });
  }
  const queryClient = new QueryClient();

  // Fetch everything in parallel. The tracked location goes through the
  // shared query (with the request cookie) so it is fetched once and is
  // available in the dehydrated cache for the client.
  const [locations, notificationTypes, trackedLocation] = await Promise.all([
    queryClient.fetchQuery(locationsQuery(request)),
    queryClient.fetchQuery(notificationTypesQuery(request)),
    queryClient.fetchQuery(
      trackedLocationQuery({ trackedLocationId: trackerIdNumber, request }),
    ),
    queryClient.prefetchQuery(notificationCheckQuery(request)),
    queryClient.prefetchQuery(locationStatesQuery(request)),
  ]);

  return {
    trackedLocation,
    locations,
    notificationTypes,
    dehydratedState: dehydrate(queryClient),
  };
}
export default function EditTracker({ loaderData }: Route.ComponentProps) {
  const { dehydratedState, trackedLocation, locations, notificationTypes } =
    loaderData;
  return (
    <HydrationBoundary state={dehydratedState}>
      <Page
        className="fade-in-up-animation"
        breadcrumbs={[
          <Anchor
            key="Dashboard"
            viewTransition
            fz="xs"
            component={Link}
            to="/dashboard"
          >
            Dashboard
          </Anchor>,
          <Text key="Edit Tracker" aria-current fw="bold" fz="xs">
            Edit Tracker
          </Text>,
        ]}
        header="Edit Tracker"
        description="This form allows you to create a new tracker for a specific Global Entry appointment location."
      >
        <CreateEditTrackerForm
          trackedLocation={trackedLocation}
          locations={locations}
          notificationTypes={notificationTypes}
        />
      </Page>
    </HydrationBoundary>
  );
}

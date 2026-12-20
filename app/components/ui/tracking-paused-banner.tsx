import { Alert } from "@mantine/core";
import { CirclePause } from "lucide-react";
import {
  TRACKING_PAUSED,
  TRACKING_PAUSED_MESSAGE,
  TRACKING_PAUSED_TITLE,
} from "~/utils/service-status";

/** Site-wide notice shown while appointment tracking is paused. */
export const TrackingPausedBanner = () => {
  if (!TRACKING_PAUSED) return null;

  return (
    <Alert
      variant="light"
      color="yellow"
      radius="md"
      mb="md"
      title={TRACKING_PAUSED_TITLE}
      icon={<CirclePause size={18} />}
    >
      {TRACKING_PAUSED_MESSAGE}
    </Alert>
  );
};

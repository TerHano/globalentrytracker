/**
 * Appointment tracking is paused: CBP moved appointment availability behind
 * Login.gov authentication (the public schedulerapi endpoints now return 403),
 * so EntryAlert has no permitted data source.
 *
 * While true: a banner explains the pause on every page, new sign-ups are
 * closed, and plan upgrades are disabled. Existing users can still sign in.
 * Set to false to resume once a supported data source is available.
 */
export const TRACKING_PAUSED = true;

export const TRACKING_PAUSED_TITLE = "Appointment tracking is paused";

export const TRACKING_PAUSED_MESSAGE =
  "CBP changed how Global Entry appointment availability can be accessed, so EntryAlert can't check for openings right now. New sign-ups and upgrades are paused until a supported way to get this data is available. Existing accounts can still sign in.";

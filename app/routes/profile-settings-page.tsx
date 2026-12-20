import { ProfileSettings } from "~/components/settings/profile-settings";

export function meta() {
  return [
    { title: "Settings - Profile" },
    { name: "description", content: "Manage your Global Entry Tracker profile" },
  ];
}

export default function ProfileSettingsPage() {
  return <ProfileSettings />;
}

import { NotificationSettings } from "~/components/settings/notification-settings/notification-settings";

export function meta() {
  return [
    { title: "Settings - Notification" },
    { name: "description", content: "Configure email and Discord appointment alerts" },
  ];
}

export default function NotificationSettingsPage() {
  return <NotificationSettings />;
}

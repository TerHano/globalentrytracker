import { SubscriptionSettings } from "~/components/settings/subscription-settings";

export function meta() {
  return [
    { title: "Settings - Subscription" },
    { name: "description", content: "Manage your Global Entry Tracker subscription" },
  ];
}

export default function SubscriptionSettingsPage() {
  return <SubscriptionSettings />;
}

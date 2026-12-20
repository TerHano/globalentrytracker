import { SubscriptionSuccessfulPage } from "~/pages/subscription-successful/subscription-successful";

export function meta() {
  return [
    { title: "Global Entry Tracker" },
    { name: "description", content: "Your Global Entry Tracker subscription is active" },
  ];
}

export default function Home() {
  return <SubscriptionSuccessfulPage />;
}

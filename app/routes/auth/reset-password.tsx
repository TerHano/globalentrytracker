import type { Route } from "./+types/reset-password";
import { Stack } from "@mantine/core";
import { ResetPasswordForm } from "~/components/reset-password/reset-password-form";
import { PasswordResetLinkExpired } from "~/components/reset-password/password-reset-link-expired";

export function meta() {
  return [
    { title: "Reset Password" },
    { name: "description", content: "Reset your Global Entry Tracker password" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url);
  const email = requestUrl.searchParams.get("email");
  const code = requestUrl.searchParams.get("code");

  if (!email || !code) {
    return { linkExpired: true };
  } else {
    return { email, code, linkExpired: false };
  }
}

export default function ResetPassword({ loaderData }: Route.ComponentProps) {
  const { email, code } = loaderData;
  return (
    <Stack
      p="lg"
      align="center"
      justify="center"
      className="fade-in-up-animation"
    >
      {email && code ? (
        <ResetPasswordForm email={email} code={code} />
      ) : (
        <PasswordResetLinkExpired />
      )}
    </Stack>
  );
}

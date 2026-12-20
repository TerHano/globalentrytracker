import { redirect } from "react-router";
import SignUpForm from "~/components/sign-up-form/sign-up-form";
import { SignInSignUpWrapper } from "~/components/ui/sign-in-sign-up-wrapper/sign-in-sign-up-wrapper";
import { getCurrentUser } from "~/utils/auth";
import { Anchor, Stack, Text, Title } from "@mantine/core";
import { Link } from "react-router";
import {
  TRACKING_PAUSED,
  TRACKING_PAUSED_MESSAGE,
  TRACKING_PAUSED_TITLE,
} from "~/utils/service-status";

export function meta() {
  return [
    { title: "Sign Up" },
    { name: "description", content: "Create a Global Entry Tracker account" },
  ];
}

export async function clientLoader() {
  if (await getCurrentUser()) {
    return redirect("/dashboard");
  }
  return null;
}

export default function SignUp() {
  return (
    <SignInSignUpWrapper
      position="right"
      image="https://images.unsplash.com/photo-1571306603861-20c055ab2e5c?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    >
      {TRACKING_PAUSED ? (
        <Stack gap="sm" maw="26rem">
          <Title order={3}>{TRACKING_PAUSED_TITLE}</Title>
          <Text c="dimmed" fz="sm">
            {TRACKING_PAUSED_MESSAGE}
          </Text>
          <Anchor component={Link} to="/login" fz="sm" fw={700}>
            Sign in to an existing account
          </Anchor>
        </Stack>
      ) : (
        <SignUpForm />
      )}
    </SignInSignUpWrapper>
  );
}

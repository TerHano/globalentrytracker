import { redirect } from "react-router";
import SignUpForm from "~/components/sign-up-form/sign-up-form";
import { SignInSignUpWrapper } from "~/components/ui/sign-in-sign-up-wrapper/sign-in-sign-up-wrapper";
import { getCurrentUser } from "~/utils/auth";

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
      <SignUpForm />
    </SignInSignUpWrapper>
  );
}

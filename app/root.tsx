import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";

import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "mantine-datatable/styles.css";

import "./app.css";

import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "~/i18n/i18n";
import pageNotFoundImg from "~/assets/icons/404.png";
import serverErrorImg from "~/assets/icons/500.png";

dayjs.extend(customParseFormat);

import {
  Button,
  ColorSchemeScript,
  Image,
  MantineProvider,
  Stack,
  createTheme,
  mantineHtmlProps,
  Text,
  Container,
} from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Notifications } from "@mantine/notifications";
import { ModalsProvider } from "@mantine/modals";
import React from "react";
import { UpgradeModalProvider } from "./provider/upgrade-modal-provider";
import { ArrowLeft } from "lucide-react";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  { rel: "icon", href: "/favicon.png", type: "image/png" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap",
  },
];

const theme = createTheme({
  fontFamily: "Montserrat, sans-serif",
});

export function Layout({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // With SSR, we usually want to set some default staleTime
            // above 0 to avoid refetching immediately on the client
            staleTime: 60 * 1000,
            retry: 3, // Default retry logic for errors
          },
        },
      })
  );

  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <ColorSchemeScript defaultColorScheme="dark" />
        <Meta />
        <Links />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme="dark">
          <QueryClientProvider client={queryClient}>
            <ModalsProvider>
              <Notifications autoClose={3000} />

              <UpgradeModalProvider>{children}</UpgradeModalProvider>
            </ModalsProvider>
          </QueryClientProvider>
        </MantineProvider>

        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  // Production: friendly page, never stack traces.
  if (!import.meta.env.DEV) {
    return isNotFound ? (
      <FriendlyError
        image={pageNotFoundImg}
        title="Oops! Page not found"
        message="We couldn't find the page you're looking for. It might have been removed, had its name changed, or is temporarily unavailable."
      />
    ) : (
      <FriendlyError
        image={serverErrorImg}
        title="Uh oh! Something went wrong"
        message="We encountered an error while processing your request. Please try again later."
      />
    );
  }

  // Development: show the real error and stack.
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;
  if (isRouteErrorResponse(error)) {
    message = isNotFound ? "404" : `Error ${error.status}`;
    details = isNotFound
      ? "The requested page could not be found."
      : error.statusText || details;
  } else if (error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}

function FriendlyError({
  image,
  title,
  message,
}: {
  image: string;
  title: string;
  message: string;
}) {
  return (
    <Container
      className="fade-in-up-animation"
      fluid
      style={{ justifyItems: "center", alignContent: "center" }}
      p="lg"
      h="100vh"
    >
      <Stack maw="40rem" justify="center" align="center" gap="md">
        <Image src={image} w="8rem" />
        <Text span fw={800} lh="1em" fz="1.5rem">
          {title}
        </Text>
        <Text ta="center" span fw={500} lh="1em" fz={14}>
          {message}
        </Text>
        <Button
          variant="subtle"
          color="gray"
          component={Link}
          to="/"
          leftSection={<ArrowLeft size={16} />}
        >
          Back to Home
        </Button>
      </Stack>
    </Container>
  );
}

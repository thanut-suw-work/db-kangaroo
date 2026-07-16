import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AppShell } from "./components/app-shell/app-shell";
import { ErrorBoundary } from "./components/app-shell/error-boundary";

const queryClient = new QueryClient();

export function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppShell />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

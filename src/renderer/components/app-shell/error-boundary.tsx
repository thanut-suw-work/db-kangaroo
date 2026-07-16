import type { ErrorInfo, ReactNode } from "react";
import { Component } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {};

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Renderer error boundary caught an error", { error, info });
  }

  public render(): ReactNode {
    if (this.state.error) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-background p-8 text-foreground">
          <section className="max-w-xl rounded-md border border-destructive/40 bg-white p-6 shadow-sm">
            <h1 className="text-lg font-semibold text-destructive">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              The renderer hit an unexpected error. Restart the app after checking the local logs.
            </p>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

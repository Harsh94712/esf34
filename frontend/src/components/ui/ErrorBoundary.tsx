// ─── Error Boundary ───────────────────────────────────────────────────────────
// Catches React render errors and displays a friendly fallback UI.
// Uses a class component — React error boundaries must be class-based.

import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Sanitize before logging to prevent log injection (CWE-117)
    const message = error.message.replace(/[\r\n]/g, ' ');
    const stack = (info.componentStack ?? '').replace(/[\r\n\t]/g, ' ');
    // In production, send to error tracking service (e.g. Sentry)
    console.error('ErrorBoundary caught:', message, stack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex-center min-h-screen bg-slate-50 p-8">
          <div className="max-w-md text-center">
            <div className="mb-4 text-6xl">😔</div>
            <h1 className="mb-2 text-xl font-semibold text-slate-900">
              Something went wrong
            </h1>
            <p className="mb-6 text-sm text-slate-500">
              An unexpected error occurred. Please refresh the page to continue.
            </p>
            <Button onClick={this.handleReset} variant="primary">
              Refresh Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

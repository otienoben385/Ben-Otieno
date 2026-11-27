import { Component, type ErrorInfo, type ReactNode } from 'react';

interface FirebaseErrorBoundaryProps {
  children: ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
}

export class FirebaseErrorBoundary extends Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): FirebaseErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error boundary caught:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 text-[#0A1931]"
        >
          <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 shadow-lg p-6 text-center space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0A1931]">
              Something interrupted this view
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your trip selections remain saved. Refresh or reset this view to continue browsing safaris.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-sm font-semibold cursor-pointer"
            >
              Restore View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

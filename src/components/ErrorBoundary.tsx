import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('BatchVerse ErrorBoundary caught:', error, info);
  }

  handleReturnHome = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('code');
      window.location.href = url.toString();
    } catch {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 shadow-lg p-7 text-center space-y-4">
            <h1
              className="text-xl font-semibold text-stone-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Something went wrong
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              We hit an unexpected snag loading the classroom. Reloading or returning to the lobby
              usually clears it right up.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReturnHome}
                className="px-4 py-2.5 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl cursor-pointer transition-colors"
              >
                Return to Lobby
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 text-sm font-semibold bg-[#1E3A2F] hover:bg-[#162C23] text-amber-50 rounded-xl cursor-pointer transition-colors"
              >
                Reload Classroom
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

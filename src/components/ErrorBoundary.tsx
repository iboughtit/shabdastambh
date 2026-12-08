import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-light-secondary flex items-center justify-center text-light-on-secondary font-headline text-headline-sm">
                श
              </div>
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  SHABDastambh Newsroom Notice
                </h1>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Something interrupted this view
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg w-fit hover:bg-light-primary-container transition-colors"
            >
              Reload Newsroom
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

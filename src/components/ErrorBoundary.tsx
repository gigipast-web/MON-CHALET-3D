import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'Une erreur inattendue est survenue.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `Erreur de synchronisation (${parsed.operationType || 'accès'}) : ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-6 py-12 text-[#1C1E21]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E4E2DC] bg-white p-8 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A5B25]">
              MON CHALET 3D
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#1C1E21]">
              Interruption temporaire de session
            </h1>
            <p className="text-sm leading-relaxed text-[#5A5E66]">{this.state.message}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-lg bg-[#1C1E21] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A5B25] transition-colors"
              >
                Recharger l’application
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="rounded-lg border border-[#D8D4CA] px-4 py-2.5 text-xs font-semibold text-[#1C1E21] hover:bg-[#F3F1EC]"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

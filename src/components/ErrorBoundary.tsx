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
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Pantiê Lingerie ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#161110] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6DBD0] p-8 text-center space-y-4">
            <h1 className="font-serif text-2xl text-[#5C0A0A]">Algo não saiu como esperado</h1>
            <p className="text-sm text-[#6E625D]">
              Por favor, recarregue a página para continuar navegando na Pantiê Lingerie.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#5C0A0A] text-[#FAF8F5] text-xs uppercase tracking-[0.14em]"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

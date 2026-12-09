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
      message: error?.message || 'Terjadi kendala yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Koharu Atelier ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFBF9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#EFE0E4] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#2D2226] mb-3">
              Terjadi Kendala Sementara
            </h1>
            <p className="text-sm text-[#6E5D63] mb-6 leading-relaxed">
              Mohon maaf, sesi halaman mengalami gangguan. Anda dapat memuat ulang halaman untuk
              melanjutkan belanja di Koharu Atelier.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#A63F5B] text-white text-sm font-medium rounded-xl hover:bg-[#8E334C] transition-colors cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

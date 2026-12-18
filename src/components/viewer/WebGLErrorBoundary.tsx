import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string | null;
}

class ReactErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || '3D görüntüleyici başlatılırken beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[3D ANATOMY LAB] Görüntüleyici hatası:', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleReset = (): void => {
    this.setState({ hasError: false, message: null });
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6">
        <div className="w-full max-w-md rounded-xl border border-rose-500/30 bg-slate-900 p-6 text-slate-100 shadow-2xl">
          <div className="flex items-center gap-3 text-rose-400">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2 className="text-base font-semibold">3D Görüntüleyici Hatası</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {this.state.message}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Cihazınızın WebGL bellek sınırı aşılmış veya grafik sürücüsü yanıt vermemiş olabilir.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-500"
            >
              <RefreshCw className="h-4 w-4" />
              Sayfayı Yenile
            </button>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export function WebGLErrorBoundary({ children }: ErrorBoundaryProps) {
  const webglContextLost = useViewerStore((s) => s.webglContextLost);

  return (
    <ReactErrorBoundary>
      <div className="relative h-full w-full">
        {children}

        {webglContextLost && (
          <div
            role="alert"
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/90 p-6 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-xl border border-amber-500/35 bg-slate-900 p-6 text-slate-100 shadow-2xl">
              <div className="flex items-center gap-3 text-amber-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h2 className="text-base font-semibold">
                  Grafik Bağlamı Kesildi (WebGL Context Lost)
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Tarayıcının 3D grafik bağlamı geçici olarak serbest bırakıldı. Sistem otomatik
                kurtarma yapamazsa sayfayı yenileyerek devam edebilirsiniz.
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-500"
                >
                  <RefreshCw className="h-4 w-4" />
                  Görüntüleyiciyi Yenile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ReactErrorBoundary>
  );
}

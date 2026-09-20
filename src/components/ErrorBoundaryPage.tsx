import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export default class ErrorBoundaryPage extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Critical uncaught application error caught by MohallaMart ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleHardReload = () => {
    try {
      localStorage.removeItem("mohallamart.view");
    } catch {}
    window.location.href = "/";
  };

  private handleClearAndReload = () => {
    try {
      localStorage.removeItem("mohallamart.view");
      sessionStorage.clear();
    } catch {}
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9FF] flex items-center justify-center p-4 select-none font-sans">
          <div className="max-w-lg w-full bg-white rounded-3xl border border-[#E4E0F5] shadow-2xl p-6 sm:p-10 text-center space-y-6 animate-scale-up">
            {/* Error Illustration Image */}
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 mx-auto flex items-center justify-center">
              <img
                src="/error-illustration.jpg"
                alt="Technical Glitch"
                className="w-full h-full object-contain drop-shadow-sm rounded-2xl animate-fade-in"
              />
            </div>

            {/* Error Message */}
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold tracking-wider uppercase text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                Application Exception
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-[#1A1A2E] tracking-tight">
                Something Went Wrong!
              </h1>
              <p className="text-xs sm:text-sm text-[#7C6FA0] leading-relaxed max-w-sm mx-auto">
                MohallaMart encountered an unexpected glitch while rendering this page. Don't worry, your cart and session data are safe.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={this.handleHardReload}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold py-3 px-5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm active:scale-[0.98]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Refresh & Return to MohallaMart</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-xl transition-all cursor-pointer text-xs"
                >
                  Retry Page
                </button>
                <button
                  type="button"
                  onClick={this.handleClearAndReload}
                  className="flex-1 bg-white hover:bg-slate-50 text-[#7C6FA0] hover:text-[#1A1A2E] font-bold py-2.5 px-3 rounded-xl border border-[#E4E0F5] transition-all cursor-pointer text-xs"
                >
                  Clear Cache & Reload
                </button>
              </div>
            </div>

            {/* Developer Diagnostics Accordion (Hidden by default) */}
            {this.state.error && (
              <div className="pt-3 border-t border-[#F0EEFF] text-left">
                <button
                  type="button"
                  onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
                  className="text-[10px] font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer select-none"
                >
                  <span>{this.state.showDetails ? "▼ Hide Technical Details" : "▶ Show Technical Details"}</span>
                </button>

                {this.state.showDetails && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[10px] overflow-x-auto max-h-48 space-y-1">
                    <p className="font-bold text-rose-400">{this.state.error.name}: {this.state.error.message}</p>
                    {this.state.error.stack && (
                      <pre className="text-gray-400 whitespace-pre-wrap leading-tight">{this.state.error.stack}</pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

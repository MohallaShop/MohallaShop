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
    console.error("Critical uncaught application error caught by MohallShop ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleHardReload = () => {
    try {
      localStorage.removeItem("MohallShop.view");
    } catch { }
    window.location.href = "/";
  };

  private handleClearAndReload = () => {
    try {
      localStorage.removeItem("MohallShop.view");
      sessionStorage.clear();
    } catch { }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="errorboundarypage__layout-001">
          <div className="errorboundarypage__container-001 animate-fade-in">
            {/* Error Illustration Image */}
            <div className="errorboundarypage__layout-002">
              <img
                src="/error-illustration.jpg"
                alt="Technical Glitch"
                className="errorboundarypage__image-001 animate-fade-in"
              />
            </div>

            {/* Error Message */}
            <div className="errorboundarypage__container-002">
              <span className="errorboundarypage__status-badge-001">
                Application Exception
              </span>
              <h1 className="errorboundarypage__heading-001">
                Something Went Wrong!
              </h1>
              <p className="errorboundarypage__copy-001">
                MohallShop encountered an unexpected glitch while rendering this page. Don't worry, your cart and session data are safe.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="errorboundarypage__container-003">
              <button
                type="button"
                onClick={this.handleHardReload}
                className="errorboundarypage__action-button-001"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="errorboundarypage__icon-001">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Refresh & Return to MohallShop</span>
              </button>

              <div className="errorboundarypage__layout-003">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="errorboundarypage__action-button-002"
                >
                  Retry Page
                </button>
                <button
                  type="button"
                  onClick={this.handleClearAndReload}
                  className="errorboundarypage__action-button-003"
                >
                  Clear Cache & Reload
                </button>
              </div>
            </div>

            {/* Developer Diagnostics Accordion (Hidden by default) */}
            {this.state.error && (
              <div className="errorboundarypage__container-004">
                <button
                  type="button"
                  onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
                  className="errorboundarypage__action-button-004"
                >
                  <span>{this.state.showDetails ? "▼ Hide Technical Details" : "▶ Show Technical Details"}</span>
                </button>

                {this.state.showDetails && (
                  <div className="errorboundarypage__container-005">
                    <p className="errorboundarypage__copy-002">{this.state.error.name}: {this.state.error.message}</p>
                    {this.state.error.stack && (
                      <pre className="errorboundarypage__pre-001">{this.state.error.stack}</pre>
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

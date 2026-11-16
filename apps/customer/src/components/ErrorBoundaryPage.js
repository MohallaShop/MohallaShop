import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from "react";
export default class ErrorBoundaryPage extends Component {
    state = {
        hasError: false,
        error: null,
        errorInfo: null,
        showDetails: false,
    };
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        console.error("Critical uncaught application error caught by MohallShop ErrorBoundary:", error, errorInfo);
        this.setState({ errorInfo });
    }
    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };
    handleHardReload = () => {
        try {
            localStorage.removeItem("MohallShop.view");
        }
        catch { }
        window.location.href = "/";
    };
    handleClearAndReload = () => {
        try {
            localStorage.removeItem("MohallShop.view");
            sessionStorage.clear();
        }
        catch { }
        window.location.reload();
    };
    render() {
        if (this.state.hasError) {
            return (_jsx("div", { className: "min-h-screen w-full bg-white flex flex-col items-center justify-center p-4 sm:p-6 select-none font-sans", children: _jsxs("div", { className: "max-w-md w-full text-center space-y-6 animate-fade-in", children: [_jsx("div", { className: "relative w-28 h-28 sm:w-36 sm:h-36 mx-auto flex items-center justify-center", children: _jsx("img", { src: "/error-illustration.jpg", alt: "Technical Glitch", className: "w-full h-full object-contain drop-shadow-sm rounded-2xl animate-fade-in" }) }), _jsxs("div", { className: "space-y-2", children: [_jsx("span", { className: "text-[11px] font-extrabold tracking-wider uppercase text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200", children: "Application Exception" }), _jsx("h1", { className: "text-2xl sm:text-3xl font-black font-display text-[#1A1A2E] tracking-tight", children: "Something Went Wrong!" }), _jsx("p", { className: "text-xs sm:text-sm text-[#7C6FA0] leading-relaxed max-w-sm mx-auto", children: "MohallShop encountered an unexpected glitch while rendering this page. Don't worry, your cart and session data are safe." })] }), _jsxs("div", { className: "pt-2 space-y-2.5", children: [_jsxs("button", { type: "button", onClick: this.handleHardReload, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold py-3 px-5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm active:scale-[0.98]", children: [_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-4 h-4", children: _jsx("path", { d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15", strokeLinecap: "round", strokeLinejoin: "round" }) }), _jsx("span", { children: "Refresh & Return to MohallShop" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: this.handleReset, className: "flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-xl transition-all cursor-pointer text-xs", children: "Retry Page" }), _jsx("button", { type: "button", onClick: this.handleClearAndReload, className: "flex-1 bg-white hover:bg-slate-50 text-[#7C6FA0] hover:text-[#1A1A2E] font-bold py-2.5 px-3 rounded-xl border border-[#E4E0F5] transition-all cursor-pointer text-xs", children: "Clear Cache & Reload" })] })] }), this.state.error && (_jsxs("div", { className: "pt-3 border-t border-[#F0EEFF] text-left", children: [_jsx("button", { type: "button", onClick: () => this.setState((prev) => ({ showDetails: !prev.showDetails })), className: "text-[10px] font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer select-none", children: _jsx("span", { children: this.state.showDetails ? "▼ Hide Technical Details" : "▶ Show Technical Details" }) }), this.state.showDetails && (_jsxs("div", { className: "mt-2 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[10px] overflow-x-auto max-h-48 space-y-1", children: [_jsxs("p", { className: "font-bold text-rose-400", children: [this.state.error.name, ": ", this.state.error.message] }), this.state.error.stack && (_jsx("pre", { className: "text-gray-400 whitespace-pre-wrap leading-tight", children: this.state.error.stack }))] }))] }))] }) }));
        }
        return this.props.children;
    }
}

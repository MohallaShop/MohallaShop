import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const BackButton = ({ onClick, className = "", title = "Go back", label = "Back", }) => {
    if (!onClick)
        return null;
    return (_jsxs("button", { type: "button", onClick: onClick, className: `backbutton__action-button-001 /* MOBILE VIEW (2nd Image): White circle with purple chevron < */ /* DESKTOP VIEW (1st Image): Lavender pill with bold purple '← Back' text */
        ${className}`, title: title, "aria-label": title, children: [_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round", className: "backbutton__icon-001", children: _jsx("path", { d: "M15 19l-7-7 7-7" }) }), _jsxs("span", { className: "backbutton__text-001", children: [_jsx("span", { className: "backbutton__text-002", children: "\u2190" }), _jsx("span", { children: label })] })] }));
};
export default BackButton;

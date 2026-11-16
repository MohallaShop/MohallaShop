import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from "react";
const ThemeContext = createContext(undefined);
export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(() => {
        try {
            const saved = localStorage.getItem("admin_theme");
            return saved === "light" || saved === "dark" || saved === "system" ? saved : "light";
        }
        catch {
            return "light";
        }
    });
    const [resolvedTheme, setResolvedTheme] = useState(() => {
        if (typeof window === "undefined")
            return "light";
        try {
            const saved = localStorage.getItem("admin_theme");
            if (saved === "light" || saved === "dark")
                return saved;
            return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        catch {
            return "light";
        }
    });
    useEffect(() => {
        const root = document.documentElement;
        const body = document.body;
        const applyTheme = () => {
            let isDark = false;
            if (theme === "dark") {
                isDark = true;
            }
            else if (theme === "light") {
                isDark = false;
            }
            else {
                isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            }
            const activeTheme = isDark ? "dark" : "light";
            setResolvedTheme(activeTheme);
            if (isDark) {
                root.classList.add("dark");
                root.setAttribute("data-theme", "dark");
                if (body) {
                    body.classList.add("dark");
                    body.setAttribute("data-theme", "dark");
                }
            }
            else {
                root.classList.remove("dark");
                root.setAttribute("data-theme", "light");
                if (body) {
                    body.classList.remove("dark");
                    body.setAttribute("data-theme", "light");
                }
            }
        };
        applyTheme();
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
            if (theme === "system") {
                applyTheme();
            }
        };
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, [theme]);
    const setTheme = (newTheme) => {
        setThemeState(newTheme);
        try {
            localStorage.setItem("admin_theme", newTheme);
        }
        catch { }
    };
    const toggleTheme = () => {
        const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
        setTheme(nextTheme);
    };
    return (_jsx(ThemeContext.Provider, { value: { theme, resolvedTheme, setTheme, toggleTheme }, children: children }));
};
const fallbackThemeContext = {
    theme: "light",
    resolvedTheme: "light",
    setTheme: (t) => {
        try {
            localStorage.setItem("admin_theme", t);
            if (t === "dark") {
                document.documentElement.classList.add("dark");
                document.documentElement.setAttribute("data-theme", "dark");
            }
            else {
                document.documentElement.classList.remove("dark");
                document.documentElement.setAttribute("data-theme", "light");
            }
        }
        catch { }
    },
    toggleTheme: () => { },
};
export const useTheme = () => {
    const context = useContext(ThemeContext);
    return context || fallbackThemeContext;
};

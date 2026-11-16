import { useEffect, useState } from "react";
export default function useIsMobile() {
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === "undefined")
            return false;
        return window.matchMedia("(max-width: 767px)").matches;
    });
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const mql = window.matchMedia("(max-width: 767px)");
        // Synchronize initial state
        setIsMobile(mql.matches);
        const handleChange = (e) => {
            setIsMobile(e.matches);
        };
        mql.addEventListener("change", handleChange);
        return () => mql.removeEventListener("change", handleChange);
    }, []);
    return isMobile;
}

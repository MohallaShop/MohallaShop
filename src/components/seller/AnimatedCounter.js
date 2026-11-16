import { jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
export const AnimatedCounter = ({ value, prefix = "", suffix = "", duration = 1500, }) => {
    const [displayValue, setDisplayValue] = useState(0);
    useEffect(() => {
        let startTimestamp = null;
        let animationFrameId;
        const startValue = 0;
        const endValue = Number(value) || 0;
        if (endValue === 0) {
            setDisplayValue(0);
            return;
        }
        const step = (timestamp) => {
            if (!startTimestamp)
                startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // Smooth cubic ease-out
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(startValue + (endValue - startValue) * easeOut);
            setDisplayValue(current);
            if (progress < 1) {
                animationFrameId = requestAnimationFrame(step);
            }
            else {
                setDisplayValue(endValue);
            }
        };
        animationFrameId = requestAnimationFrame(step);
        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [value, duration]);
    return (_jsxs("span", { children: [prefix, displayValue.toLocaleString("en-IN"), suffix] }));
};

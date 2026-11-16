import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
// Popular neighborhood store voice suggestions (Blinkit / Zepto inspired)
const VOICE_SUGGESTIONS = [
    { label: "Amul Milk 1L", emoji: "🥛" },
    { label: "Fresh Bread 400g", emoji: "🍞" },
    { label: "Aashirvaad Atta 5kg", emoji: "🌾" },
    { label: "Maggi 4-Pack", emoji: "🍜" },
    { label: "Fortune Sunflower Oil", emoji: "🫙" },
    { label: "Dettol Soap 3pk", emoji: "🧼" },
];
export default function VoiceSearchModal({ isOpen, onClose, onQuerySubmit, }) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [errorMsg, setErrorMsg] = useState(null);
    const recognitionRef = useRef(null);
    // Initialize Speech Recognition when opened
    useEffect(() => {
        if (!isOpen) {
            stopListening();
            setTranscript("");
            setErrorMsg(null);
            return;
        }
        startListening();
        return () => {
            stopListening();
        };
    }, [isOpen]);
    const startListening = () => {
        setErrorMsg(null);
        setTranscript("");
        const SpeechRecognition = window.SpeechRecognition ||
            window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setErrorMsg("Voice search is not supported by your browser. You can tap any product below:");
            setIsListening(false);
            return;
        }
        try {
            const recognition = new SpeechRecognition();
            recognition.lang = "en-IN"; // English (India) with support for Hindi words
            recognition.interimResults = true;
            recognition.maxAlternatives = 1;
            recognition.continuous = false;
            recognition.onstart = () => {
                setIsListening(true);
                setErrorMsg(null);
            };
            recognition.onresult = (event) => {
                const current = event.resultIndex;
                const text = event.results[current][0].transcript;
                setTranscript(text);
                if (event.results[current].isFinal) {
                    handleFinalSpeech(text);
                }
            };
            recognition.onerror = (event) => {
                if (event.error === "no-speech") {
                    setErrorMsg("Didn't hear anything. Please try speaking again or tap a suggestion.");
                }
                else if (event.error === "not-allowed") {
                    setErrorMsg("Microphone access was denied. Please allow microphone permission in browser.");
                }
                else {
                    setErrorMsg("Could not recognize voice. Tap below or try again.");
                }
                setIsListening(false);
            };
            recognition.onend = () => {
                setIsListening(false);
            };
            recognitionRef.current = recognition;
            recognition.start();
        }
        catch {
            setErrorMsg("Unable to access microphone. Please try again or tap a suggestion.");
            setIsListening(false);
        }
    };
    const stopListening = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            }
            catch { }
            recognitionRef.current = null;
        }
        setIsListening(false);
    };
    const handleFinalSpeech = (spokenText) => {
        const cleanText = spokenText.trim();
        if (!cleanText)
            return;
        // Small delay so user sees what was recognized before routing
        setTimeout(() => {
            onQuerySubmit(cleanText);
            onClose();
        }, 450);
    };
    const handleSuggestionClick = (query) => {
        stopListening();
        onQuerySubmit(query);
        onClose();
    };
    if (!isOpen)
        return null;
    return createPortal(_jsxs("div", { className: "fixed inset-0 z-[99999] flex flex-col justify-end sm:justify-center items-center", children: [_jsx("div", { onClick: onClose, className: "fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity animate-fade-in" }), _jsxs("div", { className: "relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl z-10 border border-[#E8DFFF] animate-slide-up select-none", children: [_jsx("div", { className: "w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3 sm:hidden" }), _jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-ping" }), _jsx("span", { className: "text-xs font-bold text-[#6C2BD9] uppercase tracking-wider", children: isListening ? "Listening Now" : "Voice Order" })] }), _jsx("button", { type: "button", onClick: onClose, className: "w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer", title: "Close", children: "\u2715" })] }), _jsxs("div", { className: "flex flex-col items-center justify-center py-4 sm:py-6", children: [_jsxs("div", { className: "relative flex items-center justify-center", children: [isListening && (_jsxs(_Fragment, { children: [_jsx("div", { className: "absolute w-28 h-28 rounded-full bg-[#6C2BD9]/15 animate-ping" }), _jsx("div", { className: "absolute w-24 h-24 rounded-full bg-[#6C2BD9]/25 animate-pulse" })] })), _jsx("button", { type: "button", onClick: isListening ? stopListening : startListening, className: `relative z-10 w-20 h-20 sm:w-22 sm:h-22 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer ${isListening
                                            ? "bg-gradient-to-tr from-[#6C2BD9] to-[#8B5CF6] text-white ring-4 ring-[#DDD6FE]"
                                            : "bg-gray-100 hover:bg-purple-100 text-[#6C2BD9]"}`, title: isListening ? "Listening... Tap to stop" : "Tap to speak", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "w-9 h-9 sm:w-10 sm:h-10", children: [_jsx("path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" }), _jsx("path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }), _jsx("line", { x1: "12", y1: "19", x2: "12", y2: "22" })] }) })] }), isListening && (_jsxs("div", { className: "flex items-center gap-1 mt-4 h-6", children: [_jsx("span", { className: "w-1 bg-[#6C2BD9] rounded-full h-3 animate-bounce", style: { animationDelay: "0ms" } }), _jsx("span", { className: "w-1 bg-[#8B5CF6] rounded-full h-5 animate-bounce", style: { animationDelay: "150ms" } }), _jsx("span", { className: "w-1 bg-[#6C2BD9] rounded-full h-6 animate-bounce", style: { animationDelay: "300ms" } }), _jsx("span", { className: "w-1 bg-[#8B5CF6] rounded-full h-4 animate-bounce", style: { animationDelay: "75ms" } }), _jsx("span", { className: "w-1 bg-[#6C2BD9] rounded-full h-2 animate-bounce", style: { animationDelay: "220ms" } })] })), _jsxs("div", { className: "text-center mt-3 max-w-xs", children: [transcript ? (_jsxs("div", { className: "bg-[#F5F3FF] border border-[#DDD6FE] text-[#6C2BD9] px-3.5 py-1.5 rounded-xl font-bold text-sm sm:text-base animate-fade-in shadow-2xs", children: ["\"", transcript, "\""] })) : (_jsx("h3", { className: "font-display font-extrabold text-[#171329] text-base sm:text-lg", children: isListening ? "Sun rahe hain... Boliye" : "Tap to Speak" })), _jsx("p", { className: "text-xs text-[#6B6580] mt-1", children: isListening
                                            ? "Boliye jaise: 'Amul Milk', 'Fresh Bread' ya 'Maggi'"
                                            : "Blinkit style voice search se instant order karein" }), errorMsg && (_jsx("p", { className: "text-xs text-rose-600 mt-2 font-medium bg-rose-50 p-2 rounded-lg border border-rose-200", children: errorMsg }))] })] }), _jsxs("div", { className: "mt-2 pt-3 border-t border-gray-100", children: [_jsxs("div", { className: "text-[11px] font-bold text-[#6B6580] mb-2 flex items-center justify-between", children: [_jsx("span", { children: "Popular Items to Order" }), _jsx("span", { className: "text-[10px] text-[#8B5CF6]", children: "Tap to search" })] }), _jsx("div", { className: "flex flex-wrap gap-1.5 sm:gap-2", children: VOICE_SUGGESTIONS.map((item) => (_jsxs("button", { type: "button", onClick: () => handleSuggestionClick(item.label), className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8FD] hover:bg-[#F3EEFF] border border-[#E8DFFF] hover:border-[#6C2BD9] text-[#171329] text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-95", children: [_jsx("span", { children: item.emoji }), _jsx("span", { children: item.label })] }, item.label))) })] })] })] }), document.body);
}

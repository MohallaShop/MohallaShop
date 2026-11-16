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
    return createPortal(_jsxs("div", { className: "voicesearchmodal__overlay-001", children: [_jsx("div", { onClick: onClose, className: "voicesearchmodal__overlay-002 animate-fade-in" }), _jsxs("div", { className: "voicesearchmodal__card-001 animate-slide-up", children: [_jsx("div", { className: "voicesearchmodal__pill-001" }), _jsxs("div", { className: "voicesearchmodal__layout-001", children: [_jsxs("div", { className: "voicesearchmodal__layout-002", children: [_jsx("span", { className: "voicesearchmodal__status-badge-001" }), _jsx("span", { className: "voicesearchmodal__text-001", children: isListening ? "Listening Now" : "Voice Order" })] }), _jsx("button", { type: "button", onClick: onClose, className: "voicesearchmodal__action-button-001", title: "Close", children: "\u2715" })] }), _jsxs("div", { className: "voicesearchmodal__layout-003", children: [_jsxs("div", { className: "voicesearchmodal__layout-004", children: [isListening && (_jsxs(_Fragment, { children: [_jsx("div", { className: "voicesearchmodal__pill-002" }), _jsx("div", { className: "voicesearchmodal__pill-003" })] })), _jsx("button", { type: "button", onClick: isListening ? stopListening : startListening, className: `voicesearchmodal__action-button-002 ${isListening
                                            ? "voicesearchmodal__action-button-003"
                                            : "voicesearchmodal__primary-button-001"}`, title: isListening ? "Listening... Tap to stop" : "Tap to speak", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", className: "voicesearchmodal__icon-001", children: [_jsx("path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" }), _jsx("path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }), _jsx("line", { x1: "12", y1: "19", x2: "12", y2: "22" })] }) })] }), isListening && (_jsxs("div", { className: "voicesearchmodal__layout-005", children: [_jsx("span", { className: "voicesearchmodal__status-badge-002", style: { animationDelay: "0ms" } }), _jsx("span", { className: "voicesearchmodal__status-badge-003", style: { animationDelay: "150ms" } }), _jsx("span", { className: "voicesearchmodal__status-badge-004", style: { animationDelay: "300ms" } }), _jsx("span", { className: "voicesearchmodal__status-badge-005", style: { animationDelay: "75ms" } }), _jsx("span", { className: "voicesearchmodal__status-badge-006", style: { animationDelay: "220ms" } })] })), _jsxs("div", { className: "voicesearchmodal__container-001", children: [transcript ? (_jsxs("div", { className: "voicesearchmodal__container-002 animate-fade-in", children: ["\"", transcript, "\""] })) : (_jsx("h3", { className: "voicesearchmodal__heading-001", children: isListening ? "Sun rahe hain... Boliye" : "Tap to Speak" })), _jsx("p", { className: "voicesearchmodal__copy-001", children: isListening
                                            ? "Boliye jaise: 'Amul Milk', 'Fresh Bread' ya 'Maggi'"
                                            : "Blinkit style voice search se instant order karein" }), errorMsg && (_jsx("p", { className: "voicesearchmodal__copy-002", children: errorMsg }))] })] }), _jsxs("div", { className: "voicesearchmodal__container-003", children: [_jsxs("div", { className: "voicesearchmodal__layout-006", children: [_jsx("span", { children: "Popular Items to Order" }), _jsx("span", { className: "voicesearchmodal__text-002", children: "Tap to search" })] }), _jsx("div", { className: "voicesearchmodal__layout-007", children: VOICE_SUGGESTIONS.map((item) => (_jsxs("button", { type: "button", onClick: () => handleSuggestionClick(item.label), className: "voicesearchmodal__action-button-004", children: [_jsx("span", { children: item.emoji }), _jsx("span", { children: item.label })] }, item.label))) })] })] })] }), document.body);
}

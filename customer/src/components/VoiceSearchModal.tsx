import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

type VoiceSearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onQuerySubmit: (query: string) => void;
};

// Popular neighborhood store voice suggestions (Blinkit / Zepto inspired)
const VOICE_SUGGESTIONS = [
  { label: "Amul Milk 1L", emoji: "🥛" },
  { label: "Fresh Bread 400g", emoji: "🍞" },
  { label: "Aashirvaad Atta 5kg", emoji: "🌾" },
  { label: "Maggi 4-Pack", emoji: "🍜" },
  { label: "Fortune Sunflower Oil", emoji: "🫙" },
  { label: "Dettol Soap 3pk", emoji: "🧼" },
];

export default function VoiceSearchModal({
  isOpen,
  onClose,
  onQuerySubmit,
}: VoiceSearchModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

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

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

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

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const text = event.results[current][0].transcript;
        setTranscript(text);

        if (event.results[current].isFinal) {
          handleFinalSpeech(text);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === "no-speech") {
          setErrorMsg("Didn't hear anything. Please try speaking again or tap a suggestion.");
        } else if (event.error === "not-allowed") {
          setErrorMsg("Microphone access was denied. Please allow microphone permission in browser.");
        } else {
          setErrorMsg("Could not recognize voice. Tap below or try again.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setErrorMsg("Unable to access microphone. Please try again or tap a suggestion.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleFinalSpeech = (spokenText: string) => {
    const cleanText = spokenText.trim();
    if (!cleanText) return;

    // Small delay so user sees what was recognized before routing
    setTimeout(() => {
      onQuerySubmit(cleanText);
      onClose();
    }, 450);
  };

  const handleSuggestionClick = (query: string) => {
    stopListening();
    onQuerySubmit(query);
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="voicesearchmodal__overlay-001">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="voicesearchmodal__overlay-002 animate-fade-in"
      />

      {/* Slide-Up Bottom Sheet Card */}
      <div className="voicesearchmodal__card-001 animate-slide-up">
        {/* Grabber Handle on Mobile */}
        <div className="voicesearchmodal__pill-001" />

        {/* Top Header */}
        <div className="voicesearchmodal__layout-001">
          <div className="voicesearchmodal__layout-002">
            <span className="voicesearchmodal__status-badge-001" />
            <span className="voicesearchmodal__text-001">
              {isListening ? "Listening Now" : "Voice Order"}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="voicesearchmodal__action-button-001"
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* Central Animated Mic Sphere */}
        <div className="voicesearchmodal__layout-003">
          <div className="voicesearchmodal__layout-004">
            {/* Animated Pulsing Sound Rings */}
            {isListening && (
              <>
                <div className="voicesearchmodal__pill-002" />
                <div className="voicesearchmodal__pill-003" />
              </>
            )}

            {/* Glowing Center Microphone Button */}
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`voicesearchmodal__action-button-002 ${
                isListening
                  ? "voicesearchmodal__action-button-003"
                  : "voicesearchmodal__primary-button-001"
              }`}
              title={isListening ? "Listening... Tap to stop" : "Tap to speak"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="voicesearchmodal__icon-001"
              >
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
            </button>
          </div>

          {/* Soundwave Simulation Bars */}
          {isListening && (
            <div className="voicesearchmodal__layout-005">
              <span className="voicesearchmodal__status-badge-002" style={{ animationDelay: "0ms" }} />
              <span className="voicesearchmodal__status-badge-003" style={{ animationDelay: "150ms" }} />
              <span className="voicesearchmodal__status-badge-004" style={{ animationDelay: "300ms" }} />
              <span className="voicesearchmodal__status-badge-005" style={{ animationDelay: "75ms" }} />
              <span className="voicesearchmodal__status-badge-006" style={{ animationDelay: "220ms" }} />
            </div>
          )}

          {/* Real-time Status / Speech Feedback */}
          <div className="voicesearchmodal__container-001">
            {transcript ? (
              <div className="voicesearchmodal__container-002 animate-fade-in">
                "{transcript}"
              </div>
            ) : (
              <h3 className="voicesearchmodal__heading-001">
                {isListening ? "Sun rahe hain... Boliye" : "Tap to Speak"}
              </h3>
            )}

            <p className="voicesearchmodal__copy-001">
              {isListening
                ? "Boliye jaise: 'Amul Milk', 'Fresh Bread' ya 'Maggi'"
                : "Blinkit style voice search se instant order karein"}
            </p>

            {errorMsg && (
              <p className="voicesearchmodal__copy-002">
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        {/* Quick Suggestion Chips (Order in 1-tap) */}
        <div className="voicesearchmodal__container-003">
          <div className="voicesearchmodal__layout-006">
            <span>Popular Items to Order</span>
            <span className="voicesearchmodal__text-002">Tap to search</span>
          </div>

          <div className="voicesearchmodal__layout-007">
            {VOICE_SUGGESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSuggestionClick(item.label)}
                className="voicesearchmodal__action-button-004"
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

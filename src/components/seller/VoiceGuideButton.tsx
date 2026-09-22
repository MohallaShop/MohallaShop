import React, { useState, useEffect } from "react";
import { IconVolume2, IconVolumeX } from "./SellerIcons";

interface VoiceGuideButtonProps {
  text: string;
  stepTitle?: string;
  className?: string;
}

export const VoiceGuideButton: React.FC<VoiceGuideButtonProps> = ({ text, stepTitle, className = "" }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setIsSupported(false);
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hi-IN";
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice =
      voices.find((v) => v.lang === "hi-IN" || v.lang.startsWith("hi")) ||
      voices.find((v) => v.lang === "en-IN") ||
      voices[0];
    if (hindiVoice) utterance.voice = hindiVoice;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={toggleSpeech}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer select-none ${
        isPlaying
          ? "bg-[#5B21F5] border-[#5B21F5] text-white shadow-xs"
          : "bg-white border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
      } ${className}`}
      title={isPlaying ? "Stop Voice Guide" : `Voice Guide: ${stepTitle || "Listen to instructions"}`}
      aria-label={isPlaying ? "Stop Voice Guide" : "Voice Guide"}
    >
      {isPlaying ? (
        <IconVolumeX className="w-3.5 h-3.5 text-white" size={14} />
      ) : (
        <IconVolume2 className="w-3.5 h-3.5 text-[#64748B]" size={14} />
      )}
      <span className="hidden sm:inline font-semibold">
        {isPlaying ? "Stop" : "Voice Guide"}
      </span>
      {isPlaying && (
        <span className="flex items-center gap-0.5 ml-0.5" aria-hidden="true">
          <span className="w-0.5 h-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
          <span className="w-0.5 h-3.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
          <span className="w-0.5 h-2 bg-white rounded-full animate-bounce" />
        </span>
      )}
    </button>
  );
};

export default VoiceGuideButton;

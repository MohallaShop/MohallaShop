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
      className={`seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-2-5 seller-spacing-py-1-5 seller-sm-spacing-px-3 seller-sm-spacing-py-1-5 seller-surface-rounded-lg seller-surface-border seller-type-text-xs seller-type-font-medium seller-interaction-transition-colors seller-interaction-cursor-pointer seller-interaction-select-none ${
        isPlaying
          ? "seller-type-bg-5b21f5 seller-color-border-5b21f5 seller-color-text-white seller-surface-shadow-xs"
          : "seller-type-bg-white seller-color-border-e2e8f0 seller-hover-type-bg-f8fafc seller-color-text-475569 seller-hover-color-text-0f172a"
      } ${className}`}
      title={isPlaying ? "Stop Voice Guide" : `Voice Guide: ${stepTitle || "Listen to instructions"}`}
      aria-label={isPlaying ? "Stop Voice Guide" : "Voice Guide"}
    >
      {isPlaying ? (
        <IconVolumeX className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-white" size={14} />
      ) : (
        <IconVolume2 className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-64748b" size={14} />
      )}
      <span className="seller-layout-hidden seller-sm-layout-inline seller-type-font-semibold">
        {isPlaying ? "Stop" : "Voice Guide"}
      </span>
      {isPlaying && (
        <span className="seller-layout-flex seller-layout-items-center seller-spacing-gap-0-5 seller-spacing-ml-0-5" aria-hidden="true">
          <span className="seller-sizing-w-0-5 seller-sizing-h-2-5 seller-type-bg-white seller-surface-rounded-full seller-interaction-animate-bounce seller-utility-animation-delay-0-3s" />
          <span className="seller-sizing-w-0-5 seller-sizing-h-3-5 seller-type-bg-white seller-surface-rounded-full seller-interaction-animate-bounce seller-utility-animation-delay-0-15s" />
          <span className="seller-sizing-w-0-5 seller-sizing-h-2 seller-type-bg-white seller-surface-rounded-full seller-interaction-animate-bounce" />
        </span>
      )}
    </button>
  );
};

export default VoiceGuideButton;

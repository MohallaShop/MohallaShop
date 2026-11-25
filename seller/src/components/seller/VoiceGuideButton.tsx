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
      className={`sellervoiceguidebutton__action-button-001 ${
        isPlaying
          ? "sellervoiceguidebutton__action-button-002"
          : "sellervoiceguidebutton__action-button-003"
      } ${className}`}
      title={isPlaying ? "Stop Voice Guide" : `Voice Guide: ${stepTitle || "Listen to instructions"}`}
      aria-label={isPlaying ? "Stop Voice Guide" : "Voice Guide"}
    >
      {isPlaying ? (
        <IconVolumeX className="sellervoiceguidebutton__iconvolumex-001" size={14} />
      ) : (
        <IconVolume2 className="sellervoiceguidebutton__iconvolume2-001" size={14} />
      )}
      <span className="sellervoiceguidebutton__text-001">
        {isPlaying ? "Stop" : "Voice Guide"}
      </span>
      {isPlaying && (
        <span className="sellervoiceguidebutton__text-002" aria-hidden="true">
          <span className="sellervoiceguidebutton__status-badge-001" />
          <span className="sellervoiceguidebutton__status-badge-002" />
          <span className="sellervoiceguidebutton__status-badge-003" />
        </span>
      )}
    </button>
  );
};

export default VoiceGuideButton;

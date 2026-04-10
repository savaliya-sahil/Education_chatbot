import { useState } from "react";

function VoiceButton({ onTranscript }) {
  const [listening, setListening] = useState(false);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) onTranscript(transcript);
    };

    recognition.start();
  };

  return (
    <button
      onClick={startListening}
      className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm transition md:text-base ${
        listening ? "border-neonBlue bg-neonBlue/20" : "border-white/20 bg-white/5 hover:border-neonBlue/60"
      }`}
    >
      🎤 {listening ? "Listening..." : "Voice Input"}
    </button>
  );
}

export default VoiceButton;

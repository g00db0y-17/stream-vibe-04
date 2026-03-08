import { useState, useEffect, useCallback } from "react";
import { Mic, MicOff, Search } from "lucide-react";
import { toast } from "sonner";

interface VoiceControlProps {
  onCommand: (command: string, value?: string) => void;
  enabled: boolean;
}

const VoiceControl = ({ onCommand, enabled }: VoiceControlProps) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error("Voice control is not supported in this browser");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript.toLowerCase().trim();
      setTranscript(text);

      if (result.isFinal) {
        // Parse commands
        if (text.includes("play") && !text.includes("pause")) onCommand("play");
        else if (text.includes("pause") || text.includes("stop")) onCommand("pause");
        else if (text.includes("mute")) onCommand("mute");
        else if (text.includes("unmute")) onCommand("unmute");
        else if (text.includes("fullscreen") || text.includes("full screen")) onCommand("fullscreen");
        else if (text.includes("volume up") || text.includes("louder")) onCommand("volumeUp");
        else if (text.includes("volume down") || text.includes("quieter")) onCommand("volumeDown");
        else if (text.includes("next")) onCommand("next");
        else if (text.includes("forward") || text.includes("skip")) onCommand("forward");
        else if (text.includes("back") || text.includes("rewind")) onCommand("backward");
        else if (text.startsWith("search") || text.startsWith("find")) {
          const query = text.replace(/^(search|find)\s*(for)?\s*/i, "");
          if (query) onCommand("search", query);
        } else {
          // Treat as search
          onCommand("search", text);
        }
        
        setTimeout(() => setTranscript(""), 2000);
      }
    };

    recognition.onerror = () => {
      setListening(false);
      toast.error("Voice recognition error");
    };

    recognition.start();
  }, [onCommand]);

  if (!enabled) return null;

  return (
    <div className="relative">
      <button
        onClick={startListening}
        className={`flex items-center justify-center rounded-full p-2 transition-colors ${
          listening ? "bg-destructive/20 text-destructive animate-pulse" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        }`}
        title="Voice Control"
      >
        {listening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </button>
      {transcript && (
        <div className="absolute top-full right-0 mt-2 z-50 rounded-lg border border-border bg-card px-3 py-2 shadow-lg whitespace-nowrap">
          <p className="text-xs text-muted-foreground">🎤 {transcript}</p>
        </div>
      )}
    </div>
  );
};

export default VoiceControl;
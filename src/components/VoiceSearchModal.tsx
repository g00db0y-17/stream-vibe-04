import { useState, useRef, useCallback } from "react";
import { Mic, MicOff, Search, Loader2, X, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface VoiceSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const VoiceSearchModal = ({ open, onClose }: VoiceSearchModalProps) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef<any>(null);
  const navigate = useNavigate();

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice search is not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        finalTranscript += event.results[i][0].transcript;
      }
      setTranscript(finalTranscript);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
      toast.error("Could not understand. Try again.");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const handleSearch = (query: string) => {
    if (!query.trim()) return;
    onClose();
    navigate(`/?search=${encodeURIComponent(query.trim())}`);
  };

  const getSuggestions = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from("videos")
        .select("title")
        .ilike("title", `%${transcript.trim().split(" ")[0]}%`)
        .limit(5);
      setSuggestions((data || []).map((v: any) => v.title));
    } catch {
      setSuggestions([]);
    }
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> AI Voice Search
          </h2>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Mic button */}
        <div className="flex flex-col items-center py-6">
          <button
            onClick={listening ? stopListening : startListening}
            className={`flex h-20 w-20 items-center justify-center rounded-full transition-all ${
              listening
                ? "bg-destructive text-destructive-foreground animate-pulse shadow-lg shadow-destructive/30"
                : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            }`}
          >
            {listening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </button>
          <p className="mt-3 text-sm text-muted-foreground">
            {listening ? "Listening... Speak now" : "Tap to start voice search"}
          </p>
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="mt-2 rounded-xl border border-border bg-secondary/50 p-4">
            <p className="text-sm text-muted-foreground mb-1">You said:</p>
            <p className="text-foreground font-medium">{transcript}</p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => handleSearch(transcript)}
                className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <Search className="h-3.5 w-3.5" /> Search
              </button>
              <button
                onClick={getSuggestions}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Suggestions
              </button>
              <button
                onClick={() => { setTranscript(""); setSuggestions([]); }}
                className="rounded-full bg-secondary px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground px-1">Suggestions:</p>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSearch(s)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors text-left"
              >
                <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{s}</span>
              </button>
            ))}
          </div>
        )}

        {/* Quick commands */}
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Voice Commands:</p>
          <div className="flex flex-wrap gap-2">
            {["Search [topic]", "Play", "Pause", "Next video", "Volume up", "Volume down"].map((cmd) => (
              <span key={cmd} className="rounded-full bg-secondary px-3 py-1 text-[10px] font-medium text-muted-foreground">
                "{cmd}"
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceSearchModal;

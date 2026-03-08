import { useState } from "react";
import { Languages, Volume2, Loader2 } from "lucide-react";

interface LanguageDubbingProps {
  enabled: boolean;
  onLanguageChange?: (lang: string) => void;
}

const LANGUAGES = [
  { code: "original", label: "Original", flag: "🎬" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "bn", label: "বাংলা", flag: "🇧🇩" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "ko", label: "한국어", flag: "🇰🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
];

const LanguageDubbing = ({ enabled, onLanguageChange }: LanguageDubbingProps) => {
  const [showPanel, setShowPanel] = useState(false);
  const [selected, setSelected] = useState("original");
  const [loading, setLoading] = useState(false);

  if (!enabled) return null;

  const handleSelect = async (code: string) => {
    setLoading(true);
    setSelected(code);
    // Simulate AI dubbing processing
    await new Promise(r => setTimeout(r, 1000));
    onLanguageChange?.(code);
    setLoading(false);
    setShowPanel(false);
  };

  const current = LANGUAGES.find(l => l.code === selected);

  return (
    <div className="relative">
      <button onClick={() => setShowPanel(!showPanel)} className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
        <span>{current?.flag} {current?.label || "Language"}</span>
      </button>

      {showPanel && (
        <div className="absolute bottom-full mb-2 right-0 w-56 max-h-64 overflow-y-auto rounded-xl border border-border bg-card p-2 shadow-xl z-50">
          <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">Audio Language</p>
          {LANGUAGES.map(lang => (
            <button key={lang.code} onClick={() => handleSelect(lang.code)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${selected === lang.code ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-secondary"}`}>
              <span>{lang.flag}</span>
              <span className="text-xs">{lang.label}</span>
              {selected === lang.code && <Volume2 className="h-3 w-3 ml-auto text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageDubbing;

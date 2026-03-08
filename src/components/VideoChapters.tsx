import { useState, useEffect } from "react";
import { BookOpen, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Chapter {
  id: string;
  title: string;
  timestamp_seconds: number;
  is_ai_generated: boolean;
}

interface VideoChaptersProps {
  videoId: string;
  duration: number;
  onSeek: (seconds: number) => void;
  currentTime: number;
  enabled: boolean;
}

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

const VideoChapters = ({ videoId, duration, onSeek, currentTime, enabled }: VideoChaptersProps) => {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    if (!enabled || !videoId) return;
    setLoading(true);
    supabase.from("video_chapters").select("*").eq("video_id", videoId).order("timestamp_seconds", { ascending: true })
      .then(({ data }) => { setChapters((data as Chapter[]) || []); setLoading(false); });
  }, [videoId, enabled]);

  const generateChapters = async () => {
    if (!duration || duration < 60) { toast.error("Video too short for chapters"); return; }
    setGenerating(true);
    // Generate evenly-spaced chapters based on duration
    const count = Math.min(Math.floor(duration / 120) + 1, 10);
    const interval = duration / count;
    const generated: Omit<Chapter, "id">[] = [];
    const labels = ["Introduction", "Overview", "Main Content", "Key Points", "Deep Dive", "Analysis", "Examples", "Discussion", "Summary", "Conclusion"];
    for (let i = 0; i < count; i++) {
      generated.push({
        title: labels[i] || `Part ${i + 1}`,
        timestamp_seconds: Math.floor(i * interval),
        is_ai_generated: true,
      });
    }
    // Save to DB
    for (const ch of generated) {
      await supabase.from("video_chapters").insert({ video_id: videoId, ...ch });
    }
    const { data } = await supabase.from("video_chapters").select("*").eq("video_id", videoId).order("timestamp_seconds", { ascending: true });
    setChapters((data as Chapter[]) || []);
    setGenerating(false);
    toast.success(`${count} chapters generated!`);
  };

  if (!enabled) return null;

  const activeChapter = [...chapters].reverse().find(c => currentTime >= c.timestamp_seconds);

  return (
    <div className="relative">
      <button onClick={() => setShowPanel(!showPanel)} className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
        <BookOpen className="h-3.5 w-3.5" />
        {activeChapter ? activeChapter.title : "Chapters"}
      </button>

      {showPanel && (
        <div className="absolute bottom-full mb-2 left-0 w-72 max-h-64 overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-xl z-50">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-foreground">Chapters</h4>
            {chapters.length === 0 && (
              <button onClick={generateChapters} disabled={generating} className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/20 disabled:opacity-50">
                {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                {generating ? "Generating..." : "AI Generate"}
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>
          ) : chapters.length === 0 ? (
            <p className="text-xs text-muted-foreground py-2">No chapters yet. Click AI Generate to create them.</p>
          ) : (
            <div className="space-y-1">
              {chapters.map(ch => (
                <button key={ch.id} onClick={() => { onSeek(ch.timestamp_seconds); setShowPanel(false); }}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${activeChapter?.id === ch.id ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"}`}>
                  <span className="text-xs font-mono text-muted-foreground shrink-0">{formatTime(ch.timestamp_seconds)}</span>
                  <span className="text-xs font-medium truncate">{ch.title}</span>
                  {ch.is_ai_generated && <Sparkles className="h-3 w-3 text-primary/50 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoChapters;

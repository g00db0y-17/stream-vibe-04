import { useState, useEffect } from "react";
import { MessageSquare, Clock, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface TimelineComment {
  id: string;
  text: string;
  timestamp_seconds: number;
  user_id: string;
  created_at: string;
  display_name?: string;
}

interface TimelineCommentsProps {
  videoId: string;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const TimelineComments = ({ videoId, currentTime, duration, onSeek }: TimelineCommentsProps) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<TimelineComment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("video_comments")
        .select("*")
        .eq("video_id", videoId)
        .order("created_at", { ascending: true });

      // Parse timestamp from comment text like "[2:30] comment text"
      const parsed = (data || []).map((c: any) => {
        const match = c.text.match(/^\[(\d+):(\d+)\]\s*(.*)/);
        if (match) {
          return {
            ...c,
            timestamp_seconds: parseInt(match[1]) * 60 + parseInt(match[2]),
            text: match[3],
          };
        }
        return { ...c, timestamp_seconds: -1 };
      }).filter((c: any) => c.timestamp_seconds >= 0);

      setComments(parsed);
      setLoading(false);
    };
    fetch();
  }, [videoId]);

  const handlePost = async () => {
    if (!user) { toast.error("Login required"); return; }
    if (!text.trim()) return;

    setPosting(true);
    const timeStr = formatTime(currentTime);
    const fullText = `[${timeStr}] ${text.trim()}`;

    const { data, error } = await supabase.from("video_comments").insert({
      video_id: videoId,
      user_id: user.id,
      text: fullText,
    }).select().single();

    if (error) {
      toast.error("Failed to post");
    } else {
      setComments((prev) => [
        ...prev,
        { ...data, timestamp_seconds: currentTime, text: text.trim() },
      ]);
      setText("");
      toast.success("Timeline comment posted!");
    }
    setPosting(false);
  };

  // Markers for the timeline bar
  const markers = comments.filter((c) => c.timestamp_seconds >= 0 && duration > 0);

  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
        <MessageSquare className="h-4 w-4 text-primary" />
        Timeline Comments ({comments.length})
      </h3>

      {/* Timeline bar with markers */}
      {duration > 0 && markers.length > 0 && (
        <div className="mt-2 relative h-3 rounded-full bg-secondary">
          {markers.map((c) => (
            <button
              key={c.id}
              onClick={() => onSeek(c.timestamp_seconds)}
              className="absolute top-0 h-3 w-1.5 rounded-full bg-primary hover:bg-primary/80 transition-colors"
              style={{ left: `${(c.timestamp_seconds / duration) * 100}%` }}
              title={`${formatTime(c.timestamp_seconds)}: ${c.text}`}
            />
          ))}
        </div>
      )}

      {/* Post form */}
      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-mono font-medium text-primary">
          <Clock className="inline h-3 w-3 mr-0.5" />
          {formatTime(currentTime)}
        </span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handlePost()}
          placeholder="Add comment at this timestamp..."
          className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          onClick={handlePost}
          disabled={posting || !text.trim()}
          className="rounded-full bg-primary p-2 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>

      {/* Comment list */}
      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
        </div>
      ) : comments.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground text-center py-4">
          No timeline comments yet. Be the first to comment at a specific moment!
        </p>
      ) : (
        <div className="mt-3 max-h-60 overflow-y-auto space-y-2">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-lg p-2 hover:bg-secondary/50 transition-colors">
              <button
                onClick={() => onSeek(c.timestamp_seconds)}
                className="shrink-0 rounded bg-primary/15 px-1.5 py-0.5 text-xs font-mono font-medium text-primary hover:bg-primary/25 transition-colors"
              >
                {formatTime(c.timestamp_seconds)}
              </button>
              <p className="text-sm text-foreground flex-1">{c.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimelineComments;

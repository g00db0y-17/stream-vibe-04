import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface VideoReactionsProps {
  videoId: string;
}

const EMOJIS = [
  { key: "love", emoji: "❤️" },
  { key: "fire", emoji: "🔥" },
  { key: "laugh", emoji: "😂" },
  { key: "wow", emoji: "😮" },
  { key: "sad", emoji: "😢" },
  { key: "clap", emoji: "👏" },
];

interface FloatingEmoji {
  id: number;
  emoji: string;
  x: number;
}

const VideoReactions = ({ videoId }: VideoReactionsProps) => {
  const { user } = useAuth();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const fetchCounts = async () => {
      const { data } = await supabase
        .from("video_reactions")
        .select("reaction")
        .eq("video_id", videoId);
      const c: Record<string, number> = {};
      (data || []).forEach((r: any) => {
        c[r.reaction] = (c[r.reaction] || 0) + 1;
      });
      setCounts(c);
    };
    fetchCounts();
  }, [videoId]);

  const handleReact = async (emojiKey: string, emoji: string) => {
    // Show floating animation
    const id = nextId.current++;
    const x = Math.random() * 80 + 10;
    setFloatingEmojis((prev) => [...prev, { id, emoji, x }]);
    setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
    }, 2000);

    setCounts((prev) => ({ ...prev, [emojiKey]: (prev[emojiKey] || 0) + 1 }));

    if (user) {
      await supabase.from("video_reactions").insert({
        video_id: videoId,
        user_id: user.id,
        reaction: emojiKey,
      });
    }
  };

  return (
    <div className="relative">
      {/* Floating emojis */}
      <div className="pointer-events-none absolute -top-32 left-0 right-0 h-32 overflow-hidden">
        {floatingEmojis.map((fe) => (
          <span
            key={fe.id}
            className="absolute animate-bounce text-2xl"
            style={{
              left: `${fe.x}%`,
              animation: "floatUp 2s ease-out forwards",
            }}
          >
            {fe.emoji}
          </span>
        ))}
      </div>

      {/* Reaction bar */}
      <div className="flex items-center gap-1 flex-wrap">
        {EMOJIS.map((e) => (
          <button
            key={e.key}
            onClick={() => handleReact(e.key, e.emoji)}
            className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary/30 hover:bg-primary/5 transition-all active:scale-90"
          >
            <span>{e.emoji}</span>
            {(counts[e.key] || 0) > 0 && (
              <span className="text-xs font-medium text-muted-foreground">
                {counts[e.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-120px) scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default VideoReactions;

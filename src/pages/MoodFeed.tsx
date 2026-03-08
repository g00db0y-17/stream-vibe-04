import { useState, useEffect } from "react";
import { Brain, Smile, BookOpen, Zap, Gamepad2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";

const MOODS = [
  { key: "relax", label: "Relax", emoji: "😌", icon: Smile, color: "bg-sky-500/15 text-sky-600 border-sky-500/30" },
  { key: "learn", label: "Learn", emoji: "📚", icon: BookOpen, color: "bg-amber-500/15 text-amber-600 border-amber-500/30" },
  { key: "motivation", label: "Motivation", emoji: "🔥", icon: Zap, color: "bg-rose-500/15 text-rose-600 border-rose-500/30" },
  { key: "entertainment", label: "Entertainment", emoji: "🎮", icon: Gamepad2, color: "bg-violet-500/15 text-violet-600 border-violet-500/30" },
];

const MOOD_CATEGORIES: Record<string, string[]> = {
  relax: ["Music", "Nature", "ASMR", "Ambient", "Uncategorized"],
  learn: ["Education", "Science", "Technology", "Tutorial", "How-to"],
  motivation: ["Fitness", "Business", "Self-improvement", "Sports"],
  entertainment: ["Gaming", "Comedy", "Entertainment", "Vlogs", "Uncategorized"],
};

const formatTimeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)} months ago`;
};

const MoodFeed = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedMood) return;
    const fetchVideos = async () => {
      setLoading(true);
      const categories = MOOD_CATEGORIES[selectedMood] || [];
      const { data } = await supabase
        .from("videos")
        .select("*")
        .in("category", categories)
        .eq("status", "published")
        .order("views", { ascending: false })
        .limit(20);
      
      let results = data || [];
      if (results.length < 4) {
        const { data: fallback } = await supabase
          .from("videos")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(20);
        results = fallback || [];
      }

      // Fetch profiles
      const userIds = [...new Set(results.map((v: any) => v.user_id))];
      if (userIds.length) {
        const { data: profs } = await supabase.from("profiles").select("*").in("user_id", userIds);
        const map: Record<string, any> = {};
        (profs || []).forEach((p: any) => (map[p.user_id] = p));
        setProfiles(map);
      }

      setVideos(results);
      setLoading(false);
    };
    fetchVideos();
  }, [selectedMood]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <Brain className="h-7 w-7 text-primary" /> Mood-Based Feed
            </h1>
            <p className="text-sm text-muted-foreground">
              Select your mood and get personalized video recommendations
            </p>
          </div>
        </div>

        {/* Mood selection */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {MOODS.map((mood) => (
            <button
              key={mood.key}
              onClick={() => setSelectedMood(mood.key)}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-6 transition-all hover:scale-[1.02] ${
                selectedMood === mood.key
                  ? mood.color + " shadow-lg"
                  : "border-border bg-card hover:border-primary/30"
              }`}
            >
              <span className="text-4xl">{mood.emoji}</span>
              <span className="text-sm font-bold">{mood.label}</span>
            </button>
          ))}
        </div>

        {/* Results */}
        {selectedMood && (
          <div className="mt-8">
            <h2 className="text-lg font-bold text-foreground mb-4">
              {MOODS.find((m) => m.key === selectedMood)?.emoji}{" "}
              Videos for "{MOODS.find((m) => m.key === selectedMood)?.label}" mood
            </h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : videos.length === 0 ? (
              <p className="text-center py-12 text-muted-foreground">
                No videos found for this mood yet. Try another mood!
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {videos.map((video, idx) => (
                  <VideoCard
                    key={video.id}
                    video={{
                      id: video.id,
                      title: video.title,
                      thumbnail: video.thumbnail_url || "/placeholder.svg",
                      channel: profiles[video.user_id]?.display_name || "Unknown",
                      channelAvatar: profiles[video.user_id]?.avatar_url || "/placeholder.svg",
                      views: `${video.views} views`,
                      uploadedAt: formatTimeAgo(video.created_at),
                      duration: video.duration || "0:00",
                      videoUrl: video.video_url,
                      category: video.category,
                      description: video.description || "",
                      likes: video.likes,
                    }}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {!selectedMood && (
          <div className="mt-12 text-center">
            <Brain className="mx-auto h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-muted-foreground">
              Pick a mood above to discover personalized video recommendations
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MoodFeed;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Trash2 } from "lucide-react";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Video } from "@/data/mockVideos";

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

const WatchLater = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState<(Video & { watchLaterId: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    const fetch = async () => {
      const { data: wl } = await supabase
        .from("watch_later")
        .select("id, video_id, videos(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (wl && wl.length > 0) {
        const userIds = [...new Set(wl.map((w: any) => w.videos?.user_id).filter(Boolean))];
        const { data: profiles } = userIds.length > 0
          ? await supabase.from("profiles").select("*").in("user_id", userIds)
          : { data: [] };
        const pMap = Object.fromEntries((profiles || []).map((p) => [p.user_id, p]));

        setVideos(wl.filter((w: any) => w.videos).map((w: any) => {
          const v = w.videos;
          const p = pMap[v.user_id];
          return {
            watchLaterId: w.id,
            id: v.id,
            title: v.title,
            thumbnail: v.thumbnail_url || "/placeholder.svg",
            duration: v.duration || "0:00",
            views: `${v.views} views`,
            uploadedAt: formatTimeAgo(v.created_at),
            channel: p?.display_name || "Unknown",
            channelAvatar: p?.avatar_url || "/placeholder.svg",
            likes: v.likes,
            description: v.description || "",
            category: v.category || "Uncategorized",
            videoUrl: v.video_url,
          };
        }));
      }
      setLoading(false);
    };
    fetch();
  }, [user, navigate]);

  const removeFromWatchLater = async (watchLaterId: string) => {
    await supabase.from("watch_later").delete().eq("id", watchLaterId);
    setVideos((prev) => prev.filter((v) => v.watchLaterId !== watchLaterId));
    toast.success("Removed from Watch Later");
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 md:px-6">
        <div className="flex items-center gap-3 mb-6">
          <Clock className="h-6 w-6 text-primary" />
          <h1 className="font-heading text-2xl font-bold text-foreground">Watch Later</h1>
          <span className="rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">{videos.length} videos</span>
        </div>

        {videos.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video, i) => (
              <div key={video.id} className="group relative">
                <VideoCard video={video} index={i} />
                <button
                  onClick={(e) => { e.preventDefault(); removeFromWatchLater(video.watchLaterId); }}
                  className="absolute top-2 right-2 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-background transition-all backdrop-blur-sm"
                  title="Remove from Watch Later"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <Clock className="h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium text-muted-foreground">No videos saved</p>
            <p className="mt-1 text-sm text-muted-foreground">Save videos to watch later</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WatchLater;

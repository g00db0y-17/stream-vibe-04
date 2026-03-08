import { useState, useEffect } from "react";
import { Eye, ThumbsUp, Users, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const StudioAnalytics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ views: 0, likes: 0, subscribers: 0, videos: 0 });
  const [topVideos, setTopVideos] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [videosRes, subRes] = await Promise.all([
        supabase.from("videos").select("*").eq("user_id", user.id).order("views", { ascending: false }),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
      ]);
      const videos = videosRes.data || [];
      setTopVideos(videos.slice(0, 10));
      setStats({
        views: videos.reduce((a: number, v: any) => a + (v.views || 0), 0),
        likes: videos.reduce((a: number, v: any) => a + (v.likes || 0), 0),
        subscribers: subRes.data || 0,
        videos: videos.length,
      });
    };
    fetch();
  }, [user]);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Channel Analytics</h1>
      <p className="mt-1 text-sm text-muted-foreground">Last 28 days summary</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Views", value: stats.views, icon: Eye },
          { label: "Likes", value: stats.likes, icon: ThumbsUp },
          { label: "Subscribers", value: stats.subscribers, icon: Users },
          { label: "Videos", value: stats.videos, icon: TrendingUp },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">{s.value.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>

      {/* Top content */}
      <div className="mt-8">
        <h2 className="font-heading text-lg font-bold text-foreground">Top Content</h2>
        <p className="text-sm text-muted-foreground">Sorted by views</p>

        {topVideos.length > 0 ? (
          <div className="mt-4 space-y-2">
            {topVideos.map((v, i) => (
              <div key={v.id} className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
                <span className="w-6 text-center text-sm font-bold text-muted-foreground">{i + 1}</span>
                <div className="h-12 w-20 shrink-0 overflow-hidden rounded bg-secondary">
                  {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{v.title}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{v.views.toLocaleString()} views</span>
                  <span>{v.likes.toLocaleString()} likes</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-center text-muted-foreground">No data yet</p>
        )}
      </div>
    </div>
  );
};

export default StudioAnalytics;

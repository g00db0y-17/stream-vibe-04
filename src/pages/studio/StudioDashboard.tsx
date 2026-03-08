import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Upload, Eye, ThumbsUp, Users } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const StudioDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ videos: 0, views: 0, likes: 0, subscribers: 0 });
  const [recentVideos, setRecentVideos] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [videosRes, subRes] = await Promise.all([
        supabase.from("videos").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
      ]);
      const videos = videosRes.data || [];
      setRecentVideos(videos.slice(0, 5));
      setStats({
        videos: videos.length,
        views: videos.reduce((a: number, v: any) => a + (v.views || 0), 0),
        likes: videos.reduce((a: number, v: any) => a + (v.likes || 0), 0),
        subscribers: subRes.data || 0,
      });
    };
    fetch();
  }, [user]);

  const statCards = [
    { label: "Subscribers", value: stats.subscribers, icon: Users, color: "text-primary" },
    { label: "Total Views", value: stats.views, icon: Eye, color: "text-blue-400" },
    { label: "Total Likes", value: stats.likes, icon: ThumbsUp, color: "text-green-400" },
    { label: "Videos", value: stats.videos, icon: Upload, color: "text-yellow-400" },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Channel Dashboard</h1>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">{s.value.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent videos */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-foreground">Recent Videos</h2>
          <Link to="/studio/content" className="text-sm text-primary hover:underline">View all</Link>
        </div>

        {recentVideos.length > 0 ? (
          <div className="mt-4 space-y-3">
            {recentVideos.map((v) => (
              <div key={v.id} className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  {v.thumbnail_url && <img src={v.thumbnail_url} alt={v.title} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{v.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {v.views} views · {v.likes} likes · {new Date(v.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  v.status === "published" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"
                }`}>
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center py-12">
            <Upload className="h-12 w-12 text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">No videos yet</p>
            <Link to="/upload" className="mt-3 rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground">
              Upload your first video
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudioDashboard;

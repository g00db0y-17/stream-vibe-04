import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Upload, Eye, ThumbsUp, Users, PartyPopper, BadgeCheck, DollarSign, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const StudioDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ videos: 0, views: 0, likes: 0, subscribers: 0 });
  const [recentVideos, setRecentVideos] = useState<any[]>([]);
  const [isVerified, setIsVerified] = useState(false);
  const [isMonetized, setIsMonetized] = useState(false);
  const [dismissedMilestones, setDismissedMilestones] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const [videosRes, subRes, profileRes, monetizationRes] = await Promise.all([
        supabase.from("videos").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
        supabase.from("profiles").select("is_verified").eq("user_id", user.id).single(),
        supabase.from("monetization").select("is_monetized, application_status").eq("user_id", user.id).maybeSingle(),
      ]);
      const videos = videosRes.data || [];
      setRecentVideos(videos.slice(0, 5));
      setStats({
        videos: videos.length,
        views: videos.reduce((a: number, v: any) => a + (v.views || 0), 0),
        likes: videos.reduce((a: number, v: any) => a + (v.likes || 0), 0),
        subscribers: subRes.data || 0,
      });
      if (profileRes.data) setIsVerified(profileRes.data.is_verified);
      if (monetizationRes.data) setIsMonetized(monetizationRes.data.is_monetized || monetizationRes.data.application_status !== "none");
    };
    fetchData();

    // Load dismissed milestones from localStorage
    const dismissed = localStorage.getItem(`milestone_dismissed_${user.id}`);
    if (dismissed) setDismissedMilestones(JSON.parse(dismissed));
  }, [user]);

  const dismissMilestone = (key: string) => {
    if (!user) return;
    const updated = { ...dismissedMilestones, [key]: true };
    setDismissedMilestones(updated);
    localStorage.setItem(`milestone_dismissed_${user.id}`, JSON.stringify(updated));
  };

  const statCards = [
    { label: "Subscribers", value: stats.subscribers, icon: Users, color: "text-primary" },
    { label: "Total Views", value: stats.views, icon: Eye, color: "text-blue-400" },
    { label: "Total Likes", value: stats.likes, icon: ThumbsUp, color: "text-green-400" },
    { label: "Videos", value: stats.videos, icon: Upload, color: "text-yellow-400" },
  ];

  const show1k = stats.subscribers >= 1000 && !dismissedMilestones["milestone_1k"];
  const show10k = stats.subscribers >= 10000 && !dismissedMilestones["milestone_10k"];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Channel Dashboard</h1>

      {/* Milestone Notifications */}
      <AnimatePresence>
        {show10k && (
          <motion.div
            key="10k"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="mt-4 relative overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-r from-primary/15 via-blue-500/10 to-purple-500/15 p-5"
          >
            <button onClick={() => dismissMilestone("milestone_10k")} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/20">
                <PartyPopper className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  🎉 অভিনন্দন! আপনি 10,000 Subscribers পেয়েছেন!
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  আপনি একটি অবিশ্বাস্য মাইলফলক অর্জন করেছেন! আপনি এখন Blue Verification Badge এবং Monetization এর জন্য যোগ্য। আপনার চ্যানেলকে পরবর্তী স্তরে নিয়ে যান!
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!isVerified && (
                    <Link
                      to="/studio/verification"
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-4 py-2 text-sm font-semibold text-blue-400 hover:bg-blue-500/30 transition-colors"
                    >
                      <BadgeCheck className="h-4 w-4" />
                      Apply for Verification
                    </Link>
                  )}
                  {!isMonetized && (
                    <Link
                      to="/studio/monetization"
                      className="inline-flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-2 text-sm font-semibold text-green-400 hover:bg-green-500/30 transition-colors"
                    >
                      <DollarSign className="h-4 w-4" />
                      Apply for Monetization
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {show1k && !show10k && (
          <motion.div
            key="1k"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="mt-4 relative overflow-hidden rounded-xl border border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 via-orange-500/10 to-red-500/10 p-5"
          >
            <button onClick={() => dismissMilestone("milestone_1k")} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-yellow-500/20">
                <Sparkles className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  🎊 অসাধারণ! 1,000 Subscribers মাইলফলক অর্জন!
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  আপনার কঠোর পরিশ্রম ফল দিচ্ছে! 1,000 জন মানুষ আপনার কন্টেন্ট পছন্দ করে। চালিয়ে যান এবং আরও নতুন ও আকর্ষণীয় কন্টেন্ট তৈরি করুন। পরবর্তী লক্ষ্য: 10K! 🚀
                </p>
                <div className="mt-3">
                  <Link
                    to="/upload"
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/30 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    Upload New Content
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
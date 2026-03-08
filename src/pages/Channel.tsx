import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Video, Settings, BadgeCheck, Heart } from "lucide-react";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";
import DonateModal from "@/components/DonateModal";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAdvancedFeatures } from "@/hooks/useAdvancedFeatures";

interface ChannelProfile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  banner_url: string | null;
}

const Channel = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState<ChannelProfile | null>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState<"home" | "videos" | "popular" | "about">("home");
  const [loading, setLoading] = useState(true);
  const [showDonate, setShowDonate] = useState(false);
  const { features } = useAdvancedFeatures();

  const isOwner = user?.id === userId;

  useEffect(() => {
    if (!userId) return;
    const fetchChannel = async () => {
      setLoading(true);
      const [profileRes, videosRes, subCountRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("videos").select("*").eq("user_id", userId).eq("status", "published").order("created_at", { ascending: false }),
        supabase.rpc("get_subscriber_count", { _user_id: userId }),
      ]);

      if (profileRes.data) setProfile(profileRes.data as ChannelProfile);
      if (videosRes.data) setVideos(videosRes.data);
      if (subCountRes.data !== null) setSubscriberCount(subCountRes.data);

      if (user) {
        const { data } = await supabase
          .from("channel_subscriptions")
          .select("id")
          .eq("subscriber_id", user.id)
          .eq("channel_id", userId)
          .maybeSingle();
        setIsSubscribed(!!data);
      }
      setLoading(false);
    };
    fetchChannel();
  }, [userId, user]);

  const handleSubscribe = async () => {
    if (!user || !userId) return;
    if (isSubscribed) {
      await supabase.from("channel_subscriptions").delete().eq("subscriber_id", user.id).eq("channel_id", userId);
      setIsSubscribed(false);
      setSubscriberCount((c) => c - 1);
    } else {
      await supabase.from("channel_subscriptions").insert({ subscriber_id: user.id, channel_id: userId });
      setIsSubscribed(true);
      setSubscriberCount((c) => c + 1);
    }
  };

  const popularVideos = [...videos].sort((a, b) => (b.views || 0) - (a.views || 0));

  const formatVideoForCard = (v: any) => ({
    id: v.id,
    title: v.title,
    thumbnail: v.thumbnail_url || "/placeholder.svg",
    channel: profile?.display_name || "Unknown",
    channelAvatar: profile?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.display_name || "U"}&backgroundColor=e53935&textColor=ffffff`,
    views: `${v.views} views`,
    uploadedAt: new Date(v.created_at).toLocaleDateString(),
    duration: v.duration || "0:00",
    category: v.category,
    videoUrl: v.video_url,
    description: v.description || "",
    likes: v.likes,
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <p className="text-lg text-muted-foreground">Channel not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl">
        {/* Banner */}
        <div className="relative h-32 w-full overflow-hidden bg-gradient-to-r from-primary/30 to-accent/10 sm:h-48 md:h-56">
          {profile.banner_url && (
            <img src={profile.banner_url} alt="Banner" className="h-full w-full object-cover" />
          )}
        </div>

        {/* Channel info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-4 md:px-6"
        >
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-secondary sm:h-28 sm:w-28">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.display_name || ""} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary text-2xl font-bold text-primary-foreground">
                  {(profile.display_name || "U")[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="font-heading text-xl font-bold text-foreground md:text-2xl">
                {profile.display_name || "Unknown Channel"}
                {(profile as any).is_verified && <BadgeCheck className="ml-2 inline h-5 w-5 text-blue-400" />}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                @{(profile.display_name || "user").toLowerCase().replace(/\s+/g, "_")} · {subscriberCount.toLocaleString()} subscribers · {videos.length} videos
              </p>
              {profile.bio && (
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{profile.bio}</p>
              )}
              <div className="mt-3 flex gap-2">
                {isOwner ? (
                  <>
                    <Link
                      to="/studio"
                      className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Settings className="mr-1 inline h-4 w-4" />
                      Customize channel
                    </Link>
                    <Link
                      to="/studio/content"
                      className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      Manage videos
                    </Link>
                  </>
                ) : user ? (
                  <button
                    onClick={handleSubscribe}
                    className={`rounded-full px-6 py-2 text-sm font-semibold transition-colors ${
                      isSubscribed
                        ? "bg-secondary text-foreground hover:bg-muted"
                        : "bg-primary text-primary-foreground hover:opacity-90"
                    }`}
                  >
                    {isSubscribed ? "Subscribed" : "Subscribe"}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                  >
                    Subscribe
                  </Link>
                )}
                {features.creator_crowdfunding && !isOwner && user && (
                  <button onClick={() => setShowDonate(true)} className="rounded-full bg-pink-500/10 px-4 py-2 text-sm font-semibold text-pink-500 hover:bg-pink-500/20 flex items-center gap-1.5">
                    <Heart className="h-4 w-4" /> Support
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-6 border-b border-border">
            {(["home", "videos", "popular", "about"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold capitalize transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-foreground text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="mt-6">
            {/* HOME TAB */}
            {activeTab === "home" && (
              <div>
                {/* Popular Videos Section */}
                {popularVideos.length > 0 && (
                  <div className="mb-8">
                    <h2 className="font-heading text-lg font-bold text-foreground mb-4">🔥 Popular Videos</h2>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                      {popularVideos.slice(0, 3).map((v, i) => (
                        <VideoCard key={v.id} video={formatVideoForCard(v)} index={i} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Videos */}
                {videos.length > 0 && (
                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground mb-4">📺 Recent Uploads</h2>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                      {videos.slice(0, 6).map((v, i) => (
                        <VideoCard key={v.id} video={formatVideoForCard(v)} index={i} />
                      ))}
                    </div>
                  </div>
                )}

                {videos.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Video className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-3 text-muted-foreground">No videos uploaded yet</p>
                  </div>
                )}
              </div>
            )}

            {/* VIDEOS TAB */}
            {activeTab === "videos" && (
              <div>
                {videos.length > 0 ? (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {videos.map((v, i) => (
                      <VideoCard key={v.id} video={formatVideoForCard(v)} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Video className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-3 text-muted-foreground">No videos uploaded yet</p>
                  </div>
                )}
              </div>
            )}

            {/* POPULAR TAB */}
            {activeTab === "popular" && (
              <div>
                {popularVideos.length > 0 ? (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {popularVideos.map((v, i) => (
                      <VideoCard key={v.id} video={formatVideoForCard(v)} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Video className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-3 text-muted-foreground">No popular videos yet</p>
                  </div>
                )}
              </div>
            )}

            {/* ABOUT TAB */}
            {activeTab === "about" && (
              <div className="max-w-2xl space-y-6">
                <div>
                  <h3 className="font-heading text-base font-semibold text-foreground mb-2">Description</h3>
                  <p className="text-sm text-muted-foreground">{profile.bio || "No description provided."}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-secondary p-4">
                    <p className="text-xs text-muted-foreground">Subscribers</p>
                    <p className="font-heading text-xl font-bold text-foreground">{subscriberCount.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-4">
                    <p className="text-xs text-muted-foreground">Total Videos</p>
                    <p className="font-heading text-xl font-bold text-foreground">{videos.length}</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-4">
                    <p className="text-xs text-muted-foreground">Total Views</p>
                    <p className="font-heading text-xl font-bold text-foreground">
                      {videos.reduce((sum, v) => sum + (v.views || 0), 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary p-4">
                    <p className="text-xs text-muted-foreground">Joined</p>
                    <p className="font-heading text-sm font-bold text-foreground">
                      {new Date(profile.user_id ? videos[0]?.created_at || "" : "").toLocaleDateString() || "—"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
      {userId && <DonateModal creatorId={userId} creatorName={profile?.display_name || "Creator"} isOpen={showDonate} onClose={() => setShowDonate(false)} />}
    </Layout>
  );
};

export default Channel;

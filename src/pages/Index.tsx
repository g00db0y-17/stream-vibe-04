import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Flame } from "lucide-react";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";
import CategoryPills from "@/components/CategoryPills";
import { categories, type Video } from "@/data/mockVideos";
import { supabase } from "@/integrations/supabase/client";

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

const mapVideo = (v: any, profileMap: Record<string, any>): Video => {
  const p = profileMap[v.user_id];
  return {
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
    isVerified: p?.is_verified || false,
  };
};

const Index = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryParam = searchParams.get("category") || "All";
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [dbVideos, setDbVideos] = useState<Video[]>([]);
  const [trendingVideos, setTrendingVideos] = useState<Video[]>([]);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    const fetchVideos = async () => {
      const [allRes, trendingRes] = await Promise.all([
        supabase.from("videos").select("*").eq("status", "published").order("created_at", { ascending: false }),
        supabase.from("videos").select("*").eq("status", "published").order("views", { ascending: false }).limit(8),
      ]);

      const allData = allRes.data || [];
      const trendData = trendingRes.data || [];
      const userIds = [...new Set([...allData, ...trendData].map((v) => v.user_id))];
      const { data: profiles } = userIds.length > 0
        ? await supabase.from("profiles").select("*").in("user_id", userIds)
        : { data: [] };
      const profileMap = Object.fromEntries((profiles || []).map((p) => [p.user_id, p]));

      setDbVideos(allData.map((v) => mapVideo(v, profileMap)));
      setTrendingVideos(trendData.map((v) => mapVideo(v, profileMap)));
    };
    fetchVideos();
  }, []);

  const filteredVideos = useMemo(() => {
    let videos = dbVideos;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      videos = videos.filter(
        (v) => v.title.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)
      );
    }
    if (selectedCategory !== "All") {
      videos = videos.filter((v) => v.category === selectedCategory);
    }
    return videos;
  }, [searchQuery, selectedCategory, dbVideos]);

  const showTrending = !searchQuery && selectedCategory === "All" && trendingVideos.length > 0;

  return (
    <Layout>
      <div className="px-4 py-4 md:px-6">
        <div className="mb-6">
          <CategoryPills categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
        </div>

        {searchQuery && (
          <p className="mb-4 text-sm text-muted-foreground">
            Search results for "<span className="text-foreground">{searchQuery}</span>"
          </p>
        )}

        {/* Trending Section */}
        {showTrending && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-bold text-foreground">Trending Now</h2>
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {trendingVideos.slice(0, 4).map((video, i) => (
                <VideoCard key={video.id} video={video} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* All Videos */}
        {showTrending && (
          <h2 className="font-heading text-lg font-bold text-foreground mb-4">Latest Videos</h2>
        )}

        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVideos.map((video, i) => (
              <VideoCard key={video.id} video={video} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg font-medium text-muted-foreground">No videos found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or category</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Index;

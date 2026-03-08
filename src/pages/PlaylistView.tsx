import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ListVideo, ArrowLeft, Trash2, Globe, Lock } from "lucide-react";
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

const PlaylistView = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [playlist, setPlaylist] = useState<any>(null);
  const [videos, setVideos] = useState<(Video & { pvId: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      const { data: pl } = await supabase.from("playlists").select("*").eq("id", id).maybeSingle();
      if (!pl) { setLoading(false); return; }
      setPlaylist(pl);
      setIsOwner(user?.id === pl.user_id);

      const { data: pvs } = await supabase
        .from("playlist_videos")
        .select("id, video_id, position, videos(*)")
        .eq("playlist_id", id)
        .order("position", { ascending: true });

      if (pvs && pvs.length > 0) {
        const userIds = [...new Set(pvs.map((pv: any) => pv.videos?.user_id).filter(Boolean))];
        const { data: profiles } = userIds.length > 0
          ? await supabase.from("profiles").select("*").in("user_id", userIds)
          : { data: [] };
        const pMap = Object.fromEntries((profiles || []).map((p) => [p.user_id, p]));

        setVideos(pvs.filter((pv: any) => pv.videos).map((pv: any) => {
          const v = pv.videos;
          const p = pMap[v.user_id];
          return {
            pvId: pv.id,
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
  }, [id, user]);

  const removeVideo = async (pvId: string) => {
    await supabase.from("playlist_videos").delete().eq("id", pvId);
    setVideos((prev) => prev.filter((v) => v.pvId !== pvId));
    toast.success("Video removed from playlist");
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

  if (!playlist) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <p className="text-lg text-muted-foreground">Playlist not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 md:px-6">
        <Link to="/playlists" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Playlists
        </Link>

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <ListVideo className="h-6 w-6 text-primary" />
            <h1 className="font-heading text-2xl font-bold text-foreground">{playlist.title}</h1>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {playlist.is_public ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              {playlist.is_public ? "Public" : "Private"}
            </div>
          </div>
          {playlist.description && (
            <p className="mt-2 text-sm text-muted-foreground">{playlist.description}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">{videos.length} videos</p>
        </div>

        {videos.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video, i) => (
              <div key={video.id} className="group relative">
                <VideoCard video={video} index={i} />
                {isOwner && (
                  <button
                    onClick={(e) => { e.preventDefault(); removeVideo(video.pvId); }}
                    className="absolute top-2 right-2 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-background transition-all backdrop-blur-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <ListVideo className="h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium text-muted-foreground">No videos in this playlist</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PlaylistView;

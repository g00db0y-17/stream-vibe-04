import { useState, useEffect } from "react";
import { X, Plus, ListVideo, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Props {
  videoId: string;
  open: boolean;
  onClose: () => void;
}

const AddToPlaylistModal = ({ videoId, open, onClose }: Props) => {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<{ id: string; title: string; hasVideo: boolean }[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("playlists")
        .select("id, title, playlist_videos(video_id)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setPlaylists(data.map((p: any) => ({
          id: p.id,
          title: p.title,
          hasVideo: (p.playlist_videos || []).some((pv: any) => pv.video_id === videoId),
        })));
      }
    };
    fetch();
  }, [open, user, videoId]);

  const toggleVideo = async (playlistId: string, hasVideo: boolean) => {
    if (hasVideo) {
      await supabase.from("playlist_videos").delete().eq("playlist_id", playlistId).eq("video_id", videoId);
      toast.success("Removed from playlist");
    } else {
      const { data: maxPos } = await supabase
        .from("playlist_videos")
        .select("position")
        .eq("playlist_id", playlistId)
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle();
      await supabase.from("playlist_videos").insert({
        playlist_id: playlistId,
        video_id: videoId,
        position: (maxPos?.position || 0) + 1,
      });
      toast.success("Added to playlist");
    }
    setPlaylists((prev) =>
      prev.map((p) => p.id === playlistId ? { ...p, hasVideo: !hasVideo } : p)
    );
  };

  const createAndAdd = async () => {
    if (!newTitle.trim() || !user) return;
    const { data, error } = await supabase
      .from("playlists")
      .insert({ user_id: user.id, title: newTitle.trim(), is_public: true })
      .select("id")
      .single();
    if (error || !data) { toast.error("Failed"); return; }
    await supabase.from("playlist_videos").insert({
      playlist_id: data.id, video_id: videoId, position: 0,
    });
    toast.success("Created & added!");
    setNewTitle(""); setShowNew(false);
    setPlaylists((prev) => [{ id: data.id, title: newTitle.trim(), hasVideo: true }, ...prev]);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl border border-border bg-card p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-foreground">Save to Playlist</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>

        <div className="max-h-60 overflow-y-auto space-y-1">
          {playlists.map((p) => (
            <button
              key={p.id}
              onClick={() => toggleVideo(p.id, p.hasVideo)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
            >
              <div className={`flex h-5 w-5 items-center justify-center rounded border ${p.hasVideo ? "bg-primary border-primary" : "border-border"}`}>
                {p.hasVideo && <Check className="h-3 w-3 text-primary-foreground" />}
              </div>
              <ListVideo className="h-4 w-4 text-muted-foreground" />
              <span className="truncate">{p.title}</span>
            </button>
          ))}
          {playlists.length === 0 && !showNew && (
            <p className="text-sm text-muted-foreground text-center py-4">No playlists yet</p>
          )}
        </div>

        {showNew ? (
          <div className="mt-3 flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Playlist name..."
              className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              autoFocus
              maxLength={100}
            />
            <button onClick={createAndAdd} disabled={!newTitle.trim()} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">Create</button>
          </div>
        ) : (
          <button
            onClick={() => setShowNew(true)}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-primary hover:bg-secondary transition-colors"
          >
            <Plus className="h-4 w-4" /> Create new playlist
          </button>
        )}
      </div>
    </div>
  );
};

export default AddToPlaylistModal;

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ListVideo, Plus, Trash2, Edit, Globe, Lock } from "lucide-react";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Playlist {
  id: string;
  title: string;
  description: string;
  is_public: boolean;
  created_at: string;
  video_count: number;
  first_thumbnail?: string;
}

const Playlists = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPublic, setNewPublic] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchPlaylists();
  }, [user, navigate]);

  const fetchPlaylists = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("playlists")
      .select("*, playlist_videos(video_id, videos(thumbnail_url))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setPlaylists(data.map((p: any) => ({
        id: p.id,
        title: p.title,
        description: p.description || "",
        is_public: p.is_public,
        created_at: p.created_at,
        video_count: p.playlist_videos?.length || 0,
        first_thumbnail: p.playlist_videos?.[0]?.videos?.thumbnail_url || undefined,
      })));
    }
    setLoading(false);
  };

  const createPlaylist = async () => {
    if (!newTitle.trim() || !user) return;
    const { error } = await supabase.from("playlists").insert({
      user_id: user.id,
      title: newTitle.trim(),
      description: newDesc.trim(),
      is_public: newPublic,
    });
    if (error) { toast.error("Failed to create playlist"); return; }
    toast.success("Playlist created!");
    setNewTitle(""); setNewDesc(""); setShowCreate(false);
    fetchPlaylists();
  };

  const deletePlaylist = async (id: string) => {
    await supabase.from("playlists").delete().eq("id", id);
    setPlaylists((prev) => prev.filter((p) => p.id !== id));
    toast.success("Playlist deleted");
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <ListVideo className="h-6 w-6 text-primary" />
            <h1 className="font-heading text-2xl font-bold text-foreground">Playlists</h1>
            <span className="rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">{playlists.length}</span>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" /> New Playlist
          </button>
        </div>

        {showCreate && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Playlist title..."
              className="w-full rounded-lg border border-border bg-secondary p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              maxLength={100}
            />
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)..."
              className="mt-2 w-full rounded-lg border border-border bg-secondary p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              rows={2}
              maxLength={500}
            />
            <div className="mt-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input type="checkbox" checked={newPublic} onChange={(e) => setNewPublic(e.target.checked)} className="rounded" />
                {newPublic ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {newPublic ? "Public" : "Private"}
              </label>
              <div className="flex gap-2">
                <button onClick={() => setShowCreate(false)} className="rounded-full bg-secondary px-4 py-1.5 text-sm text-foreground hover:bg-muted">Cancel</button>
                <button onClick={createPlaylist} disabled={!newTitle.trim()} className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">Create</button>
              </div>
            </div>
          </div>
        )}

        {playlists.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {playlists.map((p) => (
              <div key={p.id} className="group relative rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-colors">
                <Link to={`/playlist/${p.id}`}>
                  <div className="relative aspect-video bg-secondary">
                    {p.first_thumbnail ? (
                      <img src={p.first_thumbnail} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ListVideo className="h-12 w-12 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    <span className="absolute bottom-2 right-2 rounded bg-background/90 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur-sm">
                      {p.video_count} videos
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">{p.title}</h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      {p.is_public ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      <span>{p.is_public ? "Public" : "Private"}</span>
                    </div>
                  </div>
                </Link>
                <button
                  onClick={() => deletePlaylist(p.id)}
                  className="absolute top-2 right-2 rounded-full bg-background/80 p-1.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-background transition-all backdrop-blur-sm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <ListVideo className="h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium text-muted-foreground">No playlists yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create your first playlist to organize videos</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Playlists;

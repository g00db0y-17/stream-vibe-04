import { useState, useEffect } from "react";
import { Search, Trash2, MessageSquare, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminVideoComments = () => {
  const [comments, setComments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetch = async () => {
      const [commRes, profRes, vidRes] = await Promise.all([
        supabase.from("video_comments").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*"),
        supabase.from("videos").select("id, title"),
      ]);
      setComments(commRes.data || []);
      setProfiles(profRes.data || []);
      setVideos(vidRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const getProfile = (userId: string) => profiles.find((p) => p.user_id === userId);
  const getVideo = (videoId: string) => videos.find((v) => v.id === videoId);

  const deleteComment = async (id: string) => {
    if (!confirm("Delete this comment?")) return;
    const { error } = await supabase.from("video_comments").delete().eq("id", id);
    if (!error) { setComments(comments.filter((c) => c.id !== id)); toast.success("Comment deleted"); }
  };

  const filtered = comments.filter((c) => !search || c.text?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Video Comments</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review, moderate and delete video comments</p>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search comments..." className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{filtered.length} comments total</p>

      <div className="mt-2 space-y-3">
        {filtered.length === 0 && <div className="rounded-xl border border-border bg-card p-12 text-center"><MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/30" /><p className="mt-3 text-muted-foreground">No comments found</p></div>}
        {filtered.map((c) => {
          const profile = getProfile(c.user_id);
          const video = getVideo(c.video_id);
          return (
            <div key={c.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">{(profile?.display_name || "U")[0].toUpperCase()}</div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                    <p className="mt-0.5 text-sm text-foreground">{c.text}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{new Date(c.created_at).toLocaleDateString("en-GB")}</span>
                      {video && <span>on: {video.title?.slice(0, 40)}</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => deleteComment(c.id)} className="rounded-full bg-destructive/20 p-2 text-destructive hover:bg-destructive/30">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminVideoComments;

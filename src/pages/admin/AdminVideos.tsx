import { useState, useEffect } from "react";
import { Trash2, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminVideos = () => {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("videos").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setVideos(data || []);
      setLoading(false);
    });
  }, []);

  const deleteVideo = async (id: string) => {
    if (!confirm("Delete this video?")) return;
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (!error) {
      setVideos((prev) => prev.filter((v) => v.id !== id));
      toast.success("Video deleted");
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Video Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">{videos.length} total videos</p>

      <div className="mt-6 space-y-2">
        {videos.map((v) => (
          <div key={v.id} className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
            <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
              {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{v.title}</p>
              <p className="text-xs text-muted-foreground">
                {v.views} views · {v.status} · {new Date(v.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to={`/watch/${v.id}`} className="rounded-full p-2 text-muted-foreground hover:bg-secondary">
                <Eye className="h-4 w-4" />
              </Link>
              <button onClick={() => deleteVideo(v.id)} className="rounded-full p-2 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminVideos;

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Eye, ThumbsUp, Trash2, MoreHorizontal, Globe, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const StudioContent = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("videos").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (filter !== "all") q = q.eq("status", filter);
      const { data } = await q;
      setVideos(data || []);
      setLoading(false);
    };
    fetch();
  }, [user, filter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete video");
    } else {
      setVideos((prev) => prev.filter((v) => v.id !== id));
      toast.success("Video deleted");
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const newStatus = current === "published" ? "draft" : "published";
    const { error } = await supabase.from("videos").update({ status: newStatus }).eq("id", id);
    if (error) {
      toast.error("Failed to update");
    } else {
      setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)));
      toast.success(`Video ${newStatus === "published" ? "published" : "set to draft"}`);
    }
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Channel Content</h1>

      {/* Tabs */}
      <div className="mt-4 flex gap-4 border-b border-border">
        {(["all", "published", "draft"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`pb-3 text-sm font-medium capitalize transition-colors ${
              filter === tab
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "all" ? "All Videos" : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : videos.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Video</th>
                <th className="hidden pb-3 pr-4 font-medium sm:table-cell">Visibility</th>
                <th className="hidden pb-3 pr-4 font-medium md:table-cell">Date</th>
                <th className="pb-3 pr-4 font-medium text-right">Views</th>
                <th className="pb-3 pr-4 font-medium text-right">Likes</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((v) => (
                <tr key={v.id} className="border-b border-border/50 hover:bg-secondary/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {v.thumbnail_url && (
                          <img src={v.thumbnail_url} alt={v.title} className="h-full w-full object-cover" />
                        )}
                        {v.duration && (
                          <span className="relative -top-5 left-1 rounded bg-background/90 px-1 py-0.5 text-[10px] font-medium text-foreground">
                            {v.duration}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link to={`/watch/${v.id}`} className="line-clamp-2 font-medium text-foreground hover:text-primary">
                          {v.title}
                        </Link>
                        {v.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{v.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="hidden py-3 pr-4 sm:table-cell">
                    <button
                      onClick={() => toggleStatus(v.id, v.status)}
                      className={`flex items-center gap-1 text-xs ${
                        v.status === "published" ? "text-green-400" : "text-yellow-400"
                      }`}
                    >
                      {v.status === "published" ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      {v.status === "published" ? "Public" : "Draft"}
                    </button>
                  </td>
                  <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">
                    {new Date(v.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{v.views.toLocaleString()}</td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{v.likes.toLocaleString()}</td>
                  <td className="py-3">
                    <button
                      onClick={() => handleDelete(v.id)}
                      className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center py-20">
          <p className="text-muted-foreground">No videos found</p>
        </div>
      )}
    </div>
  );
};

export default StudioContent;

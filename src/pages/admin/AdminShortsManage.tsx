import { useState, useEffect } from "react";
import { Search, Trash2, Eye, Loader2, Film } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminShorts = () => {
  const [shorts, setShorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchShorts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("shorts")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      const userIds = [...new Set(data.map((s) => s.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

      const profileMap: Record<string, any> = {};
      profiles?.forEach((p) => { profileMap[p.user_id] = p; });

      setShorts(data.map((s) => ({ ...s, profile: profileMap[s.user_id] })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchShorts(); }, []);

  const deleteShort = async (id: string) => {
    if (!confirm("এই short মুছে ফেলতে চান?")) return;
    await supabase.from("shorts").delete().eq("id", id);
    toast.success("Short deleted");
    fetchShorts();
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "published" ? "draft" : "published";
    await supabase.from("shorts").update({ status: newStatus }).eq("id", id);
    toast.success(`Status changed to ${newStatus}`);
    fetchShorts();
  };

  const filtered = shorts.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.profile?.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Shorts / Reels</h1>
      <p className="mt-1 text-sm text-muted-foreground">View, moderate and manage short-form video content</p>

      <div className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search shorts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-secondary pl-10 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16">
          <Film className="h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">কোনো shorts পাওয়া যায়নি</p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="px-4 py-3 text-left font-semibold text-foreground">Thumbnail</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Title</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Creator</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Views</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Likes</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((short) => (
                <tr key={short.id} className="border-b border-border hover:bg-secondary/30">
                  <td className="px-4 py-3">
                    <div className="h-12 w-9 rounded bg-secondary overflow-hidden">
                      {short.thumbnail_url ? (
                        <img src={short.thumbnail_url} className="h-full w-full object-cover" alt="" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <Film className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium max-w-[200px] truncate">{short.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {short.profile?.display_name || "Unknown"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{short.views}</td>
                  <td className="px-4 py-3 text-muted-foreground">{short.likes}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleStatus(short.id, short.status)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        short.status === "published"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {short.status}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <a href={short.video_url} target="_blank" rel="noreferrer"
                        className="rounded bg-secondary p-1.5 hover:bg-muted">
                        <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      </a>
                      <button onClick={() => deleteShort(short.id)}
                        className="rounded bg-destructive/10 p-1.5 hover:bg-destructive/20">
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminShorts;

import { useState, useEffect } from "react";
import { Megaphone, Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("info");

  const fetch = async () => {
    const { data } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
    setAnnouncements(data || []);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!title || !message) return toast.error("Title and message required");
    const { error } = await supabase.from("announcements").insert({ title, message, type });
    if (error) return toast.error("Failed to create");
    toast.success("Announcement created");
    setTitle(""); setMessage(""); setType("info");
    fetch();
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("announcements").update({ is_active: !current }).eq("id", id);
    fetch();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("announcements").delete().eq("id", id);
    toast.success("Deleted");
    fetch();
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Announcements</h1>
      <p className="mt-1 text-sm text-muted-foreground">Create and manage platform-wide announcements</p>

      {/* Create form */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">New Announcement</h2>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Message" rows={3} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <div className="flex items-center gap-3">
          <select value={type} onChange={e => setType(e.target.value)} className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground">
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="success">Success</option>
            <option value="error">Critical</option>
          </select>
          <button onClick={handleCreate} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Create
          </button>
        </div>
      </div>

      {/* List */}
      <div className="mt-6 space-y-3">
        {loading ? <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div> :
        announcements.length === 0 ? <p className="text-center text-sm text-muted-foreground py-8">No announcements yet</p> :
        announcements.map(a => (
          <div key={a.id} className="flex items-start gap-4 rounded-lg border border-border bg-card p-4">
            <Megaphone className={`h-5 w-5 mt-0.5 shrink-0 ${a.type === "error" ? "text-destructive" : a.type === "warning" ? "text-yellow-400" : a.type === "success" ? "text-green-400" : "text-blue-400"}`} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground">{a.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{a.message}</p>
              <p className="text-xs text-muted-foreground mt-1">{new Date(a.created_at).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => toggleActive(a.id, a.is_active)} className="p-1.5 rounded-lg hover:bg-secondary">
                {a.is_active ? <ToggleRight className="h-5 w-5 text-green-400" /> : <ToggleLeft className="h-5 w-5 text-muted-foreground" />}
              </button>
              <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded-lg hover:bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAnnouncements;
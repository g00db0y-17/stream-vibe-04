import { useState, useEffect } from "react";
import { Home, ChevronRight, Trash2, Search, ShieldBan } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface BannedEntry {
  id: string;
  value: string;
  type: string;
  reason: string;
  created_at: string;
}

const formatTimeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(months / 12);
  return `${years} years ago`;
};

const AdminBanUsers = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<BannedEntry[]>([]);
  const [banValue, setBanValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    const { data } = await supabase
      .from("banned_entries")
      .select("*")
      .order("created_at", { ascending: false });
    setEntries((data as BannedEntry[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleBan = async () => {
    const val = banValue.trim();
    if (!val) return;
    if (val.length > 255) {
      toast.error("Value too long (max 255 chars)");
      return;
    }

    const type = val.includes("@") ? "email" : "ip";

    const { error } = await supabase.from("banned_entries").insert({
      value: val,
      type,
      banned_by: user?.id,
    } as any);

    if (error) {
      toast.error("ব্যান করতে সমস্যা হয়েছে");
      return;
    }

    toast.success(`${val} ব্যান করা হয়েছে`);
    setBanValue("");
    fetchEntries();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("banned_entries").delete().eq("id", id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setSelected((prev) => { const s = new Set(prev); s.delete(id); return s; });
    toast.success("ব্যান সরানো হয়েছে");
  };

  const handleDeleteSelected = async () => {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    for (const id of ids) {
      await supabase.from("banned_entries").delete().eq("id", id);
    }
    setEntries((prev) => prev.filter((e) => !selected.has(e.id)));
    setSelected(new Set());
    toast.success(`${ids.length}টি ব্যান সরানো হয়েছে`);
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((e) => e.id)));
  };

  const filtered = entries.filter(
    (e) =>
      !searchQuery ||
      e.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Ban Users</h1>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <Home className="h-3.5 w-3.5" />
          <span>Admin Panel</span>
          <ChevronRight className="h-3 w-3" />
          <span>Tools</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-primary">Ban Users</span>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-heading text-base font-bold text-foreground mb-5">Manage & Edit Banned Users</h2>

        {/* Ban input + Search */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end mb-6">
          <div className="flex-1">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">IP Address, E-mail range</label>
            <div className="flex gap-2">
              <input
                value={banValue}
                onChange={(e) => setBanValue(e.target.value)}
                placeholder="e.g. 192.168.1.1 or user@email.com"
                className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                maxLength={255}
                onKeyDown={(e) => e.key === "Enter" && handleBan()}
              />
              <button
                onClick={handleBan}
                className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Ban
              </button>
            </div>
          </div>

          <div className="flex-1">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Search for keyword</label>
            <div className="flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search banned entries..."
                className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 transition-opacity">
                <Search className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <ShieldBan className="h-10 w-10 mb-2 opacity-50" />
            <p className="text-sm">কোনো ব্যান এন্ট্রি নেই</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="px-3 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onChange={toggleAll}
                      className="h-4 w-4 rounded border-border bg-secondary accent-primary"
                    />
                  </th>
                  <th className="px-3 py-3">ID</th>
                  <th className="px-3 py-3">Banned</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Value</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry, idx) => (
                  <tr key={entry.id} className="border-b border-border/50 hover:bg-secondary/50 transition-colors">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(entry.id)}
                        onChange={() => toggleSelect(entry.id)}
                        className="h-4 w-4 rounded border-border bg-secondary accent-primary"
                      />
                    </td>
                    <td className="px-3 py-3 text-foreground font-medium">{idx + 1}</td>
                    <td className="px-3 py-3 text-muted-foreground">{formatTimeAgo(entry.created_at)}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-bold ${
                        entry.type === "email"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-orange-500/20 text-orange-400"
                      }`}>
                        {entry.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-foreground">{entry.value}</td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="flex items-center gap-1.5 rounded bg-destructive/20 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/30 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Delete selected */}
        {selected.size > 0 && (
          <div className="mt-4">
            <button
              onClick={handleDeleteSelected}
              className="rounded-lg bg-destructive px-5 py-2.5 text-sm font-bold text-destructive-foreground hover:opacity-90 transition-opacity"
            >
              Delete Selected ({selected.size})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBanUsers;

import { useState, useEffect } from "react";
import { Shield, Ban, CheckCircle, BadgeCheck, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [bans, setBans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetch = async () => {
      const [usersRes, bansRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("channel_bans").select("*").eq("is_active", true),
      ]);
      setUsers(usersRes.data || []);
      setBans(bansRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const isBanned = (userId: string) => bans.some((b) => b.user_id === userId);

  const banUser = async (userId: string) => {
    if (!confirm("Ban this user?")) return;
    const { error } = await supabase.from("channel_bans").upsert({ user_id: userId, reason: "Banned by admin", is_active: true } as any, { onConflict: "user_id" });
    if (!error) { setBans([...bans, { user_id: userId }]); toast.success("User banned"); }
  };

  const unbanUser = async (userId: string) => {
    const { error } = await supabase.from("channel_bans").update({ is_active: false, lifted_at: new Date().toISOString() } as any).eq("user_id", userId);
    if (!error) { setBans(bans.filter((b) => b.user_id !== userId)); toast.success("User unbanned"); }
  };

  const toggleVerified = async (userId: string, current: boolean) => {
    const { error } = await supabase.from("profiles").update({ is_verified: !current } as any).eq("user_id", userId);
    if (!error) {
      setUsers((prev) => prev.map((u) => (u.user_id === userId ? { ...u, is_verified: !current } : u)));
      toast.success(!current ? "✅ Verified badge added" : "Badge removed");
    }
  };

  const filtered = search
    ? users.filter((u) => u.display_name?.toLowerCase().includes(search.toLowerCase()) || u.user_id.includes(search))
    : users;

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">User Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">{users.length} registered users</p>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      <div className="mt-4 space-y-2">
        {filtered.map((u) => (
          <div key={u.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {(u.display_name || "U")[0].toUpperCase()}
                </div>
                {u.is_verified && <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 text-blue-400" />}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-medium text-foreground">{u.display_name || "Unknown"}</p>
                  {u.is_verified && <BadgeCheck className="h-4 w-4 text-blue-400" />}
                  {isBanned(u.user_id) && (
                    <span className="rounded-full bg-destructive/20 px-2 py-0.5 text-xs text-destructive">Banned</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{u.user_id.slice(0, 16)}... · Joined {new Date(u.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => toggleVerified(u.user_id, u.is_verified || false)}
                className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${
                  u.is_verified ? "bg-blue-500/20 text-blue-400" : "bg-secondary text-muted-foreground hover:bg-muted"
                }`}
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                {u.is_verified ? "Remove ✓" : "Verify"}
              </button>
              {isBanned(u.user_id) ? (
                <button onClick={() => unbanUser(u.user_id)} className="flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1.5 text-xs font-medium text-green-400">
                  <CheckCircle className="h-3.5 w-3.5" /> Unban
                </button>
              ) : (
                <button onClick={() => banUser(u.user_id)} className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1.5 text-xs font-medium text-destructive">
                  <Ban className="h-3.5 w-3.5" /> Ban
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminUsers;

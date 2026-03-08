import { useState, useEffect } from "react";
import { Search, Ban, CheckCircle, Clock, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminBannedUsers = () => {
  const [bans, setBans] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"active" | "lifted" | "all">("active");

  useEffect(() => {
    const fetch = async () => {
      const [banRes, profRes] = await Promise.all([
        supabase.from("channel_bans").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*"),
      ]);
      setBans(banRes.data || []);
      setProfiles(profRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const getProfile = (userId: string) => profiles.find((p) => p.user_id === userId);

  const liftBan = async (id: string) => {
    const { error } = await supabase.from("channel_bans").update({ is_active: false, lifted_at: new Date().toISOString() } as any).eq("id", id);
    if (!error) {
      setBans((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: false, lifted_at: new Date().toISOString() } : b)));
      toast.success("Ban lifted!");
    }
  };

  const filtered = bans
    .filter((b) => filter === "all" || (filter === "active" ? b.is_active : !b.is_active))
    .filter((b) => {
      if (!search) return true;
      const p = getProfile(b.user_id);
      return p?.display_name?.toLowerCase().includes(search.toLowerCase()) || b.user_id.includes(search);
    });

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Banned Users</h1>
      <p className="mt-1 text-sm text-muted-foreground">View and manage banned users, lift bans</p>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-destructive">{bans.filter((b) => b.is_active).length}</p><p className="text-xs text-muted-foreground">Active Bans</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-green-500">{bans.filter((b) => !b.is_active).length}</p><p className="text-xs text-muted-foreground">Lifted</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-primary">{bans.length}</p><p className="text-xs text-muted-foreground">Total</p></div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2">
          {(["active", "lifted", "all"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && <div className="rounded-xl border border-border bg-card p-12 text-center"><Ban className="mx-auto h-10 w-10 text-muted-foreground/30" /><p className="mt-3 text-muted-foreground">No banned users found</p></div>}
        {filtered.map((b) => {
          const profile = getProfile(b.user_id);
          return (
            <div key={b.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/20 text-sm font-bold text-destructive">{(profile?.display_name || "U")[0].toUpperCase()}</div>
                  <div>
                    <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{b.user_id.slice(0, 16)}...</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${b.is_active ? "bg-destructive/20 text-destructive" : "bg-green-500/20 text-green-500"}`}>
                  {b.is_active ? "Banned" : "Lifted"}
                </span>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                <p>Reason: {b.reason}</p>
                <p>Banned: {new Date(b.created_at).toLocaleDateString("en-GB")}</p>
                {b.lifted_at && <p>Lifted: {new Date(b.lifted_at).toLocaleDateString("en-GB")}</p>}
              </div>
              {b.is_active && (
                <div className="mt-3 border-t border-border pt-3">
                  <button onClick={() => liftBan(b.id)} className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/30">
                    <CheckCircle className="h-3.5 w-3.5" /> Lift Ban
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminBannedUsers;

import { useState, useEffect } from "react";
import { Search, CheckCircle, XCircle, Eye, Clock, Receipt } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminBankReceipts = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "sent" | "delivered" | "rejected">("all");

  useEffect(() => {
    const fetch = async () => {
      const [payRes, profRes] = await Promise.all([
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*"),
      ]);
      setPayments(payRes.data || []);
      setProfiles(profRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const getProfile = (userId: string) => profiles.find((p) => p.user_id === userId);

  const updateStatus = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === "delivered") updates.received_at = new Date().toISOString();
    const { error } = await supabase.from("payments").update(updates).eq("id", id);
    if (!error) {
      setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      toast.success(`Payment marked as ${status}`);
    }
  };

  const filtered = payments
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => {
      if (!search) return true;
      const prof = getProfile(p.user_id);
      return prof?.display_name?.toLowerCase().includes(search.toLowerCase()) || p.reference_number?.includes(search);
    });

  const statusColor = (s: string) => {
    if (s === "pending") return "bg-yellow-500/20 text-yellow-500";
    if (s === "sent") return "bg-blue-500/20 text-blue-500";
    if (s === "delivered") return "bg-green-500/20 text-green-500";
    return "bg-destructive/20 text-destructive";
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Bank Receipts</h1>
      <p className="mt-1 text-sm text-muted-foreground">View and verify bank transfer receipts from users</p>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total", count: payments.length, color: "text-primary" },
          { label: "Pending", count: payments.filter((p) => p.status === "pending").length, color: "text-yellow-500" },
          { label: "Sent", count: payments.filter((p) => p.status === "sent").length, color: "text-blue-500" },
          { label: "Delivered", count: payments.filter((p) => p.status === "delivered").length, color: "text-green-500" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or reference..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "sent", "delivered", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="mt-4 space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Receipt className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-muted-foreground">No receipts found</p>
          </div>
        )}
        {filtered.map((p) => {
          const profile = getProfile(p.user_id);
          return (
            <div key={p.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                    {(profile?.display_name || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">Ref: {p.reference_number || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-foreground">${Number(p.amount).toFixed(2)}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor(p.status)}`}>{p.status}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span>Method: <span className="text-foreground capitalize">{p.method?.replace("_", " ")}</span></span>
                <span>Date: {new Date(p.created_at).toLocaleDateString("en-GB")}</span>
                {p.note && <span>Note: {p.note}</span>}
              </div>

              {(p.status === "pending" || p.status === "sent") && (
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  {p.status === "pending" && (
                    <button onClick={() => updateStatus(p.id, "sent")}
                      className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-4 py-1.5 text-xs font-medium text-blue-500 hover:bg-blue-500/30">
                      <Clock className="h-3.5 w-3.5" /> Mark Sent
                    </button>
                  )}
                  <button onClick={() => updateStatus(p.id, "delivered")}
                    className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/30">
                    <CheckCircle className="h-3.5 w-3.5" /> Mark Delivered
                  </button>
                  <button onClick={() => updateStatus(p.id, "rejected")}
                    className="flex items-center gap-1.5 rounded-full bg-destructive/20 px-4 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/30">
                    <XCircle className="h-3.5 w-3.5" /> Reject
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

export default AdminBankReceipts;

import { useState, useEffect } from "react";
import { Search, CheckCircle, XCircle, DollarSign, Clock, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminWithdrawals = () => {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  useEffect(() => {
    const load = async () => {
      const [wRes, pRes] = await Promise.all([
        supabase.from("withdrawal_requests").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*"),
      ]);
      setWithdrawals(wRes.data || []);
      setProfiles(pRes.data || []);
      setLoading(false);
    };
    load();
  }, []);

  const getProfile = (userId: string) => profiles.find((p) => p.user_id === userId);

  const processWithdrawal = async (id: string, status: "approved" | "rejected") => {
    const updates: any = { status, processed_at: new Date().toISOString() };
    const { error } = await supabase.from("withdrawal_requests").update(updates).eq("id", id);
    if (!error) {
      setWithdrawals((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
      toast.success(status === "approved" ? "Withdrawal approved!" : "Withdrawal rejected");
    } else {
      toast.error("Failed to update");
    }
  };

  const filtered = withdrawals
    .filter((w) => filter === "all" || w.status === filter)
    .filter((w) => {
      if (!search) return true;
      const prof = getProfile(w.user_id);
      return prof?.display_name?.toLowerCase().includes(search.toLowerCase());
    });

  const totalPending = withdrawals.filter(w => w.status === "pending").reduce((s, w) => s + Number(w.amount), 0);

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Withdrawal Requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review and process creator withdrawal requests</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-amber-500">{withdrawals.filter(w => w.status === "pending").length}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-primary">${totalPending.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Pending Amount</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-emerald-500">{withdrawals.filter(w => w.status === "approved").length}</p>
          <p className="text-xs text-muted-foreground">Approved</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-destructive">{withdrawals.filter(w => w.status === "rejected").length}</p>
          <p className="text-xs text-muted-foreground">Rejected</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search creator..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <ArrowUpRight className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-muted-foreground">No withdrawal requests</p>
          </div>
        )}
        {filtered.map((w) => {
          const profile = getProfile(w.user_id);
          const statusColor = w.status === "pending" ? "bg-amber-500/20 text-amber-500" :
            w.status === "approved" ? "bg-emerald-500/20 text-emerald-500" : "bg-destructive/20 text-destructive";
          return (
            <div key={w.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                    {(profile?.display_name || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">Method: {w.method?.toUpperCase()}</p>
                    {profile && (
                      <p className="text-xs text-muted-foreground">
                        Account: {w.method === "bkash" ? profile.bkash_number :
                          w.method === "nagad" ? profile.nagad_number :
                          w.method === "paypal" ? profile.paypal_email :
                          w.method === "binance" ? profile.binance_id :
                          w.method === "bank" ? `${profile.bank_name} - ${profile.bank_account_number}` : "N/A"}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">${Number(w.amount).toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">Fee: ${Number(w.fee).toFixed(2)} • Net: ${Number(w.net_amount).toFixed(2)}</p>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${statusColor}`}>{w.status}</span>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Requested: {new Date(w.created_at).toLocaleDateString("en-GB")}</p>

              {w.status === "pending" && (
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  <button onClick={() => processWithdrawal(w.id, "approved")}
                    className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-1.5 text-xs font-medium text-emerald-500 hover:bg-emerald-500/30">
                    <CheckCircle className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button onClick={() => processWithdrawal(w.id, "rejected")}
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

export default AdminWithdrawals;

import { useState, useEffect } from "react";
import { Search, CheckCircle, XCircle, DollarSign, Clock, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const AdminPaymentRequests = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "sent" | "delivered" | "rejected">("pending");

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

  const processPayment = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === "sent") updates.paid_at = new Date().toISOString();
    if (status === "delivered") updates.received_at = new Date().toISOString();
    const { error } = await supabase.from("payments").update(updates).eq("id", id);
    if (!error) {
      setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
      toast.success(`Payment ${status}!`);
    }
  };

  const filtered = payments
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => {
      if (!search) return true;
      const prof = getProfile(p.user_id);
      return prof?.display_name?.toLowerCase().includes(search.toLowerCase()) || p.reference_number?.includes(search);
    });

  const totalPending = payments.filter((p) => p.status === "pending").reduce((s, p) => s + Number(p.amount), 0);

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Payment Requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">Process pending creator payment/withdrawal requests</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-yellow-500">{payments.filter((p) => p.status === "pending").length}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-primary">${totalPending.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Total Pending Amount</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-green-500">{payments.filter((p) => p.status === "delivered").length}</p>
          <p className="text-xs text-muted-foreground">Completed</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-2xl font-bold text-destructive">{payments.filter((p) => p.status === "rejected").length}</p>
          <p className="text-xs text-muted-foreground">Rejected</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["all", "pending", "sent", "delivered", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <DollarSign className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-muted-foreground">No payment requests found</p>
          </div>
        )}
        {filtered.map((p) => {
          const profile = getProfile(p.user_id);
          const statusColor = p.status === "pending" ? "bg-yellow-500/20 text-yellow-500" : p.status === "sent" ? "bg-blue-500/20 text-blue-500" : p.status === "delivered" ? "bg-green-500/20 text-green-500" : "bg-destructive/20 text-destructive";
          return (
            <div key={p.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                    {(profile?.display_name || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">Method: {p.method?.replace("_", " ")} • Ref: {p.reference_number || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-foreground">${Number(p.amount).toFixed(2)}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor}`}>{p.status}</span>
                </div>
              </div>

              {p.note && <p className="mt-2 text-xs text-muted-foreground">Note: {p.note}</p>}
              <p className="mt-1 text-xs text-muted-foreground">Requested: {new Date(p.created_at).toLocaleDateString("en-GB")}</p>

              {p.status === "pending" && (
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  <button onClick={() => processPayment(p.id, "sent")}
                    className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-4 py-1.5 text-xs font-medium text-blue-500 hover:bg-blue-500/30">
                    <Send className="h-3.5 w-3.5" /> Process & Send
                  </button>
                  <button onClick={() => processPayment(p.id, "rejected")}
                    className="flex items-center gap-1.5 rounded-full bg-destructive/20 px-4 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/30">
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              )}
              {p.status === "sent" && (
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  <button onClick={() => processPayment(p.id, "delivered")}
                    className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/30">
                    <CheckCircle className="h-3.5 w-3.5" /> Mark Delivered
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

export default AdminPaymentRequests;

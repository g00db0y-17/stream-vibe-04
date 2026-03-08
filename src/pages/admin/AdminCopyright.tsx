import { useState, useEffect } from "react";
import { Shield, CheckCircle, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminCopyright = () => {
  const [strikes, setStrikes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("copyright_strikes").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setStrikes(data || []);
      setLoading(false);
    });
  }, []);

  const resolveStrike = async (id: string, action: "active" | "resolved") => {
    const { error } = await supabase
      .from("copyright_strikes")
      .update({ status: action, resolved_at: new Date().toISOString(), appeal_status: action === "resolved" ? "approved" : "rejected" } as any)
      .eq("id", id);
    if (!error) {
      setStrikes((prev) => prev.map((s) => (s.id === id ? { ...s, status: action, appeal_status: action === "resolved" ? "approved" : "rejected" } : s)));

      // Check if 3 active strikes -> auto ban
      if (action === "active") {
        const strike = strikes.find((s) => s.id === id);
        if (strike) {
          const { data: activeStrikes } = await supabase
            .from("copyright_strikes")
            .select("id")
            .eq("reported_user_id", strike.reported_user_id)
            .eq("status", "active");
          if (activeStrikes && activeStrikes.length >= 3) {
            await supabase.from("channel_bans").upsert({ user_id: strike.reported_user_id, reason: "Three copyright strikes", is_active: true } as any);
            toast.warning("User has been auto-banned (3 strikes)");
          }
        }
      }

      toast.success(action === "resolved" ? "Strike resolved" : "Strike confirmed");
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Copyright Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">{strikes.length} total reports</p>

      <div className="mt-6 space-y-3">
        {strikes.map((s) => (
          <div key={s.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    s.status === "active" ? "bg-destructive/20 text-destructive" :
                    s.status === "resolved" ? "bg-green-500/20 text-green-400" :
                    "bg-yellow-500/20 text-yellow-400"
                  }`}>{s.status}</span>
                  {s.appeal_status !== "none" && (
                    <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-xs text-blue-400">
                      Appeal: {s.appeal_status}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-foreground">{s.reason}</p>
                {s.appeal_text && (
                  <p className="mt-1 text-xs text-muted-foreground">Appeal: "{s.appeal_text}"</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Video: {s.video_id?.slice(0, 8)}... · Reported by: {s.reporter_id?.slice(0, 8)}... · Against: {s.reported_user_id?.slice(0, 8)}...
                </p>
                <p className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</p>
              </div>

              {s.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => resolveStrike(s.id, "active")}
                    className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive hover:bg-destructive/30"
                  >
                    <XCircle className="h-3 w-3" /> Confirm Strike
                  </button>
                  <button
                    onClick={() => resolveStrike(s.id, "resolved")}
                    className="flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400 hover:bg-green-500/30"
                  >
                    <CheckCircle className="h-3 w-3" /> Dismiss
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {strikes.length === 0 && (
          <div className="flex flex-col items-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">No copyright reports</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCopyright;

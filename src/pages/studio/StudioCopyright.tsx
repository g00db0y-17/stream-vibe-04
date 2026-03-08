import { useState, useEffect } from "react";
import { Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const StudioCopyright = () => {
  const { user } = useAuth();
  const [strikes, setStrikes] = useState<any[]>([]);
  const [ban, setBan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [appealText, setAppealText] = useState("");
  const [appealingId, setAppealingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [strikesRes, banRes] = await Promise.all([
        supabase.from("copyright_strikes").select("*").eq("reported_user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("channel_bans").select("*").eq("user_id", user.id).eq("is_active", true).maybeSingle(),
      ]);
      setStrikes(strikesRes.data || []);
      setBan(banRes.data);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const submitAppeal = async (strikeId: string) => {
    if (!appealText.trim()) return;
    const { error } = await supabase
      .from("copyright_strikes")
      .update({ appeal_text: appealText, appeal_status: "pending" })
      .eq("id", strikeId);
    if (!error) {
      setStrikes((prev) =>
        prev.map((s) => (s.id === strikeId ? { ...s, appeal_text: appealText, appeal_status: "pending" } : s))
      );
      setAppealingId(null);
      setAppealText("");
      toast.success("Appeal submitted successfully");
    } else {
      toast.error("Failed to submit appeal");
    }
  };

  const activeStrikes = strikes.filter((s) => s.status === "active" || s.status === "pending");

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Copyright & Strikes</h1>

      {/* Ban warning */}
      {ban && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 rounded-xl border border-destructive bg-destructive/10 p-5"
        >
          <div className="flex items-center gap-3">
            <XCircle className="h-6 w-6 text-destructive" />
            <div>
              <h2 className="font-bold text-destructive">Channel Banned</h2>
              <p className="text-sm text-destructive/80">
                Your channel has been banned due to multiple copyright strikes. Please contact support to appeal.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Strike counter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Copyright Strikes</h2>
            <p className="text-sm text-muted-foreground">
              {activeStrikes.length} / 3 strikes. 3 strikes = channel ban.
            </p>
          </div>
        </div>

        {/* Strike indicators */}
        <div className="mt-4 flex gap-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 ${
                i < activeStrikes.length
                  ? "border-destructive bg-destructive/20"
                  : "border-border bg-card"
              }`}
            >
              {i < activeStrikes.length ? (
                <AlertTriangle className="h-6 w-6 text-destructive" />
              ) : (
                <CheckCircle className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Strike list */}
      <div className="mt-6">
        <h2 className="font-heading text-lg font-bold text-foreground">Strike History</h2>
        {strikes.length > 0 ? (
          <div className="mt-4 space-y-3">
            {strikes.map((strike) => (
              <div key={strike.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          strike.status === "active"
                            ? "bg-destructive/20 text-destructive"
                            : strike.status === "resolved"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {strike.status}
                      </span>
                      {strike.appeal_status === "pending" && (
                        <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-xs text-blue-400">
                          Appeal pending
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-foreground">{strike.reason}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(strike.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {strike.status !== "resolved" && strike.appeal_status === "none" && (
                    <button
                      onClick={() => setAppealingId(strike.id)}
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      Appeal
                    </button>
                  )}
                </div>

                {/* Appeal form */}
                {appealingId === strike.id && (
                  <div className="mt-3 border-t border-border pt-3">
                    <textarea
                      value={appealText}
                      onChange={(e) => setAppealText(e.target.value)}
                      placeholder="Explain why this strike should be removed..."
                      className="w-full rounded-lg border border-border bg-secondary p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      rows={3}
                    />
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => submitAppeal(strike.id)}
                        className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                      >
                        Submit Appeal
                      </button>
                      <button
                        onClick={() => {
                          setAppealingId(null);
                          setAppealText("");
                        }}
                        className="rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center py-12">
            <CheckCircle className="h-12 w-12 text-green-400" />
            <p className="mt-3 text-muted-foreground">No copyright strikes. Keep up the good work!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudioCopyright;

import { useState, useEffect } from "react";
import { Wallet, ArrowUpRight, DollarSign, Clock, CheckCircle, XCircle, TrendingUp, Smartphone, CreditCard } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const WITHDRAW_METHODS = [
  { id: "bkash", name: "bKash", field: "bkash_number" },
  { id: "nagad", name: "Nagad", field: "nagad_number" },
  { id: "paypal", name: "PayPal", field: "paypal_email" },
  { id: "binance", name: "Binance", field: "binance_id" },
  { id: "bank", name: "Bank Transfer", field: "bank_account_number" },
];

const COMMISSION_RATE = 20;
const WITHDRAW_FEE = 1;
const MIN_WITHDRAW = 5;

const StudioWallet = () => {
  const { user } = useAuth();
  const [earnings, setEarnings] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [earningsRes, withdrawRes, profileRes] = await Promise.all([
        supabase.from("creator_earnings").select("*").eq("creator_id", user.id).order("created_at", { ascending: false }),
        supabase.from("withdrawal_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
      ]);
      setEarnings(earningsRes.data || []);
      setWithdrawals(withdrawRes.data || []);
      setProfile(profileRes.data);
      setLoading(false);
    };
    load();
  }, [user]);

  const totalEarnings = earnings.reduce((s, e) => s + Number(e.net_amount), 0);
  const totalWithdrawn = withdrawals.filter(w => w.status === "approved").reduce((s, w) => s + Number(w.net_amount), 0);
  const pendingWithdrawals = withdrawals.filter(w => w.status === "pending").reduce((s, w) => s + Number(w.amount), 0);
  const availableBalance = totalEarnings - totalWithdrawn - pendingWithdrawals;

  const handleWithdraw = async () => {
    if (!user || !withdrawMethod) return;
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < MIN_WITHDRAW) {
      toast.error(`Minimum withdrawal is $${MIN_WITHDRAW}`);
      return;
    }
    if (amount > availableBalance) {
      toast.error("Insufficient balance");
      return;
    }

    setProcessing(true);
    try {
      const netAmount = amount - WITHDRAW_FEE;
      const { error } = await supabase.from("withdrawal_requests").insert({
        user_id: user.id,
        amount,
        fee: WITHDRAW_FEE,
        net_amount: netAmount,
        method: withdrawMethod,
        status: "pending",
      });
      if (error) throw error;

      toast.success("Withdrawal request submitted! Admin will process it.");
      setShowWithdraw(false);
      setWithdrawAmount("");

      const { data } = await supabase.from("withdrawal_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setWithdrawals(data || []);
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
        <Wallet className="h-6 w-6 text-primary" /> Creator Wallet
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">Your earnings from course sales (20% platform commission deducted)</p>

      {/* Balance cards */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <TrendingUp className="h-5 w-5 text-emerald-500" />
          <p className="mt-2 text-2xl font-bold text-foreground">${totalEarnings.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Total Earned</p>
        </div>
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <DollarSign className="h-5 w-5 text-primary" />
          <p className="mt-2 text-2xl font-bold text-primary">${availableBalance.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Available Balance</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <ArrowUpRight className="h-5 w-5 text-blue-500" />
          <p className="mt-2 text-2xl font-bold text-foreground">${totalWithdrawn.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Withdrawn</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Clock className="h-5 w-5 text-amber-500" />
          <p className="mt-2 text-2xl font-bold text-foreground">${pendingWithdrawals.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </div>
      </div>

      {/* Withdraw button */}
      <div className="mt-4">
        <Button onClick={() => setShowWithdraw(true)} disabled={availableBalance < MIN_WITHDRAW}
          className="gap-2">
          <ArrowUpRight className="h-4 w-4" /> Withdraw Funds
        </Button>
        <p className="text-xs text-muted-foreground mt-1">Min: ${MIN_WITHDRAW} • Fee: ${WITHDRAW_FEE} per withdrawal</p>
      </div>

      {/* Earnings history */}
      <h2 className="mt-8 text-lg font-bold text-foreground">Earnings History</h2>
      <div className="mt-3 space-y-2">
        {earnings.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <DollarSign className="mx-auto h-8 w-8 text-muted-foreground/30" />
            <p className="mt-2 text-sm text-muted-foreground">No earnings yet</p>
          </div>
        )}
        {earnings.map((e) => (
          <div key={e.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{e.source === "course" ? "📚 Course Sale" : e.source}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Sale: ${Number(e.amount).toFixed(2)} • Commission: {e.commission_rate}% (-${Number(e.commission_amount).toFixed(2)})
              </p>
              <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleDateString()}</p>
            </div>
            <p className="text-lg font-bold text-emerald-500">+${Number(e.net_amount).toFixed(2)}</p>
          </div>
        ))}
      </div>

      {/* Withdrawal history */}
      <h2 className="mt-8 text-lg font-bold text-foreground">Withdrawal History</h2>
      <div className="mt-3 space-y-2">
        {withdrawals.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <ArrowUpRight className="mx-auto h-8 w-8 text-muted-foreground/30" />
            <p className="mt-2 text-sm text-muted-foreground">No withdrawals yet</p>
          </div>
        )}
        {withdrawals.map((w) => (
          <div key={w.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{w.method?.toUpperCase()} Withdrawal</p>
              <p className="text-xs text-muted-foreground">Amount: ${Number(w.amount).toFixed(2)} • Fee: ${Number(w.fee).toFixed(2)} • Net: ${Number(w.net_amount).toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">{new Date(w.created_at).toLocaleDateString()}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
              w.status === "approved" ? "bg-emerald-500/20 text-emerald-500" :
              w.status === "pending" ? "bg-amber-500/20 text-amber-500" :
              "bg-destructive/20 text-destructive"
            }`}>{w.status}</span>
          </div>
        ))}
      </div>

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border p-5">
              <h3 className="text-lg font-bold text-foreground">Withdraw Funds</h3>
              <button onClick={() => setShowWithdraw(false)} className="rounded-full p-1.5 hover:bg-secondary">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-center">
                <p className="text-xs text-muted-foreground">Available Balance</p>
                <p className="text-3xl font-bold text-primary">${availableBalance.toFixed(2)}</p>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground">Amount ($)</label>
                <input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder={`Min $${MIN_WITHDRAW}`} min={MIN_WITHDRAW} max={availableBalance}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
                {withdrawAmount && parseFloat(withdrawAmount) >= MIN_WITHDRAW && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Fee: ${WITHDRAW_FEE} • You'll receive: ${(parseFloat(withdrawAmount) - WITHDRAW_FEE).toFixed(2)}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground">Withdraw To</label>
                <div className="mt-2 space-y-2">
                  {WITHDRAW_METHODS.map((m) => {
                    const hasInfo = profile?.[m.field];
                    return (
                      <button key={m.id} onClick={() => hasInfo && setWithdrawMethod(m.id)}
                        disabled={!hasInfo}
                        className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
                          withdrawMethod === m.id ? "border-primary bg-primary/5" : !hasInfo ? "border-border opacity-40 cursor-not-allowed" : "border-border hover:border-primary/30"
                        }`}>
                        <Smartphone className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-foreground">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{hasInfo ? profile[m.field] : "Not configured in profile"}</p>
                        </div>
                        {withdrawMethod === m.id && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button onClick={handleWithdraw} className="w-full"
                disabled={!withdrawMethod || !withdrawAmount || parseFloat(withdrawAmount) < MIN_WITHDRAW || processing}>
                {processing ? "Processing..." : "Submit Withdrawal Request"}
              </Button>
              <p className="text-center text-[10px] text-muted-foreground">
                Withdrawal will be processed by admin within 24-48 hours
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioWallet;

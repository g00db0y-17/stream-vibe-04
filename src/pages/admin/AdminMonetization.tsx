import { useState, useEffect } from "react";
import { DollarSign, Send, Ban, CheckCircle, BadgeCheck, XCircle, Search, Banknote, Key, Copy, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const AdminMonetization = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"channels" | "payments" | "send" | "codes">("channels");
  const [search, setSearch] = useState("");

  // Send payment form
  const [payForm, setPayForm] = useState({ user_id: "", amount: "", method: "bank_transfer", note: "", reference_number: "" });
  const [sending, setSending] = useState(false);

  // Suspend form
  const [suspendingId, setSuspendingId] = useState<string | null>(null);
  const [suspendReason, setSuspendReason] = useState("");

  useEffect(() => {
    const fetch = async () => {
      const [monRes, profRes, payRes] = await Promise.all([
        supabase.from("monetization").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("*"),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
      ]);
      setRecords(monRes.data || []);
      setProfiles(profRes.data || []);
      setPayments(payRes.data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const getProfile = (userId: string) => profiles.find((p) => p.user_id === userId);

  const toggleMonetization = async (userId: string, current: boolean) => {
    const { error } = await supabase.from("monetization").update({ is_monetized: !current } as any).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, is_monetized: !current } : r)));
      toast.success(!current ? "Monetization enabled" : "Monetization disabled");
    }
  };

  const suspendMonetization = async (userId: string) => {
    const { error } = await supabase.from("monetization").update({ 
      is_suspended: true, 
      suspended_reason: suspendReason || "Suspended by admin" 
    } as any).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, is_suspended: true, suspended_reason: suspendReason } : r)));
      setSuspendingId(null);
      setSuspendReason("");
      toast.success("Monetization suspended");
    }
  };

  const unsuspendMonetization = async (userId: string) => {
    const { error } = await supabase.from("monetization").update({ is_suspended: false, suspended_reason: null } as any).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, is_suspended: false, suspended_reason: null } : r)));
      toast.success("Monetization resumed");
    }
  };

  const toggleVerified = async (userId: string, current: boolean) => {
    const { error } = await supabase.from("profiles").update({ is_verified: !current } as any).eq("user_id", userId);
    if (!error) {
      setProfiles((prev) => prev.map((p) => (p.user_id === userId ? { ...p, is_verified: !current } : p)));
      toast.success(!current ? "✅ Verified badge added" : "Badge removed");
    }
  };

  const updatePlayButton = async (userId: string, level: string) => {
    const { error } = await supabase.from("monetization").update({ play_button_level: level } as any).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, play_button_level: level } : r)));
      toast.success(`Play button: ${level}`);
    }
  };

  const sendPayment = async () => {
    if (!payForm.user_id || !payForm.amount || Number(payForm.amount) <= 0) {
      toast.error("User ও amount দিন");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("payments").insert({
      user_id: payForm.user_id,
      amount: Number(payForm.amount),
      method: payForm.method,
      note: payForm.note,
      reference_number: payForm.reference_number || `PAY-${Date.now()}`,
      sent_by: user?.id,
      status: "sent",
      paid_at: new Date().toISOString(),
    } as any);

    if (!error) {
      // Update total earnings
      const rec = records.find((r) => r.user_id === payForm.user_id);
      if (rec) {
        await supabase.from("monetization").update({ 
          total_earnings: Number(rec.total_earnings || 0) + Number(payForm.amount) 
        } as any).eq("user_id", payForm.user_id);
        setRecords((prev) => prev.map((r) => 
          r.user_id === payForm.user_id 
            ? { ...r, total_earnings: Number(r.total_earnings || 0) + Number(payForm.amount) } 
            : r
        ));
      }

      toast.success(`$${payForm.amount} payment sent! 📨`);
      setPayForm({ user_id: "", amount: "", method: "bank_transfer", note: "", reference_number: "" });
      // Refresh payments
      const { data } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
      setPayments(data || []);
    } else {
      toast.error("Payment failed");
    }
    setSending(false);
  };

  const updatePaymentStatus = async (id: string, status: string) => {
    const updates: any = { status };
    if (status === "delivered") updates.received_at = new Date().toISOString();
    await supabase.from("payments").update(updates).eq("id", id);
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    toast.success(`Payment ${status}`);
  };

  const generateCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "MON-";
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  };

  const sendCodeToUser = async (userId: string) => {
    const code = generateCode();
    const { error } = await supabase.from("monetization").update({
      monetization_code: code,
      code_sent_at: new Date().toISOString(),
      code_verified: false,
    } as any).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => r.user_id === userId ? { ...r, monetization_code: code, code_sent_at: new Date().toISOString(), code_verified: false } : r));
      toast.success(`Code generated: ${code}. এই কোডটি user কে পোস্ট অফিসে পাঠান।`);
    } else {
      toast.error("Code generation failed");
    }
  };

  const filteredRecords = search
    ? records.filter((r) => {
        const p = getProfile(r.user_id);
        return p?.display_name?.toLowerCase().includes(search.toLowerCase()) || r.user_id.includes(search);
      })
    : records;

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Monetization & Payments</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage monetization, send payments, verified badges</p>

      {/* Tabs */}
      <div className="mt-4 flex gap-4 border-b border-border overflow-x-auto">
        {([
          { key: "channels", label: "Channels" },
          { key: "codes", label: "🔑 Secret Codes" },
          { key: "send", label: "📨 Send Payment" },
          { key: "payments", label: "Payment History" },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`whitespace-nowrap pb-3 text-sm font-medium transition-colors ${
              activeTab === tab.key ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Channels Tab */}
      {activeTab === "channels" && (
        <div className="mt-4">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or user ID..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          <div className="mt-4 space-y-3">
            {filteredRecords.map((r) => {
              const profile = getProfile(r.user_id);
              return (
                <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    {/* User info */}
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                          {(profile?.display_name || "U")[0].toUpperCase()}
                        </div>
                        {profile?.is_verified && (
                          <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 text-blue-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                          {profile?.is_verified && <BadgeCheck className="h-4 w-4 text-blue-400" />}
                        </div>
                        <p className="text-xs text-muted-foreground">{r.user_id.slice(0, 12)}...</p>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      {r.is_monetized && (
                        <span className="rounded-full bg-green-500/20 px-2.5 py-1 text-xs font-medium text-green-400">Monetized</span>
                      )}
                      {r.is_suspended && (
                        <span className="rounded-full bg-destructive/20 px-2.5 py-1 text-xs font-medium text-destructive">Suspended</span>
                      )}
                      {r.google_ads_enabled && (
                        <span className="rounded-full bg-blue-500/20 px-2.5 py-1 text-xs font-medium text-blue-400">Ads On</span>
                      )}
                      {r.play_button_level !== "none" && (
                        <span className="rounded-full bg-yellow-500/20 px-2.5 py-1 text-xs font-medium text-yellow-400">
                          {r.play_button_level === "silver" ? "🥈" : r.play_button_level === "gold" ? "🥇" : "💎"} {r.play_button_level}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Earnings */}
                  <div className="mt-3 flex items-center gap-6 text-sm">
                    <span className="text-muted-foreground">Earnings: <span className="font-semibold text-foreground">${Number(r.total_earnings || 0).toFixed(2)}</span></span>
                    {r.channel_name && <span className="text-muted-foreground">Channel: <span className="text-foreground">{r.channel_name}</span></span>}
                  </div>

                  {/* Suspend reason */}
                  {r.is_suspended && r.suspended_reason && (
                    <p className="mt-2 rounded-lg bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
                      Reason: {r.suspended_reason}
                    </p>
                  )}

                  {/* Suspend form */}
                  {suspendingId === r.user_id && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 border-t border-border pt-3">
                      <input
                        value={suspendReason}
                        onChange={(e) => setSuspendReason(e.target.value)}
                        placeholder="Suspension reason..."
                        className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                      />
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => suspendMonetization(r.user_id)} className="rounded-full bg-destructive px-4 py-1.5 text-xs font-medium text-destructive-foreground hover:opacity-90">
                          Confirm Suspend
                        </button>
                        <button onClick={() => setSuspendingId(null)} className="rounded-full bg-secondary px-4 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Actions */}
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                    {/* Verified badge */}
                    <button
                      onClick={() => toggleVerified(r.user_id, profile?.is_verified || false)}
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        profile?.is_verified
                          ? "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {profile?.is_verified ? "Remove Verified" : "Give Verified"}
                    </button>

                    {/* Monetization toggle */}
                    <button
                      onClick={() => toggleMonetization(r.user_id, r.is_monetized)}
                      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${
                        r.is_monetized
                          ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                          : "bg-secondary text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      {r.is_monetized ? "Disable Monetization" : "Enable Monetization"}
                    </button>

                    {/* Suspend/Unsuspend */}
                    {r.is_monetized && (
                      r.is_suspended ? (
                        <button
                          onClick={() => unsuspendMonetization(r.user_id)}
                          className="flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1.5 text-xs font-medium text-green-400 hover:bg-green-500/30"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Unsuspend
                        </button>
                      ) : (
                        <button
                          onClick={() => setSuspendingId(r.user_id)}
                          className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/30"
                        >
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </button>
                      )
                    )}

                    {/* Play button */}
                    <select
                      value={r.play_button_level || "none"}
                      onChange={(e) => updatePlayButton(r.user_id, e.target.value)}
                      className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs text-foreground focus:outline-none"
                    >
                      <option value="none">No Play Button</option>
                      <option value="silver">🥈 Silver</option>
                      <option value="gold">🥇 Gold</option>
                      <option value="diamond">💎 Diamond</option>
                    </select>

                    {/* Quick send */}
                    <button
                      onClick={() => { setActiveTab("send"); setPayForm({ ...payForm, user_id: r.user_id }); }}
                      className="flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/30"
                    >
                      <Send className="h-3.5 w-3.5" /> Send Payment
                    </button>

                    {/* Send Code */}
                    <button
                      onClick={() => sendCodeToUser(r.user_id)}
                      className="flex items-center gap-1 rounded-full bg-yellow-500/20 px-3 py-1.5 text-xs font-medium text-yellow-400 hover:bg-yellow-500/30"
                    >
                      <Key className="h-3.5 w-3.5" /> {r.monetization_code ? "Re-generate Code" : "Generate Code"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Codes Tab */}
      {activeTab === "codes" && (
        <div className="mt-6">
          <div className="rounded-xl border border-border bg-card p-5 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <Key className="h-6 w-6 text-yellow-400" />
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">Per-User Secret Codes</h2>
                <p className="text-sm text-muted-foreground">প্রতিটি user এর জন্য আলাদা কোড জেনারেট করুন এবং পোস্ট অফিসে পাঠান। User সেই কোড দিয়ে monetization activate করবে।</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {records.map((r) => {
              const profile = getProfile(r.user_id);
              return (
                <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        {(profile?.display_name || "U")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{profile?.display_name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{r.user_id.slice(0, 16)}...</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.code_verified && <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">✅ Verified</span>}
                      {r.is_monetized && <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">Monetized</span>}
                    </div>
                  </div>

                  <div className="mt-3 border-t border-border pt-3">
                    {r.monetization_code ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Code:</span>
                          <code className="rounded bg-secondary px-3 py-1 font-mono text-sm font-bold text-foreground">{r.monetization_code}</code>
                          <button onClick={() => { navigator.clipboard.writeText(r.monetization_code); toast.success("Code copied!"); }}
                            className="rounded-full bg-secondary p-1.5 text-muted-foreground hover:text-foreground">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Generated: {r.code_sent_at ? new Date(r.code_sent_at).toLocaleString("en-GB") : "N/A"}
                          {r.code_verified ? " • ✅ User verified this code" : " • ⏳ Waiting for user verification"}
                        </p>
                        <div className="flex gap-2">
                          <button onClick={() => sendCodeToUser(r.user_id)}
                            className="flex items-center gap-1.5 rounded-full bg-yellow-500/20 px-4 py-1.5 text-xs font-medium text-yellow-400 hover:bg-yellow-500/30">
                            <Key className="h-3.5 w-3.5" /> Re-generate Code
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">No code generated yet</p>
                        <button onClick={() => sendCodeToUser(r.user_id)}
                          className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90">
                          <Mail className="h-3.5 w-3.5" /> Generate & Send Code
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Send Payment Tab */}
      {activeTab === "send" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 max-w-xl">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
            <div className="flex items-center gap-3">
              <Banknote className="h-8 w-8 text-primary" />
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">Send Payment</h2>
                <p className="text-sm text-muted-foreground">পোস্ট অফিসের মতো পেমেন্ট পাঠান</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Select User *</label>
                <select
                  value={payForm.user_id}
                  onChange={(e) => setPayForm({ ...payForm, user_id: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Select creator --</option>
                  {records.filter((r) => r.is_monetized).map((r) => {
                    const p = getProfile(r.user_id);
                    return (
                      <option key={r.user_id} value={r.user_id}>
                        {p?.display_name || r.user_id.slice(0, 12)} (${Number(r.total_earnings || 0).toFixed(2)} earned)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Amount ($) *</label>
                <input
                  type="number"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Payment Method</label>
                <select
                  value={payForm.method}
                  onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="bank_transfer">🏦 Bank Transfer</option>
                  <option value="bkash">📱 bKash</option>
                  <option value="nagad">📱 Nagad</option>
                  <option value="postal">📮 Post Office</option>
                  <option value="check">📝 Check</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Reference Number</label>
                <input
                  value={payForm.reference_number}
                  onChange={(e) => setPayForm({ ...payForm, reference_number: e.target.value })}
                  placeholder="Auto-generated if empty"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Note</label>
                <textarea
                  value={payForm.note}
                  onChange={(e) => setPayForm({ ...payForm, note: e.target.value })}
                  placeholder="Payment note (optional)..."
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                onClick={sendPayment}
                disabled={sending}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {sending ? (
                  <><div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> Sending...</>
                ) : (
                  <><Send className="h-4 w-4" /> Send Payment 📨</>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Payment History Tab */}
      {activeTab === "payments" && (
        <div className="mt-4">
          {payments.length > 0 ? (
            <div className="space-y-2">
              {payments.map((p) => {
                const profile = getProfile(p.user_id);
                return (
                  <div key={p.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        p.status === "delivered" ? "bg-green-500/20" : p.status === "sent" ? "bg-blue-500/20" : "bg-muted"
                      }`}>
                        {p.status === "delivered" ? (
                          <CheckCircle className="h-5 w-5 text-green-400" />
                        ) : p.status === "sent" ? (
                          <Send className="h-5 w-5 text-blue-400" />
                        ) : (
                          <Banknote className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          ${Number(p.amount).toFixed(2)} → {profile?.display_name || p.user_id.slice(0, 8)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.method} · {p.reference_number} · {new Date(p.created_at).toLocaleDateString()}
                        </p>
                        {p.note && <p className="text-xs text-muted-foreground">Note: {p.note}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        p.status === "delivered" ? "bg-green-500/20 text-green-400" :
                        p.status === "sent" ? "bg-blue-500/20 text-blue-400" :
                        "bg-muted text-muted-foreground"
                      }`}>{p.status}</span>
                      {p.status === "sent" && (
                        <button
                          onClick={() => updatePaymentStatus(p.id, "delivered")}
                          className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400 hover:bg-green-500/30"
                        >
                          Mark Delivered ✅
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12">
              <Banknote className="h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No payments yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminMonetization;

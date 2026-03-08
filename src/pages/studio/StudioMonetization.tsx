import { useState, useEffect } from "react";
import { DollarSign, Award, TrendingUp, Shield, FileText, CheckCircle, Clock, XCircle, Ban, Banknote, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const playButtonLevels = [
  { level: "none", label: "No Play Button", requirement: "Need 100K subscribers", icon: "🎯", color: "text-muted-foreground", threshold: 0 },
  { level: "silver", label: "Silver Play Button", requirement: "100K subscribers", icon: "🥈", color: "text-gray-300", threshold: 100000 },
  { level: "gold", label: "Gold Play Button", requirement: "1M subscribers", icon: "🥇", color: "text-yellow-400", threshold: 1000000 },
  { level: "diamond", label: "Diamond Play Button", requirement: "10M subscribers", icon: "💎", color: "text-blue-400", threshold: 10000000 },
];

const contentTypes = [
  "Education", "Entertainment", "Gaming", "Music", "Tech", "Vlogs",
  "Cooking", "Sports", "News", "Comedy", "Other"
];

const StudioMonetization = () => {
  const { user } = useAuth();
  const [monetization, setMonetization] = useState<any>(null);
  const [subscribers, setSubscribers] = useState(0);
  const [totalViews, setTotalViews] = useState(0);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "payments">("overview");
  const [applyForm, setApplyForm] = useState({
    channel_name: "", channel_description: "", content_type: "Entertainment", secret_code: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [monRes, subRes, payRes, vidRes] = await Promise.all([
        supabase.from("monetization").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
        supabase.from("payments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("videos").select("views").eq("user_id", user.id),
      ]);
      setMonetization(monRes.data);
      setSubscribers(subRes.data || 0);
      setPayments(payRes.data || []);
      setTotalViews((vidRes.data || []).reduce((s: number, v: any) => s + (v.views || 0), 0));
      setLoading(false);
    };
    fetch();
  }, [user]);

  const toggleAds = async () => {
    if (!monetization || !user || !monetization.is_monetized || monetization.is_suspended) {
      toast.error("Monetization must be active and not suspended");
      return;
    }
    const { error } = await supabase.from("monetization").update({ google_ads_enabled: !monetization.google_ads_enabled }).eq("user_id", user.id);
    if (!error) {
      setMonetization({ ...monetization, google_ads_enabled: !monetization.google_ads_enabled });
      toast.success(monetization.google_ads_enabled ? "Ads disabled" : "Ads enabled");
    }
  };

  const handleApply = async () => {
    if (!user || !applyForm.channel_name.trim()) {
      toast.error("Channel name দিন");
      return;
    }
    setSubmitting(true);

    // If user has a code (approved), verify it
    if (monetization?.application_status === "approved" && monetization?.monetization_code) {
      if (applyForm.secret_code !== monetization.monetization_code) {
        toast.error("Invalid code! সঠিক কোডটি দিন।");
        setSubmitting(false);
        return;
      }
      // Code matches - activate monetization
      const { error } = await supabase.from("monetization").update({
        is_monetized: true,
        code_verified: true,
        channel_name: applyForm.channel_name,
        channel_description: applyForm.channel_description,
        content_type: applyForm.content_type,
      } as any).eq("user_id", user.id);
      if (!error) {
        setMonetization({ ...monetization, is_monetized: true, code_verified: true });
        setShowApplyForm(false);
        toast.success("🎉 Monetization activated!");
      }
    } else {
      // Submit application as pending
      const { error } = await supabase.from("monetization").update({
        application_status: "pending",
        application_date: new Date().toISOString(),
        channel_name: applyForm.channel_name,
        channel_description: applyForm.channel_description,
        content_type: applyForm.content_type,
      } as any).eq("user_id", user.id);
      if (!error) {
        setMonetization({ ...monetization, application_status: "pending" });
        setShowApplyForm(false);
        toast.success("আবেদন জমা হয়েছে! Admin review করবে।");
      }
    }
    setSubmitting(false);
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Earn on StreamVault</h1>

      {/* Suspended warning */}
      {monetization?.is_suspended && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl border border-destructive bg-destructive/10 p-5">
          <div className="flex items-center gap-3">
            <Ban className="h-6 w-6 text-destructive" />
            <div>
              <h2 className="font-bold text-destructive">Monetization Suspended</h2>
              <p className="text-sm text-destructive/80">
                {monetization.suspended_reason || "Your monetization has been suspended by admin. Contact support."}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="mt-4 flex gap-4 border-b border-border">
        {(["overview", "payments"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm font-medium capitalize ${activeTab === tab ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground"}`}>
            {tab === "payments" ? `💰 Payments (${payments.length})` : "Overview"}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          {/* Status */}
          {monetization?.is_monetized && !monetization?.is_suspended ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-400" />
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">Monetization Active ✅</h2>
                  <p className="text-sm text-muted-foreground">Your channel is monetized. Earn from ads and premium viewers.</p>
                </div>
              </div>
            </motion.div>
          ) : !monetization?.is_suspended && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-border bg-card p-6">
              <div className="flex items-start gap-3">
                <DollarSign className="mt-1 h-8 w-8 text-primary" />
                <div>
                  <h2 className="font-heading text-lg font-bold text-foreground">Start your earning journey</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Earn income by showing ads and connecting with your fans.</p>
                  
                  {/* Stats */}
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-secondary p-3 text-center">
                      <p className="text-lg font-bold text-foreground">{subscribers.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Subscribers</p>
                    </div>
                    <div className="rounded-lg bg-secondary p-3 text-center">
                      <p className="text-lg font-bold text-foreground">{totalViews.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Total Views</p>
                    </div>
                  </div>

                  {monetization?.application_status === "approved" && !monetization?.code_verified ? (
                    <div className="mt-4">
                      <div className="flex items-center gap-2 rounded-lg bg-green-500/10 px-4 py-3 mb-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="text-sm font-semibold text-foreground">আবেদন Approved! 🎉</p>
                          <p className="text-xs text-muted-foreground">Admin আপনাকে একটি unique code পাঠিয়েছে। সেটি নিচে দিন।</p>
                        </div>
                      </div>
                      {!showApplyForm && (
                        <button onClick={() => setShowApplyForm(true)} className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                          Enter Monetization Code
                        </button>
                      )}
                    </div>
                  ) : monetization?.application_status === "pending" ? (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-yellow-500/10 px-4 py-3">
                      <Clock className="h-5 w-5 text-yellow-500" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">আবেদন Review হচ্ছে...</p>
                        <p className="text-xs text-muted-foreground">Admin আপনার আবেদন দেখছে। Approve হলে unique code পাবেন।</p>
                      </div>
                    </div>
                  ) : (
                    !showApplyForm && (
                      <button onClick={() => setShowApplyForm(true)} className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                        Apply for Monetization
                      </button>
                    )
                  )}
                </div>
              </div>

              {showApplyForm && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 border-t border-border pt-6">
                  <h3 className="font-heading text-base font-bold text-foreground"><FileText className="mr-2 inline h-5 w-5" />
                    {monetization?.application_status === "approved" ? "Enter Monetization Code" : "Monetization Application"}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {monetization?.application_status === "approved" 
                      ? "Admin এর পাঠানো unique code দিন monetization activate করতে।" 
                      : "সব তথ্য সঠিকভাবে পূরণ করুন।"}
                  </p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">Channel Name *</label>
                      <input value={applyForm.channel_name} onChange={(e) => setApplyForm({ ...applyForm, channel_name: e.target.value })} placeholder="আপনার চ্যানেলের নাম"
                        className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                    </div>
                    {monetization?.application_status !== "approved" && (
                      <>
                        <div>
                          <label className="text-sm font-medium text-foreground">Channel Description</label>
                          <textarea value={applyForm.channel_description} onChange={(e) => setApplyForm({ ...applyForm, channel_description: e.target.value })} placeholder="আপনার চ্যানেল সম্পর্কে..." rows={3}
                            className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-foreground">Content Type *</label>
                          <select value={applyForm.content_type} onChange={(e) => setApplyForm({ ...applyForm, content_type: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                            {contentTypes.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
                          </select>
                        </div>
                      </>
                    )}
                    {monetization?.application_status === "approved" && (
                      <div>
                        <label className="text-sm font-medium text-foreground">Monetization Code * (Admin এর পাঠানো কোড)</label>
                        <p className="text-xs text-muted-foreground">আপনার জন্য Admin এর পাঠানো unique কোডটি এখানে দিন</p>
                        <input type="password" value={applyForm.secret_code} onChange={(e) => setApplyForm({ ...applyForm, secret_code: e.target.value })} placeholder="SV-XXXXXXXX"
                          className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                      </div>
                    )}
                    <div className="flex gap-3 pt-2">
                      <button onClick={handleApply} disabled={submitting}
                        className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
                        {submitting ? "Processing..." : monetization?.application_status === "approved" ? "Activate Monetization" : "Submit Application"}
                      </button>
                      <button onClick={() => setShowApplyForm(false)} className="rounded-full bg-secondary px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted">Cancel</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Ads toggles */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-4 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">Watch Page Ads</h3>
                <p className="mt-1 text-sm text-muted-foreground">Earn from ads & premium viewers</p>
                {(!monetization?.is_monetized || monetization?.is_suspended) && <p className="mt-1 text-xs text-yellow-400">⚠️ Monetization must be active</p>}
              </div>
              <button onClick={toggleAds} disabled={!monetization?.is_monetized || monetization?.is_suspended}
                className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-30 ${monetization?.google_ads_enabled ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${monetization?.google_ads_enabled ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
          </motion.div>

          {/* Earnings */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-4 rounded-xl border border-border bg-card p-6">
            <h3 className="font-heading text-base font-bold text-foreground">Total Earnings</h3>
            <p className="mt-2 text-3xl font-bold text-foreground">${Number(monetization?.total_earnings || 0).toFixed(2)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Lifetime earnings from your channel</p>
          </motion.div>

          {/* Play Buttons */}
          <div className="mt-8">
            <h2 className="font-heading text-lg font-bold text-foreground">Eligibility</h2>
            <div className="mt-4 rounded-xl border border-border bg-card p-5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{subscribers.toLocaleString()} subscribers</span><span>100,000</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min((subscribers / 100000) * 100, 100)}%` }} />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {playButtonLevels.map((pb, i) => {
                const isActive = pb.level === (monetization?.play_button_level || "none");
                return (
                  <motion.div key={pb.level} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
                    className={`rounded-xl border p-5 ${isActive && pb.level !== "none" ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{pb.icon}</span>
                      <div><p className={`font-semibold ${pb.color}`}>{pb.label}</p><p className="text-xs text-muted-foreground">{pb.requirement}</p></div>
                    </div>
                    {isActive && pb.level !== "none" && <span className="mt-2 inline-block rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary">Current Level</span>}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <div className="mt-6">
          <h2 className="font-heading text-lg font-bold text-foreground">Payment History</h2>
          <p className="mt-1 text-sm text-muted-foreground">পেমেন্ট যা আপনাকে পাঠানো হয়েছে</p>

          {payments.length > 0 ? (
            <div className="mt-4 space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      p.status === "delivered" ? "bg-green-500/20" : "bg-blue-500/20"
                    }`}>
                      {p.status === "delivered" ? <CheckCircle className="h-5 w-5 text-green-400" /> : <Banknote className="h-5 w-5 text-blue-400" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">${Number(p.amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.method === "bank_transfer" ? "🏦 Bank Transfer" :
                         p.method === "bkash" ? "📱 bKash" :
                         p.method === "nagad" ? "📱 Nagad" :
                         p.method === "postal" ? "📮 Post Office" : "📝 Check"}
                        {" · "}{p.reference_number}
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                      {p.note && <p className="text-xs text-muted-foreground italic">"{p.note}"</p>}
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                    p.status === "delivered" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
                  }`}>
                    {p.status === "delivered" ? "✅ Received" : "📨 Sent"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center py-12">
              <Banknote className="h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">No payments yet</p>
              <p className="mt-1 text-xs text-muted-foreground">Monetization active হলে admin পেমেন্ট পাঠাবে</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudioMonetization;

import { useState, useEffect } from "react";
import { DollarSign, Award, TrendingUp, Shield, FileText, CheckCircle, Clock, XCircle } from "lucide-react";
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
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applyForm, setApplyForm] = useState({
    channel_name: "",
    channel_description: "",
    content_type: "Entertainment",
    secret_code: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [monRes, subRes] = await Promise.all([
        supabase.from("monetization").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
      ]);
      setMonetization(monRes.data);
      setSubscribers(subRes.data || 0);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const toggleAds = async () => {
    if (!monetization || !user || !monetization.is_monetized) {
      toast.error("Monetization must be active first");
      return;
    }
    const { error } = await supabase
      .from("monetization")
      .update({ google_ads_enabled: !monetization.google_ads_enabled })
      .eq("user_id", user.id);
    if (!error) {
      setMonetization({ ...monetization, google_ads_enabled: !monetization.google_ads_enabled });
      toast.success(monetization.google_ads_enabled ? "Ads disabled" : "Ads enabled");
    }
  };

  const handleApply = async () => {
    if (!user || !applyForm.channel_name.trim() || !applyForm.secret_code.trim()) {
      toast.error("সব ফিল্ড পূরণ করুন");
      return;
    }

    setSubmitting(true);

    // Verify secret code
    const { data: settingsData } = await supabase
      .from("platform_settings")
      .select("value")
      .eq("key", "monetization_secret_code")
      .maybeSingle();

    if (!settingsData || settingsData.value !== applyForm.secret_code) {
      toast.error("Invalid secret code! সঠিক কোড দিন।");
      setSubmitting(false);
      return;
    }

    // Update monetization
    const { error } = await supabase
      .from("monetization")
      .update({
        is_monetized: true,
        application_status: "approved",
        application_date: new Date().toISOString(),
        channel_name: applyForm.channel_name,
        channel_description: applyForm.channel_description,
        content_type: applyForm.content_type,
      } as any)
      .eq("user_id", user.id);

    if (!error) {
      setMonetization({
        ...monetization,
        is_monetized: true,
        application_status: "approved",
        application_date: new Date().toISOString(),
        channel_name: applyForm.channel_name,
      });
      setShowApplyForm(false);
      toast.success("🎉 Monetization activated successfully!");
    } else {
      toast.error("Failed to activate monetization");
    }
    setSubmitting(false);
  };

  const currentLevel = playButtonLevels.find((p) => p.level === (monetization?.play_button_level || "none"));

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Earn on StreamVault</h1>

      {/* Monetization Status */}
      {monetization?.is_monetized ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-6"
        >
          <div className="flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-green-400" />
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Monetization Active ✅</h2>
              <p className="text-sm text-muted-foreground">
                Your channel is monetized. Earn from ads and premium viewers.
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-start gap-3">
            <DollarSign className="mt-1 h-8 w-8 text-primary" />
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Start your earning journey</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Earn income by showing ads and connecting with your fans, and gain access to creator tools and support.
              </p>
              {!showApplyForm && (
                <button
                  onClick={() => setShowApplyForm(true)}
                  className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Apply for Monetization
                </button>
              )}
            </div>
          </div>

          {/* Application Form */}
          {showApplyForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-6 border-t border-border pt-6"
            >
              <h3 className="font-heading text-base font-bold text-foreground">
                <FileText className="mr-2 inline h-5 w-5" />
                Monetization Application
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                সব তথ্য সঠিকভাবে পূরণ করুন এবং সিক্রেট কোড দিন।
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Channel Name *</label>
                  <input
                    value={applyForm.channel_name}
                    onChange={(e) => setApplyForm({ ...applyForm, channel_name: e.target.value })}
                    placeholder="আপনার চ্যানেলের নাম"
                    className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Channel Description</label>
                  <textarea
                    value={applyForm.channel_description}
                    onChange={(e) => setApplyForm({ ...applyForm, channel_description: e.target.value })}
                    placeholder="আপনার চ্যানেল সম্পর্কে বিস্তারিত..."
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Content Type *</label>
                  <select
                    value={applyForm.content_type}
                    onChange={(e) => setApplyForm({ ...applyForm, content_type: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {contentTypes.map((ct) => (
                      <option key={ct} value={ct}>{ct}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Secret Code *</label>
                  <p className="text-xs text-muted-foreground">Admin থেকে প্রাপ্ত সিক্রেট কোড দিন</p>
                  <input
                    type="password"
                    value={applyForm.secret_code}
                    onChange={(e) => setApplyForm({ ...applyForm, secret_code: e.target.value })}
                    placeholder="Enter secret code"
                    className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleApply}
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                        Verifying...
                      </>
                    ) : (
                      "Submit Application"
                    )}
                  </button>
                  <button
                    onClick={() => setShowApplyForm(false)}
                    className="rounded-full bg-secondary px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Watch Page Ads */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-4 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-foreground">Watch Page Ads</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Earn from ads & premium viewers on the Watch Page
            </p>
            {!monetization?.is_monetized && (
              <p className="mt-1 text-xs text-yellow-400">⚠️ Monetization must be active first</p>
            )}
          </div>
          <button
            onClick={toggleAds}
            disabled={!monetization?.is_monetized}
            className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-30 ${
              monetization?.google_ads_enabled ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${
                monetization?.google_ads_enabled ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </motion.div>

      {/* Shorts Feed Ads */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-4 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-foreground">Shorts Feed Ads</h3>
            <p className="mt-1 text-sm text-muted-foreground">Earn from ads shown between Shorts</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Coming soon</span>
        </div>
      </motion.div>

      {/* Memberships */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-foreground">Memberships</h3>
            <p className="mt-1 text-sm text-muted-foreground">Offer paid memberships to your fans</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Coming soon</span>
        </div>
      </motion.div>

      {/* Earnings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-4 rounded-xl border border-border bg-card p-6"
      >
        <h3 className="font-heading text-base font-bold text-foreground">Total Earnings</h3>
        <p className="mt-2 text-3xl font-bold text-foreground">
          ${Number(monetization?.total_earnings || 0).toFixed(2)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Lifetime earnings from your channel</p>
      </motion.div>

      {/* Play Button Rewards */}
      <div className="mt-8">
        <h2 className="font-heading text-lg font-bold text-foreground">Eligibility</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current subscribers: {subscribers.toLocaleString()}
        </p>

        {/* Progress bar */}
        <div className="mt-4 rounded-xl border border-border bg-card p-5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{subscribers.toLocaleString()} subscribers</span>
            <span>100,000</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${Math.min((subscribers / 100000) * 100, 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {playButtonLevels.map((pb, i) => {
            const isActive = pb.level === (monetization?.play_button_level || "none");
            const isAchieved = subscribers >= pb.threshold && pb.threshold > 0;

            return (
              <motion.div
                key={pb.level}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className={`rounded-xl border p-5 ${
                  isActive && pb.level !== "none" ? "border-primary bg-primary/10" : "border-border bg-card"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{pb.icon}</span>
                  <div>
                    <p className={`font-semibold ${pb.color}`}>{pb.label}</p>
                    <p className="text-xs text-muted-foreground">{pb.requirement}</p>
                  </div>
                </div>
                {isAchieved && !isActive && (
                  <span className="mt-2 inline-block rounded-full bg-green-500/20 px-2 py-0.5 text-xs text-green-400">
                    Eligible!
                  </span>
                )}
                {isActive && pb.level !== "none" && (
                  <span className="mt-2 inline-block rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary">
                    Current Level
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudioMonetization;

import { useState, useEffect } from "react";
import { DollarSign, Award, TrendingUp, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const playButtonLevels = [
  { level: "none", label: "No Play Button", requirement: "Need 100K subscribers", icon: "🎯", color: "text-muted-foreground" },
  { level: "silver", label: "Silver Play Button", requirement: "100K subscribers", icon: "🥈", color: "text-gray-300" },
  { level: "gold", label: "Gold Play Button", requirement: "1M subscribers", icon: "🥇", color: "text-yellow-400" },
  { level: "diamond", label: "Diamond Play Button", requirement: "10M subscribers", icon: "💎", color: "text-blue-400" },
];

const StudioMonetization = () => {
  const { user } = useAuth();
  const [monetization, setMonetization] = useState<any>(null);
  const [subscribers, setSubscribers] = useState(0);
  const [loading, setLoading] = useState(true);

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
    if (!monetization || !user) return;
    const { error } = await supabase
      .from("monetization")
      .update({ google_ads_enabled: !monetization.google_ads_enabled })
      .eq("user_id", user.id);
    if (!error) {
      setMonetization({ ...monetization, google_ads_enabled: !monetization.google_ads_enabled });
      toast.success(monetization.google_ads_enabled ? "Ads disabled" : "Ads enabled");
    }
  };

  const applyForMonetization = async () => {
    if (!user) return;
    const { error } = await supabase
      .from("monetization")
      .update({ is_monetized: true })
      .eq("user_id", user.id);
    if (!error) {
      setMonetization({ ...monetization, is_monetized: true });
      toast.success("Monetization application submitted!");
    }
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
      <h1 className="font-heading text-2xl font-bold text-foreground">Monetization</h1>
      <p className="mt-1 text-sm text-muted-foreground">Start your earning journey</p>

      {/* Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-xl border border-border bg-card p-6"
      >
        <div className="flex items-center gap-3">
          <DollarSign className="h-8 w-8 text-primary" />
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              {monetization?.is_monetized ? "Monetization Active" : "Start Earning"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {monetization?.is_monetized
                ? "Your channel is monetized. Earn from ads and premium viewers."
                : "Earn income by showing ads and connecting with your fans."}
            </p>
          </div>
        </div>

        {!monetization?.is_monetized && (
          <button
            onClick={applyForMonetization}
            className="mt-4 rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Apply for Monetization
          </button>
        )}
      </motion.div>

      {/* Google Ads */}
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
          </div>
          <button
            onClick={toggleAds}
            className={`relative h-6 w-11 rounded-full transition-colors ${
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

      {/* Earnings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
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
        <h2 className="font-heading text-lg font-bold text-foreground">Play Button Rewards</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current subscribers: {subscribers.toLocaleString()}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {playButtonLevels.map((pb, i) => {
            const isActive = pb.level === (monetization?.play_button_level || "none");
            const isAchieved =
              (pb.level === "silver" && subscribers >= 100000) ||
              (pb.level === "gold" && subscribers >= 1000000) ||
              (pb.level === "diamond" && subscribers >= 10000000);

            return (
              <motion.div
                key={pb.level}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className={`rounded-xl border p-5 ${
                  isActive ? "border-primary bg-primary/10" : "border-border bg-card"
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

        {/* Progress */}
        <div className="mt-6 rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Subscriber Progress</h3>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{subscribers.toLocaleString()} subscribers</span>
              <span>100,000</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.min((subscribers / 100000) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioMonetization;

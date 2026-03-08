import { useState, useEffect } from "react";
import { CalendarDays, Flame, Gift, Star, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const STREAK_REWARDS = [
  { day: 1, points: 5, label: "Day 1" },
  { day: 2, points: 5, label: "Day 2" },
  { day: 3, points: 10, label: "Day 3" },
  { day: 4, points: 10, label: "Day 4" },
  { day: 5, points: 15, label: "Day 5" },
  { day: 6, points: 15, label: "Day 6" },
  { day: 7, points: 50, label: "Day 7 🎉" },
];

const MILESTONES = [
  { days: 7, badge: "🔥", label: "Week Warrior", points: 50 },
  { days: 14, badge: "⚡", label: "Two-Week Champion", points: 100 },
  { days: 30, badge: "👑", label: "Monthly Legend", points: 300 },
];

const DailyRewardWidget = () => {
  const { user } = useAuth();
  const [currentStreak, setCurrentStreak] = useState(0);
  const [totalDays, setTotalDays] = useState(0);
  const [claimedToday, setClaimedToday] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [recentLogins, setRecentLogins] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchStreak();
  }, [user]);

  const fetchStreak = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("daily_logins")
      .select("*")
      .eq("user_id", user.id)
      .order("login_date", { ascending: false })
      .limit(30);

    const logins = data || [];
    setRecentLogins(logins);
    setTotalDays(logins.length);

    const today = new Date().toISOString().split("T")[0];
    const todayClaimed = logins.some((l: any) => l.login_date === today);
    setClaimedToday(todayClaimed);

    // Calculate streak
    let streak = 0;
    const sorted = logins.map((l: any) => l.login_date).sort().reverse();
    const startDate = todayClaimed ? today : new Date(Date.now() - 86400000).toISOString().split("T")[0];
    
    for (let i = 0; i < sorted.length; i++) {
      const expected = new Date(new Date(startDate).getTime() - i * 86400000).toISOString().split("T")[0];
      if (sorted[i] === expected) {
        streak++;
      } else break;
    }
    setCurrentStreak(streak);
  };

  const claimReward = async () => {
    if (!user || claimedToday || claiming) return;
    setClaiming(true);

    const streakDay = (currentStreak % 7) + 1;
    const reward = STREAK_REWARDS[streakDay - 1];
    const points = reward.points;

    const { error } = await supabase.from("daily_logins").insert({
      user_id: user.id,
      points_earned: points,
      streak_day: streakDay,
    } as any);

    if (error) {
      if (error.code === "23505") {
        toast.info("আজকের reward আগেই নেওয়া হয়েছে!");
      } else {
        toast.error("Failed to claim reward");
      }
      setClaiming(false);
      return;
    }

    // Add points to user_points
    const { data: existing } = await supabase.from("user_points").select("*").eq("user_id", user.id).single();
    if (existing) {
      await supabase.from("user_points").update({ 
        points: existing.points + points,
        updated_at: new Date().toISOString() 
      }).eq("user_id", user.id);
    } else {
      await supabase.from("user_points").insert({ user_id: user.id, points });
    }

    // Check milestone badges
    const newStreak = currentStreak + 1;
    for (const milestone of MILESTONES) {
      if (newStreak === milestone.days) {
        await supabase.from("user_badges").upsert({
          user_id: user.id,
          badge_key: `streak_${milestone.days}`,
          badge_name: milestone.label,
          badge_icon: milestone.badge,
        }, { onConflict: "user_id,badge_key" });
        toast.success(`🏆 Badge earned: ${milestone.label}!`);
      }
    }

    toast.success(`+${points} points claimed! 🎁`);
    setClaimedToday(true);
    setCurrentStreak(newStreak);
    setClaiming(false);
    fetchStreak();
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500/20 to-red-500/20 px-3 py-1.5 text-xs font-semibold text-foreground hover:opacity-80 transition-opacity"
      >
        <Flame className={`h-3.5 w-3.5 ${currentStreak > 0 ? "text-orange-500" : "text-muted-foreground"}`} />
        <span>{currentStreak}d</span>
        {!claimedToday && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="fixed sm:absolute top-16 sm:top-full sm:mt-2 left-2 right-2 sm:left-auto sm:right-0 sm:w-80 rounded-xl border border-border bg-card shadow-xl z-50 overflow-hidden max-h-[80vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 p-4 text-center">
              <div className="text-3xl mb-1">🔥</div>
              <p className="font-bold text-foreground text-lg">{currentStreak} Day Streak</p>
              <p className="text-xs text-muted-foreground">{totalDays} total days logged in</p>
            </div>

            {/* Weekly Progress */}
            <div className="p-4">
              <p className="text-xs font-semibold text-foreground mb-3">Weekly Progress</p>
              <div className="flex justify-between gap-1">
                {STREAK_REWARDS.map((r, i) => {
                  const dayInCycle = currentStreak % 7;
                  const completed = claimedToday ? i < dayInCycle || (dayInCycle === 0 && currentStreak > 0) : i < dayInCycle;
                  const isToday = claimedToday ? false : i === dayInCycle;
                  return (
                    <div
                      key={r.day}
                      className={`flex flex-col items-center gap-1 rounded-lg p-1.5 flex-1 ${
                        completed ? "bg-orange-500/10" : isToday ? "bg-primary/10 ring-1 ring-primary" : "bg-secondary"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 text-orange-500" />
                      ) : (
                        <Gift className={`h-4 w-4 ${isToday ? "text-primary" : "text-muted-foreground"}`} />
                      )}
                      <span className="text-[9px] text-muted-foreground">{r.label}</span>
                      <span className={`text-[10px] font-bold ${completed ? "text-orange-500" : "text-foreground"}`}>+{r.points}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Claim Button */}
            <div className="px-4 pb-4">
              <button
                onClick={claimReward}
                disabled={claimedToday || claiming}
                className={`w-full rounded-lg py-2.5 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  claimedToday
                    ? "bg-secondary text-muted-foreground cursor-not-allowed"
                    : "bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90"
                }`}
              >
                {claiming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : claimedToday ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    আজকের Reward নেওয়া হয়েছে
                  </>
                ) : (
                  <>
                    <Gift className="h-4 w-4" />
                    আজকের Reward নাও
                  </>
                )}
              </button>
            </div>

            {/* Milestones */}
            <div className="border-t border-border p-4">
              <p className="text-xs font-semibold text-foreground mb-2">Streak Milestones</p>
              <div className="space-y-2">
                {MILESTONES.map((m) => (
                  <div key={m.days} className="flex items-center gap-2">
                    <span className="text-lg">{m.badge}</span>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-foreground">{m.label}</p>
                      <p className="text-[10px] text-muted-foreground">{m.days} days • +{m.points} bonus</p>
                    </div>
                    {currentStreak >= m.days ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">{m.days - currentStreak} left</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DailyRewardWidget;

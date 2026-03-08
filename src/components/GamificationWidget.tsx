import { useState, useEffect } from "react";
import { Trophy, Star, Flame, Medal, Award, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface UserPoints {
  user_id: string;
  points: number;
  level: number;
  watch_count: number;
  like_count: number;
  share_count: number;
  comment_count: number;
}

interface Badge {
  badge_key: string;
  badge_name: string;
  badge_icon: string;
  earned_at: string;
}

const LEVEL_THRESHOLDS = [0, 50, 150, 350, 700, 1200, 2000, 3500, 5500, 8000];
const LEVEL_NAMES = ["Newcomer", "Explorer", "Viewer", "Fan", "Enthusiast", "Expert", "Master", "Legend", "Champion", "Icon"];

const BADGE_DEFINITIONS = [
  { key: "first_watch", name: "First Watch", icon: "👀", condition: (p: UserPoints) => p.watch_count >= 1 },
  { key: "binge_10", name: "Binge Watcher", icon: "📺", condition: (p: UserPoints) => p.watch_count >= 10 },
  { key: "binge_50", name: "Marathon Runner", icon: "🏃", condition: (p: UserPoints) => p.watch_count >= 50 },
  { key: "first_like", name: "First Like", icon: "❤️", condition: (p: UserPoints) => p.like_count >= 1 },
  { key: "like_25", name: "Supporter", icon: "💪", condition: (p: UserPoints) => p.like_count >= 25 },
  { key: "commenter", name: "Commenter", icon: "💬", condition: (p: UserPoints) => p.comment_count >= 5 },
  { key: "social", name: "Social Butterfly", icon: "🦋", condition: (p: UserPoints) => p.share_count >= 5 },
  { key: "level5", name: "Rising Star", icon: "⭐", condition: (p: UserPoints) => p.level >= 5 },
  { key: "level8", name: "Legend Status", icon: "🏆", condition: (p: UserPoints) => p.level >= 8 },
  { key: "points1000", name: "1K Club", icon: "🎯", condition: (p: UserPoints) => p.points >= 1000 },
];

export const useGamification = () => {
  const { user } = useAuth();

  const addPoints = async (action: "watch" | "like" | "share" | "comment", amount: number = 0) => {
    if (!user) return;
    const pts = action === "watch" ? 5 : action === "like" ? 2 : action === "share" ? 3 : 1;
    const finalPts = amount || pts;

    // Get or create user points
    const { data: existing } = await supabase.from("user_points" as any).select("*").eq("user_id", user.id).single();

    if (existing) {
      const updated: any = {
        points: (existing as any).points + finalPts,
        [`${action}_count`]: ((existing as any)[`${action}_count`] || 0) + 1,
        updated_at: new Date().toISOString(),
      };
      // Calculate level
      const newPoints = updated.points;
      let newLevel = 1;
      for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (newPoints >= LEVEL_THRESHOLDS[i]) { newLevel = i + 1; break; }
      }
      updated.level = newLevel;
      await supabase.from("user_points" as any).update(updated).eq("user_id", user.id);

      // Check for new badges
      const fullData = { ...(existing as any), ...updated };
      for (const badge of BADGE_DEFINITIONS) {
        if (badge.condition(fullData as UserPoints)) {
          await supabase.from("user_badges" as any).upsert({
            user_id: user.id,
            badge_key: badge.key,
            badge_name: badge.name,
            badge_icon: badge.icon,
          }, { onConflict: "user_id,badge_key" }).select();
        }
      }
    } else {
      await supabase.from("user_points" as any).insert({
        user_id: user.id,
        points: finalPts,
        [`${action}_count`]: 1,
      });
    }
  };

  return { addPoints };
};

const GamificationWidget = ({ enabled }: { enabled: boolean }) => {
  const { user } = useAuth();
  const [points, setPoints] = useState<UserPoints | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showPanel, setShowPanel] = useState(false);
  const [tab, setTab] = useState<"profile" | "leaderboard">("profile");

  useEffect(() => {
    if (!enabled || !user) return;
    const fetchData = async () => {
      const { data: pts } = await supabase.from("user_points" as any).select("*").eq("user_id", user.id).single();
      if (pts) setPoints(pts as any);

      const { data: bdg } = await supabase.from("user_badges" as any).select("*").eq("user_id", user.id);
      if (bdg) setBadges(bdg as any);

      const { data: lb } = await supabase.from("user_points" as any).select("user_id, points, level").order("points", { ascending: false }).limit(10);
      if (lb) {
        const userIds = (lb as any[]).map((l: any) => l.user_id);
        const { data: profiles } = await supabase.from("profiles").select("user_id, display_name, avatar_url").in("user_id", userIds);
        const profileMap: Record<string, any> = {};
        profiles?.forEach(p => { profileMap[p.user_id] = p; });
        setLeaderboard((lb as any[]).map((l: any) => ({ ...l, profile: profileMap[l.user_id] })));
      }
    };
    fetchData();
  }, [enabled, user]);

  if (!enabled || !user) return null;

  const level = points?.level || 1;
  const levelName = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
  const currentThreshold = LEVEL_THRESHOLDS[Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)];
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)];
  const progress = nextThreshold > currentThreshold ? ((points?.points || 0) - currentThreshold) / (nextThreshold - currentThreshold) * 100 : 100;

  return (
    <div className="relative">
      <button onClick={() => setShowPanel(!showPanel)} className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-primary/20 px-3 py-1.5 text-xs font-semibold text-foreground hover:opacity-80 transition-opacity">
        <Trophy className="h-3.5 w-3.5 text-amber-500" />
        <span>Lv.{level}</span>
        <span className="text-muted-foreground">•</span>
        <span>{points?.points || 0} pts</span>
      </button>

      {showPanel && (
        <div className="absolute top-full mt-2 right-0 w-80 rounded-xl border border-border bg-card shadow-xl z-50 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button onClick={() => setTab("profile")} className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${tab === "profile" ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>My Progress</button>
            <button onClick={() => setTab("leaderboard")} className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${tab === "leaderboard" ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>Leaderboard</button>
          </div>

          {tab === "profile" ? (
            <div className="p-4">
              {/* Level progress */}
              <div className="text-center mb-3">
                <div className="text-3xl mb-1">🎮</div>
                <p className="font-bold text-foreground">{levelName}</p>
                <p className="text-xs text-muted-foreground">Level {level} • {points?.points || 0} points</p>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-primary transition-all" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="rounded-lg bg-secondary p-2 text-center">
                  <p className="text-lg font-bold text-foreground">{points?.watch_count || 0}</p>
                  <p className="text-[10px] text-muted-foreground">Videos Watched</p>
                </div>
                <div className="rounded-lg bg-secondary p-2 text-center">
                  <p className="text-lg font-bold text-foreground">{points?.like_count || 0}</p>
                  <p className="text-[10px] text-muted-foreground">Likes Given</p>
                </div>
              </div>

              {/* Badges */}
              {badges.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-foreground mb-2">Badges Earned</p>
                  <div className="flex flex-wrap gap-1.5">
                    {badges.map(b => (
                      <span key={b.badge_key} className="rounded-full bg-secondary px-2 py-1 text-xs" title={b.badge_name}>
                        {b.badge_icon} {b.badge_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3">
              <div className="space-y-1.5">
                {leaderboard.map((entry, i) => (
                  <div key={entry.user_id} className={`flex items-center gap-3 rounded-lg px-3 py-2 ${entry.user_id === user?.id ? "bg-primary/10" : "hover:bg-secondary"}`}>
                    <span className={`text-sm font-bold ${i < 3 ? "text-amber-500" : "text-muted-foreground"}`}>#{i + 1}</span>
                    <div className="h-7 w-7 rounded-full bg-secondary overflow-hidden shrink-0">
                      {entry.profile?.avatar_url && <img src={entry.profile.avatar_url} className="h-full w-full object-cover" alt="" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{entry.profile?.display_name || "User"}</p>
                      <p className="text-[10px] text-muted-foreground">Lv.{entry.level}</p>
                    </div>
                    <span className="text-xs font-bold text-primary">{entry.points} pts</span>
                  </div>
                ))}
                {leaderboard.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No data yet</p>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GamificationWidget;

import { useState, useEffect } from "react";
import { Flame, Trophy, Users, Sparkles, Gift, BarChart3, Loader2, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ENGAGEMENT_FEATURES = [
  { key: "engage_daily_rewards", label: "Daily Login Rewards", desc: "Daily login streaks with point rewards", icon: Gift },
  { key: "engage_gamification", label: "Gamification & Badges", desc: "Points, levels, and achievement badges", icon: Trophy },
  { key: "engage_infinite_feed", label: "Infinite Smart Feed", desc: "Endless personalized video browsing", icon: Sparkles },
  { key: "engage_watch_party", label: "Watch Party System", desc: "Group video watching with live chat", icon: Users },
  { key: "engage_ai_personalization", label: "AI Personalization", desc: "AI-powered content recommendations", icon: Sparkles },
  { key: "engage_leaderboard", label: "User Leaderboard", desc: "Global rankings by engagement points", icon: BarChart3 },
];

const POINT_CONFIG = [
  { key: "points_watch", label: "Watch a Video", defaultVal: "5" },
  { key: "points_like", label: "Like a Video", defaultVal: "2" },
  { key: "points_comment", label: "Post a Comment", defaultVal: "1" },
  { key: "points_share", label: "Share a Video", defaultVal: "3" },
  { key: "points_daily_login", label: "Daily Login", defaultVal: "5" },
  { key: "points_streak_7day", label: "7-Day Streak Bonus", defaultVal: "50" },
  { key: "points_streak_30day", label: "30-Day Streak Bonus", defaultVal: "300" },
];

const AdminEngagementSystems = () => {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ totalUsers: 0, activeStreaks: 0, totalBadges: 0, watchParties: 0 });

  useEffect(() => {
    const load = async () => {
      // Load settings
      const { data } = await supabase.from("platform_settings").select("key, value").or("key.like.engage_%,key.like.points_%");
      const map: Record<string, string> = {};
      ENGAGEMENT_FEATURES.forEach(f => map[f.key] = "true");
      POINT_CONFIG.forEach(p => map[p.key] = p.defaultVal);
      (data || []).forEach((d: any) => { map[d.key] = d.value; });
      setSettings(map);

      // Load stats
      const [usersRes, streaksRes, badgesRes, partiesRes] = await Promise.all([
        supabase.from("user_points").select("id", { count: "exact", head: true }),
        supabase.from("daily_logins" as any).select("user_id", { count: "exact", head: true }).eq("login_date", new Date().toISOString().split("T")[0]),
        supabase.from("user_badges").select("id", { count: "exact", head: true }),
        supabase.from("watch_rooms").select("id", { count: "exact", head: true }).eq("is_active", true),
      ]);
      setStats({
        totalUsers: usersRes.count || 0,
        activeStreaks: streaksRes.count || 0,
        totalBadges: badgesRes.count || 0,
        watchParties: partiesRes.count || 0,
      });

      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(settings)) {
      const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", key).maybeSingle();
      if (existing) {
        await supabase.from("platform_settings").update({ value }).eq("key", key);
      } else {
        await supabase.from("platform_settings").insert({ key, value });
      }
    }
    setSaving(false);
    toast.success("Engagement settings saved!");
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">User Engagement Systems</h1>
      <p className="mt-1 text-sm text-muted-foreground">Control all user engagement and gamification features</p>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Active Gamified Users", value: stats.totalUsers, icon: Trophy, color: "text-amber-500" },
          { label: "Today's Logins", value: stats.activeStreaks, icon: Flame, color: "text-orange-500" },
          { label: "Badges Earned", value: stats.totalBadges, icon: Gift, color: "text-purple-500" },
          { label: "Active Watch Parties", value: stats.watchParties, icon: Users, color: "text-blue-500" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Feature Toggles */}
      <h2 className="mt-8 text-lg font-semibold text-foreground">Feature Toggles</h2>
      <div className="mt-3 space-y-3">
        {ENGAGEMENT_FEATURES.map(f => (
          <div key={f.key} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
            <Switch
              checked={settings[f.key] === "true"}
              onCheckedChange={v => setSettings(p => ({ ...p, [f.key]: String(v) }))}
            />
          </div>
        ))}
      </div>

      {/* Point Configuration */}
      <h2 className="mt-8 text-lg font-semibold text-foreground">Reward Point Values</h2>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {POINT_CONFIG.map(p => (
          <div key={p.key} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-medium text-foreground">{p.label}</p>
            <input
              type="number"
              min="0"
              value={settings[p.key] || p.defaultVal}
              onChange={e => setSettings(prev => ({ ...prev, [p.key]: e.target.value }))}
              className="w-20 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm text-foreground text-right focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Settings
      </button>
    </div>
  );
};

export default AdminEngagementSystems;

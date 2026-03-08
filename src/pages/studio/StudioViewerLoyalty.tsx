import { Trophy, Star, Medal, Gift, Users, TrendingUp, Crown } from "lucide-react";

const LEADERBOARD = [
  { name: "TechFan_99", points: 4520, badge: "🥇", level: "Diamond" },
  { name: "CodeLover", points: 3890, badge: "🥈", level: "Platinum" },
  { name: "StreamViewer", points: 3210, badge: "🥉", level: "Gold" },
  { name: "DailyWatcher", points: 2800, badge: "4", level: "Gold" },
  { name: "ContentKing", points: 2340, badge: "5", level: "Silver" },
];

const BADGES = [
  { name: "First Comment", icon: "💬", desc: "Left their first comment", earned: 234 },
  { name: "Week Streak", icon: "🔥", desc: "7-day watch streak", earned: 89 },
  { name: "Super Fan", icon: "⭐", desc: "Watched 50+ videos", earned: 45 },
  { name: "Early Bird", icon: "🐦", desc: "Joined premiere within 1 min", earned: 67 },
  { name: "Top Contributor", icon: "🏆", desc: "Most helpful comments", earned: 12 },
  { name: "Loyal Viewer", icon: "💎", desc: "Subscribed for 6+ months", earned: 156 },
];

const StudioViewerLoyalty = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">Viewer Loyalty & Rewards</h1>
    <p className="mt-1 text-sm text-muted-foreground">Reward your most engaged viewers</p>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      {[
        { icon: Users, label: "Active Viewers", value: "1,245" },
        { icon: Trophy, label: "Badges Earned", value: "603" },
        { icon: Star, label: "Avg. Points", value: "850" },
        { icon: TrendingUp, label: "Engagement ↑", value: "+23%" },
      ].map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4">
          <s.icon className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          <p className="text-xl font-bold text-foreground">{s.value}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div>
        <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2"><Crown className="h-5 w-5 text-primary" /> Leaderboard</h2>
        <div className="mt-3 space-y-2">
          {LEADERBOARD.map((u, i) => (
            <div key={u.name} className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold">
                  {typeof u.badge === "string" && u.badge.length <= 2 ? u.badge : `#${u.badge}`}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{u.name}</p>
                  <p className="text-[10px] text-muted-foreground">{u.level} tier</p>
                </div>
              </div>
              <span className="text-sm font-bold text-primary">{u.points.toLocaleString()} pts</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2"><Medal className="h-5 w-5 text-primary" /> Reward Badges</h2>
        <div className="mt-3 grid gap-2 grid-cols-2">
          {BADGES.map((b) => (
            <div key={b.name} className="rounded-xl border border-border bg-card p-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{b.icon}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{b.name}</p>
                  <p className="text-[10px] text-muted-foreground">{b.desc}</p>
                </div>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">{b.earned} viewers earned</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default StudioViewerLoyalty;

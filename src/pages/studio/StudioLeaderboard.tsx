import { useState } from "react";
import { Trophy, Eye, ThumbsUp, TrendingUp, Medal, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockLeaderboard = [
  { rank: 1, name: "TechMaster", views: "2.5M", engagement: "12.3%", badge: "🥇", subs: "500K" },
  { rank: 2, name: "CookWithMe", views: "1.8M", engagement: "15.1%", badge: "🥈", subs: "320K" },
  { rank: 3, name: "GameStreamer", views: "1.2M", engagement: "9.8%", badge: "🥉", subs: "280K" },
  { rank: 4, name: "MusicVibes", views: "900K", engagement: "11.2%", badge: "⭐", subs: "150K" },
  { rank: 5, name: "FitnessGuru", views: "750K", engagement: "14.5%", badge: "⭐", subs: "120K" },
  { rank: 6, name: "TravelBuddy", views: "600K", engagement: "8.9%", badge: "", subs: "95K" },
  { rank: 7, name: "ArtCreator", views: "450K", engagement: "16.2%", badge: "", subs: "80K" },
  { rank: 8, name: "ScienceHub", views: "380K", engagement: "10.1%", badge: "", subs: "65K" },
];

const StudioLeaderboard = () => {
  const [period, setPeriod] = useState<"weekly" | "monthly" | "all">("weekly");
  const [sortBy, setSortBy] = useState<"views" | "engagement">("views");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Trophy className="h-6 w-6 text-primary" /> Creator Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Top performing creators on the platform</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["weekly", "monthly", "all"] as const).map((p) => (
          <Button key={p} size="sm" variant={period === p ? "default" : "outline"} onClick={() => setPeriod(p)} className="capitalize">
            {p === "all" ? "All Time" : p}
          </Button>
        ))}
        <div className="w-px bg-border mx-1" />
        <Button size="sm" variant={sortBy === "views" ? "default" : "outline"} onClick={() => setSortBy("views")}>
          <Eye className="h-4 w-4 mr-1" /> Views
        </Button>
        <Button size="sm" variant={sortBy === "engagement" ? "default" : "outline"} onClick={() => setSortBy("engagement")}>
          <ThumbsUp className="h-4 w-4 mr-1" /> Engagement
        </Button>
      </div>

      {/* Top 3 */}
      <div className="grid grid-cols-3 gap-3">
        {mockLeaderboard.slice(0, 3).map((c) => (
          <div key={c.rank} className={`rounded-xl border p-4 text-center ${c.rank === 1 ? "border-amber-500/40 bg-amber-500/5" : "border-border bg-card"}`}>
            <span className="text-3xl">{c.badge}</span>
            <p className="mt-1 font-bold text-foreground text-sm">{c.name}</p>
            <p className="text-xs text-muted-foreground">{c.subs} subs</p>
            <p className="mt-2 text-lg font-bold text-primary">{c.views}</p>
            <p className="text-xs text-muted-foreground">views</p>
          </div>
        ))}
      </div>

      {/* Rest */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 border-b border-border px-4 py-2 text-xs font-medium text-muted-foreground">
          <span>Rank</span><span>Creator</span><span>Views</span><span>Engagement</span>
        </div>
        {mockLeaderboard.slice(3).map((c) => (
          <div key={c.rank} className="grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center border-b border-border last:border-0 px-4 py-3">
            <span className="text-sm font-bold text-muted-foreground w-6 text-center">#{c.rank}</span>
            <div>
              <p className="text-sm font-semibold text-foreground">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.subs} subs</p>
            </div>
            <span className="text-sm font-medium text-foreground">{c.views}</span>
            <span className="text-sm font-medium text-emerald-500">{c.engagement}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudioLeaderboard;

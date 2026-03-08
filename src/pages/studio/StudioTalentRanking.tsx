import { useState } from "react";
import { Trophy, TrendingUp, Award, Star, Medal, Crown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const weeklyRankings = [
  { rank: 1, name: "TechMaster", views: "1.2M", engagement: "8.5%", badge: "🏆", category: "Technology" },
  { rank: 2, name: "GamingPro", views: "980K", engagement: "7.2%", badge: "🥈", category: "Gaming" },
  { rank: 3, name: "CookWithMe", views: "850K", engagement: "9.1%", badge: "🥉", category: "Food" },
  { rank: 4, name: "FitnessGuru", views: "720K", engagement: "6.8%", badge: "⭐", category: "Fitness" },
  { rank: 5, name: "MusicVibes", views: "650K", engagement: "7.5%", badge: "⭐", category: "Music" },
];

const StudioTalentRanking = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Creator Rankings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Top performing creators on the platform</p>

      {/* Your Ranking */}
      <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Trophy className="h-7 w-7 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Your Current Ranking</p>
            <p className="text-3xl font-bold text-foreground">#42</p>
          </div>
          <div className="ml-auto text-right">
            <p className="flex items-center gap-1 text-sm text-green-500"><TrendingUp className="h-4 w-4" /> Up 5 positions</p>
            <p className="text-xs text-muted-foreground">this week</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="weekly" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="category">By Category</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="mt-4">
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rank</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Creator</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Views</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {weeklyRankings.map((r) => (
                  <tr key={r.rank} className={r.rank <= 3 ? "bg-primary/5" : ""}>
                    <td className="px-4 py-3 text-lg">{r.badge}</td>
                    <td className="px-4 py-3 font-semibold text-foreground">{r.name}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{r.category}</td>
                    <td className="px-4 py-3 text-foreground">{r.views}</td>
                    <td className="px-4 py-3 text-green-500 hidden sm:table-cell">{r.engagement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="monthly" className="mt-4">
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rank</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Creator</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Views</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Engagement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {weeklyRankings.map((r) => (
                  <tr key={r.rank}>
                    <td className="px-4 py-3 text-lg">{r.badge}</td>
                    <td className="px-4 py-3 font-semibold text-foreground">{r.name}</td>
                    <td className="px-4 py-3 text-foreground">{r.views}</td>
                    <td className="px-4 py-3 text-green-500 hidden sm:table-cell">{r.engagement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="category" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {["Technology", "Gaming", "Music", "Food", "Fitness", "Education"].map((cat) => (
              <div key={cat} className="rounded-xl border border-border bg-card p-4">
                <h3 className="font-semibold text-foreground">{cat}</h3>
                <div className="mt-3 space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">#{i}</span>
                      <span className="text-foreground">Creator {i}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="badges" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { name: "Rising Star", icon: "🌟", desc: "Top 10 in weekly rankings" },
              { name: "Engagement King", icon: "👑", desc: "Highest engagement rate" },
              { name: "View Master", icon: "👁️", desc: "1M+ views in a month" },
              { name: "Consistent Creator", icon: "🔥", desc: "Posted weekly for 3 months" },
              { name: "Community Builder", icon: "🤝", desc: "1K+ active community members" },
              { name: "Trending Now", icon: "📈", desc: "Trending this week" },
            ].map((badge) => (
              <div key={badge.name} className="rounded-xl border border-border bg-card p-4 text-center">
                <span className="text-3xl">{badge.icon}</span>
                <p className="mt-2 font-semibold text-foreground">{badge.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{badge.desc}</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioTalentRanking;

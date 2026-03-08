import { useState } from "react";
import { 
  Rocket, BarChart3, Eye, MousePointer, ThumbsUp, DollarSign, 
  TrendingUp, Clock, Pause, Play, Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const StudioBoostDashboard = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "active" | "pending" | "completed">("all");

  const { data: campaigns, isLoading, refetch } = useQuery({
    queryKey: ["my-boost-campaigns", user?.id, filter],
    queryFn: async () => {
      let q = supabase.from("boost_campaigns").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (filter !== "all") q = q.eq("status", filter);
      const { data } = await q;
      return data || [];
    },
    enabled: !!user,
  });

  const totals = (campaigns || []).reduce(
    (acc, c) => ({
      spent: acc.spent + Number(c.budget_spent),
      impressions: acc.impressions + c.impressions,
      views: acc.views + c.views,
      clicks: acc.clicks + c.clicks,
    }),
    { spent: 0, impressions: 0, views: 0, clicks: 0 }
  );

  const handlePause = async (id: string, current: string) => {
    const newStatus = current === "active" ? "paused" : "active";
    await supabase.from("boost_campaigns").update({ status: newStatus }).eq("id", id);
    refetch();
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Rocket className="h-6 w-6 text-primary" /> Boost Campaigns
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Track and manage your promotion campaigns</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Spent", value: `$${totals.spent.toFixed(2)}`, icon: DollarSign, color: "text-emerald-500" },
          { label: "Impressions", value: totals.impressions.toLocaleString(), icon: Eye, color: "text-primary" },
          { label: "Views", value: totals.views.toLocaleString(), icon: TrendingUp, color: "text-amber-500" },
          { label: "Clicks", value: totals.clicks.toLocaleString(), icon: MousePointer, color: "text-violet-500" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 text-center">
            <s.icon className={`mx-auto h-5 w-5 ${s.color}`} />
            <p className="mt-1 text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "active", "pending", "completed"] as const).map(f => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
            {f}
          </Button>
        ))}
      </div>

      {/* Campaigns list */}
      <div className="space-y-3">
        {(campaigns || []).length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <Rocket className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">No campaigns yet</p>
            <p className="text-xs text-muted-foreground mt-1">Boost a video to increase its visibility</p>
          </div>
        ) : (
          (campaigns || []).map(c => {
            const progress = c.total_budget > 0 ? (Number(c.budget_spent) / Number(c.total_budget)) * 100 : 0;
            const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(1) : "0.0";
            return (
              <div key={c.id} className="rounded-xl border border-border bg-card p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-foreground">{c.content_title || "Untitled"}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{c.content_type} • {c.goal} • {c.duration_days} days</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      c.status === "active" ? "bg-emerald-500/10 text-emerald-500" :
                      c.status === "pending" ? "bg-amber-500/10 text-amber-500" :
                      c.status === "paused" ? "bg-orange-500/10 text-orange-500" :
                      c.status === "rejected" ? "bg-destructive/10 text-destructive" :
                      "bg-muted text-muted-foreground"
                    }`}>{c.status}</span>
                    {(c.status === "active" || c.status === "paused") && (
                      <Button size="sm" variant="outline" onClick={() => handlePause(c.id, c.status)}>
                        {c.status === "active" ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-sm font-bold text-foreground">{c.impressions.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">Impressions</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{c.views.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">Views</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{ctr}%</p>
                    <p className="text-[10px] text-muted-foreground">CTR</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">${Number(c.budget_spent).toFixed(2)}</p>
                    <p className="text-[10px] text-muted-foreground">Spent</p>
                  </div>
                </div>

                {/* Budget progress */}
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Budget: ${Number(c.budget_spent).toFixed(2)} / ${Number(c.total_budget).toFixed(2)}</span>
                    <span>{progress.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(progress, 100)}%` }} />
                  </div>
                </div>

                {c.rejected_reason && (
                  <p className="text-xs text-destructive bg-destructive/5 rounded-lg p-2">Rejected: {c.rejected_reason}</p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default StudioBoostDashboard;

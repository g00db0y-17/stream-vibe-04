import { useState } from "react";
import {
  Rocket, Eye, DollarSign, Check, X, Pause, Play, Trash2, Loader2,
  TrendingUp, MousePointer, Search, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

const AdminBoostCampaigns = () => {
  const [filter, setFilter] = useState<"all" | "pending" | "active" | "paused" | "rejected" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: campaigns, isLoading, refetch } = useQuery({
    queryKey: ["admin-boost-campaigns", filter],
    queryFn: async () => {
      let q = supabase.from("boost_campaigns").select("*").order("created_at", { ascending: false });
      if (filter !== "all") q = q.eq("status", filter);
      const { data } = await q;
      return data || [];
    },
  });

  const filtered = (campaigns || []).filter(c =>
    !searchQuery || c.content_title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRevenue = (campaigns || []).filter(c => c.status !== "rejected").reduce((s, c) => s + Number(c.payment_amount) * (Number(c.commission_rate) / 100), 0);
  const totalSpend = (campaigns || []).reduce((s, c) => s + Number(c.budget_spent), 0);
  const activeCount = (campaigns || []).filter(c => c.status === "active").length;
  const pendingCount = (campaigns || []).filter(c => c.status === "pending").length;

  const updateStatus = async (id: string, status: string, reason?: string) => {
    const update: any = { status };
    if (reason) update.rejected_reason = reason;
    if (status === "active") {
      update.start_date = new Date().toISOString();
    }
    await supabase.from("boost_campaigns").update(update).eq("id", id);
    toast.success(`Campaign ${status}`);
    refetch();
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Rocket className="h-6 w-6 text-primary" /> Boost Campaign Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Manage all promotion campaigns on the platform</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Platform Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-emerald-500" },
          { label: "Total Ad Spend", value: `$${totalSpend.toFixed(2)}`, icon: TrendingUp, color: "text-primary" },
          { label: "Active Campaigns", value: activeCount.toString(), icon: Rocket, color: "text-amber-500" },
          { label: "Pending Review", value: pendingCount.toString(), icon: Eye, color: "text-orange-500" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 text-center">
            <s.icon className={`mx-auto h-5 w-5 ${s.color}`} />
            <p className="mt-1 text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search campaigns..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(["all", "pending", "active", "paused", "rejected", "completed"] as const).map(f => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize text-xs">
              {f}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <Rocket className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-2 text-sm text-muted-foreground">No campaigns found</p>
          </div>
        ) : (
          filtered.map(c => (
            <div key={c.id} className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-foreground">{c.content_title || "Untitled"}</h3>
                  <p className="text-xs text-muted-foreground capitalize">
                    {c.content_type} • Goal: {c.goal} • {c.duration_days} days • Budget: ${Number(c.total_budget).toFixed(2)} • Via {c.payment_method}
                  </p>
                  {c.target_countries && c.target_countries.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">Targeting: {(c.target_countries as string[]).join(", ")}</p>
                  )}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  c.status === "active" ? "bg-emerald-500/10 text-emerald-500" :
                  c.status === "pending" ? "bg-amber-500/10 text-amber-500" :
                  c.status === "paused" ? "bg-orange-500/10 text-orange-500" :
                  c.status === "rejected" ? "bg-destructive/10 text-destructive" :
                  "bg-muted text-muted-foreground"
                }`}>{c.status}</span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div><p className="font-bold text-foreground">{c.impressions.toLocaleString()}</p><p className="text-muted-foreground">Impressions</p></div>
                <div><p className="font-bold text-foreground">{c.views.toLocaleString()}</p><p className="text-muted-foreground">Views</p></div>
                <div><p className="font-bold text-foreground">{c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(1) : "0"}%</p><p className="text-muted-foreground">CTR</p></div>
                <div><p className="font-bold text-foreground">${Number(c.budget_spent).toFixed(2)}</p><p className="text-muted-foreground">Spent</p></div>
              </div>

              <div className="flex gap-2 flex-wrap">
                {c.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => updateStatus(c.id, "active")}>
                      <Check className="h-3.5 w-3.5 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => {
                      const reason = prompt("Rejection reason:");
                      if (reason) updateStatus(c.id, "rejected", reason);
                    }}>
                      <X className="h-3.5 w-3.5 mr-1" /> Reject
                    </Button>
                  </>
                )}
                {c.status === "active" && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(c.id, "paused")}>
                    <Pause className="h-3.5 w-3.5 mr-1" /> Pause
                  </Button>
                )}
                {c.status === "paused" && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(c.id, "active")}>
                    <Play className="h-3.5 w-3.5 mr-1" /> Resume
                  </Button>
                )}
                {(c.status === "active" || c.status === "paused") && (
                  <Button size="sm" variant="destructive" onClick={() => updateStatus(c.id, "completed")}>
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Stop
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminBoostCampaigns;

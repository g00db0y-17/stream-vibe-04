import { Scissors, Sparkles, Share2, Play, Clock, TrendingUp } from "lucide-react";

const MOCK_CLIPS = [
  { title: "Best moment — React hooks explained", duration: "0:45", views: 1234, source: "Full React Tutorial", status: "published" },
  { title: "Hilarious debugging fail", duration: "0:32", views: 890, source: "Live Stream #12", status: "published" },
  { title: "Top 3 VSCode tips", duration: "0:58", views: 0, source: "Dev Setup Guide", status: "draft" },
  { title: "Audience reaction to new feature", duration: "0:22", views: 0, source: "Live Stream #15", status: "processing" },
];

const StudioClipGenerator = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">Live Stream Clip Generator</h1>
    <p className="mt-1 text-sm text-muted-foreground">AI-powered clip extraction from your live streams</p>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      {[
        { icon: Scissors, label: "Clips Generated", value: "34" },
        { icon: Play, label: "Total Views", value: "12.5K" },
        { icon: TrendingUp, label: "Shorts Published", value: "18" },
        { icon: Share2, label: "Shares", value: "256" },
      ].map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4">
          <s.icon className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          <p className="text-xl font-bold text-foreground">{s.value}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">AI Detection Active</h3></div>
      <p className="mt-1 text-sm text-muted-foreground">AI monitors your live streams and automatically detects interesting moments like audience spikes, reactions, and key highlights.</p>
    </div>

    <h2 className="mt-6 font-heading text-lg font-bold text-foreground">Generated Clips</h2>
    <div className="mt-3 space-y-3">
      {MOCK_CLIPS.map((c) => (
        <div key={c.title} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-muted/20">
              <Play className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                <Clock className="mr-1 inline h-3 w-3" />{c.duration} • From: {c.source}
                {c.views > 0 && ` • ${c.views.toLocaleString()} views`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
              c.status === "published" ? "bg-green-500/10 text-green-500" :
              c.status === "processing" ? "bg-yellow-500/10 text-yellow-500" :
              "bg-secondary text-muted-foreground"
            }`}>{c.status}</span>
            {c.status === "draft" && (
              <button className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90">Publish to Shorts</button>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default StudioClipGenerator;

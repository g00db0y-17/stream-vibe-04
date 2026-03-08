import { Play, Clock, MessageSquare, Bell, BarChart3, Users, Film } from "lucide-react";

const MOCK_PREMIERES = [
  { title: "Ultimate React Guide 2026", date: "Mar 15, 2:00 PM", viewers: 0, status: "upcoming", reminders: 45 },
  { title: "Tech Review: Latest Phone", date: "Mar 10, 6:00 PM", viewers: 234, status: "live", reminders: 128 },
  { title: "Monthly Q&A Session", date: "Mar 5, 3:00 PM", viewers: 567, status: "ended", reminders: 89 },
];

const StudioPremiere = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">Video Premiere</h1>
    <p className="mt-1 text-sm text-muted-foreground">Schedule premiere events for maximum audience engagement</p>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      {[
        { icon: Film, label: "Total Premieres", value: "12" },
        { icon: Users, label: "Avg. Live Viewers", value: "342" },
        { icon: Bell, label: "Total Reminders", value: "1.2K" },
        { icon: BarChart3, label: "Engagement Rate", value: "78%" },
      ].map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4">
          <s.icon className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          <p className="text-xl font-bold text-foreground">{s.value}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 flex items-center justify-between">
      <h2 className="font-heading text-lg font-bold text-foreground">Premieres</h2>
      <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Schedule Premiere</button>
    </div>

    <div className="mt-3 space-y-3">
      {MOCK_PREMIERES.map((p) => (
        <div key={p.title} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                p.status === "live" ? "bg-red-500/10" : p.status === "upcoming" ? "bg-primary/10" : "bg-muted/30"
              }`}>
                {p.status === "live" ? <Play className="h-5 w-5 text-red-500" /> :
                 p.status === "upcoming" ? <Clock className="h-5 w-5 text-primary" /> :
                 <Film className="h-5 w-5 text-muted-foreground" />}
              </div>
              <div>
                <p className="font-medium text-foreground">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.date} • {p.reminders} reminders set</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {p.status === "live" && (
                <span className="flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" /> LIVE • {p.viewers} watching
                </span>
              )}
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                p.status === "upcoming" ? "bg-primary/10 text-primary" :
                p.status === "live" ? "bg-red-500/10 text-red-500" :
                "bg-muted text-muted-foreground"
              }`}>{p.status}</span>
            </div>
          </div>
          {p.status === "live" && (
            <div className="mt-3 rounded-lg bg-muted/20 p-3">
              <div className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-primary" /><span className="text-sm font-medium text-foreground">Live Chat Active</span></div>
              <p className="mt-1 text-xs text-muted-foreground">156 messages • Audience engagement is high</p>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

export default StudioPremiere;

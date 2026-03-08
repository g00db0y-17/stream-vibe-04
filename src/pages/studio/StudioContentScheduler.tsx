import { useState } from "react";
import { Calendar, Clock, Sparkles, Bell, Plus, Film } from "lucide-react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MOCK_SCHEDULED = [
  { title: "React Tutorial Part 5", date: "2026-03-10", time: "14:00", status: "scheduled" },
  { title: "Weekly Vlog #42", date: "2026-03-12", time: "18:00", status: "scheduled" },
  { title: "Product Review: New Gadget", date: "2026-03-15", time: "10:00", status: "draft" },
];

const AI_SUGGESTIONS = [
  { day: "Tuesday", time: "2:00 PM", reason: "Your audience is most active" },
  { day: "Friday", time: "6:00 PM", reason: "Peak engagement for your niche" },
  { day: "Sunday", time: "10:00 AM", reason: "Low competition, high watch time" },
];

const StudioContentScheduler = () => {
  const [view, setView] = useState<"calendar" | "list">("list");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Content Scheduler</h1>
      <p className="mt-1 text-sm text-muted-foreground">Plan and schedule your content for maximum impact</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <Calendar className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Scheduled</p>
          <p className="text-2xl font-bold text-foreground">3</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Film className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Published This Week</p>
          <p className="text-2xl font-bold text-foreground">2</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Clock className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Next Upload</p>
          <p className="text-2xl font-bold text-foreground">Mar 10</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-foreground">Scheduled Content</h2>
        <button className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Schedule Video
        </button>
      </div>

      <div className="mt-3 space-y-3">
        {MOCK_SCHEDULED.map((s) => (
          <div key={s.title} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Film className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{s.title}</p>
                <p className="text-xs text-muted-foreground">{s.date} at {s.time}</p>
              </div>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${s.status === "scheduled" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"}`}>
              {s.status}
            </span>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-heading text-lg font-bold text-foreground flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" /> AI Best Time Suggestions
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {AI_SUGGESTIONS.map((s) => (
          <div key={s.day} className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="font-semibold text-foreground">{s.day} at {s.time}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.reason}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">Reminders</h3></div>
        <p className="mt-2 text-sm text-muted-foreground">You'll receive notifications 1 hour and 15 minutes before each scheduled publish time.</p>
      </div>
    </div>
  );
};

export default StudioContentScheduler;

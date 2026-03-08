import { BookOpen, Play, TrendingUp, DollarSign, Award, ChevronRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const courses = [
  { title: "Getting Started on the Platform", lessons: 8, completed: 8, category: "Basics", icon: "🚀" },
  { title: "Video Production Masterclass", lessons: 12, completed: 5, category: "Production", icon: "🎬" },
  { title: "Growing Your Audience", lessons: 10, completed: 3, category: "Growth", icon: "📈" },
  { title: "Monetization Strategies", lessons: 6, completed: 0, category: "Monetization", icon: "💰" },
  { title: "SEO & Discoverability", lessons: 8, completed: 0, category: "Growth", icon: "🔍" },
  { title: "Community Building", lessons: 7, completed: 0, category: "Engagement", icon: "👥" },
];

const tips = [
  "Upload consistently — at least 2 videos per week for best growth",
  "Engage with comments within the first hour of publishing",
  "Use trending tags and optimize your titles for search",
  "Create compelling thumbnails with clear text and expressions",
  "Collaborate with creators in your niche for cross-promotion",
];

const StudioCreatorAcademy = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">Creator Academy</h1>
    <p className="mt-1 text-sm text-muted-foreground">Learn, grow, and master content creation</p>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      {[
        { icon: BookOpen, label: "Courses", value: "6", color: "text-primary" },
        { icon: Play, label: "Lessons Completed", value: "16/51" },
        { icon: TrendingUp, label: "Your Level", value: "Intermediate" },
        { icon: Award, label: "Certificates", value: "1" },
      ].map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4">
          <s.icon className={`h-5 w-5 ${s.color || "text-primary"}`} />
          <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          <p className="text-xl font-bold text-foreground">{s.value}</p>
        </div>
      ))}
    </div>

    <h2 className="mt-8 font-heading text-lg font-bold text-foreground">Courses</h2>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {courses.map((c) => (
        <div key={c.title} className="group rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{c.icon}</span>
              <div>
                <p className="font-medium text-foreground">{c.title}</p>
                <p className="text-xs text-muted-foreground">{c.lessons} lessons • {c.category}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>{c.completed}/{c.lessons} completed</span>
              <span>{Math.round((c.completed / c.lessons) * 100)}%</span>
            </div>
            <Progress value={(c.completed / c.lessons) * 100} className="h-1.5" />
          </div>
        </div>
      ))}
    </div>

    <h2 className="mt-8 font-heading text-lg font-bold text-foreground">Growth Tips</h2>
    <div className="mt-3 space-y-2">
      {tips.map((t, i) => (
        <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
          <p className="text-sm text-foreground">{t}</p>
        </div>
      ))}
    </div>
  </div>
);

export default StudioCreatorAcademy;

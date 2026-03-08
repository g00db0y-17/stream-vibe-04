import { BarChart3, Users, Film, Eye, TrendingUp, DollarSign } from "lucide-react";

const stats = [
  { label: "Total Users", value: "12,458", change: "+12%", icon: Users, color: "text-blue-400" },
  { label: "Total Videos", value: "3,842", change: "+8%", icon: Film, color: "text-emerald-400" },
  { label: "Total Views", value: "1.2M", change: "+24%", icon: Eye, color: "text-amber-400" },
  { label: "Revenue", value: "$8,420", change: "+15%", icon: DollarSign, color: "text-primary" },
];

const topVideos = [
  { title: "How to Build a Website", views: 45200, likes: 1230 },
  { title: "JavaScript Full Course", views: 38900, likes: 980 },
  { title: "React Tutorial for Beginners", views: 32100, likes: 870 },
  { title: "Python Data Science", views: 28700, likes: 750 },
  { title: "UI/UX Design Masterclass", views: 24500, likes: 640 },
];

const AdminReports = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><BarChart3 className="h-6 w-6 text-primary" /> Platform Reports</h1>
    <p className="mt-1 text-sm text-muted-foreground">View platform analytics and reports</p>

    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(s => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <s.icon className={`h-5 w-5 ${s.color}`} />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{s.value}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400"><TrendingUp className="h-3 w-3" />{s.change} from last month</p>
        </div>
      ))}
    </div>

    <div className="mt-6 rounded-xl border border-border bg-card p-5">
      <h3 className="font-heading text-base font-bold text-foreground mb-4">Top Performing Videos</h3>
      <div className="space-y-3">
        {topVideos.map((v, i) => (
          <div key={i} className="flex items-center gap-4 rounded-lg bg-secondary/50 p-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i < 3 ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>#{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{v.title}</p>
              <p className="text-xs text-muted-foreground">{v.views.toLocaleString()} views · {v.likes.toLocaleString()} likes</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AdminReports;

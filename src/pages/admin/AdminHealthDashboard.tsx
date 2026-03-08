import { useState, useEffect } from "react";
import { Server, HardDrive, Wifi, AlertTriangle, CheckCircle, Activity, Database, Cpu, MemoryStick } from "lucide-react";

const AdminHealthDashboard = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 5000); return () => clearInterval(t); }, []);

  const metrics = [
    { icon: Cpu, label: "CPU Usage", value: "23%", status: "healthy", detail: "4 cores available" },
    { icon: MemoryStick, label: "Memory", value: "1.2 GB / 4 GB", status: "healthy", detail: "30% used" },
    { icon: HardDrive, label: "Storage", value: "12.5 GB / 50 GB", status: "healthy", detail: "25% used" },
    { icon: Wifi, label: "Bandwidth", value: "45 Mbps", status: "healthy", detail: "Average today" },
    { icon: Database, label: "Database", value: "2,456 rows", status: "healthy", detail: "All tables" },
    { icon: Activity, label: "Uptime", value: "99.9%", status: "healthy", detail: "Last 30 days" },
  ];

  const alerts = [
    { type: "info", message: "System backup completed successfully", time: "2 hours ago" },
    { type: "warning", message: "Storage usage approaching 25%", time: "5 hours ago" },
    { type: "success", message: "Database optimization completed", time: "1 day ago" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Platform Health</h1>
          <p className="mt-1 text-sm text-muted-foreground">System performance monitoring dashboard</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-medium text-green-500">All Systems Operational</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <m.icon className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">{m.label}</p>
              </div>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
            <p className="mt-3 text-xl font-bold text-foreground">{m.value}</p>
            <p className="text-xs text-muted-foreground">{m.detail}</p>
          </div>
        ))}
      </div>

      {/* Performance Chart Placeholder */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h3 className="font-semibold text-foreground">Performance Overview (Last 24h)</h3>
        <div className="mt-4 h-48 flex items-end gap-1">
          {Array.from({ length: 24 }).map((_, i) => {
            const h = 20 + Math.random() * 80;
            return (
              <div key={i} className="flex-1 rounded-t bg-primary/30 hover:bg-primary/50 transition-colors" style={{ height: `${h}%` }}
                title={`${i}:00 — ${Math.round(h)}% load`} />
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
          <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>Now</span>
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-6">
        <h3 className="font-semibold text-foreground">Recent Alerts</h3>
        <div className="mt-3 space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 rounded-xl border p-4 ${
              a.type === "warning" ? "border-yellow-500/30 bg-yellow-500/5" :
              a.type === "success" ? "border-green-500/30 bg-green-500/5" :
              "border-border bg-card"
            }`}>
              {a.type === "warning" ? <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-500" /> :
               a.type === "success" ? <CheckCircle className="h-5 w-5 shrink-0 text-green-500" /> :
               <Activity className="h-5 w-5 shrink-0 text-primary" />}
              <div>
                <p className="text-sm text-foreground">{a.message}</p>
                <p className="text-xs text-muted-foreground">{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">Last updated: {time.toLocaleTimeString()}</p>
    </div>
  );
};

export default AdminHealthDashboard;

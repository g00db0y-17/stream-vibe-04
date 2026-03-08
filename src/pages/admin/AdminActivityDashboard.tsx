import { useState, useEffect } from "react";
import { ClipboardList, Search, Filter, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  details: string | null;
  ip_address: string | null;
  created_at: string;
  display_name?: string;
}

const AdminActivityDashboard = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchLogs = async () => {
    setLoading(true);
    let query = supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (filter !== "all") {
      query = query.ilike("action", `%${filter}%`);
    }

    const { data } = await query;

    if (data && data.length > 0) {
      const userIds = [...new Set(data.filter((d) => d.user_id).map((d) => d.user_id!))];
      const { data: profiles } = userIds.length > 0
        ? await supabase.from("profiles").select("user_id, display_name").in("user_id", userIds)
        : { data: [] };
      const pMap = Object.fromEntries((profiles || []).map((p) => [p.user_id, p.display_name]));
      setLogs(data.map((d) => ({ ...d, display_name: pMap[d.user_id || ""] || "System" })));
    } else {
      setLogs([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, [filter]);

  const filtered = logs.filter((l) =>
    !search || l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.details?.toLowerCase().includes(search.toLowerCase()) ||
    l.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  const formatTime = (d: string) => {
    const date = new Date(d);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const getActionBadge = (action: string) => {
    if (action.includes("login")) return "bg-primary/15 text-primary";
    if (action.includes("delete")) return "bg-destructive/15 text-destructive";
    if (action.includes("create") || action.includes("add")) return "bg-emerald-500/15 text-emerald-600";
    if (action.includes("update") || action.includes("edit")) return "bg-amber-500/15 text-amber-600";
    return "bg-secondary text-muted-foreground";
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground">
            <ClipboardList className="h-7 w-7 text-primary" />
            Admin Activity Logs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track all admin actions with IP and timestamp
          </p>
        </div>
        <button onClick={fetchLogs} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs..."
            className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground"
        >
          <option value="all">All Actions</option>
          <option value="login">Login Events</option>
          <option value="create">Create Actions</option>
          <option value="update">Update Actions</option>
          <option value="delete">Delete Actions</option>
        </select>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Total Logs</p>
          <p className="text-xl font-bold text-foreground">{logs.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Login Events</p>
          <p className="text-xl font-bold text-primary">{logs.filter((l) => l.action.includes("login")).length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">CRUD Actions</p>
          <p className="text-xl font-bold text-amber-500">{logs.filter((l) => l.action.includes("create") || l.action.includes("update") || l.action.includes("delete")).length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Unique Users</p>
          <p className="text-xl font-bold text-foreground">{new Set(logs.map((l) => l.user_id)).size}</p>
        </div>
      </div>

      {/* Logs table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border">
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center">
            <ClipboardList className="h-10 w-10 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">No activity logs found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden md:table-cell">Details</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden lg:table-cell">IP Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3 text-foreground font-medium">{log.display_name}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getActionBadge(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-xs truncate hidden md:table-cell">{log.details || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs hidden lg:table-cell">{log.ip_address || "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{formatTime(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminActivityDashboard;

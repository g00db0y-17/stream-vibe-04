import { useState } from "react";
import { Activity, Search, Filter, Clock } from "lucide-react";

interface ActivityLog {
  id: string;
  userName: string;
  action: string;
  details: string;
  ip: string;
  timestamp: string;
  type: "login" | "upload" | "edit" | "delete" | "admin" | "security";
}

const mockLogs: ActivityLog[] = [
  { id: "1", userName: "admin", action: "Login", details: "Successful login from Chrome", ip: "100.214.158.74", timestamp: "2026-03-08T14:30:00", type: "login" },
  { id: "2", userName: "admin", action: "Settings Update", details: "Updated platform settings", ip: "100.214.158.74", timestamp: "2026-03-08T14:25:00", type: "admin" },
  { id: "3", userName: "Creator One", action: "Video Upload", details: "Uploaded: My First Video", ip: "192.168.1.100", timestamp: "2026-03-08T13:00:00", type: "upload" },
  { id: "4", userName: "Creator Two", action: "Profile Edit", details: "Updated display name and bio", ip: "10.0.0.50", timestamp: "2026-03-08T12:45:00", type: "edit" },
  { id: "5", userName: "admin", action: "User Ban", details: "Banned user for copyright violations", ip: "100.214.158.74", timestamp: "2026-03-08T11:30:00", type: "security" },
  { id: "6", userName: "Creator Three", action: "Video Delete", details: "Deleted: Old Tutorial", ip: "172.16.0.20", timestamp: "2026-03-07T22:00:00", type: "delete" },
  { id: "7", userName: "Creator One", action: "Login", details: "Successful login from Firefox", ip: "192.168.1.100", timestamp: "2026-03-07T20:00:00", type: "login" },
  { id: "8", userName: "admin", action: "Role Change", details: "Changed Creator Two role to moderator", ip: "100.214.158.74", timestamp: "2026-03-07T18:00:00", type: "admin" },
];

const typeColors: Record<string, string> = {
  login: "bg-blue-500/20 text-blue-500",
  upload: "bg-green-500/20 text-green-500",
  edit: "bg-yellow-500/20 text-yellow-500",
  delete: "bg-destructive/20 text-destructive",
  admin: "bg-purple-500/20 text-purple-500",
  security: "bg-destructive/20 text-destructive",
};

const AdminUserActivity = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = mockLogs
    .filter((l) => typeFilter === "all" || l.type === typeFilter)
    .filter((l) => !search || l.userName.toLowerCase().includes(search.toLowerCase()) || l.action.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">User Activity Logs</h1>
      <p className="mt-1 text-sm text-muted-foreground">Track user login history, actions, and security events</p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by user or action..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-foreground focus:outline-none">
          <option value="all">All Types</option>
          <option value="login">Login</option>
          <option value="upload">Upload</option>
          <option value="edit">Edit</option>
          <option value="delete">Delete</option>
          <option value="admin">Admin</option>
          <option value="security">Security</option>
        </select>
      </div>

      <div className="mt-4 space-y-2">
        {filtered.map((log) => (
          <div key={log.id} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
            <div className={`mt-0.5 rounded-full p-2 ${typeColors[log.type] || "bg-secondary text-muted-foreground"}`}>
              <Activity className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-foreground">{log.userName}</p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${typeColors[log.type]}`}>{log.type}</span>
              </div>
              <p className="text-sm text-foreground">{log.action}</p>
              <p className="text-xs text-muted-foreground">{log.details}</p>
              <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(log.timestamp).toLocaleString("en-GB")}</span>
                <span>IP: {log.ip}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Activity className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-muted-foreground">No activity logs found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUserActivity;

import { useState } from "react";
import { Flag, Search, CheckCircle, XCircle, Eye, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface UserReport {
  id: string;
  reporterName: string;
  reportedName: string;
  reason: string;
  category: string;
  details: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
}

const mockReports: UserReport[] = [
  { id: "1", reporterName: "User A", reportedName: "Bad User", reason: "Spam", category: "spam", details: "Posting spam comments on videos", status: "pending", createdAt: "2026-03-08" },
  { id: "2", reporterName: "User B", reportedName: "Troll Account", reason: "Harassment", category: "harassment", details: "Sending abusive messages", status: "pending", createdAt: "2026-03-07" },
  { id: "3", reporterName: "User C", reportedName: "Fake Channel", reason: "Impersonation", category: "impersonation", details: "Pretending to be another creator", status: "resolved", createdAt: "2026-03-06" },
  { id: "4", reporterName: "User D", reportedName: "NSFW Creator", reason: "Inappropriate Content", category: "inappropriate", details: "Uploading adult content", status: "dismissed", createdAt: "2026-03-05" },
];

const AdminUserReports = () => {
  const [reports, setReports] = useState(mockReports);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "resolved" | "dismissed">("pending");

  const updateStatus = (id: string, status: "resolved" | "dismissed") => {
    setReports(reports.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(`Report ${status}`);
  };

  const filtered = reports
    .filter((r) => filter === "all" || r.status === filter)
    .filter((r) => !search || r.reportedName.toLowerCase().includes(search.toLowerCase()) || r.reason.toLowerCase().includes(search.toLowerCase()));

  const statusColor = (s: string) => s === "pending" ? "bg-yellow-500/20 text-yellow-500" : s === "resolved" ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground";

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">User Reports</h1>
      <p className="mt-1 text-sm text-muted-foreground">View reports filed against users for violations</p>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-yellow-500">{reports.filter((r) => r.status === "pending").length}</p><p className="text-xs text-muted-foreground">Pending</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-green-500">{reports.filter((r) => r.status === "resolved").length}</p><p className="text-xs text-muted-foreground">Resolved</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-muted-foreground">{reports.filter((r) => r.status === "dismissed").length}</p><p className="text-xs text-muted-foreground">Dismissed</p></div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "resolved", "dismissed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && <div className="rounded-xl border border-border bg-card p-12 text-center"><Flag className="mx-auto h-10 w-10 text-muted-foreground/30" /><p className="mt-3 text-muted-foreground">No reports found</p></div>}
        {filtered.map((r) => (
          <div key={r.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  <p className="font-medium text-foreground">{r.reason}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusColor(r.status)}`}>{r.status}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Reported: <span className="text-foreground">{r.reportedName}</span> by <span className="text-foreground">{r.reporterName}</span></p>
                <p className="mt-1 text-xs text-muted-foreground">{r.details}</p>
                <p className="mt-1 text-xs text-muted-foreground">Date: {r.createdAt}</p>
              </div>
            </div>
            {r.status === "pending" && (
              <div className="mt-3 flex gap-2 border-t border-border pt-3">
                <button onClick={() => updateStatus(r.id, "resolved")} className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/30">
                  <CheckCircle className="h-3.5 w-3.5" /> Resolve
                </button>
                <button onClick={() => updateStatus(r.id, "dismissed")} className="flex items-center gap-1.5 rounded-full bg-secondary px-4 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
                  <XCircle className="h-3.5 w-3.5" /> Dismiss
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminUserReports;

import { useState } from "react";
import { Users, CheckCircle, XCircle, Search, Clock, Eye } from "lucide-react";
import { toast } from "sonner";

interface UserAd {
  id: string;
  userName: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  impressions: number;
}

const AdminUserAds = () => {
  const [ads, setAds] = useState<UserAd[]>([
    { id: "1", userName: "Creator One", title: "Check out my channel!", description: "Best gaming content", imageUrl: "", linkUrl: "https://example.com", status: "pending", submittedAt: "2026-03-07", impressions: 0 },
    { id: "2", userName: "Creator Two", title: "Music tutorials", description: "Learn guitar in 30 days", imageUrl: "", linkUrl: "https://example.com", status: "approved", submittedAt: "2026-03-05", impressions: 12000 },
    { id: "3", userName: "Creator Three", title: "Cooking Show", description: "Bangla recipes", imageUrl: "", linkUrl: "https://example.com", status: "rejected", submittedAt: "2026-03-04", impressions: 0 },
  ]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  const updateStatus = (id: string, status: "approved" | "rejected") => {
    setAds(ads.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(`Ad ${status}`);
  };

  const filtered = ads
    .filter((a) => filter === "all" || a.status === filter)
    .filter((a) => !search || a.userName.toLowerCase().includes(search.toLowerCase()) || a.title.toLowerCase().includes(search.toLowerCase()));

  const statusColor = (s: string) => {
    if (s === "pending") return "bg-yellow-500/20 text-yellow-500";
    if (s === "approved") return "bg-green-500/20 text-green-500";
    return "bg-destructive/20 text-destructive";
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage User Ads</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review and manage user-submitted advertisements</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: "Pending", count: ads.filter((a) => a.status === "pending").length, color: "text-yellow-500" },
          { label: "Approved", count: ads.filter((a) => a.status === "approved").length, color: "text-green-500" },
          { label: "Rejected", count: ads.filter((a) => a.status === "rejected").length, color: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Users className="mx-auto h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-muted-foreground">No user ads found</p>
          </div>
        )}
        {filtered.map((ad) => (
          <div key={ad.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-foreground">{ad.title}</p>
                <p className="text-xs text-muted-foreground">By: {ad.userName} • {ad.submittedAt}</p>
                <p className="mt-1 text-sm text-muted-foreground">{ad.description}</p>
                {ad.linkUrl && <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">{ad.linkUrl}</a>}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColor(ad.status)}`}>{ad.status}</span>
            </div>
            {ad.status === "approved" && (
              <p className="mt-2 text-xs text-muted-foreground">Impressions: {ad.impressions.toLocaleString()}</p>
            )}
            {ad.status === "pending" && (
              <div className="mt-3 flex gap-2 border-t border-border pt-3">
                <button onClick={() => updateStatus(ad.id, "approved")}
                  className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-4 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/30">
                  <CheckCircle className="h-3.5 w-3.5" /> Approve
                </button>
                <button onClick={() => updateStatus(ad.id, "rejected")}
                  className="flex items-center gap-1.5 rounded-full bg-destructive/20 px-4 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/30">
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminUserAds;

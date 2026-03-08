import { useState } from "react";
import { Video, Plus, Trash2, Save, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface VideoAd {
  id: string;
  title: string;
  videoUrl: string;
  placement: "preroll" | "midroll" | "postroll";
  duration: string;
  active: boolean;
  clicks: number;
  impressions: number;
}

const AdminVideoAds = () => {
  const [ads, setAds] = useState<VideoAd[]>([
    { id: "1", title: "Platform Premium Ad", videoUrl: "https://example.com/ad1.mp4", placement: "preroll", duration: "15", active: true, clicks: 1250, impressions: 45000 },
    { id: "2", title: "Sponsor Spotlight", videoUrl: "https://example.com/ad2.mp4", placement: "midroll", duration: "30", active: true, clicks: 890, impressions: 32000 },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", videoUrl: "", placement: "preroll" as const, duration: "15" });

  const addAd = () => {
    if (!form.title || !form.videoUrl) { toast.error("Title ও URL দিন"); return; }
    setAds([...ads, { ...form, id: Date.now().toString(), active: true, clicks: 0, impressions: 0 }]);
    setForm({ title: "", videoUrl: "", placement: "preroll", duration: "15" });
    setShowForm(false);
    toast.success("Video ad added!");
  };

  const toggleActive = (id: string) => {
    setAds(ads.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  };

  const deleteAd = (id: string) => {
    setAds(ads.filter((a) => a.id !== id));
    toast.success("Ad deleted");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Manage Video Ads</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure pre-roll, mid-roll, and post-roll video advertisements</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Add Video Ad
        </button>
      </div>

      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <h3 className="font-semibold text-foreground mb-3">New Video Ad</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="Ad title" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Video URL</label>
              <input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="https://..." />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Placement</label>
              <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value as any })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none">
                <option value="preroll">Pre-roll</option>
                <option value="midroll">Mid-roll</option>
                <option value="postroll">Post-roll</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Duration (seconds)</label>
              <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addAd} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Save Ad</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {ads.map((ad) => (
          <div key={ad.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Video className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{ad.title}</p>
                  <p className="text-xs text-muted-foreground">{ad.videoUrl}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${ad.placement === "preroll" ? "bg-blue-500/20 text-blue-500" : ad.placement === "midroll" ? "bg-yellow-500/20 text-yellow-500" : "bg-green-500/20 text-green-500"}`}>
                  {ad.placement}
                </span>
                <span className="text-xs text-muted-foreground">{ad.duration}s</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span>Impressions: <span className="font-semibold text-foreground">{ad.impressions.toLocaleString()}</span></span>
              <span>Clicks: <span className="font-semibold text-foreground">{ad.clicks.toLocaleString()}</span></span>
              <span>CTR: <span className="font-semibold text-foreground">{ad.impressions ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : 0}%</span></span>
            </div>
            <div className="mt-3 flex gap-2 border-t border-border pt-3">
              <button onClick={() => toggleActive(ad.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium ${ad.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>
                {ad.active ? "Active" : "Inactive"}
              </button>
              <button onClick={() => deleteAd(ad.id)}
                className="flex items-center gap-1 rounded-full bg-destructive/20 px-4 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/30">
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminVideoAds;

import { useState } from "react";
import { Layout, Plus, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

interface WebAd {
  id: string;
  name: string;
  position: "header" | "sidebar" | "footer" | "between_videos" | "popup";
  type: "image" | "html" | "adsense";
  content: string;
  linkUrl: string;
  active: boolean;
  impressions: number;
  clicks: number;
}

const positions = [
  { value: "header", label: "Header Banner" },
  { value: "sidebar", label: "Sidebar" },
  { value: "footer", label: "Footer" },
  { value: "between_videos", label: "Between Videos" },
  { value: "popup", label: "Popup" },
];

const AdminWebsiteAds = () => {
  const [ads, setAds] = useState<WebAd[]>([
    { id: "1", name: "Header Banner", position: "header", type: "image", content: "https://via.placeholder.com/728x90", linkUrl: "https://example.com", active: true, impressions: 55000, clicks: 1800 },
    { id: "2", name: "Sidebar Promo", position: "sidebar", type: "image", content: "https://via.placeholder.com/300x250", linkUrl: "https://example.com", active: true, impressions: 38000, clicks: 920 },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", position: "header", type: "image", content: "", linkUrl: "" });

  const addAd = () => {
    if (!form.name) { toast.error("Ad name দিন"); return; }
    setAds([...ads, { ...form, id: Date.now().toString(), active: true, impressions: 0, clicks: 0 } as WebAd]);
    setForm({ name: "", position: "header", type: "image", content: "", linkUrl: "" });
    setShowForm(false);
    toast.success("Website ad added!");
  };

  const toggleActive = (id: string) => setAds(ads.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  const deleteAd = (id: string) => { setAds(ads.filter((a) => a.id !== id)); toast.success("Ad deleted"); };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Manage Website Ads</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure banner and sidebar advertisements</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Add Web Ad
        </button>
      </div>

      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <h3 className="font-semibold text-foreground mb-3">New Website Ad</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">Ad Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Position</label>
              <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none">
                {positions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none">
                <option value="image">Image</option>
                <option value="html">HTML Code</option>
                <option value="adsense">AdSense</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Link URL</label>
              <input value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-foreground">{form.type === "image" ? "Image URL" : "HTML/Ad Code"}</label>
              {form.type === "image" ? (
                <input value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="https://..." />
              ) : (
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={3}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground font-mono focus:outline-none" placeholder="Paste code..." />
              )}
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addAd} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Save</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {ads.map((ad) => (
          <div key={ad.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Layout className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{ad.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{ad.position.replace("_", " ")} • {ad.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>Views: <span className="font-semibold text-foreground">{ad.impressions.toLocaleString()}</span></span>
                <span>Clicks: <span className="font-semibold text-foreground">{ad.clicks.toLocaleString()}</span></span>
              </div>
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

export default AdminWebsiteAds;

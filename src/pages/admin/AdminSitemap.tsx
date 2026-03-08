import { useState } from "react";
import { Map, RefreshCw, Download, CheckCircle, Globe } from "lucide-react";
import { toast } from "sonner";

const PAGES = [
  { url: "/", priority: "1.0", freq: "daily", lastmod: "2026-03-08" },
  { url: "/shorts", priority: "0.9", freq: "daily", lastmod: "2026-03-08" },
  { url: "/login", priority: "0.5", freq: "monthly", lastmod: "2026-01-01" },
  { url: "/signup", priority: "0.5", freq: "monthly", lastmod: "2026-01-01" },
  { url: "/about", priority: "0.4", freq: "monthly", lastmod: "2026-02-20" },
  { url: "/terms", priority: "0.3", freq: "yearly", lastmod: "2026-01-15" },
  { url: "/privacy", priority: "0.3", freq: "yearly", lastmod: "2026-01-15" },
];

const AdminSitemap = () => {
  const [lastGenerated, setLastGenerated] = useState("2026-03-07 14:30");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Map className="h-6 w-6 text-primary" /> Sitemap Manager</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage site navigation structure and SEO sitemap</p>

      <div className="mt-5 flex gap-3">
        <button onClick={() => { setLastGenerated(new Date().toLocaleString()); toast.success("Sitemap regenerated!"); }} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><RefreshCw className="h-4 w-4" /> Regenerate Sitemap</button>
        <button className="flex items-center gap-2 rounded-lg bg-secondary px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted"><Download className="h-4 w-4" /> Download XML</button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> Last generated: {lastGenerated}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">URL</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Priority</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Frequency</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Last Modified</th>
          </tr></thead>
          <tbody>
            {PAGES.map(p => (
              <tr key={p.url} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-mono text-xs text-primary flex items-center gap-2"><Globe className="h-3.5 w-3.5" />{p.url}</td>
                <td className="px-4 py-3 text-foreground">{p.priority}</td>
                <td className="px-4 py-3 text-muted-foreground capitalize">{p.freq}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.lastmod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminSitemap;

import { useState } from "react";
import { FileText, Plus, Search, Edit2, Trash2, Eye } from "lucide-react";
import { Link } from "react-router-dom";

const MOCK = [
  { id: "1", title: "Getting Started with Video Streaming", author: "Admin", status: "published", date: "2026-03-01", views: 340 },
  { id: "2", title: "Top 10 Creators to Follow", author: "Admin", status: "published", date: "2026-02-28", views: 520 },
  { id: "3", title: "How to Monetize Your Channel", author: "Admin", status: "draft", date: "2026-03-05", views: 0 },
];

const AdminArticles = () => {
  const [articles] = useState(MOCK);
  const [search, setSearch] = useState("");
  const filtered = articles.filter(a => a.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><FileText className="h-6 w-6 text-primary" /> Manage Articles</h1>
          <p className="mt-1 text-sm text-muted-foreground">View, edit and delete published articles</p>
        </div>
        <Link to="/admin/articles/create" className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      <div className="mt-5 flex items-center rounded-lg border border-border bg-secondary px-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles..." className="flex-1 bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Title</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Author</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Date</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Views</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium text-foreground">{a.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.author}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.date}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.views}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${a.status === "published" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>{a.status}</span></td>
                <td className="px-4 py-3"><div className="flex gap-1.5">
                  <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Eye className="h-4 w-4" /></button>
                  <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
                  <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminArticles;

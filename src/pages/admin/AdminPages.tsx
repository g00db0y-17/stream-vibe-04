import { useState } from "react";
import { FileStack, Plus, Edit2, Trash2, Eye, Save } from "lucide-react";
import { toast } from "sonner";

const INITIAL = [
  { id: "1", title: "About Us", slug: "/about", status: "published", lastEdited: "2026-02-20" },
  { id: "2", title: "Terms of Service", slug: "/terms", status: "published", lastEdited: "2026-01-15" },
  { id: "3", title: "Privacy Policy", slug: "/privacy", status: "published", lastEdited: "2026-01-15" },
  { id: "4", title: "Contact Us", slug: "/contact", status: "published", lastEdited: "2026-02-28" },
  { id: "5", title: "FAQ", slug: "/faq", status: "draft", lastEdited: "2026-03-01" },
];

const AdminPages = () => {
  const [pages, setPages] = useState(INITIAL);
  const [editing, setEditing] = useState<string | null>(null);
  const [content, setContent] = useState("");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><FileStack className="h-6 w-6 text-primary" /> Manage Pages</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage static pages (About, Terms, Privacy)</p>
        </div>
        <button onClick={() => { setPages(p => [...p, { id: String(Date.now()), title: "New Page", slug: "/new-page", status: "draft", lastEdited: new Date().toISOString().split("T")[0] }]); toast.success("Page created"); }} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="h-4 w-4" /> Add Page</button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Title</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Slug</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Last Edited</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {pages.map(p => (
              <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium text-foreground">{p.title}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.slug}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.lastEdited}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.status === "published" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>{p.status}</span></td>
                <td className="px-4 py-3"><div className="flex gap-1.5">
                  <button onClick={() => setEditing(editing === p.id ? null : p.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => { setPages(prev => prev.filter(x => x.id !== p.id)); toast.success("Page deleted"); }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="mt-5 rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground text-sm mb-3">Edit Page Content</h3>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={10} placeholder="Write page content..." className="w-full rounded-lg border border-border bg-secondary p-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-y" />
          <button onClick={() => { setEditing(null); toast.success("Saved!"); }} className="mt-3 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save Page</button>
        </div>
      )}
    </div>
  );
};

export default AdminPages;

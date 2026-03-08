import { useState } from "react";
import { Plus, Trash2, Pencil, FolderOpen } from "lucide-react";
import { toast } from "sonner";

interface Category { id: string; name: string; slug: string; count: number; active: boolean; }

const AdminCategories = () => {
  const [categories, setCategories] = useState<Category[]>([
    { id: "1", name: "Gaming", slug: "gaming", count: 45, active: true },
    { id: "2", name: "Music", slug: "music", count: 32, active: true },
    { id: "3", name: "Education", slug: "education", count: 28, active: true },
    { id: "4", name: "Entertainment", slug: "entertainment", count: 56, active: true },
    { id: "5", name: "Technology", slug: "technology", count: 19, active: true },
    { id: "6", name: "Sports", slug: "sports", count: 12, active: false },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "" });

  const addCategory = () => {
    if (!form.name) { toast.error("Name দিন"); return; }
    setCategories([...categories, { id: Date.now().toString(), name: form.name, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, "-"), count: 0, active: true }]);
    setForm({ name: "", slug: "" }); setShowForm(false); toast.success("Category added!");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="font-heading text-2xl font-bold text-foreground">Manage Categories</h1><p className="mt-1 text-sm text-muted-foreground">Create and manage content categories</p></div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"><Plus className="h-4 w-4" /> Add</button>
      </div>
      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="text-sm font-medium text-foreground">Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" /></div>
            <div><label className="text-sm font-medium text-foreground">Slug</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="auto-generated" /></div>
          </div>
          <div className="mt-3 flex gap-2"><button onClick={addCategory} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save</button><button onClick={() => setShowForm(false)} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground">Cancel</button></div>
        </div>
      )}
      <div className="mt-6 space-y-3">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3"><FolderOpen className="h-5 w-5 text-primary" /><div><p className="font-medium text-foreground">{c.name}</p><p className="text-xs text-muted-foreground">/{c.slug} • {c.count} items</p></div></div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCategories(categories.map((cat) => cat.id === c.id ? { ...cat, active: !cat.active } : cat))} className={`rounded-full px-3 py-1 text-xs font-medium ${c.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>{c.active ? "Active" : "Inactive"}</button>
              <button onClick={() => { setCategories(categories.filter((cat) => cat.id !== c.id)); toast.success("Deleted"); }} className="rounded-full bg-destructive/20 p-2 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default AdminCategories;

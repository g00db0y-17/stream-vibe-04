import { useState } from "react";
import { Grid3x3, Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

const INITIAL = [
  { id: "1", name: "Gaming Tutorials", parent: "Gaming", count: 15 },
  { id: "2", name: "Game Reviews", parent: "Gaming", count: 8 },
  { id: "3", name: "Music Videos", parent: "Music", count: 22 },
  { id: "4", name: "Live Performances", parent: "Music", count: 6 },
  { id: "5", name: "Online Courses", parent: "Education", count: 30 },
  { id: "6", name: "Tech Reviews", parent: "Technology", count: 12 },
];

const AdminSubCategories = () => {
  const [cats, setCats] = useState(INITIAL);
  const [name, setName] = useState("");
  const [parent, setParent] = useState("Gaming");

  const add = () => {
    if (!name.trim()) return;
    setCats(prev => [...prev, { id: String(Date.now()), name: name.trim(), parent, count: 0 }]);
    setName(""); toast.success("Sub category added!");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Grid3x3 className="h-6 w-6 text-primary" /> Manage Sub Categories</h1>
      <p className="mt-1 text-sm text-muted-foreground">Create and manage sub categories under parent categories</p>

      <div className="mt-5 flex gap-3">
        <select value={parent} onChange={e => setParent(e.target.value)} className="rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none">
          {["Gaming", "Music", "Education", "Entertainment", "News", "Sports", "Technology"].map(c => <option key={c}>{c}</option>)}
        </select>
        <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Sub category name..." className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <button onClick={add} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="h-4 w-4" /> Add</button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Name</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Parent</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Videos</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {cats.map(c => (
              <tr key={c.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{c.parent}</span></td>
                <td className="px-4 py-3 text-muted-foreground">{c.count}</td>
                <td className="px-4 py-3"><div className="flex gap-1.5">
                  <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => { setCats(prev => prev.filter(x => x.id !== c.id)); toast.success("Removed"); }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminSubCategories;

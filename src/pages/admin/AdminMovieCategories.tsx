import { useState } from "react";
import { Grid3x3, Plus, Edit2, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

const INITIAL = [
  { id: "1", name: "Action", slug: "action", count: 24 },
  { id: "2", name: "Drama", slug: "drama", count: 18 },
  { id: "3", name: "Comedy", slug: "comedy", count: 12 },
  { id: "4", name: "Horror", slug: "horror", count: 8 },
  { id: "5", name: "Sci-Fi", slug: "sci-fi", count: 15 },
  { id: "6", name: "Romance", slug: "romance", count: 10 },
  { id: "7", name: "Thriller", slug: "thriller", count: 20 },
  { id: "8", name: "Documentary", slug: "documentary", count: 6 },
];

const AdminMovieCategories = () => {
  const [cats, setCats] = useState(INITIAL);
  const [newCat, setNewCat] = useState("");

  const addCat = () => {
    if (!newCat.trim()) return;
    setCats(prev => [...prev, { id: String(Date.now()), name: newCat.trim(), slug: newCat.trim().toLowerCase().replace(/\s+/g, "-"), count: 0 }]);
    setNewCat("");
    toast.success("Category added!");
  };

  const removeCat = (id: string) => {
    setCats(prev => prev.filter(c => c.id !== id));
    toast.success("Category removed");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Grid3x3 className="h-6 w-6 text-primary" /> Movie Categories</h1>
      <p className="mt-1 text-sm text-muted-foreground">Create and organize movie genres and categories</p>

      <div className="mt-5 flex gap-3">
        <input value={newCat} onChange={e => setNewCat(e.target.value)} onKeyDown={e => e.key === "Enter" && addCat()} placeholder="New category name..." className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <button onClick={addCat} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="h-4 w-4" /> Add</button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map(c => (
          <div key={c.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div>
              <p className="font-semibold text-foreground text-sm">{c.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">/{c.slug} · {c.count} movies</p>
            </div>
            <div className="flex gap-1">
              <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
              <button onClick={() => removeCat(c.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminMovieCategories;

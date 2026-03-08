import { useState } from "react";
import { Film, Plus, Search, Edit2, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";

const MOCK_MOVIES = [
  { id: "1", title: "The Last Horizon", genre: "Sci-Fi", duration: "2h 15m", status: "published", rating: "PG-13", views: 12400 },
  { id: "2", title: "Silent Waters", genre: "Drama", duration: "1h 48m", status: "published", rating: "R", views: 8900 },
  { id: "3", title: "Code Breaker", genre: "Thriller", duration: "2h 02m", status: "draft", rating: "PG-13", views: 0 },
  { id: "4", title: "Moonlight Sonata", genre: "Romance", duration: "1h 55m", status: "published", rating: "PG", views: 15200 },
];

const AdminMovies = () => {
  const [movies] = useState(MOCK_MOVIES);
  const [search, setSearch] = useState("");

  const filtered = movies.filter(m => m.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Film className="h-6 w-6 text-primary" /> Manage Movies</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit and manage movie content library</p>
        </div>
        <button onClick={() => toast.info("Movie upload form coming soon")} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add Movie
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="flex flex-1 items-center rounded-lg border border-border bg-secondary px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search movies..." className="flex-1 bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Title</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Genre</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Duration</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Rating</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Views</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium text-foreground">{m.title}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.genre}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.duration}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">{m.rating}</span></td>
                <td className="px-4 py-3 text-muted-foreground">{m.views.toLocaleString()}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${m.status === "published" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>{m.status}</span></td>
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

export default AdminMovies;

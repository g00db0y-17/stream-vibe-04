import { useState } from "react";
import { MessageSquare, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

const mockComments = [
  { id: "1", userName: "User A", text: "Great short! 🔥", shortTitle: "Funny Cat Video", createdAt: "2026-03-08" },
  { id: "2", userName: "User B", text: "How did you do that?", shortTitle: "Magic Trick", createdAt: "2026-03-07" },
  { id: "3", userName: "User C", text: "Amazing!", shortTitle: "Dance Challenge", createdAt: "2026-03-06" },
];

const AdminShortComments = () => {
  const [comments, setComments] = useState(mockComments);
  const [search, setSearch] = useState("");

  const deleteComment = (id: string) => { setComments(comments.filter((c) => c.id !== id)); toast.success("Comment deleted"); };
  const filtered = comments.filter((c) => !search || c.text.toLowerCase().includes(search.toLowerCase()) || c.userName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Short Comments</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review and moderate comments on shorts/reels</p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search comments..." className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
      </div>
      <div className="mt-4 space-y-3">
        {filtered.length === 0 && <div className="rounded-xl border border-border bg-card p-12 text-center"><MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/30" /><p className="mt-3 text-muted-foreground">No comments</p></div>}
        {filtered.map((c) => (
          <div key={c.id} className="flex items-start justify-between rounded-xl border border-border bg-card p-4">
            <div>
              <p className="text-sm font-medium text-foreground">{c.userName}</p>
              <p className="text-sm text-foreground">{c.text}</p>
              <p className="text-xs text-muted-foreground">on: {c.shortTitle} • {c.createdAt}</p>
            </div>
            <button onClick={() => deleteComment(c.id)} className="rounded-full bg-destructive/20 p-2 text-destructive hover:bg-destructive/30"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default AdminShortComments;

import { useState } from "react";
import { FileText, Save, Eye, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const AdminCreateArticle = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("general");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState("draft");

  const handleSave = () => {
    if (!title.trim() || !content.trim()) { toast.error("Title and content are required"); return; }
    toast.success(`Article ${status === "published" ? "published" : "saved as draft"}!`);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin/articles" className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><FileText className="h-6 w-6 text-primary" /> Create New Article</h1>
          <p className="text-sm text-muted-foreground">Write and publish a new blog article</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div>
            <label className="text-sm font-semibold text-foreground">Article Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter article title..." className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground">Content</label>
            <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Write your article content here..." rows={16} className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-y" />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground text-sm mb-3">Publish Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="general">General</option>
                  <option value="tutorial">Tutorial</option>
                  <option value="news">News</option>
                  <option value="update">Platform Update</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tags (comma separated)</label>
                <input value={tags} onChange={e => setTags(e.target.value)} placeholder="streaming, tips, creators" className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={handleSave} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save</button>
              <button className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"><Eye className="h-4 w-4" /> Preview</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCreateArticle;

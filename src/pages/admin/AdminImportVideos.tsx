import { useState } from "react";
import { Upload, Link2, Search, Plus } from "lucide-react";
import { toast } from "sonner";

const AdminImportVideos = () => {
  const [importUrl, setImportUrl] = useState("");
  const [bulkUrls, setBulkUrls] = useState("");
  const [importing, setImporting] = useState(false);
  const [tab, setTab] = useState<"single" | "bulk">("single");

  const handleImport = () => {
    if (!importUrl.trim()) { toast.error("URL দিন"); return; }
    setImporting(true);
    setTimeout(() => { setImporting(false); toast.success("Video import started! It will appear once processed."); setImportUrl(""); }, 1500);
  };

  const handleBulkImport = () => {
    const urls = bulkUrls.split("\n").filter((u) => u.trim());
    if (!urls.length) { toast.error("URLs দিন"); return; }
    setImporting(true);
    setTimeout(() => { setImporting(false); toast.success(`${urls.length} videos queued for import!`); setBulkUrls(""); }, 2000);
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Import Videos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Bulk import videos from YouTube, Vimeo or external URLs</p>

      <div className="mt-4 flex gap-3 border-b border-border">
        {(["single", "bulk"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`pb-3 text-sm font-medium capitalize ${tab === t ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground"}`}>{t === "single" ? "Single Import" : "Bulk Import"}</button>
        ))}
      </div>

      {tab === "single" ? (
        <div className="mt-6 max-w-xl">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Link2 className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Import from URL</h2>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Video URL</label>
              <input value={importUrl} onChange={(e) => setImportUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <p className="mt-1 text-xs text-muted-foreground">Supports: YouTube, Vimeo, direct MP4 URLs</p>
            </div>
            <button onClick={handleImport} disabled={importing} className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
              <Upload className="h-4 w-4" /> {importing ? "Importing..." : "Import Video"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 max-w-xl">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Bulk Import</h2>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Video URLs (one per line)</label>
              <textarea value={bulkUrls} onChange={(e) => setBulkUrls(e.target.value)} rows={8} placeholder={"https://youtube.com/watch?v=abc\nhttps://youtube.com/watch?v=def\nhttps://vimeo.com/12345"}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary" />
              <p className="mt-1 text-xs text-muted-foreground">{bulkUrls.split("\n").filter((u) => u.trim()).length} URLs entered</p>
            </div>
            <button onClick={handleBulkImport} disabled={importing} className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
              <Upload className="h-4 w-4" /> {importing ? "Importing..." : "Import All"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminImportVideos;

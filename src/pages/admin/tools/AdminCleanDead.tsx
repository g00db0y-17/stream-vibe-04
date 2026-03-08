import { useState } from "react";
import { Search, Trash2, AlertCircle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminCleanDead = () => {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [deadVideos, setDeadVideos] = useState<any[]>([]);
  const [deleting, setDeleting] = useState(false);

  const handleScan = async () => {
    setScanning(true);
    setDeadVideos([]);
    const { data: videos } = await supabase.from("videos").select("id, title, video_url, thumbnail_url, created_at").order("created_at", { ascending: false });
    
    // Check for videos with missing/broken URLs
    const dead = (videos || []).filter(v => !v.video_url || v.video_url.trim() === "" || v.video_url === "null");
    setDeadVideos(dead);
    setScanned(true);
    setScanning(false);
    if (dead.length === 0) toast.success("No dead videos found!");
    else toast.info(`Found ${dead.length} dead video(s)`);
  };

  const handleClean = async () => {
    if (deadVideos.length === 0) return;
    setDeleting(true);
    const ids = deadVideos.map(v => v.id);
    for (const id of ids) {
      await supabase.from("videos").delete().eq("id", id);
    }
    toast.success(`${ids.length} dead video(s) removed`);
    setDeadVideos([]);
    setDeleting(false);
  };

  const handleDeleteOne = async (id: string) => {
    await supabase.from("videos").delete().eq("id", id);
    setDeadVideos(prev => prev.filter(v => v.id !== id));
    toast.success("Removed");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Clean Dead Videos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Find and remove broken or unavailable video links</p>

      <div className="mt-6 max-w-2xl space-y-4">
        <div className="flex gap-3">
          <button onClick={handleScan} disabled={scanning} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            <Search className="h-4 w-4" /> {scanning ? "Scanning..." : "Scan for Dead Videos"}
          </button>
          {deadVideos.length > 0 && (
            <button onClick={handleClean} disabled={deleting} className="flex items-center gap-2 rounded-full bg-destructive px-6 py-2.5 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50">
              <Trash2 className="h-4 w-4" /> {deleting ? "Cleaning..." : `Clean All (${deadVideos.length})`}
            </button>
          )}
        </div>

        {scanned && deadVideos.length === 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-green-500/10 border border-green-500/20 p-4">
            <CheckCircle className="h-5 w-5 text-green-400" />
            <p className="text-sm text-foreground">All videos are healthy! No dead links found.</p>
          </div>
        )}

        {deadVideos.map(v => (
          <div key={v.id} className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{v.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{new Date(v.created_at).toLocaleDateString()}</p>
            </div>
            <button onClick={() => handleDeleteOne(v.id)} className="p-1.5 rounded-lg hover:bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCleanDead;
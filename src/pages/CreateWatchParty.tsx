import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Users, Video, Globe, Lock } from "lucide-react";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const CreateWatchParty = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);
  const [videos, setVideos] = useState<any[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string>("");

  useState(() => {
    supabase.from("videos").select("id, title, thumbnail_url").eq("status", "published").limit(20).then(({ data }) => {
      setVideos(data || []);
    });
  });

  const handleCreate = async () => {
    if (!user) { toast.error("Login required"); navigate("/login"); return; }
    if (!name.trim()) { toast.error("Room name required"); return; }
    if (!selectedVideoId) { toast.error("Select a video"); return; }

    setCreating(true);
    const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    const { data, error } = await supabase.from("watch_rooms").insert({
      name: name.trim(),
      host_id: user.id,
      video_id: selectedVideoId,
      is_public: isPublic,
      invite_code: inviteCode,
    }).select().single();

    if (error) { toast.error("Failed to create room"); setCreating(false); return; }
    toast.success("Watch party created!");
    navigate(`/watch-party/${data.id}`);
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl py-8">
        <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" /> Create Watch Party
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Watch videos together with friends in real-time</p>

        <div className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Room Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="My Watch Party" className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>

          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Select Video</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto">
              {videos.map(v => (
                <button key={v.id} onClick={() => setSelectedVideoId(v.id)} className={`rounded-lg border-2 overflow-hidden text-left transition-colors ${selectedVideoId === v.id ? "border-primary" : "border-border hover:border-muted-foreground/50"}`}>
                  <div className="aspect-video bg-secondary">
                    {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <p className="px-2 py-1.5 text-xs text-foreground truncate">{v.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setIsPublic(true)} className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${isPublic ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
              <Globe className="h-4 w-4" /> Public
            </button>
            <button onClick={() => setIsPublic(false)} className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${!isPublic ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
              <Lock className="h-4 w-4" /> Private
            </button>
          </div>

          <button onClick={handleCreate} disabled={creating} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            <Plus className="h-4 w-4" /> {creating ? "Creating..." : "Create Watch Party"}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default CreateWatchParty;
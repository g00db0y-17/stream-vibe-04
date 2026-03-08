import { Scissors, Wand2, Share2, Video, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const mockClips = [
  { id: 1, title: "Best Moment - React Tutorial", duration: "0:45", status: "ready", views: 234 },
  { id: 2, title: "Highlight - Coding Challenge", duration: "0:30", status: "processing", views: 0 },
  { id: 3, title: "Funny Clip - Debug Session", duration: "0:58", status: "ready", views: 1200 },
];

const StudioAutoShorts = () => {
  const { user } = useAuth();
  const [generating, setGenerating] = useState(false);

  const { data: videos } = useQuery({
    queryKey: ["my-videos-shorts", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("videos").select("id, title, duration").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(20);
      return data || [];
    },
    enabled: !!user,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Scissors className="h-6 w-6 text-primary" /> Auto Shorts Generator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">AI automatically creates short clips from your long videos</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <Scissors className="mx-auto h-5 w-5 text-primary" />
          <p className="mt-1 text-xl font-bold text-foreground">3</p>
          <p className="text-xs text-muted-foreground">Clips Generated</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <Video className="mx-auto h-5 w-5 text-emerald-500" />
          <p className="mt-1 text-xl font-bold text-foreground">2</p>
          <p className="text-xs text-muted-foreground">Published to Shorts</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <Zap className="mx-auto h-5 w-5 text-amber-500" />
          <p className="mt-1 text-xl font-bold text-foreground">1.4K</p>
          <p className="text-xs text-muted-foreground">Total Clip Views</p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-foreground">Generate Clips</h2>
        <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
          <option value="">Select a long video...</option>
          {(videos || []).map((v) => (
            <option key={v.id} value={v.id}>{v.title} ({v.duration || "N/A"})</option>
          ))}
        </select>
        <Button onClick={() => { setGenerating(true); setTimeout(() => setGenerating(false), 3000); }} disabled={generating}>
          {generating ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Wand2 className="h-4 w-4 mr-1" />}
          {generating ? "Detecting highlights..." : "Auto Generate Clips"}
        </Button>
      </div>

      <div>
        <h2 className="text-lg font-bold text-foreground mb-3">Generated Clips</h2>
        <div className="space-y-3">
          {mockClips.map((clip) => (
            <div key={clip.id} className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">{clip.title}</h3>
                <p className="text-xs text-muted-foreground">{clip.duration} • {clip.views} views</p>
              </div>
              <div className="flex gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${clip.status === "ready" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
                  {clip.status}
                </span>
                {clip.status === "ready" && (
                  <>
                    <Button size="sm" variant="outline"><Share2 className="h-3.5 w-3.5 mr-1" /> Share</Button>
                    <Button size="sm">Publish to Shorts</Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudioAutoShorts;

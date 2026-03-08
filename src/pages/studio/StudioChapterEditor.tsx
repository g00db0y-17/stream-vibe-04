import { useState } from "react";
import { BookOpen, Plus, Trash2, GripVertical, Wand2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

const StudioChapterEditor = () => {
  const { user } = useAuth();
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [chapters, setChapters] = useState<{ title: string; time: string }[]>([
    { title: "Introduction", time: "0:00" },
  ]);

  const { data: videos } = useQuery({
    queryKey: ["my-videos-chapters", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("videos").select("id, title").eq("user_id", user!.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const addChapter = () => setChapters([...chapters, { title: "", time: "" }]);
  const removeChapter = (i: number) => setChapters(chapters.filter((_, idx) => idx !== i));
  const updateChapter = (i: number, field: "title" | "time", val: string) => {
    const copy = [...chapters];
    copy[i][field] = val;
    setChapters(copy);
  };

  const handleSave = async () => {
    if (!selectedVideoId) { toast.error("Select a video"); return; }
    const valid = chapters.filter(c => c.title && c.time);
    if (!valid.length) { toast.error("Add at least one chapter"); return; }

    // Delete old chapters
    await supabase.from("video_chapters").delete().eq("video_id", selectedVideoId);

    const inserts = valid.map((c) => {
      const parts = c.time.split(":").map(Number);
      const secs = parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + (parts[2] || 0);
      return { video_id: selectedVideoId, title: c.title, timestamp_seconds: secs, is_ai_generated: false };
    });

    const { error } = await supabase.from("video_chapters").insert(inserts);
    if (error) toast.error("Failed to save chapters");
    else toast.success("Chapters saved!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <BookOpen className="h-6 w-6 text-primary" /> Video Chapter Editor
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Organize your videos into navigable chapters</p>
      </div>

      <select
        value={selectedVideoId}
        onChange={(e) => setSelectedVideoId(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
      >
        <option value="">Select a video...</option>
        {(videos || []).map((v) => (
          <option key={v.id} value={v.id}>{v.title}</option>
        ))}
      </select>

      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Chapters</h2>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={addChapter}><Plus className="h-4 w-4 mr-1" /> Add</Button>
            <Button size="sm" variant="outline"><Wand2 className="h-4 w-4 mr-1" /> Auto Detect</Button>
          </div>
        </div>

        {chapters.map((ch, i) => (
          <div key={i} className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 cursor-grab" />
            <input
              value={ch.time}
              onChange={(e) => updateChapter(i, "time", e.target.value)}
              placeholder="0:00"
              className="w-20 rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground text-center"
            />
            <input
              value={ch.title}
              onChange={(e) => updateChapter(i, "title", e.target.value)}
              placeholder="Chapter title..."
              className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground"
            />
            <Button size="icon" variant="ghost" onClick={() => removeChapter(i)} className="shrink-0">
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}

        <Button onClick={handleSave} className="w-full sm:w-auto">
          <Save className="h-4 w-4 mr-1" /> Save Chapters
        </Button>
      </div>
    </div>
  );
};

export default StudioChapterEditor;

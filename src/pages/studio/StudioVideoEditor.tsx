import { useState } from "react";
import { Scissors, Type, Music, Image, Play, Pause, Save, Upload, RotateCcw, Redo } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const StudioVideoEditor = () => {
  const [playing, setPlaying] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Video Editor</h1>
      <p className="mt-1 text-sm text-muted-foreground">Edit videos directly before publishing</p>

      <div className="mt-6 space-y-4">
        {/* Video Preview */}
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex h-full items-center justify-center bg-muted/30">
            <div className="text-center">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">Select a video to edit</p>
              <button className="mt-3 rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                Choose Video
              </button>
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-3">
          <button className="rounded-full p-2 hover:bg-secondary"><RotateCcw className="h-4 w-4 text-muted-foreground" /></button>
          <button onClick={() => setPlaying(!playing)} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90">
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
          <button className="rounded-full p-2 hover:bg-secondary"><Redo className="h-4 w-4 text-muted-foreground" /></button>
        </div>

        {/* Timeline */}
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-3 text-xs font-medium text-muted-foreground">TIMELINE</p>
          <div className="relative h-12 rounded-lg bg-muted/30">
            <div className="absolute inset-y-0 left-[10%] right-[10%] rounded bg-primary/20 border border-primary/40" />
            <div className="absolute bottom-0 left-1/2 top-0 w-0.5 bg-primary" />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>00:00</span>
            <span>Current: 01:30</span>
            <span>03:00</span>
          </div>
        </div>

        {/* Editing Tools */}
        <Tabs defaultValue="trim" className="mt-2">
          <TabsList className="bg-secondary">
            <TabsTrigger value="trim" className="gap-1.5"><Scissors className="h-3.5 w-3.5" /> Trim</TabsTrigger>
            <TabsTrigger value="text" className="gap-1.5"><Type className="h-3.5 w-3.5" /> Text</TabsTrigger>
            <TabsTrigger value="audio" className="gap-1.5"><Music className="h-3.5 w-3.5" /> Audio</TabsTrigger>
            <TabsTrigger value="thumbnail" className="gap-1.5"><Image className="h-3.5 w-3.5" /> Thumbnail</TabsTrigger>
          </TabsList>

          <TabsContent value="trim" className="mt-4 space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-sm font-semibold text-foreground">Trim & Cut</h3>
              <p className="mt-1 text-xs text-muted-foreground">Set start and end points to trim your video</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-muted-foreground">Start Time</label>
                  <input type="text" defaultValue="00:00:00" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">End Time</label>
                  <input type="text" defaultValue="00:03:00" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
                </div>
              </div>
              <button className="mt-4 rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground">Split at Current Position</button>
            </div>
          </TabsContent>

          <TabsContent value="text" className="mt-4 space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-sm font-semibold text-foreground">Text Overlay</h3>
              <textarea placeholder="Enter text to overlay..." className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground" rows={3} />
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <select className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                  <option>Sans Serif</option><option>Serif</option><option>Monospace</option>
                </select>
                <input type="number" defaultValue={24} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="Font size" />
                <input type="color" defaultValue="#ffffff" className="h-10 w-full rounded-lg border border-border" />
              </div>
              <button className="mt-3 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Add Text</button>
            </div>
          </TabsContent>

          <TabsContent value="audio" className="mt-4 space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-sm font-semibold text-foreground">Background Music</h3>
              <p className="mt-1 text-xs text-muted-foreground">Add royalty-free music from the audio library</p>
              <div className="mt-4 space-y-2">
                {["Upbeat Energy", "Calm Ambient", "Epic Cinematic"].map((track) => (
                  <div key={track} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="flex items-center gap-3">
                      <button className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10"><Play className="h-3.5 w-3.5 text-primary" /></button>
                      <div><p className="text-sm font-medium text-foreground">{track}</p><p className="text-xs text-muted-foreground">2:30</p></div>
                    </div>
                    <button className="rounded-full border border-border px-3 py-1 text-xs text-foreground hover:bg-secondary">Add</button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="thumbnail" className="mt-4 space-y-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <h3 className="text-sm font-semibold text-foreground">Select Thumbnail</h3>
              <p className="mt-1 text-xs text-muted-foreground">Choose a frame from your video as the thumbnail</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-video cursor-pointer rounded-lg border-2 border-border bg-muted/30 hover:border-primary transition-colors" />
                ))}
              </div>
              <button className="mt-3 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Use Current Frame</button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save */}
        <div className="flex justify-end gap-3">
          <button className="rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">Cancel</button>
          <button className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Save className="h-4 w-4" /> Save & Publish
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudioVideoEditor;

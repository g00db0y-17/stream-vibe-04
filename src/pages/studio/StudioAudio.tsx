import { useState } from "react";
import { Music, Play, Star, Download } from "lucide-react";

const mockTracks = [
  { title: "Neon Dreams", genre: "Dance & Electronic", mood: "Inspirational", artist: "Alex Jones", duration: "2:44" },
  { title: "Ancient Civilisations", genre: "Dance & Electronic", mood: "Dramatic", artist: "Alex Jones", duration: "3:22" },
  { title: "Majestic-12", genre: "Dance & Electronic", mood: "Dramatic", artist: "Alex Jones", duration: "3:17" },
  { title: "After Sunset", genre: "Dance & Electronic", mood: "Happy", artist: "Alex Jones", duration: "2:40" },
  { title: "The Light", genre: "Dance & Electronic", mood: "Inspirational", artist: "Alex Jones", duration: "3:33" },
  { title: "Fire In The Sky", genre: "Dance & Electronic", mood: "Dramatic", artist: "Alex Jones", duration: "4:31" },
  { title: "The Theme", genre: "Dance & Electronic", mood: "Bright", artist: "Alex Jones", duration: "2:57" },
  { title: "Death Duel", genre: "Dance & Electronic", mood: "Angry", artist: "Alex Jones", duration: "3:07" },
  { title: "Horizons", genre: "Dance & Electronic", mood: "Dramatic", artist: "Alex Jones", duration: "2:43" },
  { title: "On The Flip", genre: "Hip-Hop & Rap", mood: "Calm", artist: "The Grey Room", duration: "3:02" },
  { title: "By Myself", genre: "R&B & Soul", mood: "Sad", artist: "Clark Sims", duration: "2:54" },
];

const StudioAudio = () => {
  const [activeTab, setActiveTab] = useState<"music" | "effects" | "starred">("music");
  const [playing, setPlaying] = useState<number | null>(null);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Audio Library</h1>
      <div className="mt-2 rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">
          ℹ️ By using this audio library, you agree to the Audio Library terms and conditions. 
          You can use these audio tracks in any of your videos.
        </p>
      </div>

      {/* Tabs */}
      <div className="mt-4 flex gap-6 border-b border-border">
        {(["music", "effects", "starred"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm font-semibold capitalize transition-colors ${
              activeTab === tab
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "starred" ? "Starred" : tab === "effects" ? "Sound effects" : "Music"}
          </button>
        ))}
      </div>

      {/* Track list */}
      {activeTab === "music" && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-3 pr-4 font-medium" style={{ width: 60 }}></th>
                <th className="pb-3 pr-4 font-medium">Title</th>
                <th className="hidden pb-3 pr-4 font-medium md:table-cell">Genre</th>
                <th className="hidden pb-3 pr-4 font-medium lg:table-cell">Mood</th>
                <th className="hidden pb-3 pr-4 font-medium sm:table-cell">Artist</th>
                <th className="pb-3 pr-4 font-medium text-right">Duration</th>
                <th className="pb-3 font-medium" style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {mockTracks.map((track, i) => (
                <tr key={i} className="border-b border-border/50 hover:bg-secondary/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPlaying(playing === i ? null : i)}
                        className="rounded-full p-1.5 hover:bg-secondary"
                      >
                        <Play className={`h-4 w-4 ${playing === i ? "text-primary" : "text-muted-foreground"}`} />
                      </button>
                      <button className="rounded-full p-1.5 hover:bg-secondary">
                        <Star className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-medium text-foreground">{track.title}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">{track.genre}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground lg:table-cell">{track.mood}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground sm:table-cell">{track.artist}</td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{track.duration}</td>
                  <td className="py-3">
                    <button className="rounded-full p-1.5 hover:bg-secondary">
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "effects" && (
        <div className="flex flex-col items-center py-16">
          <Music className="h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">Sound effects coming soon</p>
        </div>
      )}

      {activeTab === "starred" && (
        <div className="flex flex-col items-center py-16">
          <Star className="h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">No starred tracks yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Star tracks from the Music tab to save them here</p>
        </div>
      )}
    </div>
  );
};

export default StudioAudio;

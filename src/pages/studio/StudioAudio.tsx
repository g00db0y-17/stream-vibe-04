import { useState, useEffect, useRef } from "react";
import { Music, Play, Pause, Star, Download, Search, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string;
  type: string;
  duration: string | null;
  audio_url: string;
}

const StudioAudio = () => {
  const [activeTab, setActiveTab] = useState<"music" | "effects" | "starred">("music");
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState<string | null>(null);
  const [starred, setStarred] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const fetchTracks = async () => {
      const { data } = await supabase
        .from("audio_library")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      setTracks((data as AudioTrack[]) || []);
      setLoading(false);
    };
    fetchTracks();

    // Load starred from localStorage
    const saved = localStorage.getItem("starred_audio");
    if (saved) setStarred(new Set(JSON.parse(saved)));
  }, []);

  const playTrack = (track: AudioTrack) => {
    if (playing === track.id) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio();
    audio.play().catch(() => {});
    audio.src = track.audio_url;
    audio.play().catch(() => toast.error("Could not play audio"));
    audio.onended = () => setPlaying(null);
    audioRef.current = audio;
    setPlaying(track.id);
  };

  const toggleStar = (id: string) => {
    setStarred((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem("starred_audio", JSON.stringify([...next]));
      return next;
    });
  };

  const downloadTrack = (track: AudioTrack) => {
    const a = document.createElement("a");
    a.href = track.audio_url;
    a.download = `${track.title}.mp3`;
    a.target = "_blank";
    a.click();
    toast.success("Download started!");
  };

  const filteredByTab = tracks.filter((t) => {
    if (activeTab === "music") return t.type === "music";
    if (activeTab === "effects") return t.type === "sfx";
    if (activeTab === "starred") return starred.has(t.id);
    return true;
  });

  const filtered = filteredByTab.filter((t) =>
    !search ||
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.artist.toLowerCase().includes(search.toLowerCase()) ||
    t.genre.toLowerCase().includes(search.toLowerCase()) ||
    t.mood.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Audio Library</h1>
      <div className="mt-2 rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">
          ℹ️ By using this audio library, you agree to the Audio Library terms and conditions.
          You can use these audio tracks in any of your videos — they are copyright-free.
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
            {tab === "starred" ? "Starred" : tab === "effects" ? "Sound Effects" : "Music"}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mt-4 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, artist, genre, mood..."
          className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Track list */}
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16">
          <Music className="h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">
            {activeTab === "starred"
              ? "No starred tracks yet. Star tracks to save them here."
              : activeTab === "effects"
                ? "No sound effects available yet."
                : "No music tracks available yet."}
          </p>
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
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
              {filtered.map((track) => (
                <tr key={track.id} className="border-b border-border/50 hover:bg-secondary/50 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => playTrack(track)}
                        className="rounded-full p-1.5 hover:bg-secondary"
                      >
                        {playing === track.id
                          ? <Pause className="h-4 w-4 text-primary" />
                          : <Play className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      <button
                        onClick={() => toggleStar(track.id)}
                        className="rounded-full p-1.5 hover:bg-secondary"
                      >
                        <Star className={`h-4 w-4 ${starred.has(track.id) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-medium text-foreground">{track.title}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">{track.genre}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground lg:table-cell">{track.mood}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground sm:table-cell">{track.artist}</td>
                  <td className="py-3 pr-4 text-right text-muted-foreground">{track.duration || "—"}</td>
                  <td className="py-3">
                    <button
                      onClick={() => downloadTrack(track)}
                      className="rounded-full p-1.5 hover:bg-secondary"
                    >
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Now playing bar */}
      {playing && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card px-4 py-3 lg:left-64">
          <div className="flex items-center gap-3 max-w-4xl mx-auto">
            <button onClick={() => { audioRef.current?.pause(); setPlaying(null); }} className="rounded-full bg-primary p-2 text-primary-foreground">
              <Pause className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {tracks.find((t) => t.id === playing)?.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {tracks.find((t) => t.id === playing)?.artist}
              </p>
            </div>
            <Music className="h-4 w-4 text-primary animate-pulse" />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioAudio;

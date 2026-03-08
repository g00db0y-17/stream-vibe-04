import { useState, useEffect, useRef } from "react";
import { Music, Upload, Trash2, Loader2, Plus, Search, Play, Pause, ToggleLeft, ToggleRight } from "lucide-react";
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
  is_active: boolean;
  download_count: number;
  created_at: string;
}

const GENRES = ["Dance & Electronic", "Hip-Hop & Rap", "R&B & Soul", "Pop", "Rock", "Classical", "Jazz", "Ambient", "Cinematic", "Lo-Fi", "Country", "Uncategorized"];
const MOODS = ["Happy", "Sad", "Dramatic", "Inspirational", "Calm", "Angry", "Bright", "Dark", "Energetic", "Romantic", "Neutral"];

const AdminAudioLibrary = () => {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "", artist: "", genre: "Uncategorized", mood: "Neutral", type: "music",
  });
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const fetchTracks = async () => {
    // Admins can see all via the admin policy
    const { data } = await supabase
      .from("audio_library")
      .select("*")
      .order("created_at", { ascending: false });
    setTracks((data as AudioTrack[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchTracks(); }, []);

  const handleUpload = async () => {
    if (!audioFile || !form.title.trim()) {
      toast.error("Title and audio file are required");
      return;
    }

    setUploading(true);
    const ext = audioFile.name.split(".").pop();
    const filePath = `${Date.now()}-${form.title.replace(/\s+/g, "-").toLowerCase()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("audio-library")
      .upload(filePath, audioFile, { contentType: audioFile.type });

    if (uploadErr) {
      toast.error("Upload failed: " + uploadErr.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("audio-library").getPublicUrl(filePath);

    // Get duration from audio file
    let duration = "";
    try {
      const audio = new Audio(URL.createObjectURL(audioFile));
      await new Promise<void>((resolve) => {
        audio.addEventListener("loadedmetadata", () => {
          const mins = Math.floor(audio.duration / 60);
          const secs = Math.floor(audio.duration % 60);
          duration = `${mins}:${secs.toString().padStart(2, "0")}`;
          resolve();
        });
        audio.addEventListener("error", () => resolve());
      });
    } catch {}

    const { error: insertErr } = await supabase.from("audio_library").insert({
      title: form.title.trim(),
      artist: form.artist.trim() || "Unknown",
      genre: form.genre,
      mood: form.mood,
      type: form.type,
      duration: duration || null,
      audio_url: urlData.publicUrl,
      is_active: true,
    } as any);

    if (insertErr) {
      toast.error("Failed to save track");
    } else {
      toast.success("Audio track uploaded successfully!");
      setForm({ title: "", artist: "", genre: "Uncategorized", mood: "Neutral", type: "music" });
      setAudioFile(null);
      setShowForm(false);
      await fetchTracks();
    }
    setUploading(false);
  };

  const handleDelete = async (track: AudioTrack) => {
    // Extract file path from URL
    const urlParts = track.audio_url.split("/audio-library/");
    if (urlParts[1]) {
      await supabase.storage.from("audio-library").remove([urlParts[1]]);
    }
    await supabase.from("audio_library").delete().eq("id", track.id);
    setTracks((prev) => prev.filter((t) => t.id !== track.id));
    toast.success("Track deleted");
  };

  const toggleActive = async (track: AudioTrack) => {
    await supabase.from("audio_library").update({ is_active: !track.is_active } as any).eq("id", track.id);
    setTracks((prev) => prev.map((t) => t.id === track.id ? { ...t, is_active: !t.is_active } : t));
    toast.success(track.is_active ? "Track hidden" : "Track visible");
  };

  const playTrack = (track: AudioTrack) => {
    if (playing === track.id) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(track.audio_url);
    audio.play();
    audio.onended = () => setPlaying(null);
    audioRef.current = audio;
    setPlaying(track.id);
  };

  const filtered = tracks.filter((t) =>
    !search || t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.artist.toLowerCase().includes(search.toLowerCase()) ||
    t.genre.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground">
            <Music className="h-7 w-7 text-primary" />
            Audio Library Manager
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload copyright-free music & sound effects for creators to use
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Upload Audio
        </button>
      </div>

      {/* Info banner */}
      <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-xs text-muted-foreground">
          ℹ️ Audio tracks uploaded here are <strong className="text-foreground">copyright-free</strong> and available for all creators.
          Users can freely use these tracks in their videos without copyright claims.
          However, uploading copyrighted content from other sources will still trigger copyright strikes.
        </p>
      </div>

      {/* Upload form */}
      {showForm && (
        <div className="mt-4 rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-foreground mb-4">Upload New Audio Track</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-foreground">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Track title"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Artist</label>
              <input
                value={form.artist}
                onChange={(e) => setForm({ ...form, artist: e.target.value })}
                placeholder="Artist name"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="music">Music</option>
                <option value="sfx">Sound Effect</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Genre</label>
              <select
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Mood</label>
              <select
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                {MOODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Audio File *</label>
              <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground file:mr-2 file:rounded-md file:border-0 file:bg-primary file:px-2 file:py-1 file:text-xs file:font-medium file:text-primary-foreground"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading..." : "Upload Track"}
            </button>
            <button
              onClick={() => { setShowForm(false); setAudioFile(null); }}
              className="rounded-full bg-secondary px-5 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Total Tracks</p>
          <p className="text-xl font-bold text-foreground">{tracks.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Music</p>
          <p className="text-xl font-bold text-primary">{tracks.filter((t) => t.type === "music").length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Sound Effects</p>
          <p className="text-xl font-bold text-foreground">{tracks.filter((t) => t.type === "sfx").length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Active</p>
          <p className="text-xl font-bold text-emerald-500">{tracks.filter((t) => t.is_active).length}</p>
        </div>
      </div>

      {/* Search */}
      <div className="mt-4 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tracks..."
          className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Tracks table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border">
        {filtered.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center">
            <Music className="h-10 w-10 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">No audio tracks yet. Upload your first track!</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground w-12"></th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden md:table-cell">Genre</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden lg:table-cell">Mood</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden sm:table-cell">Artist</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Duration</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((track) => (
                <tr key={track.id} className={`hover:bg-secondary/30 transition-colors ${!track.is_active ? "opacity-50" : ""}`}>
                  <td className="px-4 py-3">
                    <button onClick={() => playTrack(track)} className="rounded-full p-1.5 hover:bg-secondary">
                      {playing === track.id
                        ? <Pause className="h-4 w-4 text-primary" />
                        : <Play className="h-4 w-4 text-muted-foreground" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{track.title}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{track.genre}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{track.mood}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{track.artist}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${track.type === "music" ? "bg-primary/15 text-primary" : "bg-amber-500/15 text-amber-600"}`}>
                      {track.type === "music" ? "Music" : "SFX"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{track.duration || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleActive(track)} className="rounded-full p-1.5 hover:bg-secondary" title={track.is_active ? "Hide" : "Show"}>
                        {track.is_active
                          ? <ToggleRight className="h-4 w-4 text-emerald-500" />
                          : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      <button onClick={() => handleDelete(track)} className="rounded-full p-1.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminAudioLibrary;

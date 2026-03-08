import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, Filter, X, SlidersHorizontal, Clock, Eye, ThumbsUp, CalendarDays } from "lucide-react";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";
import { supabase } from "@/integrations/supabase/client";
import { type Video, categories } from "@/data/mockVideos";

const DURATIONS = [
  { label: "Any", value: "" },
  { label: "Under 5 min", value: "short" },
  { label: "5-20 min", value: "medium" },
  { label: "Over 20 min", value: "long" },
];

const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance", icon: Search },
  { label: "Most Views", value: "views", icon: Eye },
  { label: "Most Likes", value: "likes", icon: ThumbsUp },
  { label: "Newest", value: "newest", icon: CalendarDays },
  { label: "Oldest", value: "oldest", icon: Clock },
];

const formatTimeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)} months ago`;
};

const AdvancedSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [duration, setDuration] = useState(searchParams.get("duration") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "relevance");
  const [showFilters, setShowFilters] = useState(false);
  const [videos, setVideos] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Fetch suggestions
  useEffect(() => {
    if (!query.trim() || query.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(async () => {
      const { data } = await supabase.from("videos").select("title").ilike("title", `%${query}%`).limit(5);
      setSuggestions((data || []).map((v: any) => v.title));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const doSearch = async () => {
    setLoading(true);
    setSuggestions([]);
    let q = supabase.from("videos").select("*").eq("status", "published");

    if (query.trim()) q = q.ilike("title", `%${query.trim()}%`);
    if (category) q = q.eq("category", category);

    if (sortBy === "views") q = q.order("views", { ascending: false });
    else if (sortBy === "likes") q = q.order("likes", { ascending: false });
    else if (sortBy === "newest") q = q.order("created_at", { ascending: false });
    else if (sortBy === "oldest") q = q.order("created_at", { ascending: true });
    else q = q.order("views", { ascending: false });

    const { data } = await q.limit(50);
    let filtered = data || [];

    // Client-side duration filter (since duration is stored as string like "5:30")
    if (duration) {
      filtered = filtered.filter((v: any) => {
        if (!v.duration) return duration === "short";
        const parts = v.duration.split(":").map(Number);
        const totalMins = parts.length === 3 ? parts[0] * 60 + parts[1] : parts[0];
        if (duration === "short") return totalMins < 5;
        if (duration === "medium") return totalMins >= 5 && totalMins <= 20;
        if (duration === "long") return totalMins > 20;
        return true;
      });
    }

    // Fetch profiles
    const userIds = [...new Set(filtered.map((v: any) => v.user_id))];
    if (userIds.length) {
      const { data: profs } = await supabase.from("profiles").select("*").in("user_id", userIds);
      const map: Record<string, any> = {};
      (profs || []).forEach((p: any) => (map[p.user_id] = p));
      setProfiles(map);
    }

    setVideos(filtered);
    setLoading(false);

    const params: Record<string, string> = {};
    if (query.trim()) params.q = query.trim();
    if (category) params.category = category;
    if (duration) params.duration = duration;
    if (sortBy !== "relevance") params.sort = sortBy;
    setSearchParams(params);
  };

  useEffect(() => { doSearch(); }, []);

  const mappedVideos: Video[] = videos.map((v: any) => {
    const p = profiles[v.user_id];
    return {
      id: v.id, title: v.title, thumbnail: v.thumbnail_url || "/placeholder.svg",
      duration: v.duration || "0:00", views: `${v.views} views`, uploadedAt: formatTimeAgo(v.created_at),
      channel: p?.display_name || "Unknown", channelAvatar: p?.avatar_url || "/placeholder.svg",
      likes: v.likes, description: v.description || "", category: v.category || "Uncategorized",
      videoUrl: v.video_url, isVerified: p?.is_verified || false,
    };
  });

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Search Bar */}
        <div className="relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && doSearch()}
                placeholder="Search videos..."
                className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {query && (
                <button onClick={() => { setQuery(""); setSuggestions([]); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <button onClick={doSearch} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">Search</button>
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm text-foreground hover:bg-secondary">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="absolute left-0 right-20 top-full z-10 mt-1 rounded-xl border border-border bg-card shadow-lg overflow-hidden">
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => { setQuery(s); setSuggestions([]); doSearch(); }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-secondary text-left">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" /> {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 rounded-xl border border-border bg-card p-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                  <option value="">All Categories</option>
                  {categories.filter(c => c !== "All").map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Duration</label>
                <select value={duration} onChange={(e) => setDuration(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                  {DURATIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Sort By</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
                  {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={doSearch} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Apply Filters</button>
              <button onClick={() => { setCategory(""); setDuration(""); setSortBy("relevance"); }}
                className="rounded-full border border-border px-5 py-2 text-sm text-foreground hover:bg-secondary">Clear</button>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="mt-6">
          <p className="text-sm text-muted-foreground">{mappedVideos.length} results {query && `for "${query}"`}</p>
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : mappedVideos.length === 0 ? (
            <div className="flex flex-col items-center py-16">
              <Search className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg font-semibold text-foreground">No videos found</p>
              <p className="mt-1 text-sm text-muted-foreground">Try different keywords or adjust filters</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {mappedVideos.map((v) => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AdvancedSearch;

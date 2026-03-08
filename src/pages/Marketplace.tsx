import { useState, useEffect } from "react";
import { ShoppingCart, Search, ArrowLeft, Tag, Download, Eye, Play, Heart, Share2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const Marketplace = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchVideos = async () => {
      const { data } = await supabase
        .from("videos")
        .select("*")
        .eq("status", "published")
        .order("views", { ascending: false })
        .limit(40);
      setVideos(data || []);
      setLoading(false);
    };
    fetchVideos();
  }, []);

  // Load liked/purchased from localStorage
  useEffect(() => {
    if (!user) return;
    const liked = localStorage.getItem(`mp_liked_${user.id}`);
    const purchased = localStorage.getItem(`mp_purchased_${user.id}`);
    if (liked) try { setLikedIds(new Set(JSON.parse(liked))); } catch {}
    if (purchased) try { setPurchasedIds(new Set(JSON.parse(purchased))); } catch {}
  }, [user]);

  const filtered = videos.filter((v) => {
    if (search && !v.title.toLowerCase().includes(search.toLowerCase())) return false;
    // For now all videos are free; paid filter shows none (ready for future pricing)
    if (priceFilter === "paid") return false;
    return true;
  });

  const toggleLike = (videoId: string) => {
    if (!user) { toast.error("Please login first"); return; }
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      localStorage.setItem(`mp_liked_${user.id}`, JSON.stringify([...next]));
      return next;
    });
  };

  const handleShare = async (video: any) => {
    const url = `${window.location.origin}/watch/${video.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: video.title, url });
      } catch {}
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied!");
    }
  };

  const handlePurchase = (video: any) => {
    if (!user) { toast.error("Please login first"); return; }
    setPurchasedIds((prev) => {
      const next = new Set(prev);
      next.add(video.id);
      localStorage.setItem(`mp_purchased_${user.id}`, JSON.stringify([...next]));
      return next;
    });
    toast.success("Video licensed successfully! 🎉");
    setSelectedVideo(null);
  };

  const handleDownload = (video: any) => {
    if (!user) { toast.error("Please login first"); return; }
    if (video.video_url) {
      window.open(video.video_url, "_blank");
      toast.success("Download started!");
    } else {
      toast.error("Video file not available");
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <ShoppingCart className="h-7 w-7 text-primary" /> Video Marketplace
            </h1>
            <p className="text-sm text-muted-foreground">
              Discover, purchase, and license premium video content
            </p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search marketplace..."
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "free", "paid"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setPriceFilter(f)}
                className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                  priceFilter === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{videos.length}</p>
            <p className="text-xs text-muted-foreground">Total Listings</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-primary">{purchasedIds.size}</p>
            <p className="text-xs text-muted-foreground">Purchases</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-emerald-500">Free</p>
            <p className="text-xs text-muted-foreground">Current Pricing</p>
          </div>
        </div>

        {/* Video grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-muted-foreground">
              {priceFilter === "paid" ? "No paid videos available yet. All content is currently free!" : "No videos found in marketplace"}
            </p>
            {priceFilter === "paid" && (
              <Button variant="outline" className="mt-3" onClick={() => setPriceFilter("all")}>
                View All Videos
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((video) => (
              <div
                key={video.id}
                className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg transition-all"
              >
                <div
                  className="relative aspect-video bg-secondary cursor-pointer"
                  onClick={() => setSelectedVideo(video)}
                >
                  <img
                    src={video.thumbnail_url || "/placeholder.svg"}
                    alt={video.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <Play className="h-10 w-10 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="absolute bottom-2 right-2 rounded bg-background/80 px-1.5 py-0.5 text-xs font-medium text-foreground">
                    {video.duration || "0:00"}
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">
                      Free
                    </span>
                  </div>
                  {purchasedIds.has(video.id) && (
                    <div className="absolute top-2 right-2">
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                        Licensed
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p
                    className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors cursor-pointer"
                    onClick={() => setSelectedVideo(video)}
                  >
                    {video.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      <Eye className="inline h-3 w-3 mr-1" />{video.views} views
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleLike(video.id); }}
                        className="p-1 rounded-full hover:bg-secondary transition-colors"
                      >
                        <Heart className={`h-4 w-4 ${likedIds.has(video.id) ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleShare(video); }}
                        className="p-1 rounded-full hover:bg-secondary transition-colors"
                      >
                        <Share2 className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Video Detail Modal */}
        <Dialog open={!!selectedVideo} onOpenChange={(open) => !open && setSelectedVideo(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="line-clamp-2">{selectedVideo?.title}</DialogTitle>
            </DialogHeader>
            {selectedVideo && (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary">
                  <img
                    src={selectedVideo.thumbnail_url || "/placeholder.svg"}
                    alt={selectedVideo.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-2 right-2 rounded bg-background/80 px-1.5 py-0.5 text-xs font-medium text-foreground">
                    {selectedVideo.duration || "0:00"}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-500/10 text-emerald-500 px-3 py-1 text-xs font-bold">
                      Free License
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {selectedVideo.views} views • {selectedVideo.category}
                    </span>
                  </div>
                  {selectedVideo.description && (
                    <p className="text-sm text-muted-foreground line-clamp-4">
                      {selectedVideo.description}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link to={`/watch/${selectedVideo.id}`} className="flex-1">
                    <Button variant="outline" className="w-full gap-2">
                      <Play className="h-4 w-4" /> Watch
                    </Button>
                  </Link>
                  {purchasedIds.has(selectedVideo.id) ? (
                    <Button className="flex-1 gap-2" onClick={() => handleDownload(selectedVideo)}>
                      <Download className="h-4 w-4" /> Download
                    </Button>
                  ) : (
                    <Button className="flex-1 gap-2" onClick={() => handlePurchase(selectedVideo)}>
                      <Tag className="h-4 w-4" /> Get License
                    </Button>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 gap-1"
                    onClick={() => toggleLike(selectedVideo.id)}
                  >
                    <Heart className={`h-4 w-4 ${likedIds.has(selectedVideo.id) ? "fill-primary text-primary" : ""}`} />
                    {likedIds.has(selectedVideo.id) ? "Liked" : "Like"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 gap-1"
                    onClick={() => handleShare(selectedVideo)}
                  >
                    <Share2 className="h-4 w-4" /> Share
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Marketplace;

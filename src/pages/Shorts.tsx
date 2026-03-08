import { useState, useEffect, useRef } from "react";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Pause, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import Header from "@/components/Header";

interface Short {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  views: number;
  likes: number;
  created_at: string;
  profile?: {
    display_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
}

const Shorts = () => {
  const [shorts, setShorts] = useState<Short[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchShorts = async () => {
      const { data } = await supabase
        .from("shorts")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(50);

      if (data && data.length > 0) {
        // Fetch profiles
        const userIds = [...new Set(data.map((s: any) => s.user_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, display_name, username, avatar_url")
          .in("user_id", userIds);

        const profileMap: Record<string, any> = {};
        profiles?.forEach((p) => { profileMap[p.user_id] = p; });

        setShorts(data.map((s: any) => ({ ...s, profile: profileMap[s.user_id] })));
      }
      setLoading(false);
    };
    fetchShorts();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (shorts.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => {}} />
        <div className="flex flex-col items-center justify-center py-32">
          <Play className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="font-heading text-xl font-bold text-foreground">কোনো Shorts নেই</h2>
          <p className="text-sm text-muted-foreground mt-2">এখনো কোনো short video আপলোড হয়নি</p>
          <Link to="/" className="mt-4 rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            হোমে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header overlay */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/60 to-transparent px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <Link to="/" className="text-white font-heading font-bold text-lg">
            Stream<span className="text-primary">Vault</span>
          </Link>
          <span className="text-white font-heading font-semibold text-base">Shorts</span>
        </div>
      </div>

      {/* Shorts container - vertical scroll snap */}
      <div
        ref={containerRef}
        className="h-screen w-full overflow-y-scroll snap-y snap-mandatory"
        style={{ scrollbarWidth: "none" }}
      >
        {shorts.map((short, index) => (
          <ShortCard key={short.id} short={short} isActive={index === currentIndex} />
        ))}
      </div>
    </div>
  );
};

const ShortCard = ({ short, isActive }: { short: Short; isActive: boolean }) => {
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(short.likes);
  const cardRef = useRef<HTMLDivElement>(null);

  // Intersection observer for auto-play
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && videoRef.current) {
            videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
          } else if (videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.7 }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleLike = async () => {
    if (!user) return;
    setLiked(!liked);
    setLikeCount((prev) => liked ? prev - 1 : prev + 1);
  };

  return (
    <div
      ref={cardRef}
      className="relative h-screen w-full snap-start flex items-center justify-center bg-black"
    >
      {/* Video */}
      <video
        ref={videoRef}
        src={short.video_url}
        className="h-full w-full object-contain max-w-lg mx-auto"
        loop
        muted={isMuted}
        playsInline
        poster={short.thumbnail_url || undefined}
        onClick={togglePlay}
      />

      {/* Play/Pause overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="rounded-full bg-black/40 p-4">
            <Play className="h-12 w-12 text-white" fill="white" />
          </div>
        </div>
      )}

      {/* Right side actions */}
      <div className="absolute right-3 bottom-32 flex flex-col items-center gap-5">
        {/* Profile */}
        <Link to={`/channel/${short.user_id}`} className="flex flex-col items-center">
          <div className="h-10 w-10 rounded-full bg-primary/30 border-2 border-white overflow-hidden">
            {short.profile?.avatar_url ? (
              <img src={short.profile.avatar_url} className="h-full w-full object-cover" alt="" />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
            )}
          </div>
        </Link>

        {/* Like */}
        <button onClick={handleLike} className="flex flex-col items-center">
          <Heart className={`h-7 w-7 ${liked ? "text-red-500 fill-red-500" : "text-white"}`} />
          <span className="text-white text-xs mt-1">{likeCount}</span>
        </button>

        {/* Comment */}
        <button className="flex flex-col items-center">
          <MessageCircle className="h-7 w-7 text-white" />
          <span className="text-white text-xs mt-1">0</span>
        </button>

        {/* Share */}
        <button className="flex flex-col items-center">
          <Share2 className="h-7 w-7 text-white" />
          <span className="text-white text-xs mt-1">Share</span>
        </button>

        {/* Mute/Unmute */}
        <button onClick={toggleMute} className="flex flex-col items-center">
          {isMuted ? (
            <VolumeX className="h-6 w-6 text-white" />
          ) : (
            <Volume2 className="h-6 w-6 text-white" />
          )}
        </button>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-6 left-4 right-16 max-w-lg">
        <p className="text-white font-semibold text-sm">
          @{short.profile?.username || short.profile?.display_name || "user"}
        </p>
        <p className="text-white text-sm mt-1 line-clamp-2">{short.title}</p>
        {short.description && (
          <p className="text-white/70 text-xs mt-1 line-clamp-2">{short.description}</p>
        )}
      </div>
    </div>
  );
};

export default Shorts;

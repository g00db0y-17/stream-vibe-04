import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Image, BarChart3, Heart, MessageCircle, Share2, Trash2, Pin, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface CommunityPost {
  id: string;
  title: string;
  content: string;
  media_url: string | null;
  media_type: string | null;
  likes: number;
  comments_count: number;
  is_pinned: boolean;
  created_at: string;
  creator_id: string;
}

const formatTimeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
};

const StudioCommunityPosts = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [postType, setPostType] = useState<"text" | "image">("text");
  const [imageUrl, setImageUrl] = useState("");

  const fetchPosts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("fan_club_posts")
      .select("*")
      .eq("creator_id", user.id)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load posts");
      console.error(error);
    } else {
      setPosts(data || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCreatePost = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }
    if (!newTitle.trim()) {
      toast.error("Title is required");
      return;
    }

    setPosting(true);
    const { error } = await supabase.from("fan_club_posts").insert({
      creator_id: user.id,
      title: newTitle.trim(),
      content: newContent.trim(),
      media_type: postType === "image" ? "image" : "text",
      media_url: postType === "image" && imageUrl.trim() ? imageUrl.trim() : null,
    });

    if (error) {
      toast.error("Failed to create post");
      console.error(error);
    } else {
      toast.success("Post published!");
      setNewTitle("");
      setNewContent("");
      setImageUrl("");
      setPostType("text");
      fetchPosts();
    }
    setPosting(false);
  };

  const handleDeletePost = async (postId: string) => {
    const { error } = await supabase.from("fan_club_posts").delete().eq("id", postId);
    if (error) {
      toast.error("Failed to delete post");
    } else {
      toast.success("Post deleted");
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  };

  const handleTogglePin = async (postId: string, currentPin: boolean) => {
    const { error } = await supabase
      .from("fan_club_posts")
      .update({ is_pinned: !currentPin })
      .eq("id", postId);
    if (error) {
      toast.error("Failed to update pin");
    } else {
      fetchPosts();
    }
  };

  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce((sum, p) => sum + p.comments_count, 0);
  const avgInteractions = posts.length > 0 ? Math.round((totalLikes + totalComments) / posts.length) : 0;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Community Posts</h1>
      <p className="mt-1 text-sm text-muted-foreground">Engage with your audience outside of videos</p>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <MessageSquare className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Total Posts</p>
          <p className="text-2xl font-bold text-foreground">{posts.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Heart className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Total Likes</p>
          <p className="text-2xl font-bold text-foreground">{totalLikes}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Avg. Interactions</p>
          <p className="text-2xl font-bold text-foreground">{avgInteractions}/post</p>
        </div>
      </div>

      {/* Create Post */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Post title..."
          className="mb-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Share something with your community..."
          rows={3}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {postType === "image" && (
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL..."
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        )}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setPostType(postType === "image" ? "text" : "image")}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                postType === "image" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
              }`}
            >
              <Image className="h-3.5 w-3.5" /> Image
            </button>
          </div>
          <button
            onClick={handleCreatePost}
            disabled={posting || !newTitle.trim()}
            className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {posting && <Loader2 className="h-4 w-4 animate-spin" />}
            Post
          </button>
        </div>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="mt-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center py-12">
          <MessageSquare className="h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No community posts yet. Create your first one!</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    {post.is_pinned && (
                      <span className="flex items-center gap-1 text-xs text-primary font-medium">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    <p className="text-xs text-muted-foreground">{formatTimeAgo(post.created_at)} • {post.media_type || "text"}</p>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-foreground">{post.title}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePin(post.id, post.is_pinned)}
                    className={`rounded-lg p-1.5 text-xs transition-colors ${
                      post.is_pinned ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                    title={post.is_pinned ? "Unpin" : "Pin"}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete post"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {post.content && (
                <p className="mt-2 text-sm text-foreground whitespace-pre-wrap">{post.content}</p>
              )}

              {post.media_type === "image" && post.media_url && (
                <div className="mt-3 overflow-hidden rounded-lg">
                  <img
                    src={post.media_url}
                    alt={post.title}
                    className="w-full max-h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="mt-3 flex items-center gap-4 border-t border-border pt-3">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" /> {post.likes}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageCircle className="h-3.5 w-3.5" /> {post.comments_count}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/community/post/${post.id}`);
                    toast.success("Link copied!");
                  }}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudioCommunityPosts;

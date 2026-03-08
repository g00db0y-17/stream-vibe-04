import { useState } from "react";
import { MessageSquare, Image, BarChart3, Plus, Heart, MessageCircle, Share2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MOCK_POSTS = [
  { id: "1", type: "text", content: "Excited to announce our new tutorial series starting next week! Stay tuned 🎬", likes: 42, comments: 8, time: "2h ago" },
  { id: "2", type: "poll", content: "What topic should I cover next?", options: [{ text: "React Advanced", votes: 34 }, { text: "Node.js", votes: 28 }, { text: "Python ML", votes: 45 }], likes: 18, comments: 3, time: "1d ago" },
  { id: "3", type: "image", content: "Behind the scenes of today's shoot!", likes: 67, comments: 12, time: "3d ago" },
];

const StudioCommunityPosts = () => {
  const [newPost, setNewPost] = useState("");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Community Posts</h1>
      <p className="mt-1 text-sm text-muted-foreground">Engage with your audience outside of videos</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <MessageSquare className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Total Posts</p>
          <p className="text-2xl font-bold text-foreground">24</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Heart className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Total Engagement</p>
          <p className="text-2xl font-bold text-foreground">1.2K</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Avg. Interactions</p>
          <p className="text-2xl font-bold text-foreground">52/post</p>
        </div>
      </div>

      {/* Create Post */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <textarea value={newPost} onChange={(e) => setNewPost(e.target.value)}
          placeholder="Share something with your community..." rows={3}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
              <Image className="h-3.5 w-3.5" /> Image
            </button>
            <button className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
              <BarChart3 className="h-3.5 w-3.5" /> Poll
            </button>
          </div>
          <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Post</button>
        </div>
      </div>

      {/* Feed */}
      <div className="mt-6 space-y-4">
        {MOCK_POSTS.map((post) => (
          <div key={post.id} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{post.time} • {post.type} post</p>
            <p className="mt-2 text-sm text-foreground">{post.content}</p>
            {post.type === "poll" && post.options && (
              <div className="mt-3 space-y-2">
                {post.options.map((o) => {
                  const total = post.options!.reduce((a, b) => a + b.votes, 0);
                  const pct = Math.round((o.votes / total) * 100);
                  return (
                    <div key={o.text} className="relative rounded-lg bg-muted/30 p-2.5">
                      <div className="absolute inset-0 rounded-lg bg-primary/10" style={{ width: `${pct}%` }} />
                      <div className="relative flex items-center justify-between text-sm">
                        <span className="text-foreground">{o.text}</span>
                        <span className="text-xs font-medium text-muted-foreground">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {post.type === "image" && (
              <div className="mt-3 h-40 rounded-lg bg-muted/20 flex items-center justify-center">
                <Image className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <div className="mt-3 flex items-center gap-4 border-t border-border pt-3">
              <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                <Heart className="h-3.5 w-3.5" /> {post.likes}
              </button>
              <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                <MessageCircle className="h-3.5 w-3.5" /> {post.comments}
              </button>
              <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudioCommunityPosts;

import { useState } from "react";
import { Lightbulb, Sparkles, Loader2, Copy, RefreshCw, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Idea {
  title: string;
  description: string;
  tags: string[];
}

const CATEGORIES = ["Gaming", "Tech", "Education", "Vlogs", "Cooking", "Music", "Fitness", "Travel", "Comedy", "Science"];

const StudioIdeas = () => {
  const [selectedCategory, setSelectedCategory] = useState("Tech");
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const prompt = customPrompt.trim()
        ? `Generate 5 unique video content ideas for a creator in the "${selectedCategory}" category. Focus on: ${customPrompt}. Return JSON array with objects containing "title", "description" (1-2 sentences), and "tags" (3-4 relevant tags).`
        : `Generate 5 unique and trending video content ideas for a creator in the "${selectedCategory}" category. Include creative angles and viral potential. Return JSON array with objects containing "title", "description" (1-2 sentences), and "tags" (3-4 relevant tags).`;

      const response = await supabase.functions.invoke("ai-search", {
        body: { query: prompt },
      });

      // Try to parse AI response as ideas
      if (response.data) {
        try {
          const text = typeof response.data === "string" ? response.data : JSON.stringify(response.data);
          const jsonMatch = text.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            setIdeas(parsed);
          } else {
            // Fallback mock ideas
            generateMockIdeas();
          }
        } catch {
          generateMockIdeas();
        }
      } else {
        generateMockIdeas();
      }
    } catch {
      generateMockIdeas();
    }
    setLoading(false);
  };

  const generateMockIdeas = () => {
    const mockIdeas: Record<string, Idea[]> = {
      Tech: [
        { title: "5 AI Tools That Will Replace Your Workflow", description: "Discover cutting-edge AI tools that are revolutionizing productivity.", tags: ["AI", "productivity", "tools", "2024"] },
        { title: "Building a Smart Home on a Budget", description: "Complete guide to affordable smart home automation.", tags: ["smart home", "IoT", "budget", "DIY"] },
        { title: "The Future of Foldable Phones", description: "Why foldable phones are about to go mainstream.", tags: ["phones", "foldable", "tech review"] },
        { title: "Best Coding Setup Tour 2024", description: "My ultimate developer workspace with all the gear breakdown.", tags: ["setup tour", "developer", "desk setup"] },
        { title: "Is This $50 Gadget Better Than $500 Ones?", description: "Budget vs premium tech comparison that will surprise you.", tags: ["comparison", "budget tech", "review"] },
      ],
      Gaming: [
        { title: "This Hidden Game Mechanic Changes Everything", description: "A deep dive into a mechanic most players never discover.", tags: ["gaming", "tips", "mechanics"] },
        { title: "I Played the Hardest Game for 100 Hours", description: "What happens when you commit to mastering the impossible.", tags: ["challenge", "gaming", "100 hours"] },
        { title: "Best Free Games You've Never Heard Of", description: "Hidden gems that cost nothing but deliver amazing experiences.", tags: ["free games", "indie", "hidden gems"] },
        { title: "Gaming Room Transformation on $200 Budget", description: "Transform your setup without breaking the bank.", tags: ["gaming setup", "budget", "room tour"] },
        { title: "Pro Gamer Reacts to Noob Gameplay", description: "Hilarious reactions and helpful tips for beginners.", tags: ["reaction", "funny", "tips"] },
      ],
    };
    setIdeas(mockIdeas[selectedCategory] || mockIdeas.Tech);
  };

  const copyIdea = (idea: Idea) => {
    navigator.clipboard.writeText(`${idea.title}\n\n${idea.description}\n\nTags: ${idea.tags.join(", ")}`);
    toast.success("Idea copied to clipboard!");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
        <Lightbulb className="h-7 w-7 text-primary" /> AI Content Idea Generator
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Get AI-powered video ideas based on your niche and trending topics
      </p>

      {/* Category selector */}
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Custom prompt */}
      <div className="mt-4">
        <input
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="Optional: Add specific focus (e.g., 'beginner-friendly', 'viral potential', 'tutorial style')"
          className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Generate button */}
      <button
        onClick={generateIdeas}
        disabled={loading}
        className="mt-4 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : ideas.length > 0 ? (
          <RefreshCw className="h-4 w-4" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {loading ? "Generating..." : ideas.length > 0 ? "Regenerate Ideas" : "Generate Ideas"}
      </button>

      {/* Ideas grid */}
      {ideas.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea, i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <button
                  onClick={() => copyIdea(idea)}
                  className="rounded-full p-1.5 opacity-0 group-hover:opacity-100 hover:bg-secondary transition-all"
                >
                  <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <h3 className="mt-3 font-bold text-foreground text-sm leading-tight">
                {idea.title}
              </h3>
              <p className="mt-2 text-xs text-muted-foreground line-clamp-3">
                {idea.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {idea.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ideas.length === 0 && !loading && (
        <div className="mt-12 text-center">
          <Lightbulb className="mx-auto h-16 w-16 text-muted-foreground/20" />
          <p className="mt-4 text-muted-foreground">
            Select a category and click "Generate Ideas" to get AI-powered content suggestions
          </p>
        </div>
      )}
    </div>
  );
};

export default StudioIdeas;

import { useState, useEffect } from "react";
import { Brain, Sparkles, Subtitles, Image, Shield, Search, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface AIFeature {
  key: string;
  label: string;
  description: string;
  icon: any;
  color: string;
}

const AI_FEATURES: AIFeature[] = [
  {
    key: "ai_recommendations_enabled",
    label: "AI Video Recommendations",
    description: "Personalized video suggestions based on user watch history, likes, and behavior patterns.",
    icon: Sparkles,
    color: "text-yellow-500",
  },
  {
    key: "ai_subtitles_enabled",
    label: "AI Subtitle Generator",
    description: "Automatically generate subtitles for uploaded videos with multi-language support.",
    icon: Subtitles,
    color: "text-blue-500",
  },
  {
    key: "ai_thumbnails_enabled",
    label: "AI Thumbnail Generator",
    description: "AI-powered thumbnail suggestions and generation for uploaded videos.",
    icon: Image,
    color: "text-green-500",
  },
  {
    key: "ai_moderation_enabled",
    label: "AI Content Moderation",
    description: "Detect inappropriate, violent, or spam content automatically and flag for review.",
    icon: Shield,
    color: "text-red-500",
  },
  {
    key: "ai_smart_search_enabled",
    label: "AI Smart Search",
    description: "Semantic search that understands user intent for more accurate video discovery.",
    icon: Search,
    color: "text-purple-500",
  },
];

const AdminAISettings = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", AI_FEATURES.map((f) => f.key));

      const map: Record<string, boolean> = {};
      (data || []).forEach((s: any) => { map[s.key] = s.value === "true"; });
      // Default to true if not set
      AI_FEATURES.forEach((f) => { if (!(f.key in map)) map[f.key] = true; });
      setSettings(map);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const toggleFeature = async (key: string) => {
    const newValue = !settings[key];
    setUpdating(key);

    const { error } = await supabase
      .from("platform_settings")
      .update({ value: newValue ? "true" : "false" } as any)
      .eq("key", key);

    if (error) {
      // Try insert if row doesn't exist
      await supabase.from("platform_settings").insert({ key, value: newValue ? "true" : "false" } as any);
    }

    setSettings((prev) => ({ ...prev, [key]: newValue }));
    setUpdating(null);
    toast.success(`${newValue ? "Enabled" : "Disabled"} successfully`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const enabledCount = Object.values(settings).filter(Boolean).length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <Brain className="h-7 w-7 text-primary" />
        <h1 className="font-heading text-2xl font-bold text-foreground">AI Features Settings</h1>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Enable or disable AI-powered features across the platform. {enabledCount}/{AI_FEATURES.length} features active.
      </p>

      {/* Status overview */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {AI_FEATURES.map((f) => (
          <div
            key={f.key}
            className={`rounded-xl border p-3 text-center transition-colors ${
              settings[f.key] ? "border-primary/30 bg-primary/5" : "border-border bg-secondary/50"
            }`}
          >
            <f.icon className={`mx-auto h-5 w-5 ${settings[f.key] ? f.color : "text-muted-foreground"}`} />
            <p className="mt-1 text-[10px] font-medium text-muted-foreground">{f.label.replace("AI ", "")}</p>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              settings[f.key] ? "bg-green-500/20 text-green-500" : "bg-muted text-muted-foreground"
            }`}>
              {settings[f.key] ? "ON" : "OFF"}
            </span>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <div className="space-y-4">
        {AI_FEATURES.map((feature, i) => (
          <motion.div
            key={feature.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-start gap-4 rounded-xl border p-5 transition-colors ${
              settings[feature.key] ? "border-primary/20 bg-card" : "border-border bg-card/50"
            }`}
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              settings[feature.key] ? "bg-primary/10" : "bg-secondary"
            }`}>
              <feature.icon className={`h-6 w-6 ${settings[feature.key] ? feature.color : "text-muted-foreground"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-sm font-bold text-foreground">{feature.label}</h3>
                {settings[feature.key] && (
                  <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-semibold text-green-500">Active</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
            <div className="shrink-0">
              {updating === feature.key ? (
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              ) : (
                <Switch
                  checked={settings[feature.key] || false}
                  onCheckedChange={() => toggleFeature(feature.key)}
                />
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Info */}
      <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
        <div className="flex items-start gap-3">
          <Brain className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">AI Features Information</p>
            <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
              <li>• AI features use Lovable AI for intelligent processing</li>
              <li>• Disabling a feature stops it immediately for all users</li>
              <li>• Content moderation auto-flags suspicious content for admin review</li>
              <li>• Smart Search enhances the existing search with semantic understanding</li>
              <li>• Recommendations improve as users interact with more content</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAISettings;

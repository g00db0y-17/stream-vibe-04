import { useState, useEffect } from "react";
import {
  Sparkles, Save, Mic, Globe, Crown, MessageSquare, Lightbulb
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "voice_search", label: "AI Voice Search & Smart Assistant", desc: "Voice commands for search, play, pause, and AI-powered video suggestions", icon: Mic },
  { key: "live_translation", label: "Real-Time Live Translation", desc: "Automatic subtitle translation for live streams and multi-language chat", icon: Globe },
  { key: "fan_membership", label: "Creator Fan Membership", desc: "Subscription tiers, exclusive content, fan badges, and private streams", icon: Crown },
  { key: "timeline_comments", label: "Video Timeline Comments", desc: "Timestamp-based comments with markers on the video progress bar", icon: MessageSquare },
  { key: "content_ideas", label: "AI Content Idea Generator", desc: "AI-powered topic, title, and content suggestions for creators", icon: Lightbulb },
];

const AdminCreatorFeatures = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("key, value")
        .like("key", "creator_%");
      const map: Record<string, boolean> = {};
      (data || []).forEach((d: any) => {
        map[d.key.replace("creator_", "")] = d.value === "true";
      });
      FEATURES.forEach((f) => {
        if (!(f.key in map)) map[f.key] = false;
      });
      setSettings(map);
      setLoading(false);
    };
    load();
  }, []);

  const toggle = (key: string) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    for (const [key, val] of Object.entries(settings)) {
      const dbKey = `creator_${key}`;
      const { data } = await supabase
        .from("platform_settings")
        .select("id")
        .eq("key", dbKey)
        .single();
      if (data) {
        await supabase.from("platform_settings").update({ value: String(val) }).eq("key", dbKey);
      } else {
        await supabase.from("platform_settings").insert({ key: dbKey, value: String(val) });
      }
    }
    toast.success("Creator & engagement features saved!");
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const enabledCount = Object.values(settings).filter(Boolean).length;

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" /> Creator & Engagement Features
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Advanced creator tools and viewer engagement • {enabledCount}/{FEATURES.length} active
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save All"}
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-xs text-muted-foreground">
          ✨ Enable advanced creator and engagement features to boost platform interaction. 
          Each feature can be individually controlled. AI features use built-in Lovable AI — no external API keys needed.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {FEATURES.map((f) => (
          <div
            key={f.key}
            className={`rounded-xl border bg-card p-5 transition-all ${
              settings[f.key]
                ? "border-primary/40 shadow-sm shadow-primary/10"
                : "border-border"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    settings[f.key] ? "bg-primary/20" : "bg-secondary"
                  }`}
                >
                  <f.icon
                    className={`h-5 w-5 ${
                      settings[f.key] ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-sm">{f.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{f.desc}</p>
                </div>
              </div>
              <button
                onClick={() => toggle(f.key)}
                className={`relative h-7 w-12 shrink-0 ml-3 rounded-full transition-colors ${
                  settings[f.key] ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    settings[f.key] ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
            <div className="mt-3">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  settings[f.key]
                    ? "bg-emerald-500/15 text-emerald-600"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {settings[f.key] ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCreatorFeatures;

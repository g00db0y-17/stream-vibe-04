import { useState, useEffect } from "react";
import { Brain, Tv2, Users, Sparkles, Mic, Heart, Save, Languages, Smartphone, BookOpen, Trophy, ShieldCheck, Download, Globe, Baby, Search, Hash, MessageSquareWarning, ListMusic } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "interactive_video", label: "Interactive Video System", desc: "Allow videos with clickable choices and multiple storyline branches", icon: Tv2 },
  { key: "watch_party", label: "Watch Party System", desc: "Real-time group watching with synchronized playback and chat", icon: Users },
  { key: "ai_highlights", label: "AI Highlight Generator", desc: "Automatically detect best moments and generate highlight clips", icon: Sparkles },
  { key: "voice_control", label: "Voice Control System", desc: "Control video playback and search using voice commands", icon: Mic },
  { key: "creator_crowdfunding", label: "Creator Crowdfunding", desc: "Allow viewers to financially support their favorite creators", icon: Heart },
  { key: "ai_dubbing", label: "AI Auto Dubbing", desc: "Automatically translate and dub videos into multiple languages with AI voices", icon: Languages },
  { key: "shorts_reels", label: "Shorts / Reels System", desc: "TikTok-style vertical short video feed with swipe navigation", icon: Smartphone },
  { key: "ai_chapters", label: "AI Video Chapters", desc: "Automatically divide long videos into chapters using AI scene detection", icon: BookOpen },
  { key: "gamification", label: "Gamification System", desc: "Points, badges, leaderboard and rewards for user engagement", icon: Trophy },
  { key: "anti_piracy", label: "Anti-Piracy Protection", desc: "DRM protection, dynamic watermark, screen recording detection", icon: ShieldCheck },
  { key: "offline_download", label: "Offline Download System", desc: "Allow users to download videos for offline viewing with expiry control", icon: Download },
  { key: "geo_restriction", label: "Geo Restriction System", desc: "Country-based content restriction and VPN detection", icon: Globe },
  { key: "age_restriction", label: "Age Restriction / Parental Control", desc: "Content ratings, kids mode, and PIN-locked restricted content", icon: Baby },
  { key: "ai_video_seo", label: "AI Video SEO System", desc: "Auto title suggestions, tag generation, and metadata optimization", icon: Search },
  { key: "hashtag_trending", label: "Hashtag & Trending System", desc: "Hashtag tagging, trending detection, and discover page", icon: Hash },
  { key: "ai_comment_moderation", label: "AI Comment Moderation", desc: "Auto spam detection, offensive language filtering, flagged review", icon: MessageSquareWarning },
  { key: "smart_playlist", label: "Smart Playlist Generator", desc: "AI-generated playlists based on interests and viewing history", icon: ListMusic },
];

const AdminAdvancedFeatures = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [commission, setCommission] = useState("10");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "advanced_%");
      const map: Record<string, boolean> = {};
      (data || []).forEach((d: any) => {
        if (d.key === "advanced_crowdfunding_commission") {
          setCommission(d.value);
        } else {
          map[d.key.replace("advanced_", "")] = d.value === "true";
        }
      });
      FEATURES.forEach(f => { if (!(f.key in map)) map[f.key] = false; });
      setSettings(map);
      setLoading(false);
    };
    fetch();
  }, []);

  const toggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    for (const [key, val] of Object.entries(settings)) {
      const dbKey = `advanced_${key}`;
      const { data } = await supabase.from("platform_settings").select("id").eq("key", dbKey).single();
      if (data) {
        await supabase.from("platform_settings").update({ value: String(val) }).eq("key", dbKey);
      } else {
        await supabase.from("platform_settings").insert({ key: dbKey, value: String(val) });
      }
    }
    const { data: commData } = await supabase.from("platform_settings").select("id").eq("key", "advanced_crowdfunding_commission").single();
    if (commData) {
      await supabase.from("platform_settings").update({ value: commission }).eq("key", "advanced_crowdfunding_commission");
    } else {
      await supabase.from("platform_settings").insert({ key: "advanced_crowdfunding_commission", value: commission });
    }
    toast.success("Advanced features settings saved!");
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" /> Advanced Features Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Enable or disable advanced platform features</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save All"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {FEATURES.map(f => (
          <div key={f.key} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${settings[f.key] ? "bg-primary/20" : "bg-secondary"}`}>
                  <f.icon className={`h-5 w-5 ${settings[f.key] ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-sm">{f.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{f.desc}</p>
                </div>
              </div>
              <button onClick={() => toggle(f.key)} className={`relative h-7 w-12 shrink-0 ml-3 rounded-full transition-colors ${settings[f.key] ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${settings[f.key] ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>

            {f.key === "creator_crowdfunding" && settings[f.key] && (
              <div className="mt-4 pl-13">
                <label className="text-sm font-semibold text-foreground mb-1 block">Platform Commission (%)</label>
                <input type="number" min={0} max={50} value={commission} onChange={e => setCommission(e.target.value)} className="w-24 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAdvancedFeatures;

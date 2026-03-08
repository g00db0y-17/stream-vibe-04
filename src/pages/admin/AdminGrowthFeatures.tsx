import { useState, useEffect } from "react";
import { GraduationCap, Calendar, MessageSquare, BadgeCheck, Play, Trophy, Sparkles, Scissors, Loader2, Rocket } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "growth_creator_academy", label: "Creator Academy", desc: "Built-in learning center for creators", icon: GraduationCap },
  { key: "growth_content_scheduler", label: "Smart Content Scheduler", desc: "Calendar-based video scheduling system", icon: Calendar },
  { key: "growth_community_posts", label: "Community Post System", desc: "Text, image, and poll posts for creators", icon: MessageSquare },
  { key: "growth_verification", label: "Creator Verification System", desc: "Verification badge request and review", icon: BadgeCheck },
  { key: "growth_premiere", label: "Video Premiere System", desc: "Scheduled premiere events with live chat", icon: Play },
  { key: "growth_viewer_loyalty", label: "Viewer Loyalty System", desc: "Points, badges, and engagement rewards", icon: Trophy },
  { key: "growth_ai_enhancer", label: "AI Video Enhancer", desc: "AI-powered video quality improvement", icon: Sparkles },
  { key: "growth_clip_generator", label: "Live Stream Clip Generator", desc: "Auto-generate clips from live streams", icon: Scissors },
];

const AdminGrowthFeatures = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "growth_%");
      const map: Record<string, boolean> = {};
      FEATURES.forEach((f) => (map[f.key] = false));
      (data || []).forEach((d: any) => { if (d.key in map) map[d.key] = d.value === "true"; });
      setSettings(map);
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(settings)) {
      const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", key).maybeSingle();
      if (existing) await supabase.from("platform_settings").update({ value: String(value) }).eq("key", key);
      else await supabase.from("platform_settings").insert({ key, value: String(value) });
    }
    setSaving(false);
    toast.success("Growth feature settings saved!");
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Rocket className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Platform Growth Features</h1>
          <p className="text-sm text-muted-foreground">Control creator growth and community tools</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {FEATURES.map((f) => (
          <div key={f.key} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
            <Switch checked={settings[f.key] || false} onCheckedChange={(v) => setSettings((p) => ({ ...p, [f.key]: v }))} />
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={saving}
        className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Settings
      </button>
    </div>
  );
};

export default AdminGrowthFeatures;

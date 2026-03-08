import { useState, useEffect } from "react";
import { Handshake, Scissors, Users, Bell, Trophy, Compass, Briefcase, Brain, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "ecosystem_sponsor_marketplace", label: "Sponsorship Marketplace", desc: "Brands and creators connect for sponsorship deals", icon: Handshake },
  { key: "ecosystem_video_editor", label: "Online Video Editor", desc: "Built-in video editing tools for creators", icon: Scissors },
  { key: "ecosystem_fan_club", label: "Fan Club System", desc: "Private fan communities and exclusive content", icon: Users },
  { key: "ecosystem_smart_notifications", label: "Smart Notification System", desc: "Intelligent activity notifications for users", icon: Bell },
  { key: "ecosystem_creator_ranking", label: "Creator Ranking System", desc: "Leaderboard and performance badges", icon: Trophy },
  { key: "ecosystem_vr_video", label: "VR Video Support", desc: "360° and VR immersive video experiences", icon: Compass },
  { key: "ecosystem_job_board", label: "Creator Job Board", desc: "Hire editors, designers, and collaborators", icon: Briefcase },
  { key: "ecosystem_sentiment_ai", label: "Audience Sentiment AI", desc: "AI analysis of viewer reactions", icon: Brain },
];

const AdminEcosystemFeatures = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "ecosystem_%");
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
      if (existing) {
        await supabase.from("platform_settings").update({ value: String(value) }).eq("key", key);
      } else {
        await supabase.from("platform_settings").insert({ key, value: String(value) });
      }
    }
    setSaving(false);
    toast.success("Ecosystem feature settings saved!");
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Advanced Ecosystem Features</h1>
      <p className="mt-1 text-sm text-muted-foreground">Control advanced creator ecosystem features</p>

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

      <button onClick={handleSave} disabled={saving} className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Settings
      </button>
    </div>
  );
};

export default AdminEcosystemFeatures;

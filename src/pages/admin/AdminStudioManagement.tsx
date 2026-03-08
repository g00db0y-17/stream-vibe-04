import { useState, useEffect } from "react";
import { Clapperboard, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "studio_ab_testing", label: "Video A/B Testing", desc: "Allow creators to test thumbnails and titles" },
  { key: "studio_brand_collab", label: "Brand Collaboration System", desc: "Sponsorship marketplace and brand deals" },
  { key: "studio_copyright_protection", label: "Copyright Protection System", desc: "Content claim and duplicate detection" },
  { key: "studio_creator_collab", label: "Creator Collaboration Marketplace", desc: "Creator discovery and shared projects" },
  { key: "studio_ai_optimization", label: "AI Optimization Assistant", desc: "AI-powered video performance suggestions" },
  { key: "studio_multilang_subs", label: "Multi-Language Subtitles", desc: "Automatic subtitle translation system" },
  { key: "studio_chapter_editor", label: "Video Chapters System", desc: "Chapter timeline editor for videos" },
  { key: "studio_auto_shorts", label: "Auto Shorts Generator", desc: "AI clip generation from long videos" },
  { key: "studio_live_donations", label: "Live Donation System", desc: "Super chat and donation alerts" },
  { key: "studio_leaderboard", label: "Creator Leaderboard", desc: "Creator ranking and performance badges" },
  { key: "studio_fan_inbox", label: "Fan Message Inbox", desc: "Fan messaging and priority messages" },
];

const AdminStudioManagement = () => {
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "studio_%");
      const map: Record<string, boolean> = {};
      FEATURES.forEach((f) => (map[f.key] = false));
      (data || []).forEach((d: any) => { if (d.key in map) map[d.key] = d.value === "true"; });
      setToggles(map);
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    for (const f of FEATURES) {
      const value = toggles[f.key] ? "true" : "false";
      const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", f.key).maybeSingle();
      if (existing) {
        await supabase.from("platform_settings").update({ value }).eq("key", f.key);
      } else {
        await supabase.from("platform_settings").insert({ key: f.key, value });
      }
    }
    toast.success("Studio settings saved!");
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Clapperboard className="h-6 w-6 text-primary" /> Creator Studio Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Enable or disable Creator Studio tools</p>
      </div>

      <div className="space-y-3">
        {FEATURES.map((f) => (
          <div key={f.key} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div>
              <p className="font-semibold text-foreground text-sm">{f.label}</p>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
            <button
              onClick={() => setToggles((prev) => ({ ...prev, [f.key]: !prev[f.key] }))}
              className={`relative h-6 w-11 rounded-full transition-colors ${toggles[f.key] ? "bg-primary" : "bg-muted"}`}
            >
              <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${toggles[f.key] ? "translate-x-5" : ""}`} />
            </button>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
        Save Settings
      </Button>
    </div>
  );
};

export default AdminStudioManagement;

import { useState, useEffect } from "react";
import { Settings, Globe, Shield, Key, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminSettings = () => {
  const [secretCode, setSecretCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    platformName: "StreamVault",
    maxUploadSize: "500",
    copyrightStrikesBeforeBan: "3",
    adsEnabled: true,
  });

  useEffect(() => {
    supabase
      .from("platform_settings")
      .select("*")
      .eq("key", "monetization_secret_code")
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSecretCode(data.value);
        setLoading(false);
      });
  }, []);

  const saveSecretCode = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("platform_settings")
      .upsert({ key: "monetization_secret_code", value: secretCode, updated_at: new Date().toISOString() } as any, { onConflict: "key" });
    setSaving(false);
    if (error) toast.error("Failed to save");
    else toast.success("Secret code updated!");
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-2xl font-bold text-foreground">Platform Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure platform-wide settings</p>

      <div className="mt-6 space-y-6">
        {/* Monetization Secret Code */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
          <div className="flex items-center gap-3">
            <Key className="h-5 w-5 text-primary" />
            <h3 className="font-heading text-base font-bold text-foreground">Monetization Secret Code</h3>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            এই কোডটি creators দের দিতে হবে monetization activate করার জন্য। কোড পরিবর্তন করলে পুরনো কোড আর কাজ করবে না।
          </p>
          <div className="mt-3 flex gap-2">
            <input
              value={secretCode}
              onChange={(e) => setSecretCode(e.target.value)}
              placeholder="Enter secret code"
              className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={saveSecretCode}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "..." : "Save"}
            </button>
          </div>
          {!loading && (
            <p className="mt-2 text-xs text-muted-foreground">
              Current code: <span className="font-mono text-foreground">{secretCode}</span>
            </p>
          )}
        </div>

        {/* General */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-primary" />
            <h3 className="font-heading text-base font-bold text-foreground">General</h3>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Platform Name</label>
              <input
                value={settings.platformName}
                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Max Upload Size (MB)</label>
              <input
                value={settings.maxUploadSize}
                onChange={(e) => setSettings({ ...settings, maxUploadSize: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Moderation */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-primary" />
            <h3 className="font-heading text-base font-bold text-foreground">Moderation</h3>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Strikes before ban</label>
              <input
                value={settings.copyrightStrikesBeforeBan}
                onChange={(e) => setSettings({ ...settings, copyrightStrikesBeforeBan: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Google Ads Integration</p>
                <p className="text-xs text-muted-foreground">Enable ads across the platform</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, adsEnabled: !settings.adsEnabled })}
                className={`relative h-6 w-11 rounded-full transition-colors ${settings.adsEnabled ? "bg-primary" : "bg-muted"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${settings.adsEnabled ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

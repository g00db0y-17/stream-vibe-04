import { useState, useEffect } from "react";
import { Megaphone, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminAdvertisements = () => {
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    adsEnabled: true,
    adMobEnabled: false,
    adMobAppId: "",
    adMobBannerId: "",
    adMobInterstitialId: "",
    adMobRewardedId: "",
    googleAdsenseEnabled: false,
    adsensePublisherId: "",
    headerAdCode: "",
    sidebarAdCode: "",
    footerAdCode: "",
    videoPrerollEnabled: false,
    videoMidrollEnabled: false,
    videoPostrollEnabled: false,
    adFrequency: "3",
    minViewsForAds: "100",
    adRevenueShare: "55",
  });

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("*").like("key", "ads_%");
      if (data) {
        const updates: any = {};
        data.forEach((s) => {
          const k = s.key.replace("ads_", "");
          if (k in config) updates[k] = s.value === "true" ? true : s.value === "false" ? false : s.value;
        });
        if (Object.keys(updates).length) setConfig((prev) => ({ ...prev, ...updates }));
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(config)) {
      await supabase.from("platform_settings").upsert({ key: `ads_${key}`, value: String(value) } as any, { onConflict: "key" });
    }
    toast.success("Advertisement settings saved!");
    setSaving(false);
  };

  const Toggle = ({ label, description, checked, onChange }: any) => (
    <div className="flex items-center justify-between border-b border-border py-4">
      <div>
        <p className="text-sm font-bold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button onClick={onChange} className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-primary" : "bg-destructive"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );

  const InputField = ({ label, value, onChange, placeholder }: any) => (
    <div>
      <label className="text-sm font-medium text-foreground">{label}</label>
      <input value={value} onChange={onChange} placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
    </div>
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Advertisement Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure platform advertisement policies and ad networks</p>

      <div className="mt-6 space-y-6">
        {/* Global */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-foreground">Global Ad Settings</h2>
          </div>
          <Toggle label="Enable Ads" description="Enable advertisements across the platform" checked={config.adsEnabled} onChange={() => setConfig({ ...config, adsEnabled: !config.adsEnabled })} />
          <div className="grid gap-4 sm:grid-cols-2 mt-4">
            <InputField label="Ad Frequency (every N videos)" value={config.adFrequency} onChange={(e: any) => setConfig({ ...config, adFrequency: e.target.value })} />
            <InputField label="Min Views for Ads" value={config.minViewsForAds} onChange={(e: any) => setConfig({ ...config, minViewsForAds: e.target.value })} />
            <InputField label="Creator Revenue Share (%)" value={config.adRevenueShare} onChange={(e: any) => setConfig({ ...config, adRevenueShare: e.target.value })} />
          </div>
        </div>

        {/* AdMob */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-4">AdMob (Mobile)</h2>
          <Toggle label="AdMob Enabled" description="Enable Google AdMob for mobile apps" checked={config.adMobEnabled} onChange={() => setConfig({ ...config, adMobEnabled: !config.adMobEnabled })} />
          {config.adMobEnabled && (
            <div className="grid gap-4 sm:grid-cols-2 mt-4">
              <InputField label="App ID" value={config.adMobAppId} onChange={(e: any) => setConfig({ ...config, adMobAppId: e.target.value })} placeholder="ca-app-pub-xxx" />
              <InputField label="Banner Ad Unit ID" value={config.adMobBannerId} onChange={(e: any) => setConfig({ ...config, adMobBannerId: e.target.value })} />
              <InputField label="Interstitial Ad Unit ID" value={config.adMobInterstitialId} onChange={(e: any) => setConfig({ ...config, adMobInterstitialId: e.target.value })} />
              <InputField label="Rewarded Ad Unit ID" value={config.adMobRewardedId} onChange={(e: any) => setConfig({ ...config, adMobRewardedId: e.target.value })} />
            </div>
          )}
        </div>

        {/* Google AdSense */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Google AdSense (Web)</h2>
          <Toggle label="AdSense Enabled" description="Enable Google AdSense for web" checked={config.googleAdsenseEnabled} onChange={() => setConfig({ ...config, googleAdsenseEnabled: !config.googleAdsenseEnabled })} />
          {config.googleAdsenseEnabled && (
            <div className="mt-4 space-y-4">
              <InputField label="Publisher ID" value={config.adsensePublisherId} onChange={(e: any) => setConfig({ ...config, adsensePublisherId: e.target.value })} placeholder="ca-pub-xxx" />
              <div>
                <label className="text-sm font-medium text-foreground">Header Ad Code</label>
                <textarea value={config.headerAdCode} onChange={(e) => setConfig({ ...config, headerAdCode: e.target.value })} rows={3} placeholder="Paste ad code..."
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Sidebar Ad Code</label>
                <textarea value={config.sidebarAdCode} onChange={(e) => setConfig({ ...config, sidebarAdCode: e.target.value })} rows={3} placeholder="Paste ad code..."
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            </div>
          )}
        </div>

        {/* Video Ads */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Video Ad Placement</h2>
          <Toggle label="Pre-roll Ads" description="Show ads before video starts" checked={config.videoPrerollEnabled} onChange={() => setConfig({ ...config, videoPrerollEnabled: !config.videoPrerollEnabled })} />
          <Toggle label="Mid-roll Ads" description="Show ads during video playback" checked={config.videoMidrollEnabled} onChange={() => setConfig({ ...config, videoMidrollEnabled: !config.videoMidrollEnabled })} />
          <Toggle label="Post-roll Ads" description="Show ads after video ends" checked={config.videoPostrollEnabled} onChange={() => setConfig({ ...config, videoPostrollEnabled: !config.videoPostrollEnabled })} />
        </div>

        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default AdminAdvertisements;

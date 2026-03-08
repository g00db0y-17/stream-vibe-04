import { useState } from "react";
import { Settings, Globe, Shield } from "lucide-react";

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    platformName: "StreamVault",
    maxUploadSize: "500",
    copyrightStrikesBeforeBan: "3",
    autoModeration: true,
    adsEnabled: true,
  });

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-2xl font-bold text-foreground">Platform Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure platform-wide settings</p>

      <div className="mt-6 space-y-6">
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

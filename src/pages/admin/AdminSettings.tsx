import { useState, useEffect } from "react";
import { Settings, Globe, Shield, Key, Save, Upload, Play, Mail, Users, Radio, Clock, ChevronRight, Info, Server } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const settingsSections = [
  { id: "general", label: "General Configuration", icon: Settings },
  { id: "website", label: "Website Information", icon: Info },
  { id: "upload", label: "Import & Upload Configuration", icon: Upload },
  { id: "player", label: "Video & Player Settings", icon: Play },
  { id: "email", label: "E-mail Setup", icon: Mail },
  { id: "social", label: "Social Login Settings", icon: Users },
  { id: "live", label: "Setup Live Streaming", icon: Radio },
  { id: "cron", label: "CronJob Settings", icon: Clock },
  { id: "secret", label: "Secret Code & Security", icon: Key },
  { id: "moderation", label: "Moderation & Copyright", icon: Shield },
  { id: "server", label: "Server & Performance", icon: Server },
];

const AdminSettings = () => {
  const [activeSection, setActiveSection] = useState("general");
  const [secretCode, setSecretCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // All settings state
  const [config, setConfig] = useState({
    platformName: "StreamVault",
    platformDescription: "A modern video streaming platform",
    platformUrl: "https://streamvault.com",
    contactEmail: "admin@streamvault.com",
    maxUploadSize: "500",
    allowedFormats: "mp4,webm,mov",
    maxThumbnailSize: "5",
    autoPublish: true,
    requireThumbnail: false,
    defaultPlayerAutoplay: true,
    defaultPlayerQuality: "720p",
    playerTheme: "dark",
    showRelatedVideos: true,
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpFrom: "noreply@streamvault.com",
    googleLoginEnabled: false,
    facebookLoginEnabled: false,
    githubLoginEnabled: false,
    liveStreamingEnabled: false,
    maxStreamDuration: "180",
    cronEnabled: false,
    cronInterval: "60",
    copyrightStrikesBeforeBan: "3",
    adsEnabled: true,
    maintenanceMode: false,
    cacheEnabled: true,
    cacheDuration: "3600",
    rateLimitRequests: "100",
    rateLimitWindow: "60",
    // General Configuration
    switchAccount: true,
    switchAccountCount: "3",
    developerMode: false,
    developersApi: true,
    seoLinks: false,
    historySystem: true,
    popularChannels: true,
    articleSystem: true,
    showArticlesHome: true,
    agePopup: false,
    ageBlockTime: "1",
    languageModal: false,
    defaultLanguage: "English",
    reportCopyright: true,
    // Login & Registration
    userRegistration: true,
    accountValidation: false,
    autoUsername: false,
    twoFactorAuth: true,
    passwordComplexity: false,
    rememberDevice: true,
    recaptcha: false,
    recaptchaKey: "",
    preventBadLogin: false,
    loginLimit: "4",
    lockoutTime: "10",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from("platform_settings").select("*");
      if (data) {
        const map: Record<string, string> = {};
        data.forEach((s) => { map[s.key] = s.value; });
        if (map.monetization_secret_code) setSecretCode(map.monetization_secret_code);
        // Load saved settings
        if (map.platform_name) setConfig((prev) => ({ ...prev, platformName: map.platform_name }));
        if (map.platform_description) setConfig((prev) => ({ ...prev, platformDescription: map.platform_description }));
        if (map.max_upload_size) setConfig((prev) => ({ ...prev, maxUploadSize: map.max_upload_size }));
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const saveSetting = async (key: string, value: string) => {
    setSaving(true);
    await supabase.from("platform_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() } as any, { onConflict: "key" });
    setSaving(false);
    toast.success("Setting saved!");
  };

  const saveSecretCode = async () => {
    await saveSetting("monetization_secret_code", secretCode);
  };

  const InputField = ({ label, value, onChange, type = "text", placeholder = "", description = "" }: any) => (
    <div>
      <label className="text-sm font-medium text-foreground">{label}</label>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>
  );

  const ToggleField = ({ label, description, checked, onChange }: any) => (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-semibold text-foreground inline-block rounded bg-secondary px-2 py-0.5">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </div>
      <button
        onClick={onChange}
        className={`relative flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-destructive"}`}
      >
        <span className={`absolute flex h-6 w-6 items-center justify-center rounded-full bg-background text-xs font-bold transition-all ${checked ? "left-[30px]" : "left-1"}`}>
          {checked ? "✓" : "✕"}
        </span>
      </button>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case "general":
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - General Configuration */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">General Configuration</h3>
              <ToggleField label="Switch Account" description="Allow users to switch account."
                checked={config.switchAccount}
                onChange={() => setConfig({ ...config, switchAccount: !config.switchAccount })} />
              <div className="py-4 border-b border-border">
                <label className="text-sm font-semibold text-foreground inline-block rounded bg-secondary px-2 py-0.5">Switch Account Counts</label>
                <input type="number" value={config.switchAccountCount}
                  onChange={(e) => setConfig({ ...config, switchAccountCount: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                <p className="text-xs text-muted-foreground mt-1">Switch Account Counts</p>
              </div>
              <ToggleField label="Developer Mode" description="Turn on error reporting so developer can see errors."
                checked={config.developerMode}
                onChange={() => setConfig({ ...config, developerMode: !config.developerMode })} />
              <ToggleField label="Developers (API System)" description="Show /developers page to all users for API requests."
                checked={config.developersApi}
                onChange={() => setConfig({ ...config, developersApi: !config.developersApi })} />
              <ToggleField label="Maintenance Mode" description="Turn the whole site under Maintenance."
                checked={config.maintenanceMode}
                onChange={() => setConfig({ ...config, maintenanceMode: !config.maintenanceMode })} />
              <ToggleField label="SEO Links" description="Enable SEO links E.g: site.com/this-is-a-video-_ID.html, this will improve your Google Ranking"
                checked={config.seoLinks}
                onChange={() => setConfig({ ...config, seoLinks: !config.seoLinks })} />
              <ToggleField label="Enable Ads Integration" description="Show ads across the platform"
                checked={config.adsEnabled}
                onChange={() => setConfig({ ...config, adsEnabled: !config.adsEnabled })} />
            </div>

            {/* Right Column - Login & Registration */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">Login & Registration</h3>
              <ToggleField label="User Registration" description="Allow users to create accounts in your site."
                checked={config.userRegistration}
                onChange={() => setConfig({ ...config, userRegistration: !config.userRegistration })} />
              <ToggleField label="Account Validation" description="Send an activation link after registration."
                checked={config.accountValidation}
                onChange={() => setConfig({ ...config, accountValidation: !config.accountValidation })} />
              <ToggleField label="Auto Username On Register" description="Generate an auto username on sign up. Registration form will ask for user's first name and last name."
                checked={config.autoUsername}
                onChange={() => setConfig({ ...config, autoUsername: !config.autoUsername })} />
              <ToggleField label="Two-Factor Settings" description="Send confirmation code to email or SMS when user login."
                checked={config.twoFactorAuth}
                onChange={() => setConfig({ ...config, twoFactorAuth: !config.twoFactorAuth })} />
            </div>

            <div className="lg:col-span-2">
              <button onClick={() => saveSetting("platform_name", config.platformName)}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </div>
          </div>
        );

      case "website":
        return (
          <div className="space-y-5">
            <InputField label="Website URL" value={config.platformUrl}
              onChange={(e: any) => setConfig({ ...config, platformUrl: e.target.value })} />
            <InputField label="Platform Description" value={config.platformDescription}
              onChange={(e: any) => setConfig({ ...config, platformDescription: e.target.value })}
              description="Short description for SEO and meta tags" />
            <div>
              <label className="text-sm font-medium text-foreground">Meta Keywords</label>
              <textarea rows={3} placeholder="video, streaming, entertainment..."
                className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Footer Text</label>
              <textarea rows={2} placeholder="© 2026 StreamVault. All rights reserved."
                className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "upload":
        return (
          <div className="space-y-5">
            <InputField label="Max Upload Size (MB)" value={config.maxUploadSize} type="number"
              onChange={(e: any) => setConfig({ ...config, maxUploadSize: e.target.value })}
              description="Maximum video file size in megabytes" />
            <InputField label="Allowed Formats" value={config.allowedFormats}
              onChange={(e: any) => setConfig({ ...config, allowedFormats: e.target.value })}
              description="Comma-separated list of allowed video formats" />
            <InputField label="Max Thumbnail Size (MB)" value={config.maxThumbnailSize} type="number"
              onChange={(e: any) => setConfig({ ...config, maxThumbnailSize: e.target.value })} />
            <ToggleField label="Auto-Publish Videos" description="Automatically publish after upload without review"
              checked={config.autoPublish}
              onChange={() => setConfig({ ...config, autoPublish: !config.autoPublish })} />
            <ToggleField label="Require Thumbnail" description="Force users to upload a thumbnail"
              checked={config.requireThumbnail}
              onChange={() => setConfig({ ...config, requireThumbnail: !config.requireThumbnail })} />
            <button onClick={() => saveSetting("max_upload_size", config.maxUploadSize)}
              className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "player":
        return (
          <div className="space-y-5">
            <ToggleField label="Autoplay Videos" description="Automatically play videos when page loads"
              checked={config.defaultPlayerAutoplay}
              onChange={() => setConfig({ ...config, defaultPlayerAutoplay: !config.defaultPlayerAutoplay })} />
            <div>
              <label className="text-sm font-medium text-foreground">Default Quality</label>
              <select value={config.defaultPlayerQuality}
                onChange={(e) => setConfig({ ...config, defaultPlayerQuality: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="360p">360p</option>
                <option value="480p">480p</option>
                <option value="720p">720p (HD)</option>
                <option value="1080p">1080p (Full HD)</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Player Theme</label>
              <select value={config.playerTheme}
                onChange={(e) => setConfig({ ...config, playerTheme: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>
            <ToggleField label="Show Related Videos" description="Display related videos sidebar"
              checked={config.showRelatedVideos}
              onChange={() => setConfig({ ...config, showRelatedVideos: !config.showRelatedVideos })} />
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "email":
        return (
          <div className="space-y-5">
            <InputField label="SMTP Host" value={config.smtpHost} placeholder="smtp.gmail.com"
              onChange={(e: any) => setConfig({ ...config, smtpHost: e.target.value })} />
            <InputField label="SMTP Port" value={config.smtpPort}
              onChange={(e: any) => setConfig({ ...config, smtpPort: e.target.value })} />
            <InputField label="SMTP Username" value={config.smtpUser} placeholder="your-email@gmail.com"
              onChange={(e: any) => setConfig({ ...config, smtpUser: e.target.value })} />
            <InputField label="SMTP Password" value="" type="password" placeholder="••••••••"
              onChange={() => {}} description="Enter to update, leave blank to keep current" />
            <InputField label="From Email" value={config.smtpFrom}
              onChange={(e: any) => setConfig({ ...config, smtpFrom: e.target.value })} />
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "social":
        return (
          <div className="space-y-5">
            <ToggleField label="Google Login" description="Allow users to sign in with Google"
              checked={config.googleLoginEnabled}
              onChange={() => setConfig({ ...config, googleLoginEnabled: !config.googleLoginEnabled })} />
            {config.googleLoginEnabled && (
              <div className="ml-4 space-y-3 border-l-2 border-primary/30 pl-4">
                <InputField label="Google Client ID" value="" placeholder="Enter Google Client ID" onChange={() => {}} />
                <InputField label="Google Client Secret" value="" type="password" placeholder="Enter Google Client Secret" onChange={() => {}} />
              </div>
            )}
            <ToggleField label="Facebook Login" description="Allow users to sign in with Facebook"
              checked={config.facebookLoginEnabled}
              onChange={() => setConfig({ ...config, facebookLoginEnabled: !config.facebookLoginEnabled })} />
            <ToggleField label="GitHub Login" description="Allow users to sign in with GitHub"
              checked={config.githubLoginEnabled}
              onChange={() => setConfig({ ...config, githubLoginEnabled: !config.githubLoginEnabled })} />
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "live":
        return (
          <div className="space-y-5">
            <ToggleField label="Enable Live Streaming" description="Allow users to go live on the platform"
              checked={config.liveStreamingEnabled}
              onChange={() => setConfig({ ...config, liveStreamingEnabled: !config.liveStreamingEnabled })} />
            <InputField label="Max Stream Duration (minutes)" value={config.maxStreamDuration} type="number"
              onChange={(e: any) => setConfig({ ...config, maxStreamDuration: e.target.value })} />
            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <p className="text-sm font-medium text-foreground">RTMP Server URL</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">rtmp://stream.streamvault.com/live</p>
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "cron":
        return (
          <div className="space-y-5">
            <ToggleField label="Enable CronJobs" description="Run scheduled tasks automatically"
              checked={config.cronEnabled}
              onChange={() => setConfig({ ...config, cronEnabled: !config.cronEnabled })} />
            <InputField label="Cron Interval (minutes)" value={config.cronInterval} type="number"
              onChange={(e: any) => setConfig({ ...config, cronInterval: e.target.value })}
              description="How often cron jobs run" />
            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <p className="text-sm font-medium text-foreground">Cron Tasks</p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>• Clean expired sessions</li>
                <li>• Update video view counts</li>
                <li>• Process pending payments</li>
                <li>• Generate analytics reports</li>
                <li>• Check copyright violations</li>
              </ul>
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "secret":
        return (
          <div className="space-y-5">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
              <div className="flex items-center gap-3">
                <Key className="h-5 w-5 text-primary" />
                <h3 className="font-heading text-base font-bold text-foreground">Monetization Secret Code</h3>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                এই কোডটি creators দের দিতে হবে monetization activate করার জন্য।
              </p>
              <div className="mt-3 flex gap-2">
                <input value={secretCode} onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="Enter secret code"
                  className="flex-1 rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                <button onClick={saveSecretCode} disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
                  <Save className="h-4 w-4" /> {saving ? "..." : "Save"}
                </button>
              </div>
              {!loading && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Current: <span className="font-mono text-foreground">{secretCode}</span>
                </p>
              )}
            </div>
            <InputField label="JWT Secret" value="" type="password" placeholder="••••••••" onChange={() => {}}
              description="JSON Web Token secret for API authentication" />
            <InputField label="API Rate Limit (req/min)" value={config.rateLimitRequests} type="number"
              onChange={(e: any) => setConfig({ ...config, rateLimitRequests: e.target.value })} />
            <InputField label="Rate Limit Window (seconds)" value={config.rateLimitWindow} type="number"
              onChange={(e: any) => setConfig({ ...config, rateLimitWindow: e.target.value })} />
          </div>
        );

      case "moderation":
        return (
          <div className="space-y-5">
            <InputField label="Copyright Strikes Before Ban" value={config.copyrightStrikesBeforeBan} type="number"
              onChange={(e: any) => setConfig({ ...config, copyrightStrikesBeforeBan: e.target.value })}
              description="Number of confirmed strikes before automatic channel ban" />
            <ToggleField label="Auto-detect Copyright" description="Automatically scan uploaded videos for copyrighted content"
              checked={false} onChange={() => {}} />
            <ToggleField label="Content Moderation AI" description="Use AI to detect inappropriate content"
              checked={false} onChange={() => {}} />
            <ToggleField label="Comment Moderation" description="Hold comments for review before publishing"
              checked={false} onChange={() => {}} />
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      case "server":
        return (
          <div className="space-y-5">
            <ToggleField label="Enable Cache" description="Cache responses for better performance"
              checked={config.cacheEnabled}
              onChange={() => setConfig({ ...config, cacheEnabled: !config.cacheEnabled })} />
            <InputField label="Cache Duration (seconds)" value={config.cacheDuration} type="number"
              onChange={(e: any) => setConfig({ ...config, cacheDuration: e.target.value })} />
            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <p className="text-sm font-medium text-foreground">Server Info</p>
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p>Runtime: Edge Functions (Deno)</p>
                <p>Database: PostgreSQL 15</p>
                <p>Storage: Lovable Cloud Storage</p>
                <p>CDN: Global Edge Network</p>
              </div>
            </div>
            <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const currentSection = settingsSections.find((s) => s.id === activeSection);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Platform Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure all platform-wide settings</p>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Sidebar */}
        <div className="w-full shrink-0 lg:w-64">
          <nav className="space-y-1 rounded-xl border border-border bg-card p-2">
            {settingsSections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  activeSection === section.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <section.icon className="h-4 w-4" />
                  {section.label}
                </span>
                <ChevronRight className={`h-3.5 w-3.5 transition-transform ${activeSection === section.id ? "rotate-90" : ""}`} />
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="mb-5 flex items-center gap-3 border-b border-border pb-4">
              {currentSection && <currentSection.icon className="h-5 w-5 text-primary" />}
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">{currentSection?.label}</h2>
              </div>
            </div>
            {renderSection()}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

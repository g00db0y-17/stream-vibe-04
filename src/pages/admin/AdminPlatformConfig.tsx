import { useState } from "react";
import { Server, Save, Shield, Zap, Globe } from "lucide-react";
import { toast } from "sonner";

const AdminPlatformConfig = () => {
  const [config, setConfig] = useState({
    cacheEnabled: true,
    cacheDuration: "3600",
    rateLimitRequests: "100",
    rateLimitWindow: "60",
    cdnEnabled: false,
    cdnUrl: "",
    compressionEnabled: true,
    debugMode: false,
    forceHttps: true,
    corsOrigins: "*",
    maxConcurrentStreams: "50",
    storageProvider: "local",
  });

  const toggle = (key: string) => setConfig({ ...config, [key]: !(config as any)[key] });

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Server className="h-6 w-6 text-primary" /> Platform Configuration</h1>
      <p className="mt-1 text-sm text-muted-foreground">Advanced platform and server settings</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4 flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> Performance</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div><p className="text-sm font-semibold text-foreground">Server Cache</p><p className="text-xs text-muted-foreground">Enable response caching</p></div>
              <button onClick={() => toggle("cacheEnabled")} className={`relative h-7 w-12 rounded-full transition-colors ${config.cacheEnabled ? "bg-emerald-500" : "bg-muted"}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${config.cacheEnabled ? "left-[22px]" : "left-0.5"}`} /></button>
            </div>
            {config.cacheEnabled && (
              <div><label className="text-xs font-medium text-muted-foreground">Cache Duration (seconds)</label>
                <input value={config.cacheDuration} onChange={e => setConfig({ ...config, cacheDuration: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>
            )}
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div><p className="text-sm font-semibold text-foreground">Compression</p><p className="text-xs text-muted-foreground">Enable gzip/brotli compression</p></div>
              <button onClick={() => toggle("compressionEnabled")} className={`relative h-7 w-12 rounded-full transition-colors ${config.compressionEnabled ? "bg-emerald-500" : "bg-muted"}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${config.compressionEnabled ? "left-[22px]" : "left-0.5"}`} /></button>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground">Max Concurrent Streams</label>
              <input value={config.maxConcurrentStreams} onChange={e => setConfig({ ...config, maxConcurrentStreams: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4 flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Security</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div><p className="text-sm font-semibold text-foreground">Force HTTPS</p><p className="text-xs text-muted-foreground">Redirect all HTTP to HTTPS</p></div>
              <button onClick={() => toggle("forceHttps")} className={`relative h-7 w-12 rounded-full transition-colors ${config.forceHttps ? "bg-emerald-500" : "bg-muted"}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${config.forceHttps ? "left-[22px]" : "left-0.5"}`} /></button>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground">Rate Limit (requests per window)</label>
              <input value={config.rateLimitRequests} onChange={e => setConfig({ ...config, rateLimitRequests: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>
            <div><label className="text-xs font-medium text-muted-foreground">Rate Limit Window (seconds)</label>
              <input value={config.rateLimitWindow} onChange={e => setConfig({ ...config, rateLimitWindow: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>
            <div><label className="text-xs font-medium text-muted-foreground">CORS Origins</label>
              <input value={config.corsOrigins} onChange={e => setConfig({ ...config, corsOrigins: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4 flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> CDN & Storage</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between py-2">
              <div><p className="text-sm font-semibold text-foreground">CDN</p><p className="text-xs text-muted-foreground">Content delivery network</p></div>
              <button onClick={() => toggle("cdnEnabled")} className={`relative h-7 w-12 rounded-full transition-colors ${config.cdnEnabled ? "bg-emerald-500" : "bg-muted"}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${config.cdnEnabled ? "left-[22px]" : "left-0.5"}`} /></button>
            </div>
            {config.cdnEnabled && <div><label className="text-xs font-medium text-muted-foreground">CDN URL</label>
              <input value={config.cdnUrl} onChange={e => setConfig({ ...config, cdnUrl: e.target.value })} placeholder="https://cdn.example.com" className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" /></div>}
            <div><label className="text-xs font-medium text-muted-foreground">Storage Provider</label>
              <select value={config.storageProvider} onChange={e => setConfig({ ...config, storageProvider: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground"><option value="local">Local Storage</option><option value="s3">Amazon S3</option><option value="gcs">Google Cloud Storage</option><option value="azure">Azure Blob</option></select></div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button onClick={() => toast.success("Platform configuration saved!")} className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save Configuration</button>
      </div>
    </div>
  );
};

export default AdminPlatformConfig;

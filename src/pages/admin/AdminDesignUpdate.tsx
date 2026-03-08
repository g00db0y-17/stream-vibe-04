import { useState } from "react";
import { Palette, Save, Upload, Eye } from "lucide-react";
import { toast } from "sonner";

const AdminDesignUpdate = () => {
  const [config, setConfig] = useState({
    primaryColor: "#ea384c",
    bgColor: "#0d0d0d",
    cardColor: "#1a1a1a",
    borderColor: "#2a2a2a",
    textColor: "#ffffff",
    fontHeading: "Plus Jakarta Sans",
    fontBody: "DM Sans",
    logoUrl: "",
    faviconUrl: "",
    borderRadius: "12",
  });

  const handleSave = () => toast.success("Design settings saved!");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Palette className="h-6 w-6 text-primary" /> Update Website Design</h1>
          <p className="mt-1 text-sm text-muted-foreground">Update colors, fonts, logos and overall website appearance</p>
        </div>
        <button onClick={handleSave} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save Changes</button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Colors */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4">🎨 Color Scheme</h3>
          <div className="space-y-4">
            {[
              { label: "Primary Color", key: "primaryColor" },
              { label: "Background Color", key: "bgColor" },
              { label: "Card Color", key: "cardColor" },
              { label: "Border Color", key: "borderColor" },
              { label: "Text Color", key: "textColor" },
            ].map(c => (
              <div key={c.key} className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">{c.label}</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={(config as any)[c.key]} onChange={e => setConfig({ ...config, [c.key]: e.target.value })} className="h-9 w-9 cursor-pointer rounded-lg border border-border bg-transparent" />
                  <input type="text" value={(config as any)[c.key]} onChange={e => setConfig({ ...config, [c.key]: e.target.value })} className="w-24 rounded-lg border border-border bg-secondary px-2 py-1.5 text-xs font-mono text-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Typography */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4">🔤 Typography</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Heading Font</label>
              <select value={config.fontHeading} onChange={e => setConfig({ ...config, fontHeading: e.target.value })} className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground">
                <option>Plus Jakarta Sans</option><option>Inter</option><option>Poppins</option><option>Montserrat</option><option>Roboto</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Body Font</label>
              <select value={config.fontBody} onChange={e => setConfig({ ...config, fontBody: e.target.value })} className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground">
                <option>DM Sans</option><option>Inter</option><option>Open Sans</option><option>Lato</option><option>Roboto</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Border Radius ({config.borderRadius}px)</label>
              <input type="range" min={0} max={24} value={config.borderRadius} onChange={e => setConfig({ ...config, borderRadius: e.target.value })} className="mt-1.5 w-full accent-primary" />
            </div>
          </div>
        </div>

        {/* Logos */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4">🖼️ Logo & Favicon</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">Site Logo URL</label>
              <input value={config.logoUrl} onChange={e => setConfig({ ...config, logoUrl: e.target.value })} placeholder="https://example.com/logo.png" className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Favicon URL</label>
              <input value={config.faviconUrl} onChange={e => setConfig({ ...config, faviconUrl: e.target.value })} placeholder="https://example.com/favicon.ico" className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2 rounded-xl border border-border p-5" style={{ backgroundColor: config.bgColor }}>
          <h3 className="font-heading text-base font-bold mb-3" style={{ color: config.textColor }}>Live Preview</h3>
          <div className="rounded-xl p-4" style={{ backgroundColor: config.cardColor, borderColor: config.borderColor, border: `1px solid ${config.borderColor}` }}>
            <p style={{ color: config.textColor }}>This is how your cards will look</p>
            <button className="mt-3 rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: config.primaryColor, borderRadius: `${config.borderRadius}px` }}>Primary Button</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDesignUpdate;

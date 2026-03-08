import { useState, useEffect } from "react";
import { UserCheck, Save, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminAutoSubscribe = () => {
  const [enabled, setEnabled] = useState(false);
  const [channelIds, setChannelIds] = useState<string[]>([]);
  const [newChannel, setNewChannel] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("platform_settings").select("value").eq("key", "auto_subscribe_config").single();
      if (data) {
        try {
          const config = JSON.parse(data.value);
          setEnabled(config.enabled || false);
          setChannelIds(config.channels || []);
        } catch {}
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const config = JSON.stringify({ enabled, channels: channelIds });
    const { data } = await supabase.from("platform_settings").select("id").eq("key", "auto_subscribe_config").single();
    if (data) {
      await supabase.from("platform_settings").update({ value: config }).eq("key", "auto_subscribe_config");
    } else {
      await supabase.from("platform_settings").insert({ key: "auto_subscribe_config", value: config });
    }
    toast.success("Settings saved");
    setSaving(false);
  };

  const addChannel = () => {
    if (newChannel && !channelIds.includes(newChannel)) {
      setChannelIds([...channelIds, newChannel]);
      setNewChannel("");
    }
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Auto Subscribe</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure automatic subscription for new users to selected channels</p>

      <div className="mt-6 max-w-2xl space-y-5">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Auto Subscribe</p>
                <p className="text-xs text-muted-foreground">New users will be automatically subscribed to selected channels</p>
              </div>
            </div>
            <button onClick={() => setEnabled(!enabled)} className={`relative h-6 w-11 rounded-full transition-colors ${enabled ? "bg-primary" : "bg-muted"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${enabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </div>
        </div>

        {enabled && (
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Auto Subscribe Channels</h3>
            <div className="flex gap-2">
              <input value={newChannel} onChange={e => setNewChannel(e.target.value)} placeholder="Channel User ID" className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary" />
              <button onClick={addChannel} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"><Plus className="h-4 w-4" /></button>
            </div>
            {channelIds.map((id, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-2">
                <code className="text-xs font-mono text-foreground">{id}</code>
                <button onClick={() => setChannelIds(channelIds.filter((_, j) => j !== i))} className="text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}

        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
};

export default AdminAutoSubscribe;
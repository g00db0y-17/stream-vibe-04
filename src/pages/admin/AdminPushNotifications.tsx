import { useState } from "react";
import { Bell, Save, Send, Smartphone } from "lucide-react";
import { toast } from "sonner";

const AdminPushNotifications = () => {
  const [config, setConfig] = useState({
    enabled: true,
    firebaseKey: "",
    apnsKey: "",
    newVideoNotify: true,
    liveStreamNotify: true,
    commentReplyNotify: true,
    subscriptionNotify: true,
  });
  const [testTitle, setTestTitle] = useState("");
  const [testBody, setTestBody] = useState("");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Bell className="h-6 w-6 text-primary" /> Push Notifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure push notification settings for mobile and web apps</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4">⚙️ Configuration</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div><p className="text-sm font-semibold text-foreground">Push Notifications</p><p className="text-xs text-muted-foreground">Enable push notification system</p></div>
              <button onClick={() => setConfig({ ...config, enabled: !config.enabled })} className={`relative h-7 w-12 rounded-full transition-colors ${config.enabled ? "bg-emerald-500" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${config.enabled ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Firebase Server Key</label>
              <input value={config.firebaseKey} onChange={e => setConfig({ ...config, firebaseKey: e.target.value })} type="password" placeholder="Enter Firebase key..." className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4">📱 Notification Events</h3>
          <div className="space-y-3">
            {[
              { label: "New Video Upload", key: "newVideoNotify" },
              { label: "Live Stream Started", key: "liveStreamNotify" },
              { label: "Comment Replies", key: "commentReplyNotify" },
              { label: "New Subscriber", key: "subscriptionNotify" },
            ].map(n => (
              <div key={n.key} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <p className="text-sm text-foreground">{n.label}</p>
                <button onClick={() => setConfig({ ...config, [n.key]: !(config as any)[n.key] })} className={`relative h-6 w-10 rounded-full transition-colors ${(config as any)[n.key] ? "bg-emerald-500" : "bg-muted"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${(config as any)[n.key] ? "left-[18px]" : "left-0.5"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground mb-4"><Send className="h-4 w-4 inline mr-1" /> Send Test Notification</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={testTitle} onChange={e => setTestTitle(e.target.value)} placeholder="Notification title" className="rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            <input value={testBody} onChange={e => setTestBody(e.target.value)} placeholder="Notification body" className="rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <button onClick={() => toast.success("Test notification sent!")} className="mt-3 flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Send className="h-4 w-4" /> Send Test</button>
        </div>
      </div>

      <div className="mt-6">
        <button onClick={() => toast.success("Push notification settings saved!")} className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save All Settings</button>
      </div>
    </div>
  );
};

export default AdminPushNotifications;

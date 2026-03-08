import { useState } from "react";
import { Bell, Video, MessageCircle, Heart, Users, Settings, Check, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockNotifications = [
  { id: "1", type: "video", icon: Video, title: "New video from TechReview", message: "How to Build a Gaming PC in 2026", time: "2 min ago", read: false },
  { id: "2", type: "comment", icon: MessageCircle, title: "New comment on your video", message: "Great tutorial! Very helpful.", time: "15 min ago", read: false },
  { id: "3", type: "like", icon: Heart, title: "Your video got 100 likes!", message: "React Tutorial for Beginners reached 100 likes", time: "1 hour ago", read: true },
  { id: "4", type: "subscriber", icon: Users, title: "New subscriber", message: "Alex joined your channel", time: "3 hours ago", read: true },
];

const StudioNotifications = () => {
  const [settings, setSettings] = useState({
    new_videos: true,
    live_streams: true,
    comments: true,
    replies: true,
    likes: true,
    subscribers: true,
    community: true,
    email_digest: false,
    push: true,
  });

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Smart Notifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your notification preferences</p>

      <Tabs defaultValue="all" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="all">All Notifications</TabsTrigger>
          <TabsTrigger value="unread">Unread</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4 space-y-2">
          <div className="flex justify-end gap-2 mb-3">
            <button className="flex items-center gap-1.5 text-xs text-primary hover:underline"><Check className="h-3 w-3" /> Mark all read</button>
          </div>
          {mockNotifications.map((n) => (
            <div key={n.id} className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${n.read ? "border-border bg-card" : "border-primary/30 bg-primary/5"}`}>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${n.read ? "bg-secondary" : "bg-primary/10"}`}>
                <n.icon className={`h-5 w-5 ${n.read ? "text-muted-foreground" : "text-primary"}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{n.time}</p>
              </div>
              {!n.read && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="unread" className="mt-4 space-y-2">
          {mockNotifications.filter(n => !n.read).map((n) => (
            <div key={n.id} className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <n.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{n.time}</p>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-5">
            <h3 className="font-semibold text-foreground">Notification Preferences</h3>
            {[
              { key: "new_videos", label: "New videos from subscriptions" },
              { key: "live_streams", label: "Live stream alerts" },
              { key: "comments", label: "Comment notifications" },
              { key: "replies", label: "Reply notifications" },
              { key: "likes", label: "Like milestones" },
              { key: "subscribers", label: "New subscribers" },
              { key: "community", label: "Community post updates" },
              { key: "push", label: "Push notifications" },
              { key: "email_digest", label: "Daily email digest" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{item.label}</span>
                <Switch
                  checked={settings[item.key as keyof typeof settings]}
                  onCheckedChange={(v) => setSettings((p) => ({ ...p, [item.key]: v }))}
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioNotifications;

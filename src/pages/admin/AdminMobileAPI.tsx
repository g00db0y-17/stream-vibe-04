import { Smartphone, Key, Bell, Play, Globe, Shield, Server } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const endpoints = [
  { method: "GET", path: "/api/v1/videos", desc: "List all videos with pagination" },
  { method: "GET", path: "/api/v1/videos/:id", desc: "Get single video details" },
  { method: "GET", path: "/api/v1/videos/:id/comments", desc: "Get video comments" },
  { method: "POST", path: "/api/v1/videos/:id/like", desc: "Like a video" },
  { method: "GET", path: "/api/v1/feed", desc: "Personalized video feed" },
  { method: "GET", path: "/api/v1/shorts", desc: "Shorts feed" },
  { method: "POST", path: "/api/v1/auth/login", desc: "User login" },
  { method: "POST", path: "/api/v1/auth/register", desc: "User registration" },
  { method: "GET", path: "/api/v1/subscriptions", desc: "User subscriptions" },
  { method: "POST", path: "/api/v1/subscribe/:channelId", desc: "Subscribe to channel" },
  { method: "GET", path: "/api/v1/notifications", desc: "Get notifications" },
  { method: "POST", path: "/api/v1/devices/register", desc: "Register push token" },
];

const AdminMobileAPI = () => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">Mobile App API System</h1>
    <p className="mt-1 text-sm text-muted-foreground">REST API endpoints for Android & iOS integration</p>

    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      {[
        { icon: Globe, label: "API Status", value: "Active", color: "text-green-500" },
        { icon: Key, label: "API Keys Issued", value: "3" },
        { icon: Server, label: "Requests Today", value: "1,245" },
      ].map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-4">
          <s.icon className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          <p className={`text-2xl font-bold ${s.color || "text-foreground"}`}>{s.value}</p>
        </div>
      ))}
    </div>

    <Tabs defaultValue="endpoints" className="mt-6">
      <TabsList className="bg-secondary">
        <TabsTrigger value="endpoints">API Endpoints</TabsTrigger>
        <TabsTrigger value="auth">Authentication</TabsTrigger>
        <TabsTrigger value="push">Push Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="endpoints" className="mt-4">
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Method</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Endpoint</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {endpoints.map((e) => (
                <tr key={e.path + e.method}>
                  <td className="px-4 py-2.5">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${e.method === "GET" ? "bg-green-500/10 text-green-500" : "bg-blue-500/10 text-blue-500"}`}>{e.method}</span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-foreground">{e.path}</td>
                  <td className="px-4 py-2.5 text-muted-foreground hidden sm:table-cell">{e.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TabsContent>

      <TabsContent value="auth" className="mt-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">Mobile Authentication</h3></div>
          <p className="text-sm text-muted-foreground">The mobile API uses JWT-based authentication. Users authenticate via email/password or OAuth, and receive a Bearer token for subsequent requests.</p>
          <div className="rounded-lg bg-muted/30 p-4 font-mono text-xs text-foreground">
            <p className="text-muted-foreground">// Example auth header</p>
            <p>Authorization: Bearer {'<jwt_token>'}</p>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="push" className="mt-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">Push Notification Support</h3></div>
          <p className="text-sm text-muted-foreground">Firebase Cloud Messaging (FCM) for Android and Apple Push Notification Service (APNs) for iOS are supported.</p>
          <ul className="text-sm text-muted-foreground space-y-1.5">
            <li>• New video from subscribed creators</li>
            <li>• Comment replies and mentions</li>
            <li>• Live stream started</li>
            <li>• Milestone achievements</li>
          </ul>
        </div>
      </TabsContent>
    </Tabs>
  </div>
);

export default AdminMobileAPI;
